// The bar under the lit word of the row of five (kit/spec/SCREENS.md line 161: "The lit word is white, weight 600,
// with a 2 px underline"; the lead's ruling of Dec 8, 2026, 4:44 PM MT). Read on the built app, in capture at frame
// 600, on Wind and on Pressure, at scale 3 (iPhone, 393 by 852) and at scale 2 (Desktop, 1408 by 792).
// ASSERTED on each of the four stills:
//   - NO HAIRLINE: in the rows of the lit word's box that hold no glyph (above its capitals, and under its foot down to
//     the box's own foot) no pixel within 3 px of the box's two sides stands over BOTH pixels 4 px to its left and to
//     its right in its own row by more than HAIR_STEP of 255. (The fault: the bar was the box's own shadow, and at a
//     side that falls inside a px the shadow showed beside the box, the whole height of the word.)
//     The measure before (to Dec 8, 2026, 6:14 PM MT) set each pixel against its row's ground, the middle value of 24
//     px far to each side of the box. A streak of the sea across the row is not a line of the box, and it beat that
//     ground: Desktop Pressure read 10 px over it, the most 23, with the shadow and without it alike. A line of the
//     box is a column, and a column stands over both its neighbours; a streak, which runs across, does not. The bound
//     is the same. A MADE CASE on Desktop Pressure, where the streak is: a column 1 px wide planted beside the box's
//     side, HAIR_STEP + 1 over its two neighbours, must read as a line.
//   - THE BAR IS 2 PX THICK, of the frame's own px, and as wide as the word's box within BAR_ACROSS px of the still.
//   - ITS ENDS ARE ROUND: each of its four corner pixels is dimmer than the pixel of the same column in its middle row.
// ASSERTED on Pressure, against the approved picture of the same frame (references/approved/screens/, 06 Pressure;
// MEASURED on those pictures Dec 8, 2026): the bar's rows and its two ends.
//   iPhone, 1179 by 2556: rows 2292 to 2297, x 550 to 716.     Desktop, 2816 by 1584: rows 1480 to 1483, x 398 to 526.
// Rows within 1 px of the still; x within BAR_ACROSS (the word itself stands 1 px from the approved picture's on iPhone).
// Not part of `npm run test`. Run alone:  node tests/row-bar.mjs      (uses dist/, or the build WEATHER_DIST names)
// Stills go to out/work/row-bar/.
import { mkdirSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { join } from 'node:path';
import { ROOT, readJson } from '../tools/lib/facts.mjs';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';

const OUT = join(ROOT, 'out', 'work', 'row-bar');
mkdirSync(OUT, { recursive: true });
const config = readJson('config/showcase.json');
const FRAME = 600;
/** How far a pixel may stand over its row's ground beside the box, of 255, before it is a line. */
const HAIR_STEP = 20;
/** How far to each side of a pixel its two neighbours stand, px of the still: wider than a line of the box, narrower than a streak of the sea. */
const HAIR_NEAR = 4;
/** How far the bar's ends may stand from the box's sides and from the approved picture's, px of the still. */
const BAR_ACROSS = 2;
/** A pixel of the bar: every channel over this, of 255. */
const BAR_WHITE = 128;
/** The approved pictures' bar under Pressure, px of the still (MEASURED Dec 8, 2026). */
const APPROVED = {
  iphone: { rows: [2292, 2297], across: [550, 716] },
  desktop: { rows: [1480, 1483], across: [398, 526] },
};
const failures = [];
const check = (ok, text) => {
  if (!ok) failures.push(text);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
};

/** A still's pixels: a PNG of 8 bits a channel, RGB or RGBA, not interlaced (what the browser's screenshot is). As tests/layout-step.mjs reads its own. */
function pixelsOf(png) {
  let at = 8, width = 0, height = 0, channels = 0;
  const parts = [];
  while (at < png.length) {
    const length = png.readUInt32BE(at), type = png.toString('latin1', at + 4, at + 8), data = png.subarray(at + 8, at + 8 + length);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0); height = data.readUInt32BE(4); channels = data[9] === 6 ? 4 : data[9] === 2 ? 3 : 0;
      if (data[8] !== 8 || channels === 0 || data[12] !== 0) throw new Error('a still of a kind this check does not read');
    }
    if (type === 'IDAT') parts.push(data);
    at += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(parts)), row = width * channels, out = Buffer.alloc(row * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (row + 1)], from = y * (row + 1) + 1, to = y * row;
    for (let i = 0; i < row; i++) {
      const left = i >= channels ? out[to + i - channels] : 0, up = y > 0 ? out[to + i - row] : 0, corner = i >= channels && y > 0 ? out[to + i - row - channels] : 0;
      const near = Math.abs(up - corner) <= Math.abs(left - corner) && Math.abs(up - corner) <= Math.abs(left + up - 2 * corner) ? left : Math.abs(left - corner) <= Math.abs(left + up - 2 * corner) ? up : corner;
      out[to + i] = (raw[from + i] + [0, left, up, (left + up) >> 1, near][filter]) & 255;
    }
  }
  /** The least of a pixel's three channels: white where it is high. */
  return { width, height, white: (x, y) => Math.min(out[(y * width + x) * channels], out[(y * width + x) * channels + 1], out[(y * width + x) * channels + 2]) };
}

