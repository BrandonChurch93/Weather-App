// The rain's measure: reads the marks of rain in a still and in the approved picture, in the same windows.
//   node tests/rain-measure.mjs                       the approved Desktop 01 alone (the target)
//   node tests/rain-measure.mjs <still.png>           the still beside the picture, with the ratio still / picture
//   node tests/rain-measure.mjs <still.png> --layout ipad|iphone
//   node tests/rain-measure.mjs <still.png> --json    the numbers as JSON on the last line
//   node tests/rain-measure.mjs --size-move <through.png> <fresh.png> [<through.png> <fresh.png> ...]
//                                                     D1184: the px that differ by more than 24 of 255 between a page that
//                                                     came through a size move and a fresh page of the same film frame;
//                                                     exits 1 where any pair has one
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
  speckPx: 6, // a mark shorter than this is a speck
  // The streak's light (D107): summed across the streak, out to `acrossPx` either side of its axis, per px of its
  // length: lift above ground times width, in px, so a soft halo counts though it is under `over`.
  acrossPx: 4,
  // The bead at a streak's foot: looked for in the last `beadPx` of its length; it is as tall as the run of rows
  // there that are at least half way from the streak's own width to the bead's widest.
  beadPx: 14,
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

// A size move (D1184): the px of two stills of one frame that differ by more than `over` levels of 255 in any channel, the
// rows they stand in and the largest difference. A page through a size move against a fresh page is to have none.
export const SIZE_MOVE = { over: 24 };
export function pxApart(a, b, over = SIZE_MOVE.over) {
  if (a.width !== b.width || a.height !== b.height) throw new Error(`the two stills are not one size: ${a.width}x${a.height} and ${b.width}x${b.height}`);
  let count = 0, most = 0, top = -1, bottom = -1;
  for (let i = 0; i < a.rgb.length; i += 3) {
    const d = Math.max(Math.abs(a.rgb[i] - b.rgb[i]), Math.abs(a.rgb[i + 1] - b.rgb[i + 1]), Math.abs(a.rgb[i + 2] - b.rgb[i + 2]));
    if (d > most) most = d;
    if (d > over) { count += 1; const y = Math.floor(i / 3 / a.width); if (top < 0) top = y; bottom = y; }
  }
  return { count, most, top, bottom };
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
  // The colour of a mark's own light (D117): the lift of red, of green and of blue over each one's own ground (the
  // same opening along the row). A mark's own red over blue is that of its pixels, ground and all, and a thin pale
  // mark takes the colour of its ground; this is the colour the mark adds.
  const liftOf = [0, 1, 2].map((c) => {
    const lift = new Float32Array(w * h), row = new Float32Array(w);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) { let m = 255; for (let k = Math.max(0, x - half); k <= Math.min(w - 1, x + half); k++) m = Math.min(m, image.rgb[((y + y0) * image.width + k + x0) * 3 + c]); row[x] = m; }
      for (let x = 0; x < w; x++) { let m = 0; for (let k = Math.max(0, x - half); k <= Math.min(w - 1, x + half); k++) m = Math.max(m, row[k]); lift[y * w + x] = Math.max(image.rgb[((y + y0) * image.width + x + x0) * 3 + c] - m, 0); }
    }
    return lift;
  });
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
    let mx = 0, my = 0, sl = 0, sg = 0, red = 0, blue = 0, peak = 0;
    for (const p of px) { peak = Math.max(peak, L[p]); mx += p % w; my += Math.floor(p / w); sl += L[p]; sg += ground[p]; const i = ((Math.floor(p / w) + y0) * image.width + (p % w) + x0) * 3; red += image.rgb[i]; blue += image.rgb[i + 2]; }
    mx /= px.length; my /= px.length;
    const own = [0, 0, 0]; for (const p of px) for (let c = 0; c < 3; c++) own[c] += liftOf[c][p];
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
    // The streak's light summed across it, per px of length, and the bead at its foot (the low end: t toward `hi`).
    let across = NaN, acrossWhite = NaN, bead = null;
    if (long >= MEASURE.tail[0] * scale) {
      const reach = MEASURE.acrossPx * scale; let sum = 0, white = 0;
      const bx0 = Math.max(0, Math.floor(mx - long)), bx1 = Math.min(w - 1, Math.ceil(mx + long)), by0 = Math.max(0, Math.floor(my - long)), by1 = Math.min(h - 1, Math.ceil(my + long));
      for (let yy2 = by0; yy2 <= by1; yy2++) for (let xx2 = bx0; xx2 <= bx1; xx2++) {
        const t = (xx2 - mx) * ax + (yy2 - my) * ay, d = Math.abs((xx2 - mx) * ay - (yy2 - my) * ax);
        if (t < lo || t > hi || d > reach) continue;
        const q = yy2 * w + xx2; sum += Math.max(L[q] / Math.max(ground[q], 1e-4) - 1, 0); white += Math.max(L[q] - ground[q], 0);
      }
      across = sum / long / scale; acrossWhite = white / long / scale;
      const rows = new Float32Array(Math.ceil(long) + 1), lift = new Float32Array(rows.length);
      for (const q of px) { const t = Math.min(rows.length - 1, Math.max(0, Math.round(((q % w) - mx) * ax + (Math.floor(q / w) - my) * ay - lo))); rows[t] += 1; lift[t] += L[q] / Math.max(ground[q], 1e-4); }
      const body = [...rows.slice(0, Math.max(1, rows.length - Math.round(MEASURE.beadPx * scale)))].sort((a, b) => a - b); const own = body[Math.floor(body.length / 2)];
      let most = 0; const from = Math.max(0, rows.length - Math.round(MEASURE.beadPx * scale));
      for (let t = from; t < rows.length; t++) most = Math.max(most, rows[t]);
      let tall = 0, sl2 = 0, n2 = 0;
      for (let t = from; t < rows.length; t++) if (rows[t] >= 0.5 * (own + most)) { tall++; sl2 += lift[t]; n2 += rows[t]; }
      bead = { wide: most / scale, tall: tall / scale, lift: n2 ? sl2 / n2 : NaN, over: most / Math.max(own, 1) };
      // The taper (the lead's order, piece 8): the mark's mean width over its lowest third against its top third.
      const third = Math.max(1, Math.floor(rows.length / 3)); const part = (a, b) => { let sum2 = 0; for (let t = a; t < b; t++) sum2 += rows[t]; return sum2 / Math.max(b - a, 1); };
      bead.taper = part(rows.length - third, rows.length) / Math.max(part(0, third), 0.5);
    }
    marks.push({ peak: peak * 255, own, across, acrossWhite, bead, ground: sg / px.length, x: mx + x0, y: my + y0, long: long / scale, wide: wide / scale, lean: long >= MEASURE.leanFrom * wide ? Math.atan2(ax, ay) * 180 / Math.PI : null, bright: sl / Math.max(sg, 1e-4), warm: red / Math.max(blue, 1), upper: my + y0 < (y0 + y1) / 2 });
  }
  return marks;
}

