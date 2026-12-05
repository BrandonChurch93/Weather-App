// The rain's measure: reads the marks of rain in a still and in the approved picture, in the same windows.
//   node tests/rain-measure.mjs                       the approved Desktop 01 alone (the target)
//   node tests/rain-measure.mjs <still.png>           the still beside the picture, with the ratio still / picture
//   node tests/rain-measure.mjs <still.png> --layout ipad|iphone
//   node tests/rain-measure.mjs <still.png> --json    the numbers as JSON on the last line
// A mark is a connected patch of pixels brighter than the ground behind it. The ground is the picture with every
// bright thing narrower than `openPx` across taken out (an opening along the row), so the sky, the bow, the glass
// and the long ripples of the sea stay in the ground and the thin threads and heads of rain stand out of it.
// For each window it prints: the count of marks; the median and the spread (25th to 75th share) of their length,
// width and lean; and their brightness as a ratio to the ground behind them. Nothing here reaches a pixel of the app.
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// Named settings of the measure. Places are in px of the approved picture of each layout; a still of another
// size is read at the same shares of its width and height.
export const MEASURE = {
  openPx: 13, // the widest bright thing, across, that counts as a mark and not as ground
  over: 0.03, // a mark's pixel is this much brighter than the ground, of full white
  minArea: 6, // px: smaller patches are grain
  minLong: 4, // px: shorter patches are grain
  leanFrom: 2.5, // a mark has a lean when it is this many times longer than wide
  tail: [20, 40], // px of the approved picture: the long streaks, the marks that lead the eye, are counted over each
  // The iPad's and the iPhone's windows were laid over approved iPad 01 and iPhone 01 and looked at: each stands
  // under the belly, clear of the word NOW, of the hour ring and of the ring's icons. The bow crosses the right one.
  layouts: {
    desktop: { folder: 'desktop', width: 2816, height: 1584, windows: { left: [1080, 815, 1280, 995], middle: [1300, 815, 1500, 995], right: [1520, 815, 1720, 995] } },
    ipad: { folder: 'ipad', width: 2388, height: 1668, windows: { left: [1030, 880, 1150, 1010], middle: [1160, 880, 1280, 1010], right: [1290, 880, 1410, 1010] } },
    iphone: { folder: 'iphone', width: 1179, height: 2556, windows: { left: [450, 1500, 550, 1650], middle: [560, 1500, 660, 1650], right: [670, 1500, 770, 1650] } },
  },
};

export function pictureOf(layout) {
  const folder = join(ROOT, 'references', 'approved', 'screens', MEASURE.layouts[layout].folder);
  const name = readdirSync(folder).find((file) => / 01 /.test(file));
  return join(folder, name);
}

export function readImage(file) {
  const probe = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file]).toString().trim().split(',');
  const width = Number(probe[0]), height = Number(probe[1]);
  const rgb = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', file, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: width * height * 3 + 1024 });
  return { width, height, rgb };
}

const quantile = (sorted, q) => { if (sorted.length === 0) return NaN; const at = (sorted.length - 1) * q, lo = Math.floor(at), hi = Math.ceil(at); return sorted[lo] + (sorted[hi] - sorted[lo]) * (at - lo); };
const three = (values) => { const s = [...values].sort((a, b) => a - b); return { median: quantile(s, 0.5), q25: quantile(s, 0.25), q75: quantile(s, 0.75) }; };

