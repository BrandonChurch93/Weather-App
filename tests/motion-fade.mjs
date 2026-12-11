// Reduced motion's fade and the interface on the canvas (kit/spec/MOTION.md 9.2, D53; kit/PROGRESS.md Q40): every frame of
// the fade is a blend of two whole canvases, the held one and the live one, and the live one holds the arrived face whole.
// Told the fade, the interface stages its own arrival by the fade's share, and its glass on the canvas is faded twice
// (the Back pill's panel stood at 0 at the fade's half, where the blend asks one half).
//
// Read on the renderer's pixels (`gl.readPixels` of the drawing buffer), in the Back pill's box (`readout('face')`):
//   1. at shares .25, .5 and .75 the fade's frame is within one level of 255 of the blend of the held and the live picture;
//   2. the page's own Back word (the DOM part `back-pill`, its opacity through its parents) and its glass on the canvas
//      reach whole on the same frame: neither is whole on the frame before the fade's last, both are on the last.
//
// Run alone, after a build:  npm run -s build && node tests/motion-fade.mjs
// One page, five shares read, each three draws of the whole frame; "about 2 minutes" stood here, and about 60 s a share
// on the build of Dec 10, 2026. The time is printed by step. Exit 0: every line ok; 1: a line failed; 3: a hang.
// The limit is a guard against a hang and no expectation of a picture (the lead's rulings of 8:11 and 9:20 PM MT,
// Dec 10, 2026: the 5 minutes over the whole run that stood here cut an honest run before its fourth share, its three
// lines ok): it is a share's, set anew at each share's start (tools/lib/step-guard.mjs), with one for the page's
// opening. The run prints the limits it used in its count line.
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { stepGuard } from '../tools/lib/step-guard.mjs';

/** A single draw over this is a hang (tests/motion-again.mjs holds the same); a share is three draws. */
const DRAW_LIMIT_SECONDS = 90;
const DRAWS_A_SHARE = 3;
/** The browser, the server and the page's first load, before any draw is asked. */
const OPEN_LIMIT_SECONDS = 180;
/** The move read: from a screen with no Back pill to one with it, under reduced motion (the long proof's own, tests/motion-move.mjs). */
const FADE = { from: '/now?kind=thunderstorm&size=desktop', to: '/tonight?kind=rainbow&size=desktop', startedAtBars: 3, reducedMotion: true };
/** The shares of the fade read against the blend. */
const SHARES = [0.25, 0.5, 0.75];
/** The frame before the fade's last, as a share of the fade: one film frame of the 1-beat fade short of its end. */
const beforeLast = (framesPerBeat) => 1 - 1 / (framesPerBeat * FADE_BEATS);
/** Levels of 255 a frame may stand off the blend: the rounding of a blend of bytes. */
const ONE_LEVEL = 1;
/** Levels of 255 the held and the live picture must differ by in the box, for the reading to say anything. */
const APART_LEVELS = 32;
/** The fade's length in beats (`REDUCED_FADE_BEATS`, src/motion/settings.ts) and the beats of a bar (`BEATS_PER_BAR`, src/core/settings.ts). */
const FADE_BEATS = 1;
const BEATS_PER_BAR = 4;
/** The panel and the page's part read. */
const PANEL = 'back-pill';

