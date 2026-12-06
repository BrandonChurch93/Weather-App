// node tests/motion-reduced-live.mjs
// Reduced motion on the live page, under the device's own setting (the browser's
// `prefers-reduced-motion: reduce`), with the browser's time stepped by hand:
// a change of state is the 1-beat fade of D53 (kit/spec/MOTION.md, 9.2), and a
// second change inside the beat of the first holds the picture the eye was on.
// The proof of the second: on the frame the second change lands, the picture is
// byte for byte the first fade's own frame at that bar, drawn on a twin page
// that makes only the first change.
// A small frame on purpose: a frame of the world costs seconds at full size here.
import { withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { dataOnHand, GATE_OFF, ownHostHeld, ownHostOnly, steps } from './motion-steps.mjs';

const config = readJson('config/showcase.json');
/** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
const LIMIT_MINUTES = 6;
const { failures, check } = steps(LIMIT_MINUTES);
const BEAT_MS = config.motion.liveBeatSeconds * 1000;
/** One step of the browser's time: a quarter of a beat. */
const STEP_MS = BEAT_MS / 4;
const VIEWPORT = { width: 704, height: 396 };
const began = Date.now();
const lap = (text) => console.log(`     [${((Date.now() - began) / 1000).toFixed(1)} s] ${text}`);

async function openLive(browser, origin, address, reduced) {
  const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = await context.newPage();
  await ownHostOnly(page, origin);
  await page.clock.install({ time: new Date('2026-12-04T19:00:00Z') });
  await page.clock.pauseAt(new Date('2026-12-04T19:00:01Z'));
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`${origin}/?${GATE_OFF}#${address}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
  await page.evaluate(() => window.drawn.ready);
  /** One step: the picture's hash, its mean byte, and its mean distance from the step before. */
  const step = async (ms = STEP_MS) => {
    await page.clock.fastForward(ms);
    const read = await drawnNow();
    // The values of the state the page is going to are on hand before the next step (tests/motion-steps.mjs).
    await dataOnHand(page);
    return read;
  };
  const drawnNow = () => page.evaluate(async () => {
      const gl = document.querySelector('canvas').getContext('webgl2');
      const out = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, out);
      const before = window.__before ?? null;
      let sum = 0;
      let moved = 0;
      for (let i = 0; i < out.length; i += 1) {
        sum += out[i];
        if (before) moved += Math.abs(out[i] - before[i]);
      }
      window.__before = out;
      const info = window.drawn.info();
      return {
        bars: info.motionTime, move: info.move, address: info.address, frames: info.framesDrawn, pixels: `${gl.drawingBufferWidth}x${gl.drawingBufferHeight}`,
        hash: await window.drawn.pixelHash(), mean: sum / out.length, moved: before ? moved / out.length : null,
      };
    });
  const go = (hash) => page.evaluate((to) => { window.location.hash = to; }, hash);
  const reducedSeen = () => page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  return { page, errors, step, go, reducedSeen, close: () => context.close() };
}

const FROM = '/now?kind=rainbow';
// Every address keeps a kind, so the page stays on Showcase data and asks no host but its own (`ownHostOnly`,
// tests/motion-steps.mjs): `#/tonight` alone falls to live data and asks the weather's hosts in the machine's own time.
const FIRST = '#/tonight?kind=rainbow';
const SECOND = '#/now?kind=thunderstorm';

/** The run: two steps at rest, the first change (when given), three steps, then the second change (when given) and steps to the end. */
async function run(browser, origin, { first = true, second = false }) {
  const app = await openLive(browser, origin, FROM, true);
  const steps = [];
  const take = async (label) => { const one = { label, ...(await app.step()) }; steps.push(one); return one; };
  const seen = await app.reducedSeen();
  await take('rest 1');
  await take('rest 2');
  if (first) await app.go(FIRST);
  // The first change lands on the next frame, the fade's first.
  await take('first +0');
  if (first) {
    await take('first +1');
    await take('first +2');
    if (second) await app.go(SECOND);
    // The second change lands on this frame, inside the first fade.
    await take(second ? 'second +0' : 'first +3');
    for (const label of second ? ['second +1', 'second +2', 'second +3', 'second +4', 'second +5', 'second +6'] : ['first +4', 'first +5']) await take(label);
  }
  const errors = [...app.errors];
  await app.close();
  return { steps, seen, errors };
}

await withApp(async ({ browser, origin }) => {
  const none = await run(browser, origin, { first: false });
  lap(`a page with no change: ${none.steps.length} steps at ${none.steps[0].pixels} px`);
  const twin = await run(browser, origin, { second: false });
  lap(`the twin page, one change: ${twin.steps.length} steps`);
  const both = await run(browser, origin, { second: true });
  lap(`the page with two changes: ${both.steps.length} steps`);
  const again = await run(browser, origin, { second: true });
  lap('the page with two changes, a second time');

  check(twin.seen && both.seen, 'the page reads the device\'s setting: `prefers-reduced-motion: reduce` matches');
  const named = (list, label) => list.find((one) => one.label === label);
  const line = (one) => `     ${one.label.padEnd(10)} bars ${one.bars.toFixed(4)}  move ${one.move ? `${one.move.name} ${one.move.share.toFixed(2)} to ${one.move.to}` : 'none'}  mean ${one.mean.toFixed(2)}  moved ${one.moved === null ? '-' : one.moved.toFixed(2)}  ${one.hash.slice(0, 12)}`;
  console.log('     the twin, one change:');
  for (const one of twin.steps) console.log(line(one));
  console.log('     two changes:');
  for (const one of both.steps) console.log(line(one));

  // The first fade, alone, is the fade of D53.
  const firstMoves = ['first +1', 'first +2', 'first +3'].map((label) => named(twin.steps, label).move);
  check(firstMoves.every((move) => move && move.name === 'reduced-fade'), `under the device's setting the change is the fade: ${firstMoves.map((move) => (move ? `${move.name} ${move.share.toFixed(2)}` : 'none')).join(', ')}`);
  check(named(twin.steps, 'first +0').hash === named(none.steps, 'first +0').hash, `the frame the fade starts on is the held picture, the old state's own frame at that bar, byte for byte (${named(twin.steps, 'first +0').hash.slice(0, 12)}; a page with no change ${named(none.steps, 'first +0').hash.slice(0, 12)})`);

  // Up to the second change the two pages are one.
  const sameUntil = ['rest 1', 'rest 2', 'first +0', 'first +1', 'first +2'].every((label) => named(twin.steps, label).hash === named(both.steps, label).hash);
  check(sameUntil, 'up to the second change the two pages draw the same pixels, step for step');

  // The heart: the second change's own frame is the first fade's frame at that bar, byte for byte.
  const landed = named(both.steps, 'second +0');
  const would = named(twin.steps, 'first +3');
  check(landed.bars === would.bars && would.move !== null && would.move.share > 0 && would.move.share < 1, `the second change lands on bar ${landed.bars.toFixed(4)}, at ${would.move ? would.move.share.toFixed(2) : 'no share'} of the first fade`);
  check(landed.hash === would.hash, `on the frame the second change lands the picture is the first fade's own at that bar, byte for byte (${landed.hash.slice(0, 12)}, twin ${would.hash.slice(0, 12)}): nothing steps`);
  check(landed.hash !== named(both.steps, 'first +0').hash, 'and it is not the first state\'s picture come back');
  check(landed.move && landed.move.name === 'reduced-fade' && landed.move.share === 0 && /thunderstorm/.test(landed.move.to), `that frame is the second fade's first: ${landed.move ? `${landed.move.name} ${landed.move.share} to ${landed.move.to}` : 'no move'}`);
  const shares = both.steps.filter((one) => one.label.startsWith('second') && one.move).map((one) => one.move.share);
  check(shares.every((share, i) => i === 0 || share > shares[i - 1]), `the second fade runs on with the first's end underneath it: shares ${shares.map((n) => n.toFixed(2)).join(', ')}`);
  const last = both.steps[both.steps.length - 1];
  check(last.move === null && /thunderstorm/.test(last.address), `at the last step the page stands at ${last.address} with no move`);
  const unlike = both.steps.filter((one, i) => one.hash !== again.steps[i].hash).map((one) => `${one.label} (${one.hash.slice(0, 12)}, again ${again.steps[both.steps.indexOf(one)].hash.slice(0, 12)})`);
  check(unlike.length === 0, `the same run on a fresh page gives the same pixels, step for step${unlike.length > 0 ? `; unlike at ${unlike.join(', ')}` : ''}`);
  const errors = [...none.errors, ...twin.errors, ...both.errors, ...again.errors];
  check(errors.length === 0, `no page errors (${errors.length})${errors.length > 0 ? `: ${errors[0]}` : ''}`);
});

{ const held = ownHostHeld(); check(held.ok, held.text); }
console.log(failures.length === 0 ? `motion reduced live: pass (${((Date.now() - began) / 1000).toFixed(1)} s)` : `motion reduced live: ${failures.length} FAIL`);
process.exit(failures.length === 0 ? 0 : 1);
