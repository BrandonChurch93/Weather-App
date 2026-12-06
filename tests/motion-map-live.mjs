// node tests/motion-map-live.mjs
// The Map's hand on the live page (kit/spec/SCREENS.md, "Moving the map", R23, R25; MOTION 8.2, 9.7), with the
// browser's time stepped by hand and the frame's own fingers (src/app/mapFingers.ts) driving it: a drag with the
// mouse, a let go with its glide, the view written into the address once it rests, the wheel and the + key, and
// a drag under the device's reduced-motion setting (no glide). What stands at each step is read from
// `window.drawn.map.read()`, the call the frame reads, from `readout('map')`, from the address, and from the
// canvas's own pixels.
// A small frame on purpose: a frame of the world costs seconds at full size here.
import { withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { GATE_OFF, ownHostHeld, ownHostOnly, steps as limited } from './motion-steps.mjs';

const config = readJson('config/showcase.json');
/** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
const LIMIT_MINUTES = 12;
const { failures, check, lap } = limited(LIMIT_MINUTES);
const BEAT_MS = config.motion.liveBeatSeconds * 1000;
const VIEWPORT = { width: 704, height: 396 };
/** The key the frame keeps the last visit under on the device (src/app/main.tsx): a return within 30 minutes has no opening. */
const KEPT_VISITED = 'visited';
const NOW = new Date('2026-12-04T19:00:01Z');
// The kind keeps the page on Showcase data, so it asks no host but its own (`ownHostOnly`, tests/motion-steps.mjs).
const ADDRESS = '/map?kind=rainbow';
/** Beats a step: a frame's worth is enough for the hand; the picture is read on each. */
const STEP_BEATS = 0.125;
/** The runtime's own lengths (src/motion/settings.ts) and the frame's rest (src/app/settings.ts), as the page should show them. */
const GLIDE_BEATS = 2;
const NUDGE_BEATS = 1;
const ZOOM_STEP = 1.5;
const REST_BEATS = 0.5;
/** CSS px the mouse travels at each step of the drag, and the steps. */
const DRAG_PX = { x: 12, y: 5 };
const DRAG_STEPS = 6;

async function openLive(browser, origin, { reduced = false } = {}) {
  const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await context.addInitScript(([key, at]) => { window.localStorage.setItem(key, String(at)); }, [KEPT_VISITED, NOW.getTime() - 5 * 60000]);
  const page = await context.newPage();
  await ownHostOnly(page, origin);
  await page.clock.install({ time: new Date(NOW.getTime() - 1000) });
  await page.clock.pauseAt(NOW);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`${origin}/?${GATE_OFF}#${ADDRESS}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
  await page.evaluate(() => window.drawn.ready);
  const step = async (beats = STEP_BEATS) => {
    await page.clock.fastForward(beats * BEAT_MS);
    return page.evaluate(() => {
      const gl = document.querySelector('canvas').getContext('webgl2');
      const out = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, out);
      // A sum that tells one picture from another, and a coarse copy to count what moved.
      let sum = 0;
      const coarse = [];
      for (let i = 0; i < out.length; i += 4) {
        sum = (sum * 31 + out[i] * 65536 + out[i + 1] * 256 + out[i + 2]) % 2147483647;
        if ((i / 4) % 16 === 0) coarse.push(out[i], out[i + 1], out[i + 2]);
      }
      const info = window.drawn.info();
      const hand = window.drawn.map ? window.drawn.map.read() : undefined;
      return {
        bars: info.motionTime, hand, readout: window.drawn.readout('map', info.motionTime), move: info.move ?? null, opening: info.opening ?? null,
        route: typeof info.address === 'string' ? info.address : info.address.route, hash: `${window.location.pathname}${window.location.search}${window.location.hash}`, sum, coarse,
      };
    });
  };
  /** A point of the frame on the scene: under it no part of the interface, no control. */
  const scenePoint = () => page.evaluate(([w, h]) => {
    const not = '[data-part], [data-control], [data-standin="search-dim"], [data-review], button, a, input, select, label';
    for (const fy of [0.45, 0.4, 0.5, 0.35, 0.55, 0.3, 0.6]) for (const fx of [0.5, 0.4, 0.6, 0.3, 0.7]) {
      const at = document.elementFromPoint(w * fx, h * fy);
      if (at && at.closest(not) === null) return { x: Math.round(w * fx), y: Math.round(h * fy) };
    }
    return null;
  }, [VIEWPORT.width, VIEWPORT.height]);
  return { page, errors, step, scenePoint, close: () => context.close() };
}
const viewOf = (text) => { const [lat, lon, span] = text.split(',').map(Number); return { lat, lon, span }; };
const viewInHash = (hash) => { const found = /[?&]view=([^&]*)/.exec(hash); return found ? decodeURIComponent(found[1]) : null; };
const moved = (a, b) => { let n = 0; for (let i = 0; i < a.coarse.length; i += 3) if (a.coarse[i] !== b.coarse[i] || a.coarse[i + 1] !== b.coarse[i + 1] || a.coarse[i + 2] !== b.coarse[i + 2]) n += 1; return n / (a.coarse.length / 3); };
const show = (name, one) => console.log(`     ${name.padEnd(14)} bars ${one.bars.toFixed(4)}  hand ${one.hand ? `${one.hand.view} held ${one.hand.held} rested ${one.hand.restedBeats.toFixed(3)}` : String(one.hand)}  ${one.hash}`);

const errors = [];
await withApp(async ({ browser, origin }) => {
  let app = await openLive(browser, origin);
  let rest = await app.step();
  rest = await app.step();
  show('at rest', rest);
  if (rest.hand === undefined) {
    console.log('NOT RUN: the page has no `window.drawn.map` in this build.');
    process.exit(2);
  }
  check(/^\/?map\b/.test(String(rest.route)) && rest.hand === null && rest.readout === null && rest.opening === null && rest.move === null, `on the Map with no finger yet the hand reads null: the view is the address's own (route ${rest.route}, read ${JSON.stringify(rest.hand)})`);
  const again = await app.step();
  const point = await app.scenePoint();
  check(point !== null, `a point of the scene to press: ${point ? `${point.x}, ${point.y}` : 'none'}`);
  lap('opened');

  // ---- A drag with the mouse, step by step.
  await app.page.mouse.move(point.x, point.y);
  await app.page.mouse.down();
  const pressed = await app.step();
  show('pressed', pressed);
  check(pressed.hand !== null && pressed.hand.held === true && pressed.hand.restedBeats === 0, `a press on the scene: the hand holds the view (${pressed.hand ? pressed.hand.view : 'null'}), and nothing has moved yet`);
  check(moved(again, pressed) <= moved(rest, again) + 0.02, `the press alone moves no picture more than a step at rest does (${(100 * moved(again, pressed)).toFixed(1)}% of the pixels read, at rest ${(100 * moved(rest, again)).toFixed(1)}%)`);
  const drag = [];
  for (let i = 1; i <= DRAG_STEPS; i += 1) {
    await app.page.mouse.move(point.x + DRAG_PX.x * i, point.y + DRAG_PX.y * i);
    const one = await app.step();
    show(`drag ${i}`, one);
    drag.push(one);
  }
  const views = [pressed, ...drag].map((one) => (one.hand ? one.hand.view : null));
  check(views.every((text) => text !== null) && new Set(views).size === views.length && drag.every((one) => one.hand.held && one.hand.restedBeats === 0), `each step of the drag is a new view, held, rested 0 (${new Set(views).size} views in ${views.length} steps)`);
  const first = viewOf(views[0]);
  const last = viewOf(views[views.length - 1]);
  // The mouse went right and down: the earth follows it, so the view's middle goes west and north.
  check(last.lon < first.lon && last.lat > first.lat && last.span === first.span, `the earth follows the mouse (right and down): the view's middle goes west (${first.lon} to ${last.lon}) and north (${first.lat} to ${last.lat}), the span stays ${last.span}`);
  check(drag.every((one) => one.readout !== null && one.readout.view === one.hand.view && one.readout.held === true), 'readout(\'map\') says what read() says on each step');
  check(moved(pressed, drag[drag.length - 1]) > 0.2, `the picture moved with it: ${(100 * moved(pressed, drag[drag.length - 1])).toFixed(0)}% of the pixels read differ from the press`);
  check(drag.every((one) => one.hash === rest.hash), `while a finger holds the map the address stays as it was (${rest.hash})`);
  lap('drag');

  // ---- Let go: the glide, then the rest, then the address.
  await app.page.mouse.up();
  const after = [];
  for (let i = 0; i < Math.round((GLIDE_BEATS + REST_BEATS) / STEP_BEATS) + 4; i += 1) {
    const one = await app.step();
    after.push(one);
    if (i < 3 || one.hand === null || i % 4 === 3) show(`let go +${i + 1}`, one);
    if (one.hand === null) break;
  }
  const let0 = after[0];
  check(let0.hand !== null && let0.hand.held === false, `after the lift the hand no longer holds (held ${let0.hand ? let0.hand.held : 'null'})`);
  const gliding = after.filter((one) => one.hand !== null && one.hand.restedBeats === 0);
  const glideEnd = gliding.length > 0 ? viewOf(gliding[gliding.length - 1].hand.view) : null;
  check(gliding.length >= 2 && glideEnd !== null && glideEnd.lon < last.lon && glideEnd.lat > last.lat && gliding.length * STEP_BEATS <= GLIDE_BEATS + STEP_BEATS + 1e-9,
    `the view glides on the way the mouse went and comes to rest within ${GLIDE_BEATS} beats (${gliding.length} steps of ${STEP_BEATS} beat moving; from ${views[views.length - 1]} to ${gliding.length > 0 ? gliding[gliding.length - 1].hand.view : 'none'})`);
  const lons = [last.lon, ...gliding.map((one) => viewOf(one.hand.view).lon)];
  const stepsWest = lons.slice(1).map((lon, i) => lons[i] - lon);
  check(stepsWest.every((d) => d >= 0) && stepsWest.slice(1).every((d, i) => d <= stepsWest[i] + 1e-4), `the glide only slows: each step west is no longer than the one before (${stepsWest.map((d) => d.toFixed(4)).join(' ')})`);
  const written = after.find((one) => viewInHash(one.hash) !== null);
  const restedAt = after.find((one) => one.hand !== null && one.hand.restedBeats >= REST_BEATS);
  check(written !== undefined && glideEnd !== null && viewInHash(written.hash) === `${glideEnd.lat},${glideEnd.lon},${glideEnd.span}`.replace(/(\.\d*?)0+(,|$)/g, '$1$2') || (written !== undefined && gliding.length > 0 && viewInHash(written.hash) === gliding[gliding.length - 1].hand.view),
    `once it has stood ${REST_BEATS} beat the view is in the address: ${written ? written.hash : 'never'}${restedAt ? ` (rested ${restedAt.hand.restedBeats.toFixed(3)} beats the step before or on it)` : ''}`);
  const done = after[after.length - 1];
  check(done.hand === null && done.readout === null, `with the view in the address the hand reads null again: the view is the address's own (${JSON.stringify(done.hand)})`);
  const settled = await app.step();
  const settledAgain = await app.step();
  check(moved(gliding[gliding.length - 1] ?? done, settled) <= moved(settled, settledAgain) + 0.02, `the picture does not jump when the address takes the view over (${(100 * moved(gliding[gliding.length - 1] ?? done, settled)).toFixed(1)}% of the pixels read differ across it, ${(100 * moved(settled, settledAgain)).toFixed(1)}% between two steps at rest)`);
  lap('let go, glide, rest');

  // ---- The wheel: one notch in, about the point.
  const before = viewOf(viewInHash(settledAgain.hash) ?? views[views.length - 1]);
  await app.page.mouse.move(point.x, point.y);
  await app.page.mouse.wheel(0, -100);
  const wheel = [];
  for (let i = 0; i < Math.round((NUDGE_BEATS + REST_BEATS) / STEP_BEATS) + 4; i += 1) {
    const one = await app.step();
    wheel.push(one);
    if (i < 2 || one.hand === null) show(`wheel +${i + 1}`, one);
    if (one.hand === null) break;
  }
  const wheelViews = wheel.filter((one) => one.hand !== null).map((one) => viewOf(one.hand.view));
  const wheelEnd = wheelViews[wheelViews.length - 1];
  check(wheelViews.length > 2 && wheelViews.every((one, i) => i === 0 || one.span <= wheelViews[i - 1].span + 1e-9) && wheelViews[0].span < before.span && wheelViews[0].span > wheelEnd.span,
    `a notch of the wheel zooms in over ${NUDGE_BEATS} beat, not in one step (spans ${wheelViews.slice(0, 5).map((one) => one.span).join(' ')} ... ${wheelEnd ? wheelEnd.span : ''})`);
  check(wheelEnd !== undefined && Math.abs(wheelEnd.span - before.span / ZOOM_STEP) < 2e-4, `to ${ZOOM_STEP} times nearer: span ${before.span} to ${wheelEnd ? wheelEnd.span : 'none'} (${(before.span / ZOOM_STEP).toFixed(4)})`);
  const wheelDone = wheel[wheel.length - 1];
  check(wheelDone.hand === null && viewInHash(wheelDone.hash) !== null && viewOf(viewInHash(wheelDone.hash)).span === wheelEnd.span, `and the address holds it once it rests: ${wheelDone.hash}`);
  lap('wheel');

  // ---- The + key: one step in, about the frame's middle.
  await app.page.keyboard.press('+');
  const key = [];
  for (let i = 0; i < Math.round((NUDGE_BEATS + REST_BEATS) / STEP_BEATS) + 4; i += 1) {
    const one = await app.step();
    key.push(one);
    if (one.hand === null) break;
  }
  const keyEnd = key.filter((one) => one.hand !== null).map((one) => viewOf(one.hand.view)).pop();
  show('+ key, end', key[key.length - 1]);
  check(keyEnd !== undefined && Math.abs(keyEnd.span - wheelEnd.span / ZOOM_STEP) < 2e-4 && Math.abs(keyEnd.lat - wheelEnd.lat) < 2e-4 && Math.abs(keyEnd.lon - wheelEnd.lon) < 2e-4,
    `the + key zooms one step about the frame's middle: span ${wheelEnd.span} to ${keyEnd ? keyEnd.span : 'none'}, the middle stays (${keyEnd ? `${keyEnd.lat}, ${keyEnd.lon}` : ''})`);
  errors.push(...app.errors);
  await app.close();
  lap('+ key');

  // ---- Under the device's reduced-motion setting: the drag follows, the let go does not glide.
  app = await openLive(browser, origin, { reduced: true });
  await app.step();
  await app.step();
  await app.page.mouse.move(point.x, point.y);
  await app.page.mouse.down();
  const rPressed = await app.step();
  let rLast = rPressed;
  for (let i = 1; i <= DRAG_STEPS; i += 1) {
    await app.page.mouse.move(point.x + DRAG_PX.x * i, point.y + DRAG_PX.y * i);
    rLast = await app.step();
  }
  await app.page.mouse.up();
  const rAfter = [await app.step(), await app.step(), await app.step()];
  show('reduced, drag', rLast);
  show('reduced, +1', rAfter[0]);
  check(rPressed.hand !== null && rLast.hand !== null && rLast.hand.view !== rPressed.hand.view && rLast.hand.view === views[views.length - 1], `reduced: the drag follows the finger as it does without it (${rLast.hand ? rLast.hand.view : 'null'})`);
  check(rAfter.every((one) => one.hand === null || one.hand.view === rLast.hand.view) && rAfter[0].hand !== null && rAfter[0].hand.restedBeats > 0, `reduced: no glide: the view stands where the finger left it and rests from the lift (rested ${rAfter[0].hand ? rAfter[0].hand.restedBeats.toFixed(3) : 'null'} beats one step on)`);
  errors.push(...app.errors);
  await app.close();
  lap('reduced');
  check(errors.length === 0, `no page errors (${errors.length})${errors.length > 0 ? `: ${errors[0]}` : ''}`);
});

{ const held = ownHostHeld(); check(held.ok, held.text); }
console.log(failures.length === 0 ? 'motion map live: pass' : `motion map live: ${failures.length} FAIL`);
process.exit(failures.length === 0 ? 0 : 1);