// The upper tail: the marks longer than `px`, their count, their mean brightness over the ground behind them, their
// mean width and their mean red over blue. The median of all marks hides these; they are the picture's leading mark.
const mean = (values) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : NaN);
function tailOf(marks, px) {
  const beads = marks.map((m) => m.bead).filter((b) => b);
  return { px, taper: three(beads.map((b) => b.taper)).median, longMid: three(marks.map((m) => m.long)).median, wideMid: three(marks.map((m) => m.wide)).median, count: marks.length, bright: mean(marks.map((m) => m.bright)), wide: mean(marks.map((m) => m.wide)), warm: mean(marks.map((m) => m.warm)), long: mean(marks.map((m) => m.long)),
    across: mean(marks.map((m) => m.across).filter(Number.isFinite)), acrossWhite: mean(marks.map((m) => m.acrossWhite).filter(Number.isFinite)), ground: mean(marks.map((m) => m.ground)), beadWide: mean(beads.map((b) => b.wide)), beadTall: mean(beads.map((b) => b.tall)), beadLift: mean(beads.map((b) => b.lift).filter(Number.isFinite)), beadOver: mean(beads.map((b) => b.over)) };
}

// The specks (the lead's order, D193): the marks shorter than `speckPx`. Their median width and length, and how
// bright the brightest tenth of them are: the mean, in levels of 255, of the brightest pixel of each of that tenth.
function specksOf(marks) {
  const specks = marks.filter((m) => m.long < MEASURE.speckPx);
  const peaks = specks.map((m) => m.peak).sort((a, b) => b - a);
  return { count: specks.length, wide: three(specks.map((m) => m.wide)), long: three(specks.map((m) => m.long)), top: mean(peaks.slice(0, Math.max(1, Math.round(peaks.length / 10)))), peak: three(peaks).median };
}

