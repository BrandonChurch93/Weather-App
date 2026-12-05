// node tests/motion-held.mjs [--layouts desktop,ipad,iphone] [--moves kind,place,screen,hour,size]
// The weather held through every move (kit/spec/MOTION.md, law M11 and 9.2), on the built app in capture,
// on the three layouts: across a move the world goes on drawing its frame of the address, motion time is the
// instant asked and never starts again, every instant is its own picture, the start is the left address drawn
// alone, the end is the arrived address drawn alone at the same motion time, and after the end the weather
// has moved on. The moves are those of the table of 9.3 a change of address starts: kind to kind, place to
// place, screen to screen and hour to hour on each layout, and size to size across the layouts.
// A record goes to out/work/motion/held.json.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { startOfMove } from './motion-start.mjs';
import { steps } from './motion-steps.mjs';

const arg = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`);
  return at > 0 ? process.argv[at + 1] : fallback;
};
const config = readJson('config/showcase.json');
const LAYOUTS = arg('layouts', 'desktop,ipad,iphone').split(',');
const ASKED = arg('moves', 'kind,place,screen,hour,size').split(',');
/** The bar every move starts on, off zero so that the weather's own time is seen to run through it. */
const STARTED_AT_BARS = 3;
/** The shares of a move drawn after its start, the last its end. */
const SHARES = [0.5, 1];
/** How far past its end the arrived address is drawn once more, in bars. */
const AFTER_BARS = 0.5;
/** The moves of the table (9.3) a change of address starts, with the name the runtime gives each. Rain falls at both ends of all but the first, so the weather is seen held. */
const MOVES = {
  kind: { name: 'kind-to-kind', from: '/now?kind=rain', to: '/now?kind=snow' },
  place: { name: 'place-to-place', from: '/now?kind=rain', to: '/now?kind=rain&place=seattle-wa' },
  screen: { name: 'screen-to-screen', from: '/now?kind=rain', to: '/week?kind=rain' },
  hour: { name: 'hour-to-hour', from: '/now?kind=rain&time=09:00', to: '/now?kind=rain&time=15:00' },
};
/** The size moves, each run on the page of the size it leaves: the film's length of a size step (2 beats between its cues). */
const SIZE_MOVES = { iphone: 'ipad', ipad: 'desktop', desktop: 'ipad' };
const SIZE_STEP_BEATS = 2;
const work = 'out/work/motion';
mkdirSync(work, { recursive: true });
/** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
const LIMIT_MINUTES = 25;
const { failures, check, lap } = steps(LIMIT_MINUTES);
const record = [];

await withApp(async ({ browser, origin }) => {
  for (const layout of LAYOUTS) {
    const app = await openCapture(browser, origin, formatFor(config, layout));
    const read = () => {
      const info = window.drawn.info();
      const last = info.world && info.world.last ? info.world.last : null;
      return { motionTime: info.motionTime, move: info.move, layout: info.format.layout, width: info.format.width, address: info.address, calls: last ? last.calls : 0, objects: last ? last.objects : 0, triangles: last ? last.triangles : 0 };
    };
    const draw = (move, bars) => app.page.evaluate(async ([m, t, r]) => {
      await window.drawn.setMove(m, null, t);
      return { hash: await window.drawn.pixelHash(), end: (window.drawn.readout('move', m.startedAtBars) ?? { state: null }).state, ...(new Function(`return (${r})()`))() };
    }, [move, bars, read.toString()]);
    const alone = (address, bars) => app.page.evaluate(async ([a, t, r]) => {
      await window.drawn.setAddress(a, null, t);
      return { hash: await window.drawn.pixelHash(), ...(new Function(`return (${r})()`))() };
    }, [address, bars, read.toString()]);
    const list = ASKED.filter((name) => MOVES[name]).map((name) => ({ key: name, ...MOVES[name] }));
    if (ASKED.includes('size')) {
      list.push({ key: 'size', name: 'size-to-size', from: `/now?kind=rain&size=${layout}`, to: `/now?kind=rain&size=${SIZE_MOVES[layout]}`, lengthBeats: SIZE_STEP_BEATS });
    }
    for (const one of list) {
      const label = `${layout}, ${one.key}`;
      const move = { from: one.from, to: one.to, startedAtBars: STARTED_AT_BARS, ...(one.lengthBeats ? { lengthBeats: one.lengthBeats } : {}) };
      const start = await draw(move, STARTED_AT_BARS);
      check(start.move !== null && start.move.name === one.name, `${label}: the runtime names the move ${one.name} at its start (${start.move ? start.move.name : 'none'})`);
      if (!start.end) {
        check(false, `${label}: the runtime gives the move's end`);
        continue;
      }
      const lengthBars = start.end.endBars - STARTED_AT_BARS;
      const frames = [start];
      for (const share of SHARES) frames.push(await draw(move, STARTED_AT_BARS + share * lengthBars));
      const times = [STARTED_AT_BARS, ...SHARES.map((share) => STARTED_AT_BARS + share * lengthBars)];
      check(frames.every((frame) => frame.calls > 0 && frame.objects > 0 && frame.triangles > 0),
        `${label}: at each of its ${frames.length} instants the world drew its frame (draw calls ${frames.map((frame) => frame.calls).join(' ')}; objects ${frames.map((frame) => frame.objects).join(' ')})`);
      check(frames.every((frame, i) => frame.motionTime === times[i]) && times.every((time, i) => i === 0 || time > times[i - 1]),
        `${label}: motion time is the instant asked at each, ${times[0]} to ${times[times.length - 1]} bars, and never starts again`);
      check(frames.slice(0, -1).every((frame) => frame.move !== null && frame.move.name === one.name),
        `${label}: every instant before the end is inside the move (shares ${frames.map((frame) => (frame.move ? frame.move.share.toFixed(2) : 'done')).join(' ')})`);
      check(new Set(frames.map((frame) => frame.hash)).size === frames.length, `${label}: its ${frames.length} instants are ${frames.length} pictures`);
      const endAt = times[times.length - 1];
      const arrived = await alone(one.to, endAt);
      check(arrived.hash === frames[frames.length - 1].hash, `${label}: the end is the arrived address drawn alone at ${endAt} bars, pixel for pixel`);
      const later = await alone(one.to, endAt + AFTER_BARS);
      check(later.hash !== arrived.hash && later.calls > 0 && later.motionTime === endAt + AFTER_BARS, `${label}: ${AFTER_BARS} bar after the end the arrived address is another picture: the weather has moved on`);
      if (one.key === 'size') check(frames[0].width !== frames[frames.length - 1].width && frames[1].width !== frames[0].width, `${label}: the frame follows, ${frames.map((frame) => `${frame.width} ${frame.layout}`).join(', ')}`);
      await startOfMove(app.page, check, move, label);
      record.push({ layout, move: one.name, from: one.from, to: one.to, lengthBars, frames: frames.map((frame, i) => ({ bars: times[i], hash: frame.hash, calls: frame.calls, objects: frame.objects, triangles: frame.triangles, share: frame.move ? frame.move.share : null, layout: frame.layout, width: frame.width })) });
      lap(`${label}: ${one.from} to ${one.to}, ${lengthBars} bars`);
    }
    check(app.errors.length === 0, `${layout}: the page threw nothing (${app.errors.join('; ')})`);
    check(app.outside.length === 0, `${layout}: nothing was called outside the page`);
    await app.close();
  }
});
writeFileSync(join(work, 'held.json'), `${JSON.stringify({ startedAtBars: STARTED_AT_BARS, shares: SHARES, moves: record }, null, 2)}\n`);
console.log(failures.length === 0 ? `motion held: pass, ${record.length} moves on ${LAYOUTS.join(', ')}` : `motion held: ${failures.length} failed`);
process.exit(failures.length === 0 ? 0 : 1);
