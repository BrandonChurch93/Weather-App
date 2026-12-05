// The water's one ruler. Run by hand, never in the default `npm run test`:
//   node tests/water-measure.mjs [--ours out/work/stills/still-desktop-f00600.png] [--picture <png>] [--json out.json]
// It reads the approved picture of Desktop 01 Now and our still of the same screen, both brought to the layout's
// 1408 x 792 CSS px, and prints picture, ours and ours / picture for:
//   1. brightness and colour by row from the horizon down (open water, left and right),
//   2. the contrast of the bands once the row trend is taken off, how tall and how long the bands are, how hard
//      their edges are (open water, three windows),
//   3. under two plates, the height and the width of the mirror image as a share of the plate's width.
// Every window is in CSS px of the 1408 x 792 frame and is free of plates, rain and type in the picture and in ours.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : fallback; };
// `--layout iphone` measures iPhone 01 Now in its 393 x 852 CSS px: the open water beside the ring's foot, between
// the hours' labels and the plates' row (the windows nearLeft and nearRight), and nothing else.
// `--layout ipad` measures iPad 01 Now in its 1194 x 834 CSS px the same way, with the same two windows.
const LAYOUT = arg('layout', 'desktop'), PAD = LAYOUT === 'ipad';
const PHONE = LAYOUT !== 'desktop'; // the two layouts measured by the near windows alone
const W = PAD ? 1194 : PHONE ? 393 : 1408, H = PAD ? 834 : PHONE ? 852 : 792;
const HORIZON_Y = PAD ? 471 : PHONE ? 498 : 492; // config/showcase.json, camera.now.<layout>.horizonY
const PICTURE = PAD ? 'references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png' : PHONE ? 'references/approved/screens/iphone/Weather App - iPhone 01 Now - 1179x2556.png' : 'references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png';
const OURS = PAD ? 'out/work/stills/still-ipad-f00600.png' : PHONE ? 'out/work/stills/still-iphone-f00600.png' : 'out/work/stills/still-desktop-f00600.png';

