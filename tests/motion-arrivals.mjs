// node tests/motion-arrivals.mjs
// Forming and unforming seen: five instants of a move (start, quarter, half,
// three quarters, end) between two different stagings, drawn on the built app
// in capture by `setMove`, saved as one picture a move under out/looks/motion/.
// Each instant is drawn twice and must give the same pixels.
import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { steps } from './motion-steps.mjs';

const config = readJson('config/showcase.json');
const format = formatFor(config, 'desktop');
/** The bar the moves start on. */
const STARTED_AT_BARS = 3;
const SHARES = [0, 0.25, 0.5, 0.75, 1];
const MOVES = [
  { name: 'Now to Tonight', from: '/now', to: '/tonight' },
  { name: 'rainbow to thunderstorm', from: '/now?kind=rainbow', to: '/now?kind=thunderstorm' },
];
const folder = 'out/looks/motion';
const work = 'out/work/motion';
mkdirSync(folder, { recursive: true });
mkdirSync(work, { recursive: true });
/** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
const LIMIT_MINUTES = 10;
const { failures, check } = steps(LIMIT_MINUTES);
const record = {};

await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, format);
  const draw = (move, bars) => app.page.evaluate(async ([m, t]) => {
    await window.drawn.setMove(m, null, t);
    const state = window.drawn.readout('move', t);
    return { hash: await window.drawn.pixelHash(), move: window.drawn.info().move, endBars: state ? state.state.endBars : null, stagedBy: window.drawn.info().world.last };
  }, [move, bars]);
  for (const one of MOVES) {
    const move = { from: one.from, to: one.to, startedAtBars: STARTED_AT_BARS };
    const first = await draw(move, STARTED_AT_BARS);
    const lengthBars = first.endBars - STARTED_AT_BARS;
    const files = [];
    const hashes = [];
    for (const share of SHARES) {
      const bars = STARTED_AT_BARS + share * lengthBars;
      const here = await draw(move, bars);
      const file = join(work, `${one.name.replace(/ /g, '-')}-${share}.png`);
      await app.page.screenshot({ path: file, type: 'png' });
      files.push(file);
      hashes.push(here.hash);
      console.log(`${one.name} at ${share}: bars ${bars}, ${here.move ? here.move.name : 'done'}, objects ${here.stagedBy ? here.stagedBy.objects : '?'}, pixels ${here.hash.slice(0, 16)}`);
    }
    for (const [i, share] of [...SHARES.entries()].reverse()) {
      const again = await draw(move, STARTED_AT_BARS + share * lengthBars);
      check(again.hash === hashes[i], `${one.name} at ${share} drawn again gives the same pixels`);
    }
    check(new Set(hashes).size === SHARES.length, `${one.name}: its five instants are five pictures`);
    record[one.name] = { move, lengthBars, hashes };
    const look = join(folder, `Weather App - Move ${one.name} - five instants - desktop 1200.jpg`);
    // Three across and two down: start, quarter, half; three quarters, end.
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...files.flatMap((file) => ['-i', file]), '-filter_complex',
      '[0][1][2]hstack=inputs=3[top];color=black:s=16x16[c];[c][3]scale2ref[blank][three];[three][4][blank]hstack=inputs=3[bottom];[top][bottom]vstack,scale=1200:-2:flags=lanczos',
      '-frames:v', '1', '-q:v', '3', look]);
    console.log(`${look}: ${Math.round(statSync(look).size / 1000)} kB`);
  }
  check(app.errors.length === 0, `the page threw nothing (${app.errors.join('; ')})`);
  await app.close();
});
writeFileSync(join(work, 'arrivals.json'), JSON.stringify(record, null, 2));
if (failures.length > 0) { console.error(`${failures.length} failed`); process.exit(1); }
