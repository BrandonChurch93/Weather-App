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
import { existsSync, writeFileSync } from 'node:fs';

const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : fallback; };
// `--layout iphone` measures iPhone 01 Now in its 393 x 852 CSS px: the open water beside the ring's foot, between
// the hours' labels and the plates' row (the windows nearLeft and nearRight), and nothing else.
const PHONE = arg('layout', 'desktop') === 'iphone';
const W = PHONE ? 393 : 1408, H = PHONE ? 852 : 792;
const HORIZON_Y = PHONE ? 498 : 492; // config/showcase.json, camera.now.<layout>.horizonY
const PICTURE = PHONE ? 'references/approved/screens/iphone/Weather App - iPhone 01 Now - 1179x2556.png' : 'references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png';
const OURS = PHONE ? 'out/work/stills/still-iphone-f00600.png' : 'out/work/stills/still-desktop-f00600.png';

// Open water. `left` lies under the bright side of the sky, `right` under the dark side, `far` between the horizon
// and the small sculptures, `low` along the bottom edge right of the last plate.
export const WINDOWS = PHONE ? {
  nearLeft: { x0: 8, x1: 110, y0: 580, y1: 652 },
  nearRight: { x0: 285, x1: 385, y0: 580, y1: 652 },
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
  ours: [{ name: 'FRI', cx: 338, w: 140, bottom: 660 }, { name: 'TUE', cx: 1003, w: 146, bottom: 660 }],
};
const LABEL = { top: 698, half: 40 }; // the day's label and temperatures under a plate: rows from `top`, centre +- half
const MIRROR = { rowsMax: 84, reach: 0.71, differs: 0.2, rowShare: 0.15, lo: 0.02, hi: 0.98, gapRows: 3 };
const TREND_HALF_ROWS = 24; // the row trend is the mean of the rows within this many rows
const HALF = 0.5; // a band's size is twice the step at which its self-likeness falls to this

export function load(file) {
  const raw = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', file, '-vf', `scale=${W}:${H}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: W * H * 3 + 1024 });
  const lum = new Float64Array(W * H);
  for (let i = 0; i < W * H; i++) lum[i] = (0.2126 * raw[3 * i] + 0.7152 * raw[3 * i + 1] + 0.0722 * raw[3 * i + 2]) / 255;
  return { raw, lum };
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

export function measure(file, plates) {
  const img = load(file);
  const rows = {};
  for (const side of PHONE ? [] : ['left', 'right']) rows[side] = ROWS_BELOW.map((d) => ({ below: d, ...(rowColour(img, WINDOWS[side], HORIZON_Y + d) ?? {}) }));
  const band = Object.fromEntries(Object.entries(WINDOWS).map(([name, win]) => [name, bands(img, win)]));
  return { rows, band, mirror: (PHONE ? [] : plates).map((p) => ({ name: p.name, ...mirror(img, p) })) };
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
  for (let i = 0; i < p.mirror.length; i++) {
    line(`mirror ${p.mirror[i].name} height / plate width`, p.mirror[i].tall, o.mirror[i].tall, 2);
    line(`mirror ${p.mirror[i].name} width / plate width`, p.mirror[i].wide, o.mirror[i].wide, 2);
  }
  const out = arg('json');
  if (out) writeFileSync(out, JSON.stringify({ picture: p, ours: o, windows: WINDOWS, plates: { picture: PLATES.picture, ours: oursPlates } }, null, 2));
}
