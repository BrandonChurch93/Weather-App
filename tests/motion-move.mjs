// node tests/motion-move.mjs [--from /now?kind=rainbow] [--to /now?kind=thunderstorm]
// The pixel proof of a move (MOTION 9, law M11), on the built app in capture:
// one instant of one move drawn twice gives the same pixels, whatever was drawn between;
// the end of the move is the arrived address drawn alone; through a size move the frame follows.
// Saves the start, the middle and the end side by side under out/looks/motion/.
//
// IN PARTS (the lead's ruling of 4:02 AM MT, Dec 8, 2026; three since the lead's D1596 of Dec 14, 2026):
// node tests/motion-move.mjs --part 1 | --part 2 | --part 3
// On the two cores and the software card a draw of this page takes about 12 s, and the whole did not end inside its 45
// minutes (MEASURED Dec 8 on tree 34 at 3580d0ed: NOT DONE at 2,700 s with the bow and the fade not yet run). With no
// `--part` the file runs whole, as before. With one, it runs that part on a page of its own, under the same 45 minutes:
//   part 1, the moves: the move drawn twice, its ends, the size moves, a jump's and a size frame's time. It writes the
//           record and the start, middle, end look.
//   part 2, the rest: the portfolio loop, the camera's own life, the film's hours, `ahead`, a recorded day, the events,
//           the bow, the reduced-motion fade, and the two lines of the page (threw nothing, called nothing outside).
//   part 3, the film's moves and what travels: the film's two moves, place to place, and what travels from the old screen
//           to the new (to `placesAndNow`). It lays the film's two moves into the record.
// Part 3 was the end of part 1 until Dec 14, 2026: on main 304ddf4d part 1 stopped on the limit at 2,700 s with Now to an
// instrument and Places and Now not reached (TOOLS, MEASURED, one run). None of its lines reads what part 1 made.
// Every check line of the whole is in one part and in one only, and none is changed. Part 1's page and part 3's are closed
// before the page's two lines are reached, so each says in a line of its own what its page threw and called outside, and is
// red by it: that line is the part's own, not one of the whole's check lines, is printed apart from them (no `ok` or `FAIL`
// before it) and is not counted among them, so the three parts' counts of check lines add to the whole's.
// Each run ends with its own count line and exit code: 0 green, 1 a line failed, 2 a `--part` that is none of them, 3 NOT DONE.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { placeToPlace, shortWayRound } from './motion-place.mjs';
import { nowAndWeek, nowToInstrument, placesAndNow } from './motion-travel.mjs';
import { startOfMove } from './motion-start.mjs';
import { steps } from './motion-steps.mjs';

const arg = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`);
  return at > 0 ? process.argv[at + 1] : fallback;
};
const config = readJson('config/showcase.json');
const format = formatFor(config, 'desktop');
const from = arg('from', '/now?kind=rainbow');
const to = arg('to', '/now?kind=thunderstorm');
/** The bar the move starts on, off zero so that the weather's own time is seen to run through it. */
const STARTED_AT_BARS = 3;
/** How long past a move's end its fall's two words stay on the frame, in beats (src/motion/settings.ts, FALL_AFTER_BEATS). */
const FALL_AFTER_BEATS = 7;
/** Beats in a bar (src/core/settings.ts, BEATS_PER_BAR). */
const BEATS_PER_BAR = 4;
/** A sliver of a bar past an instant, so a sum of bars that should reach it has reached it. */
const SOON_BARS = 1e-9;
const folder = 'out/looks/motion';
const work = 'out/work/motion';
mkdirSync(folder, { recursive: true });
mkdirSync(work, { recursive: true });
/** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
const LIMIT_MINUTES = 45;
/** The part asked for: '1', '2', '3', or null for the whole. */
const PART = arg('part', null);
if (PART !== null && PART !== '1' && PART !== '2' && PART !== '3') {
  console.error(`motion-move: --part ${PART} is no part of this file; it is 1 (the moves), 2 (the rest), 3 (the film's moves and what travels), or left out for the whole`);
  process.exit(2);
}
const { failures, check: said, sinceS } = steps(LIMIT_MINUTES);
/** The check lines written by this run, for its count line; each is said by the steps' own `check`, unchanged. */
let lines = 0;
const check = (ok, text) => { lines += 1; said(ok, text); };
/** The recorded day asked of the build (kit/FAULTS.md row 579), and the loads of it this run was refused. */
const REFUSED_ID = '20261205T0639Z';
let refusedLoads = 0;

