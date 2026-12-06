// node tests/motion-order.mjs
// A frame is one picture, whatever was drawn before it. On the built app in capture:
// 1. The film's kind change (clear night to northern lights, desktop): six instants drawn first to last, then last to
//    first, then first to last again. Each instant must give one `pixelHash` in all three passes. The first instant
//    of the first pass is also the first picture a fresh page draws, so a part that is not whole on its first draw
//    shows here.
// 2. Plain stills, no move, a fresh page each (`STILLS`): the frame drawn, another frame drawn, then the first again,
//    twice. Where the first draw differs from the second the line says how many pixels, the largest difference on one
//    channel and the box, so a reader knows whether an eye can see it.
// Run alone; about 3 minutes. `ORDER_STILLS=<folder>` keeps the first draw, the second and their difference times
// `DIFFERENCE_TIMES` as PNG wherever the two differ.
import { mkdirSync, writeFileSync } from 'node:fs';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { steps } from './motion-steps.mjs';

/** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
const LIMIT_MINUTES = 8;
/** The bar the kind change starts on and the stills are drawn on. */
const DRAWN_AT_BARS = 25;
/** The instants of the kind change, in bars after its start. */
const INSTANTS_BARS = [0, 0.25, 0.5, 0.75, 1, 1.5];
/** How far on the frame drawn between two draws of a still is, in bars. */
const BETWEEN_BARS = 0.5;
/** The difference picture is the difference on each channel times this. */
const DIFFERENCE_TIMES = 8;
/** The characters of a hash a line prints. */
const HASH_SHOWN = 16;
/** The film's kind change. */
const KIND_CHANGE = { from: '/now?kind=clear_night&size=desktop', to: '/now?kind=northern_lights&size=desktop', cue: 'kind', startedAtBars: DRAWN_AT_BARS, lengthBeats: null, beatsToNextCue: 4, what: 'address' };
/** The plain stills, each on a fresh page. */
const STILLS = [
  { label: 'Now in clear_night', address: '/now?kind=clear_night&size=desktop' },
  { label: 'Now in the day\'s kind', address: '/now?size=desktop' },
  { label: 'Now in northern_lights', address: '/now?kind=northern_lights&size=desktop' },
];

const { failures, check } = steps(LIMIT_MINUTES);
const config = readJson('config/showcase.json');
const kept = process.env.ORDER_STILLS ?? null;
if (kept) mkdirSync(kept, { recursive: true });

await withApp(async ({ browser, origin }) => {
  // 1. The kind change in three passes.
  const first = await openCapture(browser, origin, formatFor(config, 'desktop'));
  const draw = (bars) => first.page.evaluate(async ([move, t]) => { await window.drawn.setMove(move, null, t); return window.drawn.pixelHash(); }, [KIND_CHANGE, bars]);
  const at = INSTANTS_BARS.map((bars) => KIND_CHANGE.startedAtBars + bars);
  const passes = [[], [], []];
  for (const bars of at) passes[0].push(await draw(bars));
  for (const bars of [...at].reverse()) passes[1].unshift(await draw(bars));
  for (const bars of at) passes[2].push(await draw(bars));
  INSTANTS_BARS.forEach((bars, i) => {
    const [a, b, c] = passes.map((pass) => pass[i].slice(0, HASH_SHOWN));
    check(a === b && b === c, `the kind change ${bars} bars in: one picture in three passes, first to last, last to first, first to last (${a === b && b === c ? a : `${a}, ${b}, ${c}`})`);
  });
  check(first.errors.length === 0, `the kind change: no page errors (${first.errors.length})`);
  await first.page.close();

  // 2. Plain stills, each the first picture of a fresh page.
  for (const { label, address } of STILLS) {
    const app = await openCapture(browser, origin, formatFor(config, 'desktop'));
    const read = await app.page.evaluate(async ([to, t, between, times, pictures]) => {
      const gl = document.querySelector('canvas').getContext('webgl2');
      const [W, H] = [gl.drawingBufferWidth, gl.drawingBufferHeight];
      const draw = async (bars) => {
        await window.drawn.setAddress(to, null, bars);
        const hash = await window.drawn.pixelHash();
        const bytes = new Uint8Array(W * H * 4);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
        return { hash, bytes };
      };
      const a = await draw(t);
      await draw(t + between);
      const b = await draw(t);
      const c = await draw(t);
      // Where the first draw differs from the second: how many pixels, by how much at most, and the box, in px of the frame from the top left.
      const apart = { pixels: 0, most: 0, x0: W, y0: H, x1: -1, y1: -1 };
      const difference = new Uint8Array(W * H * 4);
      for (let p = 0; p < W * H; p += 1) {
        let off = 0;
        for (let ch = 0; ch < 4; ch += 1) {
          const d = Math.abs(a.bytes[p * 4 + ch] - b.bytes[p * 4 + ch]);
          off = Math.max(off, d);
          difference[p * 4 + ch] = ch < 3 ? Math.min(255, d * times) : 255;
        }
        if (off === 0) continue;
        const [x, y] = [p % W, H - 1 - Math.floor(p / W)];
        apart.pixels += 1;
        apart.most = Math.max(apart.most, off);
        apart.x0 = Math.min(apart.x0, x); apart.x1 = Math.max(apart.x1, x); apart.y0 = Math.min(apart.y0, y); apart.y1 = Math.max(apart.y1, y);
      }
      // A picture as PNG, top row first, whole (the frame's own alpha is not a still's).
      const png = (bytes) => {
        const canvas = document.createElement('canvas');
        canvas.width = W; canvas.height = H;
        const context = canvas.getContext('2d');
        const image = context.createImageData(W, H);
        for (let y = 0; y < H; y += 1) image.data.set(bytes.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
        for (let p = 3; p < W * H * 4; p += 4) image.data[p] = 255;
        context.putImageData(image, 0, 0);
        return canvas.toDataURL('image/png').split(',')[1];
      };
      return { hashes: [a.hash, b.hash, c.hash], apart, W, H, pngs: pictures && apart.pixels > 0 ? [png(a.bytes), png(b.bytes), png(difference)] : null };
    }, [address, DRAWN_AT_BARS, BETWEEN_BARS, DIFFERENCE_TIMES, kept !== null]);
    const [a, b, c] = read.hashes.map((hash) => hash.slice(0, HASH_SHOWN));
    const { apart } = read;
    const where = apart.pixels === 0 ? '' : `; ${apart.pixels} of ${read.W * read.H} pixels differ first against second, by ${apart.most} of 255 at most on one channel, in the box x ${apart.x0} to ${apart.x1}, y ${apart.y0} to ${apart.y1} of ${read.W} by ${read.H} px`;
    check(a === b && b === c, `${label}, a fresh page: the first draw, the second and the third are one picture (${a === b && b === c ? a : `${a}, ${b}, ${c}`}${where})`);
    check(app.errors.length === 0, `${label}: no page errors (${app.errors.length})`);
    if (read.pngs) {
      const stem = `${kept}/${label.replaceAll(' ', '-').replaceAll('\'', '').toLowerCase()}`;
      ['first-draw', 'second-draw', `difference-times-${DIFFERENCE_TIMES}`].forEach((tag, i) => writeFileSync(`${stem}-${tag}.png`, Buffer.from(read.pngs[i], 'base64')));
    }
    await app.page.close();
  }
});
console.log(failures.length === 0 ? 'motion order: pass' : `motion order: ${failures.length} FAIL`);
process.exit(failures.length === 0 ? 0 : 1);