// Open water. `left` lies under the bright side of the sky, `right` under the dark side, `far` between the horizon
// and the small sculptures, `low` along the bottom edge right of the last plate.
export const WINDOWS = PAD ? {
  nearLeft: { x0: 12, x1: 130, y0: 560, y1: 650 },
  nearRight: { x0: 1064, x1: 1182, y0: 560, y1: 650 },
  // D187, the far half: the upper third of the water, from 10 px under the horizon, left and right of the hours.
  farLeft: { x0: 12, x1: 340, y0: 481, y1: 590 },
  farRight: { x0: 860, x1: 1182, y0: 481, y1: 590 },
} : PHONE ? {
  nearLeft: { x0: 8, x1: 110, y0: 580, y1: 652 },
  nearRight: { x0: 285, x1: 385, y0: 580, y1: 652 },
  // D187, the far half: the upper third of the water. The left one begins under the 8 PM label, which stands on
  // the water from the horizon down to 548; the right one from 8 px under the horizon, right of the 4 AM label.
  farLeft: { x0: 6, x1: 58, y0: 552, y1: 616 },
  farRight: { x0: 296, x1: 388, y0: 506, y1: 616 },
} : {
  left: { x0: 12, x1: 92, y0: 500, y1: 780 },
  right: { x0: 1290, x1: 1396, y0: 530, y1: 780 },
  far: { x0: 150, x1: 480, y0: 498, y1: 524 },
  low: { x0: 1240, x1: 1396, y0: 752, y1: 786 },
};
// Rows below the horizon at which brightness and colour are read (left and right windows).
export const ROWS_BELOW = [10, 20, 40, 80, 120, 160, 200, 240, 280];
// The two plates under which the mirror image is measured: centre, width and the rim's lowest row. The picture's
// are read off the picture; ours are where the build stands them today (the family's and the stage's, not the
// water's: when they move, these move). `--plates-ours cx,w,bottom;cx,w,bottom` replaces ours.
export const PLATES = {
  picture: [{ name: 'FRI', cx: 376, w: 135, bottom: 668 }, { name: 'TUE', cx: 1031, w: 135, bottom: 668 }],
  ours: [{ name: 'FRI', cx: 373, w: 133, bottom: 668 }, { name: 'TUE', cx: 1030, w: 133, bottom: 668 }], // read from the still on main fd0befc: the sixteenth join moved the plates
};
const LABEL = { top: 698, half: 40 }; // the day's label and temperatures under a plate: rows from `top`, centre +- half
// D210: the upright grain at the horizon (the sky's builder's measure, D205). At the frame's own pixels, light 0 to
// 255: the mean of each column over a band of rows, less the mean of the columns within GRAIN.boxPx of it; the
// grain is the standard deviation of what is left, over the columns GRAIN.x of the width. `sea`: the rows
// GRAIN.seaPx under the horizon; `sky`: the rows GRAIN.skyPx over it.
const GRAIN = { boxPx: 25, x: [0.02, 0.42], seaPx: [3, 15], skyPx: [6, 22] };
export function grain(full, y0, y1) {
  const xa = Math.round(GRAIN.x[0] * full.w), xb = Math.round(GRAIN.x[1] * full.w), half = Math.floor(GRAIN.boxPx / 2);
  const col = (x) => { let s = 0; for (let y = y0; y < y1; y++) s += full.lum[y * full.w + Math.min(Math.max(x, 0), full.w - 1)]; return (255 * s) / (y1 - y0); };
  const means = []; for (let x = xa - half; x < xb + half; x++) means.push(col(x));
  let sum = 0, sq = 0, n = 0, smooth = [];
  for (let i = half; i < means.length - half; i++) { let b = 0; for (let j = -half; j <= half; j++) b += means[i + j]; smooth.push(b / (2 * half + 1)); const r = means[i] - b / (2 * half + 1); sum += r; sq += r * r; n++; }
  const ms = smooth.reduce((a, b) => a + b, 0) / smooth.length;
  return { fine: Math.sqrt(Math.max(sq / n - (sum / n) ** 2, 0)), broad: Math.sqrt(smooth.reduce((a, b) => a + (b - ms) ** 2, 0) / smooth.length) };
}
const UNDER = { rows: [6, 16], half: 0.22, beside: [0.56, 0.75], rim: [4, 14] }; // CSS px below and above a plate's bottom; shares of its width
const MIRROR = { rowsMax: 84, reach: 0.71, differs: 0.2, rowShare: 0.15, lo: 0.02, hi: 0.98, gapRows: 3 };
const TREND_HALF_ROWS = 24; // the row trend is the mean of the rows within this many rows
const HALF = 0.5; // a band's size is twice the step at which its self-likeness falls to this

export function load(file) {
  const raw = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', file, '-vf', `scale=${W}:${H}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: W * H * 3 + 1024 });
  const lum = new Float64Array(W * H);
  for (let i = 0; i < W * H; i++) lum[i] = (0.2126 * raw[3 * i] + 0.7152 * raw[3 * i + 1] + 0.0722 * raw[3 * i + 2]) / 255;
  return { raw, lum };
}

// The mean of each channel over a window, 0 to 1.
export function meanColour(img, win) {
  let r = 0, g = 0, b = 0, n = 0;
  for (let y = win.y0; y < win.y1; y++) for (let x = win.x0; x < win.x1; x++) { const i = 3 * (y * W + x); r += img.raw[i]; g += img.raw[i + 1]; b += img.raw[i + 2]; n++; }
  return { r: r / (n * 255), g: g / (n * 255), b: b / (n * 255) };
}

function rowColour(img, win, y) {
  let r = 0, g = 0, b = 0, n = 0;
  for (let yy = Math.max(win.y0, y - 2); yy <= Math.min(win.y1 - 1, y + 2); yy++) for (let x = win.x0; x < win.x1; x++) { const i = 3 * (yy * W + x); r += img.raw[i]; g += img.raw[i + 1]; b += img.raw[i + 2]; n++; }
  if (n === 0) return null;
  r /= n * 255; g /= n * 255; b /= n * 255;
  return { r, g, b, lum: 0.2126 * r + 0.7152 * g + 0.0722 * b };
}