const config = readJson('config/showcase.json');
const began = Date.now();
const lap = (text) => console.log(`[${((Date.now() - began) / 1000).toFixed(1)} s] ${text}`);
const guard = stepGuard({ seconds: DRAW_LIMIT_SECONDS * DRAWS_A_SHARE, over: (line) => { console.log(`[${((Date.now() - began) / 1000).toFixed(1)} s] ${line}`); process.exit(3); } });
let failed = 0;
let checks = 0;
const check = (ok, text) => { checks += 1; if (!ok) failed += 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${text} [${((Date.now() - began) / 1000).toFixed(1)} s]`); };

guard.step('the browser and the page open', OPEN_LIMIT_SECONDS);
await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, formatFor(config, 'desktop'));
  /** One share of the fade: the held picture, the live one and the fade's frame, read in the panel's box and over the whole frame. */
  let shares = 0;
  const at = (share) => { shares += 1; guard.step(`share ${shares} of the fade, ${share.toFixed(4)}: ${DRAWS_A_SHARE} draws`); return readAt(share); };
  const readAt = (share) => app.page.evaluate(async ([move, a, id, fadeBars]) => {
    const gl = document.querySelector('canvas').getContext('webgl2');
    const [W, H] = [gl.drawingBufferWidth, gl.drawingBufferHeight];
    const bytes = () => { const out = new Uint8Array(W * H * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, out); return out; };
    const painted = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
    const bars = move.startedAtBars + fadeBars * a;
    await window.drawn.setMove(move, null, move.startedAtBars);
    const held = bytes();
    await window.drawn.setMove({ ...move, startedAtBars: 0 }, null, bars);
    const live = bytes();
    const rect = window.drawn.readout('face', 0).panels.find((one) => one.id === id)?.rect ?? null;
    await window.drawn.setMove(move, null, bars);
    const frame = bytes();
    await painted();
    const panel = window.drawn.readout('face', 0).panels.find((one) => one.id === id) ?? null;
    const part = document.querySelector(`[data-part="${id}"]`);
    let opacity = part ? 1 : null;
    for (let el = part; el && el !== document.body; el = el.parentElement) opacity *= Number(getComputedStyle(el).opacity);
    const ratio = W / document.querySelector('canvas').clientWidth;
    const box = rect ? { x0: Math.floor(rect.x * ratio), x1: Math.ceil((rect.x + rect.width) * ratio), y0: Math.floor(rect.y * ratio), y1: Math.ceil((rect.y + rect.height) * ratio) } : null;
    const read = { offBlend: 0, offBlendInBox: 0, offLiveInBox: 0, apartInBox: 0 };
    for (let i = 0; i < frame.length; i += 1) {
      const off = Math.abs(frame[i] - (held[i] * (1 - a) + live[i] * a));
      read.offBlend = Math.max(read.offBlend, off);
      const pixel = i >> 2;
      const [x, y] = [pixel % W, H - 1 - Math.floor(pixel / W)];
      if (!box || x < box.x0 || x >= box.x1 || y < box.y0 || y >= box.y1) continue;
      read.offBlendInBox = Math.max(read.offBlendInBox, off);
      read.offLiveInBox = Math.max(read.offLiveInBox, Math.abs(frame[i] - live[i]));
      read.apartInBox = Math.max(read.apartInBox, Math.abs(held[i] - live[i]));
    }
    return { ...read, bars, rect, phase: panel ? panel.phase : null, opacity, move: window.drawn.info().move?.name ?? null };
  }, [FADE, share, PANEL, FADE_BEATS / BEATS_PER_BAR]);

  const reads = [];
  for (const share of SHARES) {
    const one = await at(share);
    reads.push({ share, ...one });
    lap(`share ${share} (bar ${one.bars}): in the Back pill's box off the blend by ${one.offBlendInBox.toFixed(2)} of 255, over the whole frame by ${one.offBlend.toFixed(2)}; the panel's phase ${one.phase}; the page's Back word at opacity ${one.opacity}`);
  }
  const rect = reads[0].rect;
  console.log(`the Back pill's box: ${rect ? `x ${rect.x}, y ${rect.y}, ${rect.width.toFixed(1)} x ${rect.height} CSS px` : 'none'}; the held and the live picture differ in it by up to ${reads[0].apartInBox} of 255`);
  check(rect !== null && reads.every((one) => one.move === 'reduced-fade') && reads[0].apartInBox > APART_LEVELS, `the move is the 1-beat fade, the arrived screen has a Back pill and the two pictures differ in its box by more than ${APART_LEVELS} levels`);
  check(reads.every((one) => one.offBlendInBox <= ONE_LEVEL), `at shares ${SHARES.join(', ')} the fade's frame is within one level of the blend of the held and the live picture in the Back pill's box (${reads.map((one) => one.offBlendInBox.toFixed(2)).join(', ')})`);
  check(reads.every((one) => one.phase === 1), `and the Back pill's panel is handed whole on the live half (phase ${reads.map((one) => one.phase).join(', ')})`);

  const framesPerBeat = await app.page.evaluate((beats) => { const info = window.drawn.info(); return info.frameRate * info.barSeconds / beats; }, BEATS_PER_BAR);
  const before = await at(beforeLast(framesPerBeat));
  const last = await at(1);
  lap(`the frame before the last (share ${beforeLast(framesPerBeat).toFixed(4)}): the glass off the live picture by ${before.offLiveInBox} of 255, the page's Back word at opacity ${before.opacity}; the last frame: the glass off by ${last.offLiveInBox}, the word at ${last.opacity}`);
  check(before.offLiveInBox > ONE_LEVEL && before.opacity !== null && before.opacity < 1 && last.offLiveInBox <= ONE_LEVEL && last.opacity === 1,
    "the page's own Back word and its glass on the canvas reach whole on the same frame: neither on the frame before the fade's last, both on the last");
  check(app.errors.length === 0, `the page threw nothing (${app.errors.join('; ')})`);
  guard.step('the page closes', OPEN_LIMIT_SECONDS);
  await app.close();
});
guard.end();
console.log(`motion-fade: ${checks} check lines, ${failed} failed, in ${((Date.now() - began) / 1000).toFixed(1)} s; ${guard.line()}`);
console.log(failed === 0 ? 'PASSED' : `${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
