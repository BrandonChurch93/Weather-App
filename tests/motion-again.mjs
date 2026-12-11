// A frame is a function of its own words (kit/PROGRESS.md Q39): one frame of the portfolio loop, drawn after two different
// frames, must be one picture. Loop frame 52 (inside the loop's rainbow to thunderstorm change) is drawn after the loop's
// last frame and again after frame 0, three times each way; the words handed (`readout('objects')`, `readout('frame')`,
// `readout('events')`, `readout('move')`, `info()`) are read beside the renderer's pixels (`pixelHash`), and every word
// that differs between the two draws is printed with its two values.
//
// Run alone, after a build:  npm run -s build && node tests/motion-again.mjs
// One page, thirteen draws (frame 0; then three times: the last frame, the frame read, frame 0, the frame read), 20 to
// 27 s a draw on the build of Dec 10, 2026. The time is printed by step. Exit 0: one picture; 1: two; 3: a hang.
// The limit is a guard against a hang and no expectation of a picture (the lead's ruling of 8:11 PM MT, Dec 10, 2026:
// the 5 minutes over the whole run that stood here cut an honest run at its thirteenth draw, every hash equal): it is a
// draw's, set anew at each draw's start (tools/lib/step-guard.mjs), with a longer one for the page's opening. The run
// prints the limits it used in its count line.
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { stepGuard } from '../tools/lib/step-guard.mjs';

/** A single draw over this is a hang. */
const DRAW_LIMIT_SECONDS = 90;
/** The browser, the server and the page's first load, before any draw is asked. */
const OPEN_LIMIT_SECONDS = 180;
/** The loop's frame read: a sixteenth of the loop before its first quarter, inside the first change of kind. */
const frameRead = (frames) => Math.round(frames / 4) - Math.round(frames / 32);
/** Counters that grow with every draw and reach no pixel. */
const COUNTERS = ['.info.framesDrawn', '.info.world.pipeline.programs', '.info.world.pipeline.made'];
/** The most differing words printed. */
const WORDS_PRINTED = 40;

const config = readJson('config/showcase.json');
const began = Date.now();
const lap = (text) => console.log(`[${((Date.now() - began) / 1000).toFixed(1)} s] ${text}`);
const guard = stepGuard({ seconds: DRAW_LIMIT_SECONDS, over: (line) => { console.log(`[${((Date.now() - began) / 1000).toFixed(1)} s] ${line}`); process.exit(3); } });
const differing = (a, b, path, out) => {
  if (JSON.stringify(a) === JSON.stringify(b)) return;
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) differing(a[key], b[key], `${path}.${a[key]?.id ?? b[key]?.id ?? key}`, out);
  } else if (!COUNTERS.includes(path)) out.push(`${path}: ${JSON.stringify(a)} | ${JSON.stringify(b)}`);
};

let failed = 0;
let checks = 0;
const check = (ok, text) => { checks += 1; if (!ok) failed += 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${text} [${((Date.now() - began) / 1000).toFixed(1)} s]`); };
guard.step('the browser and the page open', OPEN_LIMIT_SECONDS);
await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, formatFor(config, 'desktop'));
  let draws = 0;
  const read = (n) => { draws += 1; guard.step(`draw ${draws}, loop frame ${n}`); return draw(n); };
  const draw = (n) => app.page.evaluate(async (frame) => {
    const at = await window.drawn.loopFrame(frame);
    const info = window.drawn.info();
    const safe = (name, time) => { try { return window.drawn.readout(name, time); } catch (error) { return String(error); } };
    const objects = safe('objects', 0);
    return {
      at, hash: (await window.drawn.pixelHash()).slice(0, 16),
      words: { info, objects, frame: safe('frame', 0), events: safe('events', info.motionTime), move: safe('move', info.motionTime) },
      parts: Array.isArray(objects) ? [...new Set(objects.map((one) => one.part))].join(', ') : String(objects),
    };
  }, n);
  const say = (label, one) => lap(`${label}: frame ${one.at.frame}, pixels ${one.hash}, the pipeline made for ${one.words.info.world?.pipeline?.format ?? 'unknown'}`);
  const start = await read(0); say('frame 0', start);
  const frames = start.at.frames;
  const n = frameRead(frames);
  const afterLast = [];
  const afterStart = [];
  for (let turn = 0; turn < 3; turn += 1) {
    say('the last frame', await read(frames - 1));
    afterLast.push(await read(n)); say('  then the frame read', afterLast[turn]);
    if (turn === 0) lap(`the parts handed on frame ${n}: ${afterLast[0].parts}`);
    say('frame 0', await read(0));
    afterStart.push(await read(n)); say('  then the frame read', afterStart[turn]);
  }
  const words = [];
  differing(afterLast[0].words, afterStart[0].words, '', words);
  console.log(`frame ${n} after the last frame ${afterLast.map((one) => one.hash).join(' ')}; after frame 0 ${afterStart.map((one) => one.hash).join(' ')}`);
  console.log(`${words.length} words differ between the two draws${words.length ? ':' : ''}`);
  for (const line of words.slice(0, WORDS_PRINTED)) console.log(`   ${line}`);
  guard.step('the page closes', OPEN_LIMIT_SECONDS);
  check(new Set(afterLast.map((one) => one.hash)).size === 1 && new Set(afterStart.map((one) => one.hash)).size === 1, 'drawn after the same frame, the frame is the same picture three times out of three');
  check(afterLast[0].hash === afterStart[0].hash, `loop frame ${n} is one picture whatever was drawn before it (Q39)`);
  check(words.length === 0, 'and no word of the frame, the objects, the events, the move or the world differs between the two draws');
  check(app.errors.length === 0, `the page threw nothing (${app.errors.join('; ')})`);
  await app.close();
});
guard.end();
console.log(`motion-again: ${checks} check lines, ${failed} failed, in ${((Date.now() - began) / 1000).toFixed(1)} s; ${guard.line()}`);
console.log(failed === 0 ? 'PASSED' : `${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