// The bands of one window: the residual once each row's slow trend and each column's mean are taken off.
export function bands(img, win) {
  const w = win.x1 - win.x0, h = win.y1 - win.y0;
  const rowMean = new Float64Array(h);
  let mean = 0;
  for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) s += img.lum[(win.y0 + y) * W + win.x0 + x]; rowMean[y] = s / w; mean += s; }
  mean /= w * h;
  const trend = new Float64Array(h);
  for (let y = 0; y < h; y++) { let s = 0, n = 0; for (let k = Math.max(0, y - TREND_HALF_ROWS); k <= Math.min(h - 1, y + TREND_HALF_ROWS); k++) { s += rowMean[k]; n++; } trend[y] = s / n; }
  const res = new Float64Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) res[y * w + x] = img.lum[(win.y0 + y) * W + win.x0 + x] - trend[y];
  for (let x = 0; x < w; x++) { let s = 0; for (let y = 0; y < h; y++) s += res[y * w + x]; s /= h; for (let y = 0; y < h; y++) res[y * w + x] -= s; }
  let v = 0; for (let i = 0; i < res.length; i++) v += res[i] * res[i];
  v /= res.length;
  const like = (dx, dy) => { let s = 0, n = 0; for (let y = 0; y + dy < h; y++) for (let x = 0; x + dx < w; x++) { s += res[y * w + x] * res[(y + dy) * w + x + dx]; n++; } return n > 0 && v > 0 ? s / n / v : 0; };
  const size = (step, most) => { for (let k = 1; k < most; k++) if (like(...step(k)) < HALF) return 2 * k; return 2 * most; };
  const steps = [];
  for (let y = 0; y + 1 < h; y++) for (let x = 0; x < w; x++) steps.push(Math.abs(img.lum[(win.y0 + y + 1) * W + win.x0 + x] - img.lum[(win.y0 + y) * W + win.x0 + x]));
  steps.sort((a, b) => a - b);
  return {
    mean, contrast: Math.sqrt(v) / Math.max(mean, 1e-6),
    tallPx: size((k) => [0, k], Math.floor(h / 2)), longPx: size((k) => [k, 0], Math.floor(w / 2)),
    edge: steps[Math.floor(steps.length * 0.95)] / Math.max(mean, 1e-6), // the 95th centile of the step from row to row
  };
}

// The mirror image under one plate. A pixel belongs to it where it differs from its row's median (taken over the
// plate and the gaps beside it) by more than MIRROR.differs of that median. Height: the rows below the rim in which
// at least MIRROR.rowShare of the plate's own columns belong. Width: the span of the columns that belong, over
// those rows. The image ends at the first gap of more than MIRROR.gapRows rows. Both as a share of the plate's width. The label's columns are left out from its first row down.
export function mirror(img, plate) {
  const half = Math.round(plate.w * MIRROR.reach), own = Math.round(plate.w / 2);
  let tall = 0, missed = 0; const cols = [];
  for (let k = 2; k < MIRROR.rowsMax && plate.bottom + k < H - 2; k++) {
    const y = plate.bottom + k;
    const row = [];
    for (let x = plate.cx - half; x <= plate.cx + half; x++) if (!(y >= LABEL.top && Math.abs(x - plate.cx) <= LABEL.half)) row.push([x, img.lum[y * W + x]]);
    const sorted = row.map((p) => p[1]).sort((a, b) => a - b), med = sorted[sorted.length >> 1];
    let inOwn = 0, ofOwn = 0; const here = [];
    for (const [x, l] of row) { const is = Math.abs(l - med) > MIRROR.differs * Math.max(med, 0.02); if (Math.abs(x - plate.cx) <= own) { ofOwn++; if (is) inOwn++; } if (is) here.push(x); }
    if (ofOwn > 0 && inOwn / ofOwn >= MIRROR.rowShare) { tall = k; missed = 0; cols.push(...here); }
    else if (++missed > MIRROR.gapRows) break; // the image ends at the first gap: what lies lower is another thing's image
  }
  cols.sort((a, b) => a - b);
  const wide = cols.length > 8 ? cols[Math.floor(cols.length * MIRROR.hi)] - cols[Math.floor(cols.length * MIRROR.lo)] : 0;
  return { tall: tall / plate.w, wide: wide / plate.w, widestSeen: 2 * MIRROR.reach };
}