/**
 * The pixels that are a line beside the box: within 3 px of one of its two sides, in a row that holds no glyph, and
 * over BOTH pixels HAIR_NEAR px to their left and to their right in that row by more than HAIR_STEP. `white`: a
 * still's reader. How many, the most any stands over the higher of its two neighbours, and where.
 */
function linesBeside(white, sides, rows) {
  let hairs = 0, worst = 0, worstAt = '';
  for (const y of rows) for (const side of sides) for (let x = side - 3; x <= side + 3; x++) {
    const over = white(x, y) - Math.max(white(x - HAIR_NEAR, y), white(x + HAIR_NEAR, y));
    if (over > HAIR_STEP) hairs += 1;
    if (over > worst) { worst = over; worstAt = `${x}, ${y}`; }
  }
  return { hairs, worst, worstAt };
}

await withApp(async ({ browser, origin }) => {
  for (const size of ['iphone', 'desktop']) {
    const format = formatFor(config, size);
    for (const route of ['wind', 'pressure']) {
      const where = `${size} ${route}`;
      const app = await openCapture(browser, origin, format, '', route);
      await app.page.evaluate((n) => window.drawn.frame(n), FRAME);
      // The lit word's box, px of the still.
      const box = await app.page.evaluate((id) => {
        const lit = document.querySelector(`[data-control="page:${id}"]`);
        if (!lit) return null;
        const rect = lit.getBoundingClientRect(), scale = window.devicePixelRatio;
        return { left: rect.left * scale, right: rect.right * scale, top: rect.top * scale, bottom: rect.bottom * scale, scale, current: lit.getAttribute('aria-current') };
      }, route);
      const png = await app.page.screenshot({ type: 'png' });
      writeFileSync(join(OUT, `${size}-${route}.png`), png);
      check(app.errors.length === 0, `${where}: the page made no error (${app.errors.slice(0, 2).join(' | ') || 'none'})`);
      await app.close();
      check(box !== null && box.current === 'page', `${where}: the lit word of the row is this page's`);
      if (box === null) continue;
      const still = pixelsOf(png);
      const left = Math.round(box.left), right = Math.round(box.right) - 1, top = Math.round(box.top), bottom = Math.round(box.bottom) - 1;

      // The rows of the box that hold a glyph: where the word's own middle is white.
      const inked = [];
      for (let y = top; y <= bottom; y++) {
        let ink = false;
        for (let x = left + 6; x <= right - 6 && !ink; x++) ink = still.white(x, y) > BAR_WHITE;
        if (ink) inked.push(y);
      }
      const capTop = inked[0] ?? top, foot = inked[inked.length - 1] ?? bottom;
      // No hairline: the rows over the capitals and under the foot, 3 px about each side.
      const blank = [];
      for (let y = top + 1; y <= capTop - 2; y++) blank.push(y);
      for (let y = foot + 3; y <= bottom - 1; y++) blank.push(y);
      const { hairs, worst, worstAt } = linesBeside(still.white, [left, right], blank);
      check(blank.length >= 6 && hairs === 0, `${where}: no line stands beside the lit word's box (${hairs} px over both pixels 4 px to their sides by more than ${HAIR_STEP} of 255 in ${blank.length} rows that hold no glyph; the most ${worst} at ${worstAt || 'none'})`);
      if (size === 'desktop' && route === 'pressure') {
        // The made case: one column, 1 px wide, 1 px outside the box's right side, HAIR_STEP + 1 over its two neighbours.
        const column = right + 1;
        const made = linesBeside((x, y) => (x === column ? Math.max(still.white(x - HAIR_NEAR, y), still.white(x + HAIR_NEAR, y)) + HAIR_STEP + 1 : still.white(x, y)), [left, right], blank);
        check(made.hairs === blank.length, `${where}: a made column 1 px wide beside the box's side, ${HAIR_STEP + 1} over its two neighbours, reads as a line (${made.hairs} px in ${blank.length} rows; the most ${made.worst} at ${made.worstAt || 'none'})`);
      }

      // The bar: the rows under the word's foot where white runs across most of the box.
      const rows = [];
      for (let y = foot + 2; y <= bottom + Math.round(10 * box.scale); y++) {
        let run = 0;
        for (let x = left; x <= right; x++) if (still.white(x, y) > BAR_WHITE) run += 1;
        if (run >= 0.8 * (right - left + 1)) rows.push(y);
      }
      check(rows.length > 0 && rows[rows.length - 1] - rows[0] + 1 === rows.length, `${where}: one bar stands under the lit word (${rows.length} rows${rows.length ? `, ${rows[0]} to ${rows[rows.length - 1]}` : ''})`);
      if (rows.length === 0) continue;
      const first = rows[0], last = rows[rows.length - 1], mid = rows[rows.length >> 1];
      let from = left - 8, to = right + 8;
      while (from < to && still.white(from, mid) <= BAR_WHITE) from += 1;
      while (to > from && still.white(to, mid) <= BAR_WHITE) to -= 1;
      check(rows.length === Math.round(2 * box.scale), `${where}: the bar is 2 px thick (${rows.length} px of the still at scale ${box.scale})`);
      check(Math.abs(from - left) <= BAR_ACROSS && Math.abs(to - right) <= BAR_ACROSS, `${where}: the bar is as wide as the word's box (x ${from} to ${to}; the box ${left} to ${right})`);
      const corners = [[from, first], [to, first], [from, last], [to, last]].map(([x, y]) => still.white(x, mid) - still.white(x, y));
      check(corners.every((dimmer) => dimmer > 30), `${where}: the bar's ends are round (its four corners dimmer than its middle row by ${corners.join(', ')} of 255)`);
      if (route === 'pressure') {
        const approved = APPROVED[size];
        check(Math.abs(first - approved.rows[0]) <= 1 && Math.abs(last - approved.rows[1]) <= 1, `${where}: the bar stands at the approved picture's rows (${first} to ${last}; approved ${approved.rows[0]} to ${approved.rows[1]})`);
        check(Math.abs(from - approved.across[0]) <= BAR_ACROSS && Math.abs(to - approved.across[1]) <= BAR_ACROSS, `${where}: the bar's ends stand at the approved picture's (x ${from} to ${to}; approved ${approved.across[0]} to ${approved.across[1]})`);
      }
    }
  }
});

console.log(failures.length === 0 ? 'row-bar: every check held' : `row-bar: ${failures.length} FAILED\n${failures.map((line) => `  ${line}`).join('\n')}`);
process.exit(failures.length === 0 ? 0 : 1);