export function summary(marks) {
  const leans = marks.map((m) => m.lean).filter((v) => v !== null);
  const own = [0, 1, 2].map((c) => marks.reduce((a, m) => a + m.own[c], 0));
  return { speck: specksOf(marks), ownWarm: own[0] / Math.max(own[2], 1), ownGreen: own[0] / Math.max(own[1], 1), count: marks.length, long: three(marks.map((m) => m.long)), wide: three(marks.map((m) => m.wide)), lean: three(leans), leaning: leans.length, bright: three(marks.map((m) => m.bright)), warm: three(marks.map((m) => m.warm)), tail: MEASURE.tail.map((px) => tailOf(marks.filter((m) => m.long > px), px)), specks: marks.filter((m) => m.long < MEASURE.speckPx).length, upper: marks.filter((m) => m.upper).length, lower: marks.filter((m) => !m.upper).length };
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

// The crowns' reader (D107): in windows of open sea between the glass bodies, the bright blobs (patches this much
// over the mean of the sea about them, not longer than `round` times their width: a streak of rain is not a bead of
// spray), and the bursts they stand in (blobs nearer than `joinPx` to one another, `minBlobs` and over). A burst's
// width and height are those of the box about its blobs; its core is its largest blob.
// The sea's own glints are bright blobs too (D117): where a frame of the same still with the rain off is given
// (`base`), a pixel counts by its lift over that frame, not over the sea about it, so the sea is taken out. The
// picture has no such frame: it is read over the sea about each pixel.
export const CROWNS = { windows: [[1165, 1070, 1300, 1175], [1495, 1070, 1650, 1175]], over: 0.14, overBright: 0.3, aboutPx: 20, round: 2.5, joinPx: 12, minBlobs: 4 };
export function crownsIn(image, layout = 'desktop', over = CROWNS.over, base = null) {
  const L0 = MEASURE.layouts[layout]; const k = image.width / L0.width;
  const bursts = []; let blobCount = 0;
  for (const b of CROWNS.windows) {
    const x0 = Math.round(b[0] * k), y0 = Math.round(b[1] * k), x1 = Math.round(b[2] * k), y1 = Math.round(b[3] * k), w = x1 - x0, h = y1 - y0;
    const L = new Float32Array(w * h), B = base ? new Float32Array(w * h) : null;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = ((y + y0) * image.width + x + x0) * 3; L[y * w + x] = (0.2126 * image.rgb[i] + 0.7152 * image.rgb[i + 1] + 0.0722 * image.rgb[i + 2]) / 255;
      if (B) B[y * w + x] = (0.2126 * base.rgb[i] + 0.7152 * base.rgb[i + 1] + 0.0722 * base.rgb[i + 2]) / 255;
    }
    const sums = new Float64Array((w + 1) * (h + 1));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) sums[(y + 1) * (w + 1) + x + 1] = L[y * w + x] + sums[y * (w + 1) + x + 1] + sums[(y + 1) * (w + 1) + x] - sums[y * (w + 1) + x];
    const r = Math.round(CROWNS.aboutPx * k), on = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ax = Math.max(0, x - r), bx = Math.min(w, x + r + 1), ay = Math.max(0, y - r), by = Math.min(h, y + r + 1);
      const about = (sums[by * (w + 1) + bx] - sums[ay * (w + 1) + bx] - sums[by * (w + 1) + ax] + sums[ay * (w + 1) + ax]) / ((bx - ax) * (by - ay));
      if (L[y * w + x] - (B ? B[y * w + x] : about) > over) on[y * w + x] = 1;
    }
    const blobs = [], stack = [];
    for (let s = 0; s < w * h; s++) {
      if (on[s] !== 1) continue;
      on[s] = 2; stack.push(s); let n = 0, bx0 = w, bx1 = 0, by0 = h, by1 = 0;
      while (stack.length > 0) {
        const p = stack.pop(), px = p % w, py = (p - px) / w; n++;
        bx0 = Math.min(bx0, px); bx1 = Math.max(bx1, px); by0 = Math.min(by0, py); by1 = Math.max(by1, py);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const qx = px + dx, qy = py + dy; if (qx < 0 || qy < 0 || qx >= w || qy >= h) continue; const q = qy * w + qx; if (on[q] === 1) { on[q] = 2; stack.push(q); } }
      }
      const bw = bx1 - bx0 + 1, bh = by1 - by0 + 1;
      if (Math.max(bw, bh) > CROWNS.round * Math.min(bw, bh) && Math.max(bw, bh) > 6 * k) continue; // a streak of rain
      blobs.push({ x: (bx0 + bx1) / 2, y: (by0 + by1) / 2, x0: bx0, x1: bx1, y0: by0, y1: by1, wide: bw / k, tall: bh / k, area: n / (k * k) });
    }
    blobCount += blobs.length;
    const group = blobs.map((_, i) => i); const find = (i) => (group[i] === i ? i : (group[i] = find(group[i])));
    for (let i = 0; i < blobs.length; i++) for (let j = i + 1; j < blobs.length; j++) if (Math.hypot(blobs[i].x - blobs[j].x, blobs[i].y - blobs[j].y) < CROWNS.joinPx * k) group[find(i)] = find(j);
    const sets = new Map(); blobs.forEach((bl, i) => { const g = find(i); if (!sets.has(g)) sets.set(g, []); sets.get(g).push(bl); });
    for (const set of sets.values()) {
      if (set.length < CROWNS.minBlobs) continue;
      const core = set.reduce((m, bl) => (bl.area > m.area ? bl : m));
      bursts.push({ blobs: set.length, wide: (Math.max(...set.map((bl) => bl.x1)) - Math.min(...set.map((bl) => bl.x0)) + 1) / k, tall: (Math.max(...set.map((bl) => bl.y1)) - Math.min(...set.map((bl) => bl.y0)) + 1) / k, coreWide: core.wide, coreTall: core.tall, blobArea: mean(set.map((bl) => bl.area)) });
    }
  }
  return { blobs: blobCount, bursts: bursts.length, perBurst: mean(bursts.map((x) => x.blobs)), wide: mean(bursts.map((x) => x.wide)), tall: mean(bursts.map((x) => x.tall)), coreWide: mean(bursts.map((x) => x.coreWide)), coreTall: mean(bursts.map((x) => x.coreTall)), blobArea: mean(bursts.map((x) => x.blobArea)) };
}
const crownLine = (c) => `bright blobs ${c.blobs} | bursts ${c.bursts}, ${f(c.perBurst)} blobs each, ${f(c.wide)} px wide, ${f(c.tall)} px tall | core ${f(c.coreWide)} px wide, ${f(c.coreTall)} px tall | a blob ${f(c.blobArea)} px of area`;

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
const line = (s) => `count ${String(s.count).padStart(3)} | length ${f(s.long.median)} px (${f(s.long.q25)} to ${f(s.long.q75)}) | width ${f(s.wide.median, 2)} px (${f(s.wide.q25, 2)} to ${f(s.wide.q75, 2)}) | lean ${f(s.lean.median)} deg (${f(s.lean.q25)} to ${f(s.lean.q75)}; ${s.leaning} marks) | brightness ${f(s.bright.median, 2)} x ground (${f(s.bright.q25, 2)} to ${f(s.bright.q75, 2)}) | upper half ${s.upper}, lower half ${s.lower} | red over blue ${f(s.warm.median, 2)} | its own light's red over blue ${f(s.ownWarm, 2)}, red over green ${f(s.ownGreen, 2)}`;
const tailLine = (s) => s.tail.map((t) => `over ${t.px} px: ${String(t.count).padStart(2)}, mean ${f(t.long)} px long, ${f(t.wide, 2)} px wide, ${f(t.bright, 2)} x ground, red over blue ${f(t.warm, 2)}`).join(' | ');
const lightLine = (s) => `specks under ${MEASURE.speckPx} px: ${String(s.specks).padStart(3)} of ${s.count} | streaks over ${s.tail[0].px} px: light across ${f(s.tail[0].across, 2)} px of lift a px of length (${f(s.tail[0].acrossWhite, 2)} px of white, on ground ${f(s.tail[0].ground, 2)}) | bead at the foot ${f(s.tail[0].beadWide)} px wide (${f(s.tail[0].beadOver, 2)} x its streak), ${f(s.tail[0].beadTall)} px tall, ${f(s.tail[0].beadLift, 2)} x ground | long streaks' medians: ${f(s.tail[0].longMid)} px long, ${f(s.tail[0].wideMid, 2)} px wide, foot over top ${f(s.tail[0].taper, 2)} | middle marks (${MEASURE.speckPx} to ${MEASURE.tail[0]} px): ${s.count - s.specks - s.tail[0].count}`;
const speckLine = (s) => `the specks: ${String(s.speck.count).padStart(3)} | width ${f(s.speck.wide.median, 2)} px (${f(s.speck.wide.q25, 2)} to ${f(s.speck.wide.q75, 2)}) | length ${f(s.speck.long.median, 2)} px | brightest tenth ${f(s.speck.top, 0)} levels | median peak ${f(s.speck.peak, 0)} levels`;
const pct = (a, b) => (Number.isFinite(a) && Number.isFinite(b) && b !== 0 ? `${(100 * (a / b - 1) >= 0 ? '+' : '')}${(100 * (a / b - 1)).toFixed(0)}%` : 'none');

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  if (args[0] === '--size-move') {
    let bad = 0;
    for (let i = 1; i + 1 < args.length; i += 2) {
      const r = pxApart(readImage(args[i]), readImage(args[i + 1]));
      if (r.count > 0) bad += 1;
      console.log(`${args[i]} against ${args[i + 1]}: ${r.count} px over ${SIZE_MOVE.over} of 255${r.count > 0 ? `, rows ${r.top} to ${r.bottom}` : ''}, largest difference ${r.most}`);
    }
    process.exit(bad > 0 ? 1 : 0);
  }
  const at = args.indexOf('--layout');
  const layout = at >= 0 ? args[at + 1] : 'desktop';
  const baseAt = args.indexOf('--base');
  const base = baseAt >= 0 ? args[baseAt + 1] : null; // the same frame with the rain off, for --crowns
  const still = args.find((word, i) => !word.startsWith('--') && args[i - 1] !== '--layout' && args[i - 1] !== '--base');
  const picture = pictureOf(layout);
  const target = measure(picture, layout);
  console.log(`The picture (${layout}): ${picture.slice(ROOT.length + 1)}`);
  for (const [name, s] of Object.entries(target)) console.log(`  ${name.padEnd(6)} ${line(s)}`);
  for (const [name, s] of Object.entries(target)) console.log(`  ${name.padEnd(6)} ${tailLine(s)}`);
  for (const [name, s] of Object.entries(target)) console.log(`  ${name.padEnd(6)} ${lightLine(s)}`);
  for (const [name, s] of Object.entries(target)) console.log(`  ${name.padEnd(6)} ${speckLine(s)}`);
  let mine = null;
  if (still) {
    mine = measure(still, layout);
    console.log(`The still: ${still}`);
    for (const [name, s] of Object.entries(mine)) console.log(`  ${name.padEnd(6)} ${line(s)}`);
    for (const [name, s] of Object.entries(mine)) console.log(`  ${name.padEnd(6)} ${tailLine(s)}`);
    for (const [name, s] of Object.entries(mine)) console.log(`  ${name.padEnd(6)} ${lightLine(s)}`);
    for (const [name, s] of Object.entries(mine)) console.log(`  ${name.padEnd(6)} ${speckLine(s)}`);
    console.log('The still against the picture (count, length, width, lean, brightness over ground):');
    for (const [name, s] of Object.entries(mine)) {
      const t = target[name];
      console.log(`  ${name.padEnd(6)} ${pct(s.count, t.count)}, ${pct(s.long.median, t.long.median)}, ${pct(s.wide.median, t.wide.median)}, ${pct(s.lean.median, t.lean.median)} (${f(s.lean.median - t.lean.median)} deg), ${pct(s.bright.median - 1, t.bright.median - 1)}`);
    }
  }
  if (still && args.includes('--rim')) { const r = rimCrossings(readImage(still), layout); console.log(`The rim: ${r.read} columns read, a thread crosses the rim in ${r.crossing}`); }
  if (args.includes('--crowns') && layout === 'desktop') {
    for (const over of [CROWNS.over, CROWNS.overBright]) {
      console.log(`The crowns over ${over}, the picture: ${crownLine(crownsIn(readImage(picture), layout, over))}`);
      if (still) console.log(`The crowns over ${over}, the still${base ? ' less the sea' : ''}:   ${crownLine(crownsIn(readImage(still), layout, over, base ? readImage(base) : null))}`);
    }
  }
  if (args.includes('--json')) console.log(JSON.stringify({ layout, picture: target, still: mine }));
}