// D132, the busy near water: the bright streaks of a window, counted at the picture's own pixels (a still of the
// same size), because a streak two pixels long is lost once the frame is scaled to CSS px. A pixel is bright where
// its light is over STREAK.over times the mean of the box round it; pixels that touch by a side are one streak.
// `per1000`: streaks in 1,000 CSS px squared of the window; `longPx` and `tallPx`: the median streak, in CSS px;
// `share`: the share of the window that is bright.
const PIXELS = PHONE && !PAD ? 3 : 2; // the frame's pixels to one CSS px (the approved pictures' sizes)
const STREAK = { over: 1.5, boxCssPx: [24, 8], long: 0.9, longOverPx: 100 };
// D187, the long end, which the median hides behind many flecks: `long90Px` is the 90th percentile streak length
// in CSS px, `longShare` the share of all streak pixels that lie in streaks longer than STREAK.longOverPx of the
// picture's own pixels. Read in LONG_WINDOWS: the window a layout's median bars are read in, but Desktop's left
// widened to the first plate's edge (130 CSS px, 260 of the picture's), so a streak of 100 px fits well inside.
export const LONG_WINDOWS = PAD ? { nearLeft: WINDOWS.nearLeft } : PHONE ? { nearRight: WINDOWS.nearRight } : { leftWide: { x0: 6, x1: 136, y0: 500, y1: 780 } };
export function loadFull(file) {
  const w = W * PIXELS, h = H * PIXELS;
  const raw = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', file, '-vf', `scale=${w}:${h}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: w * h * 3 + 1024 });
  const lum = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) lum[i] = (0.2126 * raw[3 * i] + 0.7152 * raw[3 * i + 1] + 0.0722 * raw[3 * i + 2]) / 255;
  return { lum, w, h };
}
// D210, the swells of the near water. `top1`: the light of the brightest hundredth of the window (its 99th
// percentile, the frame's own pixels, 0 to 1), which the white scratches raise. `swellPx`: the largest swell's
// length on screen, CSS px up the screen: the window is first meaned along the row over SWELL.alongCssPx, then for
// each step s (half octaves from SWELL.leastCssPx) the variance of the mean over s rows less the mean over 2 s rows
// is taken; the step that holds the most, by a parabola through its neighbours, times SWELL.turn (a wave of
// length L up the screen stands highest in the step L / 4).
const SWELL = { top: 0.99, alongCssPx: 16, leastCssPx: 0.5, steps: 11, turn: 4 };
export function swell(full, win) {
  const k = PIXELS, x0 = win.x0 * k, y0 = win.y0 * k, w = (win.x1 - win.x0) * k, h = (win.y1 - win.y0) * k;
  const at = (x, y) => full.lum[(y0 + Math.min(Math.max(y, 0), h - 1)) * full.w + x0 + Math.min(Math.max(x, 0), w - 1)];
  const all = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) all.push(at(x, y));
  all.sort((a, b) => a - b);
  const top1 = all[Math.min(all.length - 1, Math.floor(all.length * SWELL.top))];
  const ha = Math.floor((SWELL.alongCssPx * k) / 2), soft = new Float64Array(w * h);
  for (let y = 0; y < h; y++) { let run = 0; for (let x = -ha; x <= ha; x++) run += at(x, y); for (let x = 0; x < w; x++) { soft[y * w + x] = run / (2 * ha + 1); run += at(x + ha + 1, y) - at(x - ha, y); } }
  const col = new Float64Array((h + 1) * w); // the sums down each column, so a mean over rows is two reads
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) col[(y + 1) * w + x] = col[y * w + x] + soft[y * w + x];
  const mean = (x, y, half) => { const a = Math.max(y - half, 0), b = Math.min(y + half + 1, h); return (col[b * w + x] - col[a * w + x]) / (b - a); };
  const held = [];
  for (let i = 0; i < SWELL.steps; i++) {
    const half = Math.max(1, Math.round((SWELL.leastCssPx * k * 2 ** (i / 2)) / 2));
    let sum = 0, sq = 0, n = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x += k) { const d = mean(x, y, half) - mean(x, y, 2 * half); sum += d; sq += d * d; n++; }
    held.push({ px: (2 * half + 1) / k, v: sq / n - (sum / n) ** 2 });
  }
  let best = 0; for (let i = 1; i < held.length; i++) if (held[i].v > held[best].v) best = i;
  let at2 = Math.log2(held[best].px);
  if (best > 0 && best < held.length - 1) {
    const a = held[best - 1].v, b = held[best].v, c = held[best + 1].v, den = a - 2 * b + c;
    const xa = Math.log2(held[best - 1].px), xc = Math.log2(held[best + 1].px);
    if (Math.abs(den) > 1e-18) at2 += (0.5 * (a - c) / den) * ((xc - xa) / 2);
  }
  return { top1, swellPx: SWELL.turn * 2 ** at2, atEnd: best === held.length - 1 };
}
export function streaks(full, win) {
  const k = PIXELS, x0 = win.x0 * k, y0 = win.y0 * k, w = (win.x1 - win.x0) * k, h = (win.y1 - win.y0) * k;
  const at = (x, y) => full.lum[(y0 + Math.min(Math.max(y, 0), h - 1)) * full.w + x0 + Math.min(Math.max(x, 0), w - 1)];
  // The sums from the window's corner, so the mean of any box is four reads (the window's edge is held past it).
  const hx = Math.floor((STREAK.boxCssPx[0] * k) / 2), hy = Math.floor((STREAK.boxCssPx[1] * k) / 2);
  const sw = w + 2 * hx + 1, sums = new Float64Array(sw * (h + 2 * hy + 1));
  for (let y = 0; y < h + 2 * hy; y++) { let row = 0; for (let x = 0; x < w + 2 * hx; x++) { row += at(x - hx, y - hy); sums[(y + 1) * sw + x + 1] = sums[y * sw + x + 1] + row; } }
  const box = (x, y) => (sums[(y + 2 * hy + 1) * sw + x + 2 * hx + 1] - sums[y * sw + x + 2 * hx + 1] - sums[(y + 2 * hy + 1) * sw + x] + sums[y * sw + x]) / ((2 * hx + 1) * (2 * hy + 1));
  const bright = new Uint8Array(w * h);
  let lit = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) > STREAK.over * box(x, y)) { bright[y * w + x] = 1; lit++; }
  const longs = [], talls = [], sizes = [], stack = [];
  for (let i = 0; i < w * h; i++) {
    if (bright[i] !== 1) continue;
    let xa = w, xb = 0, ya = h, yb = 0, size = 0;
    stack.push(i); bright[i] = 2;
    while (stack.length > 0) {
      const j = stack.pop(), x = j % w, y = (j - x) / w; size++;
      xa = Math.min(xa, x); xb = Math.max(xb, x); ya = Math.min(ya, y); yb = Math.max(yb, y);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < w && yy >= 0 && yy < h && bright[yy * w + xx] === 1) { bright[yy * w + xx] = 2; stack.push(yy * w + xx); } }
    }
    longs.push((xb - xa + 1) / k); talls.push((yb - ya + 1) / k); sizes.push(size);
  }
  const median = (list) => { if (list.length === 0) return 0; const s = [...list].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
  const sorted = [...longs].sort((a, b) => a - b), long90Px = sorted.length === 0 ? 0 : sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * STREAK.long))];
  let inLong = 0; for (let i = 0; i < longs.length; i++) if (longs[i] * k > STREAK.longOverPx) inLong += sizes[i];
  return { per1000: (longs.length / ((win.x1 - win.x0) * (win.y1 - win.y0))) * 1000, longPx: median(longs), tallPx: median(talls), share: lit / (w * h), long90Px, longShare: inLong / Math.max(lit, 1), longest: sorted.length === 0 ? 0 : sorted[sorted.length - 1] };
}

