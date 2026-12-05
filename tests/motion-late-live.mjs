// node tests/motion-late-live.mjs
// Values that land late on the live page (kit/PROGRESS.md O20, ruling D222; src/motion/late.ts), with the browser's
// time stepped by hand. The values of the state gone to are held back on the wire by this script, the move starts
// at once, and they are let through inside it. Proved on the renderer's own pixels:
// - the move does not wait: it runs while the values are missing;
// - on the frames after the values are on hand and before the next beat nothing of them is drawn: each is, byte
//   for byte, the frame of a twin page whose values never come;
// - they are taken up on a whole beat of the page's clock, and on the frames about that beat, one sixtieth of a
//   second apart, no frame moves more than the frames before it did (nothing steps in inside one frame);
// - when the arrival is done the picture is, byte for byte, the picture of a page that had its values in time.
// The same under the device's reduced motion, where the arrival is the 1-beat fade.
// A small frame on purpose: a frame of the world costs seconds at full size here.
import { withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { GATE_OFF, steps } from './motion-steps.mjs';

const config = readJson('config/showcase.json');
/** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
const LIMIT_MINUTES = 12;
const { failures, check, lap } = steps(LIMIT_MINUTES);
const BEAT_MS = config.motion.liveBeatSeconds * 1000;
/** The steps of the browser's time: a quarter of a beat, and one frame of a 60 Hz screen. */
const STEP_MS = BEAT_MS / 4;
const FRAME_MS = 1000 / 60;
const BEATS_PER_BAR = 4;
const VIEWPORT = { width: 704, height: 396 };
/** The opening of a first visit is 2 bars (kit/spec/MOTION.md, 9.3); the page is stepped past it by this many beats before anything is asked of it. */
const PAST_OPENING_BEATS = 10;
/** Steps of a quarter beat the move runs with its values missing, after the frame the change lands on. */
const MISSING_STEPS = 2;
/** Beats from the change to the last frame read: the kind's move (4, lengthened by up to 1) and the arrival (taken up within 2, then 2, or 4 where the kind changes with the values). */
const TO_THE_END_BEATS = 9;
/** A frame about the beat may move this many times what the frames before the beat moved, and no more. Not a kit number: this test's own measure of "does not step". */
const STEP_TIMES = 2;
/** The most seconds of the machine's own time the page is waited on for values let through. */
const DATA_WAIT_SECONDS = 30;

const FROM = '/now?kind=rainbow';
const TO = '/now?kind=thunderstorm';
/**
 * The files of the state gone to, as the page asks for them: the build ships every data file as a piece of its own under
 * `assets/` and asks for it when a state first needs it (src/data/shipped.ts), and nothing else is asked for late. So every
 * ask under `assets/` after the change is an ask for the values of the state gone to.
 */
const HELD = '**/assets/**';

async function openLive(browser, origin, address, reduced) {
  const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = await context.newPage();
  await page.clock.install({ time: new Date('2026-12-04T19:00:00Z') });
  await page.clock.pauseAt(new Date('2026-12-04T19:00:01Z'));
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  // The wire: while `held` is set every ask for the files of the state gone to waits; `release` lets them all through.
  let held = false;
  let asked = 0;
  const waiting = [];
  await page.route(HELD, async (route) => {
    if (held) {
      asked += 1;
      await new Promise((done) => waiting.push(done));
    }
    await route.continue();
  });
  await page.goto(`${origin}/?${GATE_OFF}#${address}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
  await page.evaluate(() => window.drawn.ready);
  const read = () => page.evaluate(async () => {
    const gl = document.querySelector('canvas').getContext('webgl2');
    const out = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, out);
    const before = window.__before ?? null;
    let moved = 0;
    let changed = 0;
    if (before) {
      for (let i = 0; i < out.length; i += 4) {
        const d = Math.abs(out[i] - before[i]) + Math.abs(out[i + 1] - before[i + 1]) + Math.abs(out[i + 2] - before[i + 2]);
        moved += d;
        if (d > 0) changed += 1;
      }
    }
    window.__before = out;
    const info = window.drawn.info();
    const data = window.drawn.readout('data', 0);
    return {
      bars: info.motionTime, move: info.move, opening: info.opening !== null, address: info.address, pixels: out.length / 4,
      hash: await window.drawn.pixelHash(), moved: before ? moved / (out.length / 4) / 3 : null, changed: before ? changed : null, onHand: data.onHand, late: data.late,
    };
  });
  const step = async (ms) => {
    await page.clock.fastForward(ms);
    return read();
  };
  const onHand = async () => {
    const began = Date.now();
    for (;;) {
      const data = await page.evaluate(() => window.drawn.readout('data', 0));
      if (data.onHand) return Date.now() - began;
      if (Date.now() - began > DATA_WAIT_SECONDS * 1000) throw new Error(`the values of ${data.address} are not on hand after ${DATA_WAIT_SECONDS} s`);
      await new Promise((done) => setTimeout(done, 50));
    }
  };
  return {
    page, errors, step, onHand,
    hold: () => { held = true; },
    release: () => { held = false; for (const done of waiting.splice(0)) done(); },
    asked: () => asked,
    go: (hash) => page.evaluate((to) => { window.location.hash = to; }, hash),
    close: () => context.close(),
  };
}

/**
 * One run. `way`:
 * - `late`: the values are held back, the move runs two steps without them, they are let through, and the page is stepped to the beat they are taken up on, frame by frame about it;
 * - `never`: the same steps, the values never let through (the twin of the frames before the beat);
 * - `in-time`: the page opens on the state gone to, so its values are on hand, goes away and comes back with the same steps (the twin of the end).
 * `plan`: the ms of every step after the change, as the late run made them, for the twins to repeat.
 */
async function run(browser, origin, { way, reduced, plan = null }) {
  const app = await openLive(browser, origin, way === 'in-time' ? TO : FROM, reduced);
  const out = [];
  const take = async (label, ms) => { const one = { label, ms, ...(await app.step(ms)) }; out.push(one); return one; };
  // Two frames one frame apart (the live opening counts from the second frame drawn), then past the opening beat by beat.
  await take('open 1', FRAME_MS);
  await take('open 2', FRAME_MS);
  if (way === 'in-time') {
    await app.onHand();
    await app.go(`#${FROM}`);
  }
  for (let beat = 0; beat < PAST_OPENING_BEATS; beat += 1) {
    await take(`rest ${beat}`, BEAT_MS);
    await app.onHand();
  }
  const rest = out[out.length - 1];
  if (way !== 'in-time') app.hold();
  await app.go(`#${TO}`);
  const made = [];
  const next = async (label, ms) => { made.push(ms); return take(label, ms); };
  if (plan) {
    // A twin: the late run's own steps, one for one.
    if (way === 'in-time') await app.onHand();
    for (let i = 0; i < plan.length; i += 1) await take(`go +${i}`, plan[i]);
  } else {
    await next('go +0', STEP_MS);
    for (let i = 1; i <= MISSING_STEPS; i += 1) await next(`missing ${i}`, STEP_MS);
    app.release();
    const waitedMs = await app.onHand();
    lap(`the values let through are on hand after ${waitedMs} ms of the machine's time (${app.asked()} asks held)`);
    // The frame that meets them: it names the beat.
    const met = await next('met', FRAME_MS);
    const takenAtBars = met.late.takenAtBars;
    if (takenAtBars !== null) {
      const toBeatMs = (takenAtBars - met.bars) * BEATS_PER_BAR * BEAT_MS;
      // To three frames before the beat, then frame by frame to three frames after it.
      const lead = toBeatMs - 3 * FRAME_MS;
      if (lead > FRAME_MS) await next('to the beat', lead);
      const frames = Math.round((takenAtBars - out[out.length - 1].bars) * BEATS_PER_BAR * BEAT_MS / FRAME_MS);
      for (let i = frames - 1; i >= 0; i -= 1) await next(i === 0 ? 'beat' : `beat -${i}`, FRAME_MS);
      for (let i = 1; i <= 3; i += 1) await next(`beat +${i}`, FRAME_MS);
    }
    // On to the end by quarter beats, landing on a whole beat.
    const end = out.find((one) => one.label === 'go +0').bars - STEP_MS / BEAT_MS / BEATS_PER_BAR + TO_THE_END_BEATS / BEATS_PER_BAR;
    const leftMs = (end - out[out.length - 1].bars) * BEATS_PER_BAR * BEAT_MS;
    const quarters = Math.floor(leftMs / STEP_MS);
    if (leftMs - quarters * STEP_MS > 1e-6) await next('on', leftMs - quarters * STEP_MS);
    for (let i = 0; i < quarters; i += 1) await next(i === quarters - 1 ? 'end' : `on ${i + 1}`, STEP_MS);
  }
  const errors = [...app.errors];
  const asked = app.asked();
  await app.close();
  return { steps: out, rest, made, errors, asked };
}

const line = (one) => `     ${one.label.padEnd(12)} bars ${one.bars.toFixed(4)}  move ${one.move ? `${one.move.name} ${one.move.share.toFixed(3)}` : 'none'}  moved ${one.moved === null ? '-' : one.moved.toFixed(3)}  changed ${one.changed ?? '-'}  on hand ${one.onHand}  late ${one.late.late} taken ${one.late.taken} at ${one.late.takenAtBars ?? '-'} share ${one.late.share.toFixed(2)}  ${one.hash.slice(0, 12)}`;
const named = (list, label) => list.find((one) => one.label === label);

async function prove(browser, origin, reduced) {
  const tag = reduced ? 'reduced motion' : 'full motion';
  const late = await run(browser, origin, { way: 'late', reduced });
  lap(`${tag}: the late page, ${late.steps.length} steps at ${VIEWPORT.width}x${VIEWPORT.height}`);
  const never = await run(browser, origin, { way: 'never', reduced, plan: late.made });
  lap(`${tag}: the twin whose values never come`);
  const inTime = await run(browser, origin, { way: 'in-time', reduced, plan: late.made });
  lap(`${tag}: the twin whose values were there in time`);
  console.log(`     ${tag}, the late page from the change:`);
  for (const one of late.steps.slice(late.steps.indexOf(late.rest))) console.log(line(one));

  check(!late.rest.opening && late.rest.move === null && late.rest.onHand, `${tag}: before the change the page stands past its opening with no move, its values on hand (bar ${late.rest.bars})`);
  const missing = late.steps.filter((one) => one.label === 'go +0' || one.label.startsWith('missing'));
  const moveName = reduced ? 'reduced-fade' : 'kind-to-kind';
  const ran = missing.filter((one) => one.label !== 'go +0');
  check(missing.every((one) => !one.onHand && one.late.late && !one.late.taken) && ran.every((one) => one.move && one.move.name === moveName && one.move.share > 0), `${tag}: the move does not wait: ${ran.map((one) => `${one.move ? `${one.move.name} ${one.move.share.toFixed(3)}` : 'no move'}`).join(', ')} with the values missing (${late.asked} asks on the wire)`);
  const met = named(late.steps, 'met');
  const beat = named(late.steps, 'beat');
  check(met && met.onHand && met.late.late && met.late.takenAtBars !== null, `${tag}: the frame that meets the values names their beat: bar ${met?.late.takenAtBars}`);
  if (!met || met.late.takenAtBars === null || !beat) return;
  const taken = met.late.takenAtBars;
  check(Math.abs(taken * BEATS_PER_BAR - Math.round(taken * BEATS_PER_BAR)) < 1e-9 && taken >= met.bars && taken - met.bars <= 1 / BEATS_PER_BAR + 1e-9, `${tag}: it is a whole beat of the page's clock, the next after they came (beat ${(taken * BEATS_PER_BAR).toFixed(6)}; they came on bar ${met.bars.toFixed(4)}, ${((taken - met.bars) * BEATS_PER_BAR).toFixed(3)} beats before it)`);
  check(Math.abs(beat.bars - taken) < 1e-9, `${tag}: a frame is read on the beat itself (bar ${beat.bars.toFixed(6)})`);

  // Before the beat: nothing of the values is drawn.
  const from = late.steps.indexOf(met);
  const to = late.steps.indexOf(beat);
  const before = late.steps.slice(from, to);
  const unlike = before.filter((one) => one.hash !== never.steps[late.steps.indexOf(one)].hash);
  check(before.length > 0 && unlike.length === 0 && before.every((one) => !one.late.taken), `${tag}: on the ${before.length} frames between their coming and the beat nothing of them is drawn: each is the frame of the page whose values never come, byte for byte${unlike.length > 0 ? `; unlike at ${unlike.map((one) => one.label).join(', ')}` : ''}`);
  const beatTwin = never.steps[to];
  console.log(`     ${tag}: on the beat itself ${beat.hash === beatTwin.hash ? 'the frame is still the twin\'s' : 'the frame differs from the twin\'s'} (${beat.hash.slice(0, 12)}, twin ${beatTwin.hash.slice(0, 12)})`);

  // About the beat: no frame steps.
  const lead = late.steps.slice(Math.max(from + 1, to - 2), to).filter((one) => Math.abs(one.ms - FRAME_MS) < 1e-6);
  const about = late.steps.slice(to, to + 4);
  const calm = Math.max(...lead.map((one) => one.moved));
  const worst = about.reduce((a, b) => (b.moved > a.moved ? b : a));
  const twinWorst = Math.max(...never.steps.slice(to, to + 4).map((one) => one.moved));
  check(lead.length > 0 && about.every((one) => one.late.taken) && worst.moved <= STEP_TIMES * Math.max(calm, twinWorst), `${tag}: about the beat no frame steps: the frames before it move ${lead.map((one) => one.moved.toFixed(3)).join(', ')} of 255 a pixel, the beat and the three after it ${about.map((one) => one.moved.toFixed(3)).join(', ')} (${about.map((one) => one.changed).join(', ')} of ${beat.pixels} px changed); the twin with no values, the same frames, ${never.steps.slice(to, to + 4).map((one) => one.moved.toFixed(3)).join(', ')}; allowed ${STEP_TIMES} times the calmer`);
  const shares = about.map((one) => one.late.share);
  check(shares[0] === 0 && shares.every((share, i) => i === 0 || share > shares[i - 1]), `${tag}: the numbers' share rises from 0 on the beat: ${shares.map((n) => n.toFixed(3)).join(', ')}`);

  // The arrival seen: the page leaves its twin, and ends as the page that had its values in time.
  const after = late.steps.slice(to + 1).filter((one) => one.hash !== never.steps[late.steps.indexOf(one)].hash).length;
  check(after > 0, `${tag}: after the beat the values are drawn: ${after} of ${late.steps.length - to - 1} frames differ from the page whose values never come`);
  const end = late.steps[late.steps.length - 1];
  const twinEnd = inTime.steps[inTime.steps.length - 1];
  check(end.move === null && end.late.taken && end.late.share === 1 && Math.abs(end.bars - twinEnd.bars) < 1e-9, `${tag}: at the last frame the move and the arrival are done (bar ${end.bars.toFixed(4)}, the twin's bar ${twinEnd.bars.toFixed(4)})`);
  check(end.hash === twinEnd.hash, `${tag}: and the picture is the picture of the page whose values were there in time, byte for byte (${end.hash.slice(0, 12)}, twin ${twinEnd.hash.slice(0, 12)})`);
  const twinLate = inTime.steps.slice(-late.made.length).filter((one) => one.late.late).length;
  check(twinLate === 0, `${tag}: the page whose values were there in time is never late (${twinLate} frames say late)`);
  const errors = [...late.errors, ...never.errors, ...inTime.errors];
  check(errors.length === 0, `${tag}: no page errors (${errors.length})${errors.length > 0 ? `: ${errors[0]}` : ''}`);
}

await withApp(async ({ browser, origin }) => {
  await prove(browser, origin, false);
  await prove(browser, origin, true);
});

console.log(failures.length === 0 ? 'motion late live: pass' : `motion late live: ${failures.length} FAIL`);
process.exit(failures.length === 0 ? 0 : 1);
