// node tests/motion-move.mjs [--from /now?kind=rainbow] [--to /now?kind=thunderstorm]
// The pixel proof of a move (MOTION 9, law M11), on the built app in capture:
// one instant of one move drawn twice gives the same pixels, whatever was drawn between;
// the end of the move is the arrived address drawn alone; through a size move the frame follows.
// Saves the start, the middle and the end side by side under out/looks/motion/.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';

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
const folder = 'out/looks/motion';
const work = 'out/work/motion';
mkdirSync(folder, { recursive: true });
mkdirSync(work, { recursive: true });
const failures = [];
const check = (ok, text) => { if (!ok) failures.push(text); console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); };

await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, format);
  const draw = (move, bars) => app.page.evaluate(async ([m, t]) => {
    await window.drawn.setMove(m, null, t);
    return { hash: await window.drawn.pixelHash(), info: window.drawn.info(), move: window.drawn.readout('move', t) };
  }, [move, bars]);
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
  // The ends are the two addresses drawn alone at the same times.
  const alone = async (address, bars) => app.page.evaluate(async ([a, t]) => {
    await window.drawn.setAddress(a, null, t);
    return window.drawn.pixelHash();
  }, [address, bars]);
  check((await alone(to, instants.end)) === hashes.end, 'the end of the move is the arrived address drawn alone');
  check((await alone(from, instants.start)) === hashes.start, 'the start of the move is the left address drawn alone');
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
    check((await alone(one.move.to, at[5])) === firstPass[5] && firstPass[5] !== firstPass[4], `the film's ${one.name}: after its end it is the arrived address drawn alone at that later time, and the weather has moved on`);
    check((await alone(one.move.to, at[4])) === firstPass[4], `the film's ${one.name}: its end is the arrived address drawn alone`);
    check((await alone(one.move.from, at[0])) === firstPass[0], `the film's ${one.name}: its start is the left address drawn alone`);
    film[one.name] = { move: one.move, at, hashes: firstPass };
    console.log(`${one.name}: ${firstPass.map((hash) => hash.slice(0, 8)).join(' ')}`);
  }
  // The portfolio loop (kit/01-BRIEF.md, The card) through the runtime's `loopFrame`: a ring.
  const loopOf = (n) => app.page.evaluate(async (frame) => {
    const at = await window.drawn.loopFrame(frame);
    return { at, hash: await window.drawn.pixelHash(), move: window.drawn.info().move };
  }, n);
  const loopStart = await loopOf(0);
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
  check(app.errors.length === 0, `the page threw nothing (${app.errors.join('; ')})`);
  check(app.outside.length === 0, 'nothing was called outside the page');
  await app.close();
  writeFileSync(join(work, 'record.json'), JSON.stringify({ from, to, startedAtBars: STARTED_AT_BARS, lengthBars, instants, hashes, sizes, move: named, film }, null, 2));
});

const look = join(folder, 'Weather App - Move start middle end - desktop 1200.jpg');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(work, 'start.png'), '-i', join(work, 'middle.png'), '-i', join(work, 'end.png'),
  '-filter_complex', 'hstack=inputs=3,scale=1200:-2:flags=lanczos', '-q:v', '3', look]);
console.log(`${look}: ${Math.round(statSync(look).size / 1000)} kB`);
if (failures.length > 0) { console.error(`${failures.length} failed`); process.exit(1); }