const SKY_ABOVE = [14, 4]; // rows above the horizon between which the sky's colour is read
export function measure(file, plates) {
  const img = load(file);
  const rows = {};
  for (const side of PHONE ? [] : ['left', 'right']) rows[side] = ROWS_BELOW.map((d) => ({ below: d, ...(rowColour(img, WINDOWS[side], HORIZON_Y + d) ?? {}) }));
  const band = Object.fromEntries(Object.entries(WINDOWS).map(([name, win]) => [name, bands(img, win)]));
  // D187: each window's colour, and the colour of the sky over the same columns just above the horizon (SKY_ABOVE).
  const colour = Object.fromEntries(Object.entries(WINDOWS).map(([name, win]) => [name, { water: meanColour(img, win), sky: meanColour(img, { x0: win.x0, x1: win.x1, y0: HORIZON_Y - SKY_ABOVE[0], y1: HORIZON_Y - SKY_ABOVE[1] }) }]));
  return { rows, band, colour, mirror: (PHONE ? [] : plates).map((p) => ({ name: p.name, ...mirror(img, p) })) };
}

// D106: the lower third. Mean light and blue over red in windows of open water, the picture's against ours:
//   foot        between the labels' row and the frame's foot, the whole width,
//   between     between the first two plates at the plates' row (away from the sculpture),
//   underCloud  between the third and fourth plates at the plates' row (under the sculpture and its rain),
//   farLeft     the same rows left of the first plate,
// and the column's own number: underCloud's light over farLeft's.
// The plates' places are worked out from `config/showcase.json` (camera.plates, camera.focalPx, camera.now), seven
// plates about the frame's middle, never fixed numbers; they pass to the stage's `plateDepths(frame)` once that is
// on main. The plates' row runs from the row where a plate's middle meets the water to the row of its near rim.
const LOWER = { gapHalfPx: 8, rowPadPx: 3, footTopPx: 42, footPadPx: 4, edgePx: 2, farLeftMostPx: 92, farLeftGapPx: 6, plates: 7 };
// iPhone 01 Now, 393 x 852: between the label of 6 AM and the small bodies' tops, behind SAT to MON, and at the left.
const BEHIND = { underCloud: { x0: 150, x1: 245, y0: 615, y1: 632 }, farLeft: { x0: 8, x1: 60, y0: 615, y1: 632 } };
export function lowerWindows(layout = LAYOUT) {
  const cam = JSON.parse(readFileSync('config/showcase.json', 'utf8')).camera;
  const f = cam.focalPx[layout], now = cam.now[layout], pl = cam.plates[layout];
  const row = (z) => now.horizonY + f * now.heightM / z;
  const y0 = Math.round(row(pl.distanceM)) - LOWER.rowPadPx, y1 = Math.round(row(pl.distanceM - pl.widthM / 2)) + LOWER.rowPadPx;
  const pitch = f * pl.pitchM / pl.distanceM, half = f * pl.widthM / 2 / (pl.distanceM - pl.widthM / 2);
  const cx = (i) => W / 2 + (i - (LOWER.plates - 1) / 2) * pitch;
  const gap = (i) => ({ x0: Math.round((cx(i) + cx(i + 1)) / 2) - LOWER.gapHalfPx, x1: Math.round((cx(i) + cx(i + 1)) / 2) + LOWER.gapHalfPx, y0, y1 });
  // Where the plates stand closer than a window is wide (iPhone: about 3 px apart) there is no open water between
  // them: the column is then measured in the open water just behind the small bodies (BEHIND), under the sculpture
  // against the same rows at the left.
  if (pitch - 2 * half < 2 * LOWER.gapHalfPx) return { foot: { x0: 12, x1: W - 12, y0: H - LOWER.footTopPx, y1: H - LOWER.footPadPx }, underCloud: BEHIND.underCloud, farLeft: BEHIND.farLeft };
  return {
    foot: { x0: 12, x1: W - 12, y0: H - LOWER.footTopPx, y1: H - LOWER.footPadPx },
    between: gap(0), underCloud: gap(2),
    farLeft: { x0: LOWER.edgePx, x1: Math.max(LOWER.edgePx + 4, Math.min(LOWER.farLeftMostPx, Math.round(cx(0) - half) - LOWER.farLeftGapPx)), y0, y1 },
  };
}
export function lightOf(img, win) {
  let r = 0, g = 0, b = 0, n = 0;
  for (let y = win.y0; y < win.y1; y++) for (let x = win.x0; x < win.x1; x++) { const i = 3 * (y * W + x); r += img.raw[i]; g += img.raw[i + 1]; b += img.raw[i + 2]; n++; }
  r /= n * 255; g /= n * 255; b /= n * 255;
  return { light: 0.2126 * r + 0.7152 * g + 0.0722 * b, blueOverRed: b / Math.max(r, 1e-6) };
}