await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, format);
  const draw = (move, bars) => app.page.evaluate(async ([m, t]) => {
    await window.drawn.setMove(m, null, t);
    return { hash: await window.drawn.pixelHash(), info: window.drawn.info(), move: window.drawn.readout('move', t) };
  }, [move, bars]);
  // The ends are the two addresses drawn alone at the same times.
  const alone = async (address, bars) => app.page.evaluate(async ([a, t]) => {
    await window.drawn.setAddress(a, null, t);
    return window.drawn.pixelHash();
  }, [address, bars]);
  // PART 1, the moves. Its lines stand as they stood, at their old indent, so that the commit of the split shows none of them changed.
  const moves = PART === '2' || PART === '3' ? null : await (async () => {
  const move = { from, to, startedAtBars: STARTED_AT_BARS };
  const first = await draw(move, STARTED_AT_BARS);
  const named = first.info.move;
  check(named !== null, `the runtime names the move at its start: ${named ? named.name : 'none'}`);
  // The move's end, from the runtime's own answer.
  const lengthBars = first.move.state.endBars - STARTED_AT_BARS;
  const instants = { start: STARTED_AT_BARS, middle: STARTED_AT_BARS + lengthBars / 2, end: STARTED_AT_BARS + lengthBars };
  const hashes = {};
  for (const [name, bars] of Object.entries(instants)) {
    const one = await draw(move, bars);
    hashes[name] = one.hash;
    await app.page.screenshot({ path: join(work, `${name}.png`), type: 'png' });
    console.log(`${name}: bars ${bars}, share ${one.info.move ? one.info.move.share : 'done'}, pixels ${one.hash.slice(0, 16)}`);
  }
  // The same instants again, in another order: the same pixels.
  for (const name of ['middle', 'end', 'start', 'middle']) {
    const again = await draw(move, instants[name]);
    check(again.hash === hashes[name], `${name} drawn again gives the same pixels (${again.hash.slice(0, 16)})`);
  }
  check(hashes.start !== hashes.middle && hashes.middle !== hashes.end, 'the start, the middle and the end are three different pictures');
  // A move that stops a fall keeps the fall's two words on the frame for FALL_AFTER_BEATS past its end (9.2 law 2: what is in the
  // air lands; the lead's ruling of 5:21 PM MT, December 5): from then on the frame is the arrived address drawn alone.
  const fallenBars = instants.end + FALL_AFTER_BEATS / BEATS_PER_BAR + SOON_BARS;
  const afterFall = await draw(move, fallenBars);
  check((await alone(to, fallenBars)) === afterFall.hash, `${FALL_AFTER_BEATS} beats after its end the move is the arrived address drawn alone`);
  const endAlone = (await alone(to, instants.end)) === hashes.end;
  console.log(`on its end frame the move ${endAlone ? 'is' : 'is not'} the arrived address drawn alone (it need not be while a fall of the move is still said)`);
  await startOfMove(app.page, check, move, 'the move');
  // A size move: the frame follows from one size to the other.
  const sizes = [];
  const step = { from: '/now?size=iphone', to: '/now?size=ipad', startedAtBars: 15, lengthBeats: 2 };
  for (const share of [0, 0.5, 1]) {
    const bars = 15 + share * 0.5;
    const size = await app.page.evaluate(async ([m, t]) => {
      await window.drawn.setMove(m, null, t);
      const canvas = document.querySelector('canvas');
      return { width: canvas.style.width, height: canvas.style.height, hash: await window.drawn.pixelHash() };
    }, [step, bars]);
    sizes.push(size);
    console.log(`size move at ${share}: ${size.width} x ${size.height}, pixels ${size.hash.slice(0, 16)}`);
  }
  const px = (text) => Number(String(text).replace('px', ''));
  check(px(sizes[0].width) === config.sizes.iphone.width && px(sizes[2].width) === config.sizes.ipad.width, 'a size move starts at the left size and ends at the arrived size');
  check(px(sizes[1].width) > px(sizes[0].width) && px(sizes[1].width) < px(sizes[2].width), 'and its middle is between the two');
  // D58 at a boundary (R04): inside a size move the layout is the one of the pane's width of the instant, with 24 px of give, both ways.
  // THE NINE INSTANTS LIE ACROSS THE ROOM, the 2 beats in which the frame travels (the lead's D1443 of Dec 13, 2026). On Now a step
  // between the iPad's layout and Desktop's is a move in which the hour ring arrives or leaves (src/motion/mover.ts, `moveBetween`;
  // src/motion/moves.ts, `sizeMove`; src/motion/settings.ts, `SIZE_RING`: 6 beats whatever shorter length is handed, the room 2 of
  // them, written Dec 10, 2026, in dc3f5333 and on main since Dec 11, f1496c8d): the room is the move's first 2 beats where the ring
  // arrives (to the iPad's layout) and its last 2 where it leaves (to Desktop's). The line was written Dec 5 for a move of 2 beats and read the first 2 beats both ways, so to Desktop it
  // read nine instants before the frame had begun to travel (1260 px wide and the iPad's layout at every one). `roomFromBeats`: the
  // beat of the move the room begins on. The rule and its line are as they were.
  for (const [left, arrived, at, roomFromBeats] of [['1260x792', '1340x792', 1324, 4], ['1340x792', '1260x792', 1276, 0]]) {
    const across = { from: `/now?size=${left}`, to: `/now?size=${arrived}`, startedAtBars: 17, lengthBeats: 2 };
    const seen = [];
    for (let i = 0; i <= 8; i += 1) {
      seen.push(await app.page.evaluate(async ([m, t]) => {
        await window.drawn.setMove(m, null, t);
        const format = window.drawn.info().format;
        return { width: format.width, layout: format.layout };
      }, [across, 17 + roomFromBeats / 4 + (i / 8) * 0.5]));
    }
    const changes = seen.filter((one, i) => i > 0 && one.layout !== seen[i - 1].layout);
    const up = at === 1324;
    const before = seen.filter((one) => (up ? one.width < at : one.width > at));
    const after = seen.filter((one) => (up ? one.width >= at : one.width <= at));
    check(changes.length === 1 && before.every((one) => one.layout === seen[0].layout) && after.every((one) => one.layout === seen[8].layout) && seen[0].layout !== seen[8].layout,
      `a size move ${left} to ${arrived}: the layout changes once, ${seen[0].layout} to ${seen[8].layout}, at the first instant ${up ? 'at or past' : 'at or under'} ${at} px (drawn at ${changes.map((one) => one.width).join(', ')} px; widths ${seen.map((one) => one.width).join(' ')})`);
    // BEFORE THE ROOM NOTHING OF THE FRAME HAS MOVED (the lead's D1446 of Dec 13, 2026, term 2): where the room is not the move's first
    // beats (to Desktop's layout), at each whole beat before the room's first the frame is the left size's, to the px, in the left
    // layout, with the move in hand; and the room's own first instant, the first of the nine above, stands the same.
    if (roomFromBeats > 0) {
      const held = [];
      for (let beat = 0; beat < roomFromBeats; beat += 1) {
        held.push(await app.page.evaluate(async ([m, t]) => {
          await window.drawn.setMove(m, null, t);
          const info = window.drawn.info();
          return { width: info.format.width, height: info.format.height, layout: info.format.layout, moving: info.move !== null };
        }, [across, 17 + beat / 4]));
      }
      const [wide, high] = left.split('x').map(Number);
      check(held.every((one) => one.width === wide && one.height === high && one.layout === seen[0].layout && one.moving) && seen[0].width === wide && seen[0].layout === held[0].layout,
        `a size move ${left} to ${arrived}: before the room, at beats ${held.map((one, beat) => beat).join(', ')} of the move and at the room's first instant, the frame stands ${wide} by ${high} px in the layout it left, the move in hand (${[...held, seen[0]].map((one) => `${one.width}${one.height === undefined ? '' : ` x ${one.height}`} ${one.layout}${one.moving === false ? ' no move' : ''}`).join('; ')})`);
    }
  }
  // The world is kept through a change of size and of address: back at the first address and size, the first picture, to the pixel.
  const back = await alone(`${from}${from.includes('?') ? '&' : '?'}size=desktop`, instants.start);
  check(back === hashes.start, 'after other sizes and addresses, the first address at the first size is the first picture');
  // What a jump costs now that the world is kept: 20 jumps between two kinds, timed outside the page.
  const began = process.hrtime.bigint();
  for (let i = 0; i < 20; i += 1) await alone(i % 2 === 0 ? to : from, instants.start + i / 60);
  const jumpMs = Number(process.hrtime.bigint() - began) / 1e6 / 20;
  console.log(`a jump (setAddress, another kind, with its hash): ${jumpMs.toFixed(1)} ms each over 20`);
  const stepBegan = process.hrtime.bigint();
  for (let i = 0; i <= 30; i += 1) await app.page.evaluate(([m, t]) => window.drawn.setMove(m, null, t), [step, 15 + (i / 30) * 0.5]);
  const stepMs = Number(process.hrtime.bigint() - stepBegan) / 1e6 / 31;
  console.log(`a frame of a size move (setMove, a new size each frame): ${stepMs.toFixed(1)} ms each over 31`);
  return { lengthBars, instants, hashes, sizes, named };
  })();
  // PART 3, the film's moves and what travels. Its lines stand as they stood in part 1, at their old indent; none reads what part 1 made.
  const travels = PART === '1' || PART === '2' ? null : await (async () => {
  // Two of the film's six moves, with the numbers `filmState(frame).move` gives for them (src/film/moves.ts, measured by the film's builder):
  // a size step and a kind change on the desk. Each instant twice, another drawn between; after its end the move draws `to`.
  const FILM_MOVES = [
    { name: 'size step', move: { from: '/now?size=iphone', to: '/now?size=ipad', cue: 'sizes:ipad', startedAtBars: 15, lengthBeats: 2, beatsToNextCue: 2, what: 'size' }, lengthBars: 0.5 },
    { name: 'kind change', move: { from: '/now?kind=clear_night&size=desktop', to: '/now?kind=northern_lights&size=desktop', cue: 'kind', startedAtBars: 25, lengthBeats: null, beatsToNextCue: 4, what: 'address' }, lengthBars: 1 },
  ];
  const film = {};
  for (const one of FILM_MOVES) {
    const at = [0, 0.25, 0.5, 0.75, 1, 1.5].map((share) => one.move.startedAtBars + share * one.lengthBars);
    const firstPass = [];
    for (const bars of at) firstPass.push((await draw(one.move, bars)).hash);
    const secondPass = [];
    for (const bars of [...at].reverse()) secondPass.unshift((await draw(one.move, bars)).hash);
    check(firstPass.every((hash, i) => hash === secondPass[i]), `the film's ${one.name}: six instants drawn twice, in two orders, give the same pixels`);
    check(new Set(firstPass.slice(0, 5)).size === 5, `the film's ${one.name}: its five instants from start to end are five pictures`);
    // A FAIR COMPARE (the lead's D1600 item 5, Dec 14, 2026, 1:35 AM MT). kit/spec/MOTION.md, 9.2: "Events are held off during a move and start again on the first beat after it." So the arrived
    // address drawn alone, a history with no move, may carry an event of the schedule that the move held off: at the kind change's end `aurora.surge`, started on
    // bar 25 inside the move, stands at half its way in the Moon's glass of the address alone and not in the move's frame (MEASURED on the build of 81268f63, Desktop: 173,622 px at the end,
    // 153,746 px half a length after it, none by more than 22 of 255). As tests/motion-start.mjs proves a start: where the schedule's events of the two draws are the same the two pictures are compared as
    // they stand, the line as it stood; where they are not, with the schedule held off on both (`setCues([])`, as the film holds it). The page is left with no cues.
    const endAs = async (i) => {
      const seen = (what, cues) => app.page.evaluate(async ([w, t, c]) => {
        window.drawn.setCues(c);
        if (typeof w === 'string') await window.drawn.setAddress(w, null, t); else await window.drawn.setMove(w, null, t);
        const drawn = { hash: await window.drawn.pixelHash(), scheduled: window.drawn.info().events.filter((event) => event.by === 'schedule').map((event) => `${event.name} from bar ${event.startBars}`).sort() };
        window.drawn.setCues(null);
        return drawn;
      }, [what, at[i], cues]);
      const arrived = await seen(one.move.to, null), moved = await seen(one.move, null);
      const heldOff = arrived.scheduled.filter((event) => !moved.scheduled.includes(event));
      if (arrived.scheduled.join('; ') === moved.scheduled.join('; ')) return { same: arrived.hash === firstPass[i], how: '', heldOff };
      console.log(`     the film's ${one.name}, bar ${at[i]}: the schedule's events of the arrived address alone: ${arrived.scheduled.join('; ') || 'none'}; of the move's frame: ${moved.scheduled.join('; ') || 'none'}; drawn as they stand the two pictures are ${arrived.hash === moved.hash ? 'the same' : 'not the same'}`);
      return { same: (await seen(one.move.to, [])).hash === (await seen(one.move, [])).hash && moved.hash === firstPass[i], how: 'with the schedule held off on both, ', heldOff };
    };
    const afterEnd = await endAs(5), atEnd = await endAs(4);
    check(afterEnd.same && firstPass[5] !== firstPass[4], `the film's ${one.name}: after its end ${afterEnd.how}it is the arrived address drawn alone at that later time, and the weather has moved on`);
    check(atEnd.same, `the film's ${one.name}: ${atEnd.how}its end is the arrived address drawn alone`);
    // The watch on the event itself (D1600 item 5): where the move holds one off, the page opened at the arrived address alone still fires it, by the schedule, from a bar inside the move.
    const inside = (event) => { const bar = Number(event.slice(event.lastIndexOf(' ') + 1)); return bar >= one.move.startedAtBars && bar < one.move.startedAtBars + one.lengthBars; };
    if (one.name === 'kind change') check(atEnd.heldOff.length > 0 && atEnd.heldOff.every(inside), `the film's ${one.name}: the event the move holds off still fires on the arrived address opened alone (${atEnd.heldOff.join('; ') || 'none'}), from a bar inside the move`);
    await startOfMove(app.page, check, one.move, `the film's ${one.name}`);
    film[one.name] = { move: one.move, at, hashes: firstPass };
    console.log(`${one.name}: ${firstPass.map((hash) => hash.slice(0, 8)).join(' ')}`);
  }
  // Place to place (9.3): the place of the frame is the place of the instant (tests/motion-place.mjs, which runs alone too).
  await placeToPlace(app.page, check);
  await shortWayRound(app.page, check);
  // What travels from the old screen to the new (9.4; tests/motion-travel.mjs, which runs alone too).
  await nowAndWeek(app.page, check);
  await nowToInstrument(app.page, check);
  await placesAndNow(app.page, check);
  return { film };
  })();
  // The record: part 1 writes the move's own, part 3 lays the film's two moves into what is there, the whole writes both at once.
  const writeRecord = () => {
    const file = join(work, 'record.json');
    const kept = PART === '3' && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
    const own = moves ? { from, to, startedAtBars: STARTED_AT_BARS, lengthBars: moves.lengthBars, instants: moves.instants, hashes: moves.hashes, sizes: moves.sizes, move: moves.named } : {};
    writeFileSync(file, JSON.stringify({ ...kept, ...own, ...(travels ? { film: travels.film } : {}) }, null, 2));
  };
  if (PART === '1' || PART === '3') {
    // The page's two lines are part 2's and the whole's; this page is closed here, so what it threw and called is said here, and counts.
    const page = [...app.errors.map((one) => `threw ${one}`), ...app.outside.map((one) => `called ${one}`)];
    if (page.length > 0) failures.push(`part ${PART}'s page: ${page.join('; ')}`);
    console.log(`     [${sinceS()} s] part ${PART}'s page, ${page.length > 0 ? `RED: ${page.join('; ')}` : 'threw nothing and called nothing outside'}`);
    await app.close();
    writeRecord();
    return;
  }
  // PART 2, the rest.
  // The portfolio loop (kit/01-BRIEF.md, The card) through the runtime's `loopFrame`: a ring.
  const loopOf = (n) => app.page.evaluate(async (frame) => {
    const at = await window.drawn.loopFrame(frame);
    return { at, hash: await window.drawn.pixelHash(), move: window.drawn.info().move };
  }, n);
  const barBefore = await app.page.evaluate(() => window.drawn.info().barSeconds);
  const loopStart = await loopOf(0);
  const barInLoop = await app.page.evaluate(() => window.drawn.info().barSeconds);
  const loopLast = await loopOf(loopStart.at.frames - 1);
  console.log(`loop for the recorder: ${loopStart.at.frames} frames at ${loopStart.at.fps} a second; frame 0 at ${loopStart.at.seconds} s, the last at ${loopLast.at.seconds.toFixed(4)} s; a bar is ${barInLoop} s in the loop, ${barBefore} s outside it`);
  check(loopStart.at.barSeconds === barInLoop && Math.abs(loopLast.at.seconds - (loopStart.at.frames - 1) / loopStart.at.fps) < 1e-9 && loopStart.at.seconds === 0, "the loop's frames carry their real seconds: frame n is n over the frames a second");
  check(Math.abs(loopStart.at.frames / loopStart.at.fps / barInLoop - Math.round(loopStart.at.frames / loopStart.at.fps / barInLoop)) < 1e-9, "the loop's length is a whole number of its bars in real seconds");
  const ringFrames = loopStart.at.frames;
  const quarter = Math.round(ringFrames / 4);
  const inMove = await loopOf(quarter - Math.round(ringFrames / 32));
  const held = await loopOf(quarter + Math.round(ringFrames / 32));
  const round = await loopOf(ringFrames);
  const inMoveAgain = await loopOf(quarter - Math.round(ringFrames / 32));
  console.log(`loop: ${ringFrames} frames; frame 0 ${loopStart.hash.slice(0, 16)}, frame ${inMove.at.frame} ${inMove.hash.slice(0, 16)} (${inMove.at.move.from} to ${inMove.at.move.to}), frame ${held.at.frame} ${held.hash.slice(0, 16)}`);
  check(round.hash === loopStart.hash, `the loop is a ring: frame ${ringFrames} is frame 0, pixel for pixel`);
  check(inMoveAgain.hash === inMove.hash, 'a frame of the loop drawn again, after others, gives the same pixels');
  check(new Set([loopStart.hash, inMove.hash, held.hash]).size === 3, 'the loop moves: a held frame, a frame in a kind change and a frame of the next kind are three pictures');
  check(inMove.move !== null && inMove.move.name === 'kind-to-kind' && !inMove.at.holding && held.at.holding, 'the frame in the change is in a kind to kind move, and the held frame is held');
  // The camera's own life, the film's hours and the events, each a function of what capture is told.
  const rainbow = '/now?kind=rainbow&size=desktop';
  const plain = await alone(rainbow, 12.5);
  const shots = [];
  const still = async (name) => { const file = join(work, `drawn-${name}.png`); await app.page.screenshot({ path: file }); shots.push(file); };
  await still('1-rest');
  const turnedTo = async (across, down) => app.page.evaluate(async ([a, x, y]) => {
    window.drawn.view.drag(x, y);
    await window.drawn.setAddress(a, null, 12.5);
    return { hash: await window.drawn.pixelHash(), view: window.drawn.readout('view', 12.5) };
  }, [rainbow, across, down]);
  const right = await turnedTo(300, 0);
  await still('2-turned-15-degrees');
  const left = await turnedTo(-300, 100);
  await still('3-turned-back-and-raised');
  const rightAgain = await turnedTo(300, 0);
  const rested = await turnedTo(0, 0);
  console.log(`view: rest ${plain.slice(0, 16)}, turned ${right.hash.slice(0, 16)} (${right.view.yawDegrees} deg), turned the other way ${left.hash.slice(0, 16)} (${left.view.yawDegrees} deg, ${left.view.pitchDegrees} deg)`);
  check(right.hash !== plain && left.hash !== plain && left.hash !== right.hash, 'a turned view is another picture, and each turn its own');
  check(rightAgain.hash === right.hash, 'the same turn drawn again, after another, gives the same pixels');
  check(rested.hash === plain, 'the drag taken back, the picture is the rest view again, pixel for pixel');
  const script = { fromBars: 11.5, landBars: 12.5, hours: 3, backBars: 14 };
  const handAt = async (bars, set) => app.page.evaluate(async ([a, t, sc]) => {
    window.drawn.setHand(sc);
    await window.drawn.setAddress(a, null, t);
    return { hash: await window.drawn.pixelHash(), worldTime: window.drawn.info().worldTime, hours: window.drawn.hours.read() };
  }, [rainbow, bars, set]);
  const landed = await handAt(12.5, script);
  await still('4-hours-3-on');
  const midway = await handAt(12, script);
  const landedAgain = await handAt(12.5, script);
  const handBack = await handAt(15, script);
  const noHand = await handAt(12.5, null);
  const hoursOn = (a, b) => (Date.parse(a.worldTime) - Date.parse(b.worldTime)) / 3600000;
  console.log(`film's hours: at the cue ${landed.hash.slice(0, 16)}, world time ${hoursOn(landed, noHand)} hours on; midway ${hoursOn(midway, noHand)} hours on; after hand:now ${hoursOn(handBack, noHand)} hours on`);
  check(hoursOn(landed, noHand) === 3 && landed.hours.shownHour - landed.hours.skyHour === 0, "the film's hours land 3 hours on, on the cue's bar, and the sky is there");
  check(hoursOn(midway, noHand) > 0 && hoursOn(midway, noHand) < 3, 'midway the sky is between now and the hour');
  check(landedAgain.hash === landed.hash && landed.hash !== plain, "the film's hours drawn again, after other instants, give the same pixels, and not the picture of now");
  check(hoursOn(handBack, noHand) === 0 && handBack.hours.atNow, 'after hand:now the time shown is now again');
  check(noHand.hash === plain, 'with the script taken away the picture is the one of now, pixel for pixel');
  // The hours an address holds ahead (capture's `ahead`, read once src/app/address.ts knows the name).
  const aheadAt = async (address) => app.page.evaluate(async (a) => {
    window.drawn.setHand(null);
    await window.drawn.setAddress(a, null, 12.5);
    return { hash: await window.drawn.pixelHash(), worldTime: window.drawn.info().worldTime, hours: window.drawn.hours.read(), nowHour: window.drawn.hours.nowHour(), bar: window.drawn.timeBar.read() };
  }, address);
  const ahead = await aheadAt(`${rainbow}&ahead=3`);
  if (hoursOn(ahead, noHand) === 0) console.log("todo the hours an address holds ahead: on this tree src/app/address.ts does not read `ahead` yet, so there is nothing to measure");
  else {
    check(hoursOn(ahead, noHand) === 3 && ahead.hours !== null && ahead.hours.skyHoursFromNow === 3 && !ahead.hours.atNow, '`ahead=3` puts the world 3 hours on and the hours read 3 hours from now');
    check(ahead.hash === landed.hash, "`ahead=3` is the picture the film's hours land on, pixel for pixel");
    const mapNow = await aheadAt('/map?kind=rainbow&size=desktop');
    const mapAhead = await aheadAt('/map?kind=rainbow&size=desktop&ahead=5');
    check(hoursOn(mapAhead, mapNow) === 5 && mapAhead.bar.hoursFromNow === 5 && mapAhead.bar.hourLit === 5 && !mapAhead.bar.playing, "on the Map `ahead=5` puts the time bar's knob 5 hours from NOW, and the world there");
    console.log(`ahead: now ${noHand.hash.slice(0, 16)}, 3 hours ahead ${ahead.hash.slice(0, 16)}; the Map now ${mapNow.hash.slice(0, 16)}, 5 hours ahead ${mapAhead.hash.slice(0, 16)}`);
  }
  // A recorded day (DATA 1.3, kit/spec/DATA.md line 48): where the build serves the day, world time is the instant in its manifest
  // and nothing else. A build that ships no `data/recorded/` (vite.config.ts, NEVER_IN_DIST) has no folder for it: in capture the
  // address is then refused with the line "recorded=<id> did not play in this build ...: the day shown is not the recorded one."
  // (kit/FAULTS.md row 579; src/data/source.ts, `notPlayed`), with `kind` and `time` or without, and the page plays on at the next address.
  const recordedId = REFUSED_ID;
  const manifest = JSON.parse(readFileSync(new URL(`../data/recorded/${recordedId}/manifest.json`, import.meta.url), 'utf8'));
  const recordedAt = async (address) => app.page.evaluate(async (a) => { await window.drawn.setAddress(a, null, 12.5); return window.drawn.info().worldTime; }, address);
  const refusedAt = async (address) => recordedAt(address).then((worldTime) => `not refused: world time ${worldTime}`, (error) => { refusedLoads += 1; return String(error?.message ?? error); });
  const served = await app.page.evaluate((id) => fetch(`data/recorded/${id}/manifest.json`).then((answer) => answer.ok && (answer.headers.get('content-type') ?? '').includes('json'), () => false), recordedId);
  if (served) {
    const recordedPlain = await recordedAt(`/now?recorded=${recordedId}&size=desktop`);
    const recordedKind = await recordedAt(`/now?recorded=${recordedId}&kind=rainbow&time=600&size=desktop`);
    console.log(`recorded day ${recordedId}: served by this build ${served}; world time ${recordedPlain}; the manifest's instant ${manifest.instant}`);
    check(Date.parse(recordedPlain) === Date.parse(manifest.instant), "on a recorded day world time is the instant in the manifest");
    check(recordedKind === recordedPlain, 'and `kind` and `time` do not move it');
  } else {
    const line = `recorded=${recordedId} did not play in this build`;
    const refusedPlain = await refusedAt(`/now?recorded=${recordedId}&size=desktop`);
    const refusedKind = await refusedAt(`/now?recorded=${recordedId}&kind=rainbow&time=600&size=desktop`);
    const after = await recordedAt('/now?kind=rainbow&time=600&size=desktop');
    console.log(`recorded day ${recordedId}: served by this build ${served}; ${refusedPlain.slice(0, 200)}; the next address stands at ${after}`);
    check(refusedPlain.includes(line) && refusedPlain.includes('the day shown is not the recorded one'), 'a recorded day this build does not serve is refused in capture: the address says the day did not play (row 579)');
    check(refusedKind.includes(line) && Number.isFinite(Date.parse(after)), 'and with `kind` and `time` it is refused the same way; the same address with no recorded day then plays');
  }
  // The events of a beat are a function of the time alone, never of the picture's size, so the 34 reads below are drawn
  // small: a desktop draw of the rainbow is 2816x1584 px and this step took 684 s of part 2 on the gate's card (TOOLS,
  // Dec 13, 2026). MEASURED in a lab run the same day, same page: a draw at 352x198 took 5.4 to 5.8 s where the desktop
  // draw took 42 to 61 s, the beat's events were the same at both sizes, and the desktop picture came back with the
  // same pixel hash after the small draws. The last read stands at desktop size again, as the steps after expect.
  const rainbowSmall = '/now?kind=rainbow&size=352x198';
  const eventsAt = async (bars, cues, address = rainbowSmall) => app.page.evaluate(async ([a, t, c]) => {
    window.drawn.setCues(c);
    await window.drawn.setAddress(a, null, t);
    return window.drawn.info().events;
  }, [address, bars, cues]);
  const natural = [];
  for (let beat = 0; beat < 32; beat += 1) for (const one of await eventsAt(beat / 4, null)) if (one.share === 0) natural.push(one.name);
  const count = (name) => natural.filter((one) => one === name).length;
  console.log(`events on the rainbow over one schedule, by the page: gust ${count('gust')}, drip ${count('drip')}, sunbreak ${count('sunbreak')}`);
  check(count('gust') === 2 && count('drip') === 6 && count('sunbreak') === 1, 'on the page the rainbow fires gust 2, drip 6 and sunbreak 1 per schedule, each on a beat');
  const cued = await eventsAt(3.5, [{ name: 'gust', atBars: 3.25, lengthBeats: 6 }]);
  check(cued.length === 1 && cued[0].name === 'gust' && cued[0].by === 'cue' && Math.abs(cued[0].share - 1 / 6) < 1e-9, "the film's cue fires on its bar and the schedule is held off");
  await eventsAt(0, null, rainbow);
  const bowAt = async (bars) => app.page.evaluate(async ([m, t]) => {
    await window.drawn.setMove(m, null, t);
    return window.drawn.info().events;
  }, [{ from: '/now?kind=thunderstorm&size=desktop', to: rainbow, startedAtBars: 3 }, bars]);
  const before = await bowAt(3.25);
  const launch = await bowAt(3.5);
  const landing = await bowAt(3.99);
  const after = await bowAt(4);
  await still('5-bow-on-its-way');
  check(!before.some((one) => one.name === 'bow.shoot') && launch.some((one) => one.name === 'bow.shoot' && one.share === 0) && landing.some((one) => one.name === 'bow.shoot' && one.share > 0.9) && !after.some((one) => one.name === 'bow.shoot'),
    'in the move that brings the rainbow, bow.shoot launches 2 beats before the end and lands on the end');
  check([before, launch, landing].every((list) => list.every((one) => one.by === 'move')), 'and inside the move no event of the schedule starts');
  const timed = await app.page.evaluate(async ([a, sc]) => {
    const t0 = performance.now();
    window.drawn.setHand(sc);
    for (let i = 0; i < 20; i += 1) { window.drawn.view.drag(i * 15, 0); await window.drawn.setAddress(a, null, 11.5 + i / 16); await window.drawn.pixelHash(); }
    const ms = (performance.now() - t0) / 20;
    window.drawn.setHand(null);
    window.drawn.view.drag(0, 0);
    return ms;
  }, [rainbow, script]);
  console.log(`a frame with a turned view, the film's hours and its events (setAddress, with its hash): ${timed.toFixed(1)} ms each over 20`);
  // Reduced motion (MOTION 9.2, D53): every frame of the fade is a blend of exactly two pictures, the held one and the live one.
  const fadeMove = { from: '/now?kind=thunderstorm&size=desktop', to: '/tonight?kind=rainbow&size=desktop', startedAtBars: 3, reducedMotion: true };
  const fadeShots = [];
  const fadeAt = async (share, name) => {
    const read = await app.page.evaluate(async ([m, a]) => {
      const gl = document.querySelector('canvas').getContext('webgl2');
      const bytes = () => { const out = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, out); return out; };
      const bars = m.startedAtBars + a / 4;
      await window.drawn.setMove(m, null, m.startedAtBars);
      const held = bytes();
      await window.drawn.setMove({ ...m, startedAtBars: 0 }, null, bars);
      const live = bytes();
      await window.drawn.setMove(m, null, bars);
      const drawn = bytes();
      const info = window.drawn.info();
      let worst = 0;
      let apart = 0;
      for (let i = 0; i < drawn.length; i += 1) {
        worst = Math.max(worst, Math.abs(drawn[i] - (held[i] * (1 - a) + live[i] * a)));
        apart = Math.max(apart, Math.abs(held[i] - live[i]));
      }
      return { worst, apart, hash: await window.drawn.pixelHash(), move: info.move, camera: info.world?.camera ?? null };
    }, [fadeMove, share]);
    const file = join(work, `fade-${name}.png`);
    await app.page.screenshot({ path: file });
    fadeShots.push(file);
    return read;
  };
  const fades = [];
  for (const share of [0, 0.25, 0.5, 0.75]) fades.push({ share, ...(await fadeAt(share, String(share * 100).padStart(3, '0'))) });
  const fadeEnd = await app.page.evaluate(async (m) => { await window.drawn.setMove(m, null, m.startedAtBars + 0.25); return window.drawn.pixelHash(); }, fadeMove);
  const fadeEndShot = join(work, 'fade-100.png');
  await app.page.screenshot({ path: fadeEndShot });
  fadeShots.push(fadeEndShot);
  const fadeAgain = await fadeAt(0.5, '050-again');
  fadeShots.pop();
  console.log(`reduced motion, the fade from Now to Tonight: ${fades.map((one) => `share ${one.share} ${one.hash.slice(0, 8)} off the blend by ${one.worst.toFixed(2)} of 255`).join('; ')}; the two pictures differ by up to ${fades[0].apart} of 255`);
  check(fades.every((one) => one.worst <= 1) && fades[0].apart > 32, 'under reduced motion every frame of a move is a blend of exactly two pictures, the held one and the live one, to within one level of 255');
  check(fades.every((one) => one.move !== null && one.move.name === 'reduced-fade') && new Set(fades.map((one) => one.hash)).size === fades.length, 'and the fade is the 1-beat fade of the table, a new picture at each quarter');
  check(fadeAgain.hash === fades[2].hash && fadeEnd !== fades[3].hash, 'the half of the fade drawn again, after the others, gives the same pixels');
  const fadeLook = join(folder, 'Weather App - Reduced motion fade Now to Tonight - five instants - desktop 1200.jpg');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...fadeShots.flatMap((file) => ['-i', file]), '-filter_complex', `hstack=inputs=${fadeShots.length},scale=2000:-2:flags=lanczos`, '-q:v', '3', fadeLook]);
  console.log(`${fadeLook}: ${Math.round(statSync(fadeLook).size / 1000)} kB`);
  const drawnLook = join(folder, 'Weather App - Drawn camera and hours - five instants - desktop 1200.jpg');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...shots.flatMap((file) => ['-i', file]), '-filter_complex', `hstack=inputs=${shots.length},scale=2000:-2:flags=lanczos`, '-q:v', '3', drawnLook]);
  console.log(`${drawnLook}: ${Math.round(statSync(drawnLook).size / 1000)} kB`);
  // Row 579 (the lead's D1292): the refusal of a recorded day this build does not serve is thrown in the page too. The check
  // holds by text and by count: every page error is the refusal line of the id this script asked, and there are no more of
  // them than the loads it was refused. Any other page error is red as before.
  const refusalLine = `recorded=${REFUSED_ID} did not play in this build`;
  const unasked = app.errors.filter((one) => !(String(one).includes(refusalLine) && String(one).includes('the day shown is not the recorded one')));
  const refusals = app.errors.length - unasked.length;
  for (const one of app.errors) console.log(`page error: ${String(one).slice(0, 400)}`);
  check(unasked.length === 0 && refusals <= refusedLoads, `the page threw nothing but one refusal line for each recorded day it was refused (${refusals} refusal lines for ${refusedLoads} refused loads; other page errors ${unasked.length}: ${unasked.join('; ').slice(0, 600)})`);
  check(app.outside.length === 0, 'nothing was called outside the page');
  await app.close();
  if (moves) writeRecord();
});

// The start, the middle and the end are part 1's pictures: parts 2 and 3 leave the look as it stands.
if (PART === null || PART === '1') {
  const look = join(folder, 'Weather App - Move start middle end - desktop 1200.jpg');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(work, 'start.png'), '-i', join(work, 'middle.png'), '-i', join(work, 'end.png'),
    '-filter_complex', 'hstack=inputs=3,scale=1200:-2:flags=lanczos', '-q:v', '3', look]);
  console.log(`${look}: ${Math.round(statSync(look).size / 1000)} kB`);
}
console.log(`motion-move, ${PART === null ? 'the whole' : `part ${PART} of 3`}: ${lines} check lines, ${failures.length} failed, in ${sinceS()} s`);
if (failures.length > 0) { console.error(`${failures.length} failed`); process.exit(1); }