/** The marks of one window `[x0, y0, x1, y1]` (px of this image). */
export function marksIn(image, box, scale = 1) {
  const half = Math.max(1, Math.round((MEASURE.openPx * scale - 1) / 2));
  const pad = half * 2 + 2;
  const x0 = Math.max(0, Math.round(box[0]) - pad), x1 = Math.min(image.width, Math.round(box[2]) + pad);
  const y0 = Math.max(0, Math.round(box[1])), y1 = Math.min(image.height, Math.round(box[3]));
  const w = x1 - x0, h = y1 - y0;
  const L = new Float32Array(w * h), ground = new Float32Array(w * h), low = new Float32Array(w);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = ((y + y0) * image.width + x + x0) * 3;
    L[y * w + x] = (0.2126 * image.rgb[i] + 0.7152 * image.rgb[i + 1] + 0.0722 * image.rgb[i + 2]) / 255;
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) { let m = 1; for (let k = Math.max(0, x - half); k <= Math.min(w - 1, x + half); k++) m = Math.min(m, L[y * w + k]); low[x] = m; }
    for (let x = 0; x < w; x++) { let m = 0; for (let k = Math.max(0, x - half); k <= Math.min(w - 1, x + half); k++) m = Math.max(m, low[k]); ground[y * w + x] = m; }
  }
  const inX0 = Math.round(box[0]) - x0, inX1 = Math.round(box[2]) - x0;
  const on = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = inX0; x < inX1; x++) if (L[y * w + x] - ground[y * w + x] > MEASURE.over) on[y * w + x] = 1;
  const marks = [], stack = [];
  for (let s = 0; s < w * h; s++) {
    if (on[s] !== 1) continue;
    on[s] = 2; stack.push(s);
    const px = [];
    while (stack.length > 0) {
      const p = stack.pop(); px.push(p);
      const cx = p % w, cy = (p - cx) / w;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const n = ny * w + nx;
        if (on[n] === 1) { on[n] = 2; stack.push(n); }
      }
    }
    if (px.length < MEASURE.minArea * scale * scale) continue;
    let mx = 0, my = 0, sl = 0, sg = 0, red = 0, blue = 0;
    for (const p of px) { mx += p % w; my += Math.floor(p / w); sl += L[p]; sg += ground[p]; const i = ((Math.floor(p / w) + y0) * image.width + (p % w) + x0) * 3; red += image.rgb[i]; blue += image.rgb[i + 2]; }
    mx /= px.length; my /= px.length;
    let xx = 0, yy = 0, xy = 0;
    for (const p of px) { const dx = (p % w) - mx, dy = Math.floor(p / w) - my; xx += dx * dx; yy += dy * dy; xy += dx * dy; }
    const ang = 0.5 * Math.atan2(2 * xy, xx - yy); // the long axis, from the row
    let ax = Math.cos(ang), ay = Math.sin(ang);
    if (ay < 0) { ax = -ax; ay = -ay; } // pointing down the picture
    let lo = Infinity, hi = -Infinity;
    for (const p of px) { const t = ((p % w) - mx) * ax + (Math.floor(p / w) - my) * ay; lo = Math.min(lo, t); hi = Math.max(hi, t); }
    const long = hi - lo + 1;
    if (long < MEASURE.minLong * scale) continue;
    const wide = px.length / long;
    marks.push({ x: mx + x0, y: my + y0, long: long / scale, wide: wide / scale, lean: long >= MEASURE.leanFrom * wide ? Math.atan2(ax, ay) * 180 / Math.PI : null, bright: sl / Math.max(sg, 1e-4), warm: red / Math.max(blue, 1), upper: my + y0 < (y0 + y1) / 2 });
  }
  return marks;
}

// The upper tail: the marks longer than `px`, their count, their mean brightness over the ground behind them, their
// mean width and their mean red over blue. The median of all marks hides these; they are the picture's leading mark.
const mean = (values) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : NaN);
function tailOf(marks, px) { return { px, count: marks.length, bright: mean(marks.map((m) => m.bright)), wide: mean(marks.map((m) => m.wide)), warm: mean(marks.map((m) => m.warm)), long: mean(marks.map((m) => m.long)) }; }

export function summary(marks) {
  const leans = marks.map((m) => m.lean).filter((v) => v !== null);
  return { count: marks.length, long: three(marks.map((m) => m.long)), wide: three(marks.map((m) => m.wide)), lean: three(leans), leaning: leans.length, bright: three(marks.map((m) => m.bright)), warm: three(marks.map((m) => m.warm)), tail: MEASURE.tail.map((px) => tailOf(marks.filter((m) => m.long > px), px)), upper: marks.filter((m) => m.upper).length, lower: marks.filter((m) => !m.upper).length };
}

/** Every window of a layout, read from one image. Lengths are in px of the approved picture's size. */
export function measure(file, layout = 'desktop') {
  const L = MEASURE.layouts[layout];
  const image = readImage(file);
  const kx = image.width / L.width, ky = image.height / L.height;
  const out = {};
  for (const [name, b] of Object.entries(L.windows)) out[name] = summary(marksIn(image, [b[0] * kx, b[1] * ky, b[2] * kx, b[3] * ky], kx));
  return out;
}