const isMain = process.argv[1] && process.argv[1].endsWith('water-measure.mjs');
if (isMain) {
  const oursFile = arg('ours', OURS), pictureFile = arg('picture', PICTURE);
  if (!existsSync(oursFile)) { console.error(`No still at ${oursFile}: npm run build, then npm run still -- --size desktop --frame 600`); process.exit(1); }
  const given = arg('plates-ours');
  const oursPlates = given ? given.split(';').map((s, i) => { const [cx, w, bottom] = s.split(',').map(Number); return { name: PLATES.ours[i]?.name ?? `P${i}`, cx, w, bottom }; }) : PLATES.ours;
  const p = measure(pictureFile, PLATES.picture), o = measure(oursFile, oursPlates);
  const f = (v, n = 3) => (v === undefined || Number.isNaN(v) ? '   -  ' : v.toFixed(n).padStart(7));
  const line = (label, a, b, n = 3) => console.log(`${label.padEnd(34)} ${f(a, n)} ${f(b, n)} ${f(a ? b / a : NaN, 2)}`);
  console.log(`picture: ${pictureFile}\nours:    ${oursFile}\n${'measure'.padEnd(34)} picture    ours   ratio`);
  for (const side of PHONE ? [] : ['left', 'right']) for (let i = 0; i < ROWS_BELOW.length; i++) {
    const a = p.rows[side][i], b = o.rows[side][i];
    if (a.lum === undefined) continue;
    line(`${side} +${a.below} px brightness`, a.lum, b.lum);
    line(`${side} +${a.below} px red / blue`, a.r / Math.max(a.b, 1e-6), b.r / Math.max(b.b, 1e-6));
  }
  for (const name of Object.keys(WINDOWS)) {
    line(`${name} mean brightness`, p.band[name].mean, o.band[name].mean);
    line(`${name} band contrast`, p.band[name].contrast, o.band[name].contrast);
    line(`${name} band height px`, p.band[name].tallPx, o.band[name].tallPx, 0);
    line(`${name} band length px`, p.band[name].longPx, o.band[name].longPx, 0);
    line(`${name} edge (95th row step)`, p.band[name].edge, o.band[name].edge);
  }
  for (const name of Object.keys(WINDOWS).filter((n) => n.startsWith('far'))) for (const ch of ['r', 'g', 'b']) {
    line(`${name} mean ${ch}`, p.colour[name].water[ch], o.colour[name].water[ch]);
    line(`${name} sky above, mean ${ch}`, p.colour[name].sky[ch], o.colour[name].sky[ch]);
    line(`${name} water / sky above, ${ch}`, p.colour[name].water[ch] / Math.max(p.colour[name].sky[ch], 1e-6), o.colour[name].water[ch] / Math.max(o.colour[name].sky[ch], 1e-6));
  }
  const pf = loadFull(pictureFile), of = loadFull(oursFile);
  for (const [name, win] of Object.entries(WINDOWS)) {
    const a = streaks(pf, win), b = streaks(of, win);
    line(`${name} bright streaks per 1000 px2`, a.per1000, b.per1000, 2);
    line(`${name} streak length px (median)`, a.longPx, b.longPx, 2);
    line(`${name} streak height px (median)`, a.tallPx, b.tallPx, 2);
    line(`${name} bright share of window`, a.share, b.share, 4);
  }
  for (const [name, win] of Object.entries(WINDOWS).filter(([n]) => !n.startsWith('far'))) {
    const a = swell(pf, win), b = swell(of, win);
    line(`${name} brightest 1% (light)`, a.top1, b.top1, 3);
    line(`${name} largest swell on screen px${a.atEnd || b.atEnd ? ' (at the ruler\'s end)' : ''}`, a.swellPx, b.swellPx, 1);
  }
  for (const [name, win] of Object.entries(LONG_WINDOWS)) {
    const a = streaks(pf, win), b = streaks(of, win);
    line(`${name} streak length px (90th percentile)`, a.long90Px, b.long90Px, 2);
    line(`${name} share of streak pixels in streaks over ${STREAK.longOverPx} px`, a.longShare, b.longShare, 3);
    line(`${name} longest streak px`, a.longest, b.longest, 1);
  }
  for (let i = 0; i < p.mirror.length; i++) {
    line(`mirror ${p.mirror[i].name} height / plate width`, p.mirror[i].tall, o.mirror[i].tall, 2);
    line(`mirror ${p.mirror[i].name} width / plate width`, p.mirror[i].wide, o.mirror[i].wide, 2);
  }
  {
    const pg = loadFull(pictureFile), og = loadFull(oursFile), hy = HORIZON_Y * PIXELS;
    const ps = grain(pg, hy + GRAIN.seaPx[0], hy + GRAIN.seaPx[1]), os = grain(og, hy + GRAIN.seaPx[0], hy + GRAIN.seaPx[1]);
    const pk = grain(pg, hy - GRAIN.skyPx[1], hy - GRAIN.skyPx[0]), ok = grain(og, hy - GRAIN.skyPx[1], hy - GRAIN.skyPx[0]);
    line('upright grain, sea under the horizon (fine)', ps.fine, os.fine, 2);
    line('upright grain, sea under the horizon (broad)', ps.broad, os.broad, 2);
    line('upright grain, sky over the horizon (fine)', pk.fine, ok.fine, 2);
    line('upright grain, sky over the horizon (broad)', pk.broad, ok.broad, 2);
  }
  // D200: the soft light under a plate and the plate's own light. Under: rows UNDER.rows below the plate's bottom,
  // the plate's middle (UNDER.half of its width either side), against the water beside it over the same rows
  // (UNDER.beside of the width from the middle). Rim: the rows UNDER.rim above the bottom, the same columns.
  {
    const pf2 = load(pictureFile), of2 = load(oursFile);
    const box = (pl, x0, x1, y0, y1) => ({ x0: Math.round(pl.cx + x0 * pl.w), x1: Math.round(pl.cx + x1 * pl.w), y0: pl.bottom + y0, y1: pl.bottom + y1 });
    const lumOf = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    for (let i = 0; i < PLATES.picture.length; i++) {
      const pp = PLATES.picture[i], op = oursPlates[i];
      const under = (img, pl) => meanColour(img, box(pl, -UNDER.half, UNDER.half, UNDER.rows[0], UNDER.rows[1]));
      const beside = (img, pl) => meanColour(img, box(pl, UNDER.beside[0], UNDER.beside[1], UNDER.rows[0], UNDER.rows[1]));
      const rim = (img, pl) => meanColour(img, box(pl, -UNDER.half, UNDER.half, -UNDER.rim[1], -UNDER.rim[0]));
      line(`under ${pp.name} red less beside`, under(pf2, pp).r - beside(pf2, pp).r, under(of2, op).r - beside(of2, op).r, 3);
      line(`under ${pp.name} light / beside`, lumOf(under(pf2, pp)) / lumOf(beside(pf2, pp)), lumOf(under(of2, op)) / lumOf(beside(of2, op)), 2);
      line(`plate ${pp.name} rim light`, lumOf(rim(pf2, pp)), lumOf(rim(of2, op)), 3);
    }
  }
  const lw = lowerWindows(), pi = load(pictureFile), oi = load(oursFile), lp = {}, lo = {};
  for (const [name, win] of Object.entries(lw)) {
    lp[name] = lightOf(pi, win); lo[name] = lightOf(oi, win);
    line(`lower ${name} light (x ${win.x0}-${win.x1}, y ${win.y0}-${win.y1})`.slice(0, 34), lp[name].light, lo[name].light, 4);
    line(`lower ${name} blue / red`, lp[name].blueOverRed, lo[name].blueOverRed, 2);
  }
  line('column: underCloud / farLeft', lp.underCloud.light / lp.farLeft.light, lo.underCloud.light / lo.farLeft.light, 2);
  if (lp.between) line('column: underCloud / between', lp.underCloud.light / lp.between.light, lo.underCloud.light / lo.between.light, 2);
  console.log(`lower windows: ${JSON.stringify(lw)}`);
  const out = arg('json');
  if (out) writeFileSync(out, JSON.stringify({ picture: p, ours: o, windows: WINDOWS, plates: { picture: PLATES.picture, ours: oursPlates } }, null, 2));
}
