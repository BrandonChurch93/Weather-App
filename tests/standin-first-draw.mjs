// The stand-ins' first draw: a fresh page's first draw of a picture is the picture every later draw gives. A frame is drawn from
// its own words alone, so what a page drew before, or that it drew nothing before, reaches no pixel.
//
// The fault this holds shut (found by the keeper's bisect of tree 28): the stand-in drawer left the order of drawing to the
// renderer, which draws solid things in the order their materials were made. A box's material is made on a page's first draw of
// its colour and kept; its edge lines' material was made on every draw. So the first draw drew each box's edges before the boxes
// behind it, which covered the half pixel of each line that stands outside its own box, and every later draw drew the edges last.
//
// What is drawn: each of the kinds on Desktop, and `PHONE_AND_PAD_KIND` on iPad and iPhone, each on a page of its own: bar
// `BAR_READ`, then another frame, then bar `BAR_READ` again; the first must equal the second, counted in pixels. Then one page
// that draws the plain day first and the night after it must give the night the fresh page gave.
//
// Run alone, after a build:  npm run -s build && node tests/standin-first-draw.mjs
// 27 pages of three draws and one of two, 28 lines. MEASURED on tree 34 at f662ec27, Dec 7, 2026, alone on the two cores and
// the software card: 1,239.8 s the whole; a Desktop page 46.3 s mean, 25.0 s (smoke) to 71.3 s (blizzard): eighteen kinds by day
// 45.7 to 71.3 s, smoke 25.0 s and hurricane 31.0 s, the five kinds by night 25.1 to 34.8 s; iPad's page 25.6 s, iPhone's
// 22.9 s, the night after the plain day 34.2 s. (The note before said 18 s a page and about 9 minutes: the growth is a fault of
// its own, entered by the lead.)
// Limit `LIMIT_MINUTES`; each page prints one line with its own seconds, and a page over `PAGE_LIMIT_SECONDS` fails by its
// name, so the next growth shows where it is. Exit 0: every first draw is the later one and no page was over; 1: not; 3: over the limit.
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';

const LIMIT_MINUTES = 30;
/** The most one page may take, seconds: the slowest of Dec 7, 2026 was 71.3 s. */
const PAGE_LIMIT_SECONDS = 100;
/** The bar read, and the other frame drawn between its two draws. */
const BAR_READ = 25;
const BAR_BETWEEN = 25.5;
/** The kind read on the two smaller layouts, and after the plain day: the one the fault was found on. */
const PHONE_AND_PAD_KIND = 'clear_night';
const SMALLER_LAYOUTS = ['ipad', 'iphone'];

const config = readJson('config/showcase.json');
const kinds = Array.isArray(config.kinds) ? config.kinds : Object.keys(config.kinds);
const began = Date.now();
const since = () => `${((Date.now() - began) / 1000).toFixed(1)} s`;
const limit = setTimeout(() => { console.log(`OVER THE LIMIT of ${LIMIT_MINUTES} minutes`); process.exit(3); }, LIMIT_MINUTES * 60 * 1000);
const addressOf = (kind, size) => `/now?kind=${kind}&size=${size}`;

let failed = 0;
const check = (ok, text) => { if (!ok) failed += 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${text} [${since()}]`); };

/** On a fresh page: the draws in order, each `[address, bars]`; gives each draw's hash and the pixels by which the last differs from the first. */
const drawAll = async (browser, origin, size, draws) => {
  const from = Date.now();
  const app = await openCapture(browser, origin, formatFor(config, size));
  const read = await app.page.evaluate(async (list) => {
    const gl = document.querySelector('canvas').getContext('webgl2');
    const [W, H] = [gl.drawingBufferWidth, gl.drawingBufferHeight];
    const out = [];
    for (const [address, bars] of list) {
      await window.drawn.setAddress(address, null, bars);
      const hash = (await window.drawn.pixelHash()).slice(0, 16);
      const bytes = new Uint8Array(W * H * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
      out.push({ hash, bytes });
    }
    const [a, b] = [out[0].bytes, out[out.length - 1].bytes];
    let count = 0; let most = 0;
    for (let p = 0; p < W * H; p += 1) {
      let off = 0;
      for (let ch = 0; ch < 4; ch += 1) off = Math.max(off, Math.abs(a[p * 4 + ch] - b[p * 4 + ch]));
      if (off) { count += 1; most = Math.max(most, off); }
    }
    return { hashes: out.map((one) => one.hash), count, most, of: W * H, standIn: window.drawn.info().world?.standIn ?? null };
  }, draws);
  const errors = app.errors.length;
  await app.page.close();
  return { ...read, errors, seconds: (Date.now() - from) / 1000 };
};
/** A page's seconds as its line's end, and whether it kept under the most a page may take. */
const inTime = (read) => read.seconds <= PAGE_LIMIT_SECONDS;
const took = (read) => `the page took ${read.seconds.toFixed(1)} s${inTime(read) ? '' : `, OVER the ${PAGE_LIMIT_SECONDS} s a page is given`}`;

let fresh = null;
await withApp(async ({ browser, origin }) => {
  const cases = [...kinds.map((kind) => ['desktop', kind]), ...SMALLER_LAYOUTS.map((size) => [size, PHONE_AND_PAD_KIND])];
  for (const [size, kind] of cases) {
    const address = addressOf(kind, size);
    const read = await drawAll(browser, origin, size, [[address, BAR_READ], [address, BAR_BETWEEN], [address, BAR_READ]]);
    if (size === 'desktop' && kind === PHONE_AND_PAD_KIND) fresh = read.hashes[0];
    check(read.count === 0 && read.hashes[0] === read.hashes[2] && read.errors === 0 && inTime(read),
      `${size} ${kind}: first draw ${read.hashes[0]}, second ${read.hashes[2]} (the frame between ${read.hashes[1]}); ${read.count} of ${read.of} px differ, largest ${read.most} of 255; page errors ${read.errors}; ${took(read)}`);
  }
  const night = addressOf(PHONE_AND_PAD_KIND, 'desktop');
  const after = await drawAll(browser, origin, 'desktop', [['/now?size=desktop', BAR_READ], [night, BAR_READ]]);
  check(after.hashes[1] === fresh && after.errors === 0 && inTime(after),
    `desktop ${PHONE_AND_PAD_KIND} drawn after the plain day (${after.hashes[1]}) is the fresh page's first draw (${fresh}); page errors ${after.errors}; ${took(after)}`);
});
clearTimeout(limit);
console.log(failed === 0 ? `PASSED in ${since()}` : `${failed} failed in ${since()}`);
process.exit(failed === 0 ? 0 : 1);