// The cloud's lower rim, read from the pixels: in each column, going up from the open sky under the belly, the first
// row where the ground (threads taken out) leaves the sky's own brightness and stays away. A thread drawn over the
// front of the glass crosses that row unbroken: it stands out of the ground from `need` rows under the rim to `need`
// rows over it without a break. Returns the columns read and the columns where a thread crosses.
export const RIM = { fromY: 815, step: 0.1, hold: 3, need: 10, x: [1060, 1640] };
export function rimCrossings(image, layout = 'desktop') {
  const Lw = MEASURE.layouts[layout].width, k = image.width / Lw;
  const half = Math.max(1, Math.round((MEASURE.openPx * k - 1) / 2));
  const xa = Math.round(RIM.x[0] * k), xb = Math.round(RIM.x[1] * k), y1 = Math.round(RIM.fromY * k), y0 = Math.max(0, y1 - Math.round(260 * k));
  const w = xb - xa + 2 * half, h = y1 - y0 + 1;
  const L = new Float32Array(w * h), ground = new Float32Array(w * h), low = new Float32Array(w);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) { const i = ((y + y0) * image.width + x + xa - half) * 3; L[y * w + x] = (0.2126 * image.rgb[i] + 0.7152 * image.rgb[i + 1] + 0.0722 * image.rgb[i + 2]) / 255; }
    for (let x = 0; x < w; x++) { let m = 1; for (let q = Math.max(0, x - half); q <= Math.min(w - 1, x + half); q++) m = Math.min(m, L[y * w + q]); low[x] = m; }
    for (let x = 0; x < w; x++) { let m = 0; for (let q = Math.max(0, x - half); q <= Math.min(w - 1, x + half); q++) m = Math.max(m, low[q]); ground[y * w + x] = m; }
  }
  const need = Math.round(RIM.need * k);
  const rim = new Int32Array(w).fill(-1);
  for (let x = half; x < w - half; x++) {
    let sky = 0; const n = Math.round(10 * k); for (let y = h - n; y < h; y++) sky += ground[y * w + x]; sky /= n;
    let run = 0;
    for (let y = h - n; y >= 0; y--) { run = Math.abs(ground[y * w + x] - sky) > RIM.step ? run + 1 : 0; if (run >= RIM.hold * k) { rim[x] = y + run - 1; break; } }
    if (rim[x] < need + 1 || rim[x] + need >= h) rim[x] = -1;
  }
  const on = (x, y) => x >= 0 && x < w && y >= 0 && y < h && L[y * w + x] - ground[y * w + x] > MEASURE.over;
  let read = 0, crossing = 0;
  for (let x = half; x < w - half; x++) {
    if (rim[x] < 0) continue; read++;
    // An unbroken run of thread, from `need` rows under the rim to `need` rows over it, stepping at most one column a row.
    let at = x, whole = on(x, rim[x] + need);
    for (let y = rim[x] + need - 1; whole && y >= rim[x] - need; y--) {
      if (on(at, y)) continue;
      if (on(at + 1, y)) at += 1; else if (on(at - 1, y)) at -= 1; else whole = false;
    }
    if (whole) { crossing++; if (process.env.RIM_DEBUG) console.log('crossing at', x + xa - half, rim[x] + y0); }
  }
  return { read, crossing };
}

const f = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : 'none');
const line = (s) => `count ${String(s.count).padStart(3)} | length ${f(s.long.median)} px (${f(s.long.q25)} to ${f(s.long.q75)}) | width ${f(s.wide.median, 2)} px (${f(s.wide.q25, 2)} to ${f(s.wide.q75, 2)}) | lean ${f(s.lean.median)} deg (${f(s.lean.q25)} to ${f(s.lean.q75)}; ${s.leaning} marks) | brightness ${f(s.bright.median, 2)} x ground (${f(s.bright.q25, 2)} to ${f(s.bright.q75, 2)}) | upper half ${s.upper}, lower half ${s.lower} | red over blue ${f(s.warm.median, 2)}`;
const tailLine = (s) => s.tail.map((t) => `over ${t.px} px: ${String(t.count).padStart(2)}, mean ${f(t.long)} px long, ${f(t.wide, 2)} px wide, ${f(t.bright, 2)} x ground, red over blue ${f(t.warm, 2)}`).join(' | ');
const pct = (a, b) => (Number.isFinite(a) && Number.isFinite(b) && b !== 0 ? `${(100 * (a / b - 1) >= 0 ? '+' : '')}${(100 * (a / b - 1)).toFixed(0)}%` : 'none');

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  const at = args.indexOf('--layout');
  const layout = at >= 0 ? args[at + 1] : 'desktop';
  const still = args.find((word, i) => !word.startsWith('--') && args[i - 1] !== '--layout');
  const picture = pictureOf(layout);
  const target = measure(picture, layout);
  console.log(`The picture (${layout}): ${picture.slice(ROOT.length + 1)}`);
  for (const [name, s] of Object.entries(target)) console.log(`  ${name.padEnd(6)} ${line(s)}`);
  for (const [name, s] of Object.entries(target)) console.log(`  ${name.padEnd(6)} ${tailLine(s)}`);
  let mine = null;
  if (still) {
    mine = measure(still, layout);
    console.log(`The still: ${still}`);
    for (const [name, s] of Object.entries(mine)) console.log(`  ${name.padEnd(6)} ${line(s)}`);
    for (const [name, s] of Object.entries(mine)) console.log(`  ${name.padEnd(6)} ${tailLine(s)}`);
    console.log('The still against the picture (count, length, width, lean, brightness over ground):');
    for (const [name, s] of Object.entries(mine)) {
      const t = target[name];
      console.log(`  ${name.padEnd(6)} ${pct(s.count, t.count)}, ${pct(s.long.median, t.long.median)}, ${pct(s.wide.median, t.wide.median)}, ${pct(s.lean.median, t.lean.median)} (${f(s.lean.median - t.lean.median)} deg), ${pct(s.bright.median - 1, t.bright.median - 1)}`);
    }
  }
  if (still && args.includes('--rim')) { const r = rimCrossings(readImage(still), layout); console.log(`The rim: ${r.read} columns read, a thread crosses the rim in ${r.crossing}`); }
  if (args.includes('--json')) console.log(JSON.stringify({ layout, picture: target, still: mine }));
}
