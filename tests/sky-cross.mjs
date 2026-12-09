// node tests/sky-cross.mjs [--pairs sunny>cloudy,cloudy>northern_lights]
// The pixel proof of the sky's cross-over in a change of kind (kit/spec/MOTION.md, lines 1129 and 1130; O27), on the
// built app in capture, Desktop, the canvas's own pixels (no type stands in them): between two frames of the bar that
// follow one another, no box of the sky steps by more than STEP_MOST levels. The frames read are the ones a cut can
// stand on: the move's first frame, its half (where the words change hands) and its last, each with the frame
// before it and the frame after.
// The frame before the move's first (-1) is the leaving address at rest, drawn as itself: what a visitor has on the
// frame before (the lead's ruling of 4:10 PM MT, Dec 9, 2026; fault 361). Until then it was asked of `setMove` at a
// bar before the move's start, which shows the arriving address's face over the leaving address's world, a state no
// page stands in: the sky's side fields follow the face's blocks, and cloudy to snow stepped +2.2 levels there while
// the true frame before steps -0.02 (MEASURED on 95b02aa7). No number of the test changed.
// WEATHER_DIST names another build's folder (tools/lib/browser.mjs).
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { steps } from './motion-steps.mjs';

const arg = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`);
  return at > 0 ? process.argv[at + 1] : fallback;
};
const config = readJson('config/showcase.json');
const format = formatFor(config, 'desktop');
const pairs = arg('pairs', 'sunny>cloudy,cloudy>northern_lights').split(',').map((pair) => pair.split('>'));
/** The bar the move starts on, off zero as in tests/motion-move.mjs. */
const STARTED_AT_BARS = 3;
/** Frames in a beat and beats in a bar (config film.fps over the live beat; src/core/settings.ts, BEATS_PER_BAR). */
const FRAMES_PER_BEAT = 60, BEATS_PER_BAR = 4;
/** A change of kind lasts 4 beats (kit/spec/MOTION.md, 9.2): its frames run 0 to 240. */
const MOVE_BEATS = 4, LAST = MOVE_BEATS * FRAMES_PER_BEAT;
/**
 * The most a box's mean may move between two neighbouring frames, in levels of 255. A cross of the whole range by
 * `swell` (3x^2 - 2x^3, its steepest 1.5) over the bar's 240 frames moves 255 x 1.5 / 240 = 1.6 levels a frame at
 * its fastest: 2 is that, rounded up. On tree df4cf5f7 the sky steps 55 and 64 levels on frame 120.
 */
const STEP_MOST = 2;
/** The boxes, shares of the canvas from its left and its top: [name, x0, x1, y0, y1]. The open sky's stands right of the sculpture and of the tabs' pill, left of the hours and over the sculpture's top: no body and no glass of the frame is in it. */
const BOXES = [['open sky', 0.6, 0.72, 0.02, 0.15]];
/** The neighbours read: [earlier, later]. */
const NEIGHBOURS = [[-1, 0], [0, 1], [LAST / 2 - 1, LAST / 2], [LAST / 2, LAST / 2 + 1], [LAST - 1, LAST]];
const LIMIT_MINUTES = 20;
const { failures, check } = steps(LIMIT_MINUTES);

await withApp(async ({ browser, origin }) => {
  for (const [from, to] of pairs) {
    const app = await openCapture(browser, origin, format, `kind=${from}`, '');
    const move = { from: `/now?kind=${from}`, to: `/now?kind=${to}`, startedAtBars: STARTED_AT_BARS };
    const means = new Map();
    for (const frame of [...new Set(NEIGHBOURS.flat())].sort((a, b) => a - b)) {
      means.set(frame, await app.page.evaluate(async ([m, bars, boxes, perBar]) => {
        // A frame before the move's start is the leaving address at rest, on the film frame of that bar.
        if (bars < m.startedAtBars) await window.drawn.frame(Math.round(bars * perBar));
        else await window.drawn.setMove(m, null, bars);
        const canvas = document.querySelector('canvas'), gl = canvas.getContext('webgl2');
        return boxes.map(([, x0, x1, y0, y1]) => {
          const x = Math.round(x0 * canvas.width), w = Math.round(x1 * canvas.width) - x, top = Math.round(y0 * canvas.height), h = Math.round(y1 * canvas.height) - top;
          const px = new Uint8Array(w * h * 4);
          gl.readPixels(x, canvas.height - top - h, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
          let sum = 0;
          for (let i = 0; i < px.length; i += 4) sum += px[i] + px[i + 1] + px[i + 2];
          return sum / (w * h * 3);
        });
      }, [move, STARTED_AT_BARS + frame / (FRAMES_PER_BEAT * BEATS_PER_BAR), BOXES, FRAMES_PER_BEAT * BEATS_PER_BAR]));
    }
    check([...means.values()].every((row) => row.every((mean) => mean > 0)), `${from} to ${to}: every box was read (no mean of 0)`);
    BOXES.forEach(([name], b) => {
      const read = NEIGHBOURS.map(([a, z]) => ({ a, z, step: means.get(z)[b] - means.get(a)[b] }));
      const worst = read.reduce((x, y) => (Math.abs(y.step) > Math.abs(x.step) ? y : x));
      check(Math.abs(worst.step) <= STEP_MOST, `${from} to ${to}, the ${name} box: no step over ${STEP_MOST} levels between two frames (${read.map((one) => `${one.a} to ${one.z} ${one.step >= 0 ? '+' : ''}${one.step.toFixed(2)}`).join(', ')})`);
    });
    check(app.errors.length === 0, `${from} to ${to}: the page threw nothing (${app.errors.join('; ')})`);
    await app.close();
  }
});
if (failures.length > 0) { console.error(`${failures.length} failed`); process.exit(1); }
console.log('sky-cross: all pass');
