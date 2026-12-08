// npm run framing -- --all            every screen on the three reference frames
// npm run framing -- <screen> <layout>   one, for example `week ipad`
// npm run framing -- <screen> <layout> --objects   and the stand-in's box by object: each staged object the
//                                       hero's pattern takes, its own box beside the config's, the sides it sets
//
// The camera solver's measuring tool (kit/spec/MOTION.md section 12). For a
// screen and a layout it reads the approved picture in
// references/approved/screens/, counts pixels for the horizon's row and the
// hero's box, stages the same screen through the scenes (the blockout) and
// projects the hero's stand-in boxes with the staged camera, and prints the
// config's figure, the picture's and the blockout's side by side, with
// stand-in minus picture. `--all` writes out/work/framing.json and one sheet a
// layout, out/work/framing-<layout>.jpg.
// Exit 0: measured. Exit 2: a bad call. Exit 3: a screen's hero pattern (tools/lib/framing-screens.mjs) matches no staged
// object, so nothing of its stand-in's box was measured; each is named on a line that begins NO HERO, the rest is still
// measured and written.
//
// HOW IT COUNTS, and what that is worth.
// - The picture is drawn at the reference frame's size in CSS px, so every
//   figure is in the units of section 12.
// - Horizon: in every second column, the row with the largest step of
//   brightness within HORIZON_REACH_PX of the config's row; the horizon is the
//   median of those rows. `agree` is the share of columns within the framing
//   tolerance of it; `left` and `right` are the medians of the outer quarters
//   (their difference is how level the picture's horizon is). Under
//   WEAK_AGREE the row is reported and marked weak.
// - Hero's box (the lead's rule for glass against sky, where a picture has no
//   alpha): sky and sea are smooth along a row and glass is not, so a pixel is
//   loud where its colour departs by more than CONTRAST_STEP from a copy of
//   its own row blurred BLUR_PX each way (blurring the row, not the column,
//   keeps the horizon quiet). Loud pixels join across gaps under QUIET_PX; a
//   stretch counts when it is at least RUN_PX long and touches the config's
//   box. From the box it grows outward and stops at the first quiet QUIET_PX.
//   The blur spreads an edge over its own width, so each end of a stretch is
//   then put on the picture's steepest step within BLUR_PX inside it. A side
//   is the outermost such place over the rows (or columns) of the box (the
//   OUTER_SHARE percentile, so a few stray lines do not set it), in edge
//   coordinates: the first hero pixel on the left and top, one past the last
//   on the right and bottom. A flat top or foot has no step along its own
//   row, so its side is found by what the glass shows inside it, if anything.
// - A side is `firm` when it stopped by itself inside the reach and does not
//   move by more than FIRM_PX when the step is made FIRM_TIMES larger and
//   smaller. Otherwise it is `weak` and the reason is printed: it moves with
//   the step (a soft edge, a glow, a reflection), it did not stop (a card,
//   type or another object touches the hero), no sky lies beside the hero in
//   the row, or the frame cuts it. NO CONFIG LINE IS TO BE DRAWN FROM A WEAK
//   SIDE. A weak side may be marked by hand on a 4x crop with a ruler grid
//   (`npm run framing -- <screen> <layout> --crop=<x0|x1|y0|y1>[,<px along the side>]`
//   writes one to out/work/, centred on the config's side at the middle of the box or at the px given) and entered in
//   HAND_MARKS below; it is then reported as `hand`.
// - So the search is seeded by the config's box: it can confirm or correct a
//   side within the reach, and it cannot find a hero that is somewhere else.
// - The Map's camera looks down (12.7): its slab is projected in true
//   perspective about the frame's middle row.
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createServer } from 'vite';
import { launch } from './lib/browser.mjs';
import { readJson, ROOT } from './lib/facts.mjs';
import { cutAtFrame, NO_HERO, SCREENS } from './lib/framing-screens.mjs';

const HORIZON_REACH_PX = 40;
const WEAK_AGREE = 0.35;
/** How far a side may grow past the config's box: a share of the box's width, and at least this many px. */
const EDGE_REACH_SHARE = 0.2;
const EDGE_REACH_LEAST_PX = 24;
/** The blur of a row that stands for its sky and sea: this many px each way, CSS px. */
const BLUR_PX = 12;
/** The lead's rule: a run of at least 12 px, stopped at the first quiet 6 px. */
const RUN_PX = 12;
const QUIET_PX = 6;
/** A colour channel's step (of 255) over the row's sky that counts as loud, and the factor it is tried larger and smaller by. */
const CONTRAST_STEP = 12;
const FIRM_TIMES = 1.5;
/** CSS px: how far a firm side may move between the three steps. */
const FIRM_PX = 2;
const OUTER_SHARE = 0.03;
const LEAST_LINES = 5;
/** The crop for marking a side by hand: CROP_MARGIN_PX each way across the config's side and CROP_ALONG_PX each way along it, drawn CROP_TIMES larger, a ruler line every GRID_PX and a figure every GRID_LABEL_PX (CSS px of the reference frame). */
const CROP_MARGIN_PX = 40;
const CROP_ALONG_PX = 80;
const CROP_TIMES = 4;
const GRID_PX = 10;
const GRID_LABEL_PX = 50;
const SHEET_PX = 1200;
const SHEET_ACROSS = { desktop: 4, ipad: 4, iphone: 8 };
const MOST_BYTES = 400000;
const LABEL_PX = 12;
const DEG = Math.PI / 180;
/**
 * Sides marked by hand on a 4x crop with a ruler grid, where counting is weak:
 * `<screen number> <layout>` to `{ x0?, x1?, y0?, y1?, horizon? }`. Read to
 * about 1 px (Dec 5, 2026). The ring's top on Wind: the counting takes the
 * pointed mark over the ring for the ring; by hand the ring's own crest is
 * read beside the mark.
 */
const HAND_MARKS = {
  '4 desktop': { y0: 183 },
  '4 ipad': { y0: 189 },
  '4 iphone': { y0: 369 },
};

const LAYOUTS = ['desktop', 'ipad', 'iphone'];
const FOLDER_WORD = { desktop: 'Desktop', ipad: 'iPad', iphone: 'iPhone' };

const config = readJson('config/showcase.json');
const args = process.argv.slice(2);
const all = args.includes('--all');
const byObject = args.includes('--objects');
const byCorner = args.includes('--corners');
const wanted = args.filter((arg) => !arg.startsWith('--'));
const cropArg = args.find((arg) => arg.startsWith('--crop='));
const crop = cropArg ? { side: cropArg.slice(7).split(',')[0], along: cropArg.includes(',') ? Number(cropArg.split(',')[1]) : null } : null;
if (!all && wanted.length !== 2) {
  console.error('usage: npm run framing -- --all | <screen> <layout> [--objects [--corners]] [--crop=<x0|x1|y0|y1>[,<px along the side>]]');
  process.exit(2);
}

const mean = (value) => (Array.isArray(value) ? value.reduce((a, b) => a + b, 0) / value.length : value);
const round = (n) => (n === null || n === undefined ? null : Math.round(n * 10) / 10);
const tolerance = (box) => Math.max(config.framing.boxPx, config.framing.boxShare * (box.x1 - box.x0));

function configOf(screen, layout) {
  const held = screen.key === 'now' ? config.camera.now[layout] : config.camera.screens[screen.key][layout];
  return { horizonY: held.horizonY === null || held.horizonY === undefined ? null : mean(held.horizonY), box: held.box ?? null };
}

function pictureFile(screen, layout) {
  const folder = join(ROOT, 'references', 'approved', 'screens', layout);
  const start = `Weather App - ${FOLDER_WORD[layout]} ${String(screen.n).padStart(2, '0')} `;
  const name = readdirSync(folder).find((file) => file.startsWith(start));
  if (!name) throw new Error(`No approved picture starts ${start}`);
  return join(folder, name);
}

/** The corners of a staged box in the world: scale, then the turn (degrees, order XYZ as the stand-in's drawer applies it), then the place. */
function corners(object) {
  const [w, h, d] = object.box.map((side, i) => side * object.at.scale[i]);
  const [rx, ry, rz] = object.at.rotation.map((turn) => turn * DEG);
  const out = [];
  for (const sx of [-0.5, 0.5]) for (const sy of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) {
    let [x, y, z] = [sx * w, sy * h, sz * d];
    [x, y] = [x * Math.cos(rz) - y * Math.sin(rz), x * Math.sin(rz) + y * Math.cos(rz)];
    [x, z] = [x * Math.cos(ry) + z * Math.sin(ry), -x * Math.sin(ry) + z * Math.cos(ry)];
    [y, z] = [y * Math.cos(rx) - z * Math.sin(rx), y * Math.sin(rx) + z * Math.cos(rx)];
    out.push([x + object.at.position[0], y + object.at.position[1], z + object.at.position[2]]);
  }
  return out;
}

/** One staged object's box as the staged camera sees it, CSS px. Under a level camera the box is taken at its own plane (its centre's depth), as section 12 solves a box; under a camera that looks down every corner is seen in true perspective about the frame's middle row. */
function objectBox(camera, hero, size) {
  const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  for (const [px, py] of objectCorners(camera, hero, size)) {
    box.x0 = Math.min(box.x0, px); box.x1 = Math.max(box.x1, px); box.y0 = Math.min(box.y0, py); box.y1 = Math.max(box.y1, py);
  }
  return box;
}

/**
 * The eight corners of one staged object's box as the staged camera sees them, CSS px, in the order of `corners` (x, then y,
 * then z, the low side first: the first four are the box's left face, the even ones its far side). `--corners` prints them, so
 * a sheet can draw a staged box's own outline on a picture and not only the box around it.
 */
function objectCorners(camera, hero, size) {
  const pitch = camera.pitchDeg * DEG;
  const plane = camera.position[2] - hero.at.position[2];
  return corners(hero).map(([x, y, z]) => {
    if (camera.pitchDeg === 0 && camera.horizonY !== null) {
      return [camera.axisX + (camera.focalPx * (x - camera.position[0])) / plane, camera.horizonY - (camera.focalPx * (y - camera.position[1])) / plane];
    }
    const v = [x - camera.position[0], y - camera.position[1], z - camera.position[2]];
    const depth = -v[1] * Math.sin(pitch) - v[2] * Math.cos(pitch);
    const up = v[1] * Math.cos(pitch) - v[2] * Math.sin(pitch);
    return [camera.axisX + (camera.focalPx * v[0]) / depth, (camera.horizonY ?? size.height / 2) - (camera.focalPx * up) / depth];
  });
}

/** The staged objects the screen's pattern takes as the hero, each with its own box (`--objects` prints them). */
function heroBoxes(frame, screen, size) {
  return frame.objects.filter((object) => screen.hero.test(object.id)).map((object) => ({ id: object.id, object, box: objectBox(frame.camera, object, size) }));
}

/**
 * The hero's box as the staged camera sees it, CSS px: the box around the boxes of every object the pattern takes; where the
 * screen's hero is cut by the frame in the kit's own words (`cut`, tools/lib/framing-screens.mjs: Tonight's ribbon), cut at the frame.
 */
function standInBox(frame, screen, size) {
  const heroes = heroBoxes(frame, screen, size);
  if (heroes.length === 0) return null;
  const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  for (const hero of heroes) {
    box.x0 = Math.min(box.x0, hero.box.x0); box.x1 = Math.max(box.x1, hero.box.x1); box.y0 = Math.min(box.y0, hero.box.y0); box.y1 = Math.max(box.y1, hero.box.y1);
  }
  return screen.cut ? cutAtFrame(box, size) : box;
}

/** Runs in the page: counts pixels on one picture drawn at the frame's size. */
function countInPage({ url, width, height, seed, box, set }) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onerror = () => reject(new Error('picture did not load'));
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      context.imageSmoothingQuality = 'high';
      context.drawImage(image, 0, 0, width, height);
      const data = context.getImageData(0, 0, width, height).data;
      const at = (x, y) => { const i = (y * width + x) * 4; return [data[i], data[i + 1], data[i + 2]]; };
      const light = (x, y) => { const [r, g, b] = at(x, y); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const median = (list) => { const sorted = [...list].sort((a, b) => a - b); return sorted.length ? sorted[Math.floor(sorted.length / 2)] : null; };
      const out = { horizon: null, box: null };

      if (seed !== null) {
        const rows = [];
        for (let x = 0; x < width; x += 2) {
          let best = -1; let bestRow = null;
          for (let y = Math.max(3, Math.round(seed) - set.horizonReach); y <= Math.min(height - 4, Math.round(seed) + set.horizonReach); y += 1) {
            const step = Math.abs(light(x, y) + light(x, y + 1) + light(x, y + 2) - light(x, y - 1) - light(x, y - 2) - light(x, y - 3));
            if (step > best) { best = step; bestRow = y; }
          }
          rows.push({ x, row: bestRow });
        }
        const row = median(rows.map((one) => one.row));
        out.horizon = {
          row,
          left: median(rows.filter((one) => one.x < width / 4).map((one) => one.row)),
          right: median(rows.filter((one) => one.x >= (3 * width) / 4).map((one) => one.row)),
          agree: rows.filter((one) => Math.abs(one.row - row) <= set.horizonPx).length / rows.length,
        };
      }

      if (box) {
        const reach = Math.max(set.edgeLeast, Math.round(set.edgeShare * (box.x1 - box.x0)));
        const bx0 = Math.round(box.x0); const bx1 = Math.round(box.x1); const by0 = Math.round(box.y0); const by1 = Math.round(box.y1);
        const gx0 = Math.max(0, bx0 - reach); const gx1 = Math.min(width, bx1 + reach); const gy0 = Math.max(0, by0 - reach); const gy1 = Math.min(height, by1 + reach);
        const gw = gx1 - gx0; const gh = gy1 - gy0;
        // The local contrast of every pixel of the grown box: its colour against a copy of its own row blurred over set.blur px each way.
        const contrast = new Float32Array(gw * gh);
        const raw = new Float32Array(gw * gh);
        for (let y = gy0; y < gy1; y += 1) {
          const sums = [new Float64Array(width + 1), new Float64Array(width + 1), new Float64Array(width + 1)];
          for (let x = 0; x < width; x += 1) { const p = at(x, y); for (let i = 0; i < 3; i += 1) sums[i][x + 1] = sums[i][x] + p[i]; }
          for (let x = gx0; x < gx1; x += 1) {
            const from = Math.max(0, x - set.blur); const to = Math.min(width, x + set.blur + 1);
            const p = at(x, y);
            let most = 0;
            for (let i = 0; i < 3; i += 1) most = Math.max(most, Math.abs(p[i] - (sums[i][to] - sums[i][from]) / (to - from)));
            contrast[(y - gy0) * gw + (x - gx0)] = most;
            raw[(y - gy0) * gw + (x - gx0)] = light(x, y);
          }
        }
        // One line (a row or a column of the grown box): the stretch of loud pixels that touches the box, [first, one past last], or null.
        // A blur spreads an edge over its own width, so each end is then put on the steepest step of the picture within set.blur px inside it.
        const stretch = (read, light1, length, b0, b1, step) => {
          let first = null; let last = null; let start = null; let quiet = 0; let end = null;
          const close = () => { if (start !== null && end - start >= set.run && end > b0 && start < b1) { if (first === null || start < first) first = start; if (last === null || end > last) last = end; } start = null; };
          for (let i = 0; i < length; i += 1) {
            if (read(i) > step) { if (start === null) start = i; end = i + 1; quiet = 0; } else if (start !== null) { quiet += 1; if (quiet >= set.quiet) close(); }
          }
          close();
          if (first === null) return null;
          const steepest = (from, to) => { let best = -1; let where = from; for (let i = Math.max(1, from); i <= Math.min(length - 1, to); i += 1) { const d = Math.abs(light1(i) - light1(i - 1)); if (d > best) { best = d; where = i; } } return where; };
          return [first === 0 ? 0 : steepest(first, first + set.blur), last === length ? length : steepest(last - set.blur, last)];
        };
        const skyless = new Uint8Array(gh);
        const measure = (step) => {
          const lefts = []; const rights = []; const tops = []; const bottoms = [];
          for (let y = Math.max(by0, gy0); y < Math.min(by1, gy1); y += 1) {
            if (skyless[y - gy0]) continue;
            const found = stretch((i) => contrast[(y - gy0) * gw + i], (i) => raw[(y - gy0) * gw + i], gw, bx0 - gx0, bx1 - gx0, step);
            if (found) { lefts.push(found[0] + gx0); rights.push(found[1] + gx0); }
          }
          for (let x = Math.max(bx0, gx0); x < Math.min(bx1, gx1); x += 1) {
            const found = stretch((i) => contrast[i * gw + (x - gx0)], (i) => raw[i * gw + (x - gx0)], gh, by0 - gy0, by1 - gy0, step);
            if (found) { tops.push(found[0] + gy0); bottoms.push(found[1] + gy0); }
          }
          const outer = (list, dir) => { if (list.length < set.leastLines) return null; const sorted = [...list].sort((a, b) => (a - b) * dir); return sorted[Math.floor(sorted.length * set.outerShare)]; };
          return { x0: outer(lefts, 1), x1: outer(rights, -1), y0: outer(tops, 1), y1: outer(bottoms, -1), lines: { x0: lefts.length, x1: rights.length, y0: tops.length, y1: bottoms.length } };
        };
        const tries = [measure(set.contrastStep / set.firmTimes), measure(set.contrastStep), measure(set.contrastStep * set.firmTimes)];
        const skylessRows = skyless.reduce((a, b) => a + b, 0);
        const side = (name, limit, frameLimit) => {
          const places = tries.map((one) => one[name]);
          const at2 = places[1];
          const lines = tries[1].lines[name];
          if (at2 === null) return { at: null, why: skylessRows > gh / 2 ? 'weak: no sky beside the hero in its rows' : 'weak: too few lines found a run', lines };
          if (at2 === frameLimit) return { at: at2, why: 'weak: cut by the frame', lines };
          if (at2 === limit) return { at: at2, why: 'weak: did not stop inside the reach', lines };
          const moved = places.some((p) => p === null) ? Infinity : Math.max(...places) - Math.min(...places);
          if (moved > set.firmPx) return { at: at2, why: `weak: moves ${Number.isFinite(moved) ? moved : 'out of sight'} px with the step`, lines };
          return { at: at2, why: 'firm', lines };
        };
        out.box = { x0: side('x0', gx0, 0), x1: side('x1', gx1, width), y0: side('y0', gy0, 0), y1: side('y1', gy1, height), reach };
      }
      resolve(out);
    };
    image.src = url;
  });
}

const dataUrl = (file) => `data:image/${file.endsWith('.png') ? 'png' : 'jpeg'};base64,${readFileSync(file).toString('base64')}`;
const jobs = [];
for (const layout of LAYOUTS) for (const screen of SCREENS) {
  if (all || (wanted[1] === layout && (wanted[0] === screen.key || wanted[0] === screen.label.toLowerCase().replace(/ /g, '-') || Number(wanted[0]) === screen.n))) jobs.push({ screen, layout });
}
if (jobs.length === 0) { console.error(`nothing matches ${wanted.join(' ')}`); process.exit(2); }
/** The exit code when a hero's pattern matches no staged object (2 stays the bad call), and the lines said of it. */
const NO_HERO_EXIT = 3;
const noHero = [];

const vite = await createServer({ root: ROOT, logLevel: 'error', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
const { browser } = await launch();
const rows = [];
try {
  const { loadConfig } = await vite.ssrLoadModule(join(ROOT, 'src/core/config/index.ts'));
  const { parseAddress } = await vite.ssrLoadModule(join(ROOT, 'src/app/address.ts'));
  const { stageFrame } = await vite.ssrLoadModule(join(ROOT, 'src/scenes/index.ts'));
  const app = loadConfig();
  const context = await browser.newContext({ viewport: { width: SHEET_PX, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.setContent('<body></body>');
  const pictures = {};

  for (const { screen, layout } of jobs) {
    const size = config.sizes[layout];
    const held = configOf(screen, layout);
    const file = pictureFile(screen, layout);
    const url = dataUrl(file);
    pictures[`${layout} ${screen.n}`] = url;
    const counted = await page.evaluate(countInPage, {
      url, width: size.width, height: size.height, seed: held.horizonY, box: held.box,
      set: { horizonReach: HORIZON_REACH_PX, horizonPx: config.framing.horizonPx, edgeShare: EDGE_REACH_SHARE, edgeLeast: EDGE_REACH_LEAST_PX, blur: BLUR_PX, run: RUN_PX, quiet: QUIET_PX, contrastStep: CONTRAST_STEP, firmTimes: FIRM_TIMES, firmPx: FIRM_PX, outerShare: OUTER_SHARE, leastLines: LEAST_LINES },
    });
    if (crop && held.box && ['x0', 'x1', 'y0', 'y1'].includes(crop.side)) {
      const upright = crop.side[0] === 'x';
      const across = held.box[crop.side];
      const along = crop.along ?? (upright ? (held.box.y0 + held.box.y1) / 2 : (held.box.x0 + held.box.x1) / 2);
      const x0 = Math.round(upright ? across - CROP_MARGIN_PX : along - CROP_ALONG_PX); const y0 = Math.round(upright ? along - CROP_ALONG_PX : across - CROP_MARGIN_PX);
      const w = 2 * (upright ? CROP_MARGIN_PX : CROP_ALONG_PX); const h = 2 * (upright ? CROP_ALONG_PX : CROP_MARGIN_PX);
      let grid = '';
      for (let x = Math.ceil(x0 / GRID_PX) * GRID_PX; x < x0 + w; x += GRID_PX) grid += `<div style="position:absolute;left:${(x - x0) * CROP_TIMES}px;top:0;width:1px;height:100%;background:rgba(255,255,255,${x % GRID_LABEL_PX === 0 ? 0.9 : 0.3})"></div>${x % GRID_LABEL_PX === 0 ? `<div style="position:absolute;left:${(x - x0) * CROP_TIMES + 2}px;top:0;font:11px monospace;color:#fff;background:#000">${x}</div>` : ''}`;
      for (let y = Math.ceil(y0 / GRID_PX) * GRID_PX; y < y0 + h; y += GRID_PX) grid += `<div style="position:absolute;top:${(y - y0) * CROP_TIMES}px;left:0;height:1px;width:100%;background:rgba(255,255,255,${y % GRID_LABEL_PX === 0 ? 0.9 : 0.3})"></div><div style="position:absolute;top:${(y - y0) * CROP_TIMES + 1}px;left:0;font:11px monospace;color:#fff;background:#000">${y}</div>`;
      await page.setViewportSize({ width: w * CROP_TIMES, height: h * CROP_TIMES });
      await page.setContent(`<body style="margin:0;background:#000"><div style="position:relative;width:${w * CROP_TIMES}px;height:${h * CROP_TIMES}px;overflow:hidden"><img src="${url}" style="position:absolute;left:${-x0 * CROP_TIMES}px;top:${-y0 * CROP_TIMES}px;width:${size.width * CROP_TIMES}px;height:${size.height * CROP_TIMES}px;image-rendering:pixelated">${grid}</div></body>`, { waitUntil: 'load' });
      await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => null))));
      const out = join(ROOT, 'out', 'work');
      mkdirSync(out, { recursive: true });
      const cropFile = join(out, `framing-crop-${String(screen.n).padStart(2, '0')}-${layout}-${crop.side}.png`);
      await page.screenshot({ path: cropFile, type: 'png' });
      console.log(`${cropFile}: ${crop.side} of the config is ${across}; counted ${counted.box?.[crop.side]?.at ?? 'none'} (${counted.box?.[crop.side]?.why ?? 'n/a'})`);
      await page.setContent('<body></body>');
    }
    const frame = stageFrame({
      address: parseAddress(screen.route, app),
      format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
      motionBars: 0, worldMs: Date.parse(app.showcase.moment),
      place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 }, values: null, config: app,
    });
    const standIn = standInBox(frame, screen, size);
    // A hero's pattern that matches no staged object measures nothing of the stand-in's box. It is said by name and the tool
    // ends with NO_HERO_EXIT, unless the pair is named in NO_HERO (no hero is staged there by rule).
    const ruledOut = NO_HERO[`${screen.n} ${layout}`];
    if (standIn === null && !ruledOut) {
      const line = `NO HERO: ${layout} ${String(screen.n).padStart(2, '0')} ${screen.label}: the pattern ${String(screen.hero)} matches none of the ${frame.objects.length} staged objects (${frame.objects.map((object) => object.id).join(', ')}); nothing of the stand-in's box is measured`;
      console.error(line);
      noHero.push(line);
    }
    const mark = HAND_MARKS[`${screen.n} ${layout}`] ?? {};
    const picture = { horizon: null, horizonHow: 'no horizon in frame', box: null };
    if (counted.horizon) {
      picture.horizon = mark.horizon ?? counted.horizon.row;
      picture.horizonHow = mark.horizon !== undefined ? 'hand' : counted.horizon.agree >= WEAK_AGREE ? 'counted' : 'counted, weak';
      picture.horizonLeft = counted.horizon.left; picture.horizonRight = counted.horizon.right; picture.horizonAgree = round(counted.horizon.agree * 100) / 100;
    }
    if (counted.box) {
      picture.box = {}; picture.boxHow = {};
      for (const sideName of ['x0', 'x1', 'y0', 'y1']) {
        picture.box[sideName] = mark[sideName] ?? counted.box[sideName].at;
        picture.boxHow[sideName] = mark[sideName] !== undefined ? 'hand' : counted.box[sideName].why;
      }
    }
    const tol = held.box ? tolerance(held.box) : null;
    const minus = (a, b) => (a === null || a === undefined || b === null || b === undefined ? null : round(a - b));
    const sides = (a, b) => (a && b ? { x0: minus(a.x0, b.x0), x1: minus(a.x1, b.x1), y0: minus(a.y0, b.y0), y1: minus(a.y1, b.y1) } : null);
    const row = {
      n: screen.n, screen: screen.label, layout, picture: file.slice(ROOT.length + 1),
      tolerancePx: round(tol), horizonTolerancePx: config.framing.horizonPx,
      config: held,
      counted: picture,
      standIn: { horizonY: frame.camera.horizonY, box: standIn ? { x0: round(standIn.x0), x1: round(standIn.x1), y0: round(standIn.y0), y1: round(standIn.y1) } : null, camera: { heightM: frame.camera.position[1], distanceM: frame.camera.position[2], focalPx: frame.camera.focalPx, axisX: frame.camera.axisX, pitchDeg: frame.camera.pitchDeg } },
      standInMinusPicture: { horizon: minus(frame.camera.horizonY, picture.horizon), box: sides(standIn, picture.box) },
      standInMinusConfig: { horizon: minus(frame.camera.horizonY, held.horizonY), box: sides(standIn, held.box) },
      configMinusPicture: { horizon: minus(held.horizonY, picture.horizon), box: sides(held.box, picture.box) },
    };
    // The camera of 12.2 solved from what was counted, on Now alone (the formulas of 12.2).
    if (screen.key === 'now' && picture.box && picture.horizon !== null && picture.box.x0 !== null && picture.box.x1 !== null && picture.box.y1 !== null) {
      const widthPx = picture.box.x1 - picture.box.x0;
      row.solved = { heightM: round((config.world.sculptureLowM - ((picture.horizon - picture.box.y1) * config.world.sculptureWidthM) / widthPx) * 1000) / 1000, distanceM: round(((config.camera.focalPx[layout] * config.world.sculptureWidthM) / widthPx) * 100) / 100, config: { heightM: config.camera.now[layout].heightM, distanceM: config.camera.now[layout].distanceM } };
    }
    rows.push(row);
    const show = (b) => (b ? `${b.x0 ?? '?'}..${b.x1 ?? '?'} x ${b.y0 ?? '?'}..${b.y1 ?? '?'}` : 'none');
    console.log(`${layout} ${String(screen.n).padStart(2, '0')} ${screen.label}: horizon config ${held.horizonY ?? 'none'}, picture ${picture.horizon ?? 'none'} (${picture.horizonHow}), stand-in ${frame.camera.horizonY ?? 'none'}, stand-in minus picture ${row.standInMinusPicture.horizon ?? 'n/a'} | box config ${show(held.box)}, picture ${show(picture.box)}, stand-in ${show(row.standIn.box)}, stand-in minus picture ${row.standInMinusPicture.box ? show(row.standInMinusPicture.box) : 'n/a'}, stand-in minus config ${row.standInMinusConfig.box ? show(row.standInMinusConfig.box) : 'n/a'} (tolerance ${round(tol) ?? 'n/a'})`);
    if (byObject) {
      // The stand-in's box by object: every staged object the pattern takes, its own box, its box minus the config's, and
      // the sides of the whole stand-in's box that it sets (so an excess or a lack is named by the object that makes it).
      const heroes = heroBoxes(frame, screen, size);
      row.standIn.objects = heroes.map((hero) => ({ id: hero.id, corners: objectCorners(frame.camera, hero.object, size).map(([x, y]) => [round(x), round(y)]), box: { x0: round(hero.box.x0), x1: round(hero.box.x1), y0: round(hero.box.y0), y1: round(hero.box.y1) }, positionM: hero.object.at.position, sizeM: hero.object.box.map((side, i) => side * hero.object.at.scale[i]), rotationDeg: hero.object.at.rotation }));
      console.log(`  pattern ${String(screen.hero)}: ${heroes.length} of the ${frame.objects.length} staged objects${screen.cut ? `, their box cut at the frame (${size.width} x ${size.height}); each object's own box below is whole` : ''}; config's box ${show(held.box)}, tolerance ${round(tol) ?? 'none'}`);
      for (const hero of row.standIn.objects) {
        const sets = standIn ? ['x0', 'x1', 'y0', 'y1'].filter((sideName) => Math.abs(hero.box[sideName] - round(standIn[sideName])) < 0.05) : [];
        const off = sides(hero.box, held.box);
        console.log(`  ${hero.id}: box ${show(hero.box)}; minus config ${off ? `x0 ${off.x0}, x1 ${off.x1}, y0 ${off.y0}, y1 ${off.y1}` : 'n/a'}; at ${hero.positionM.map((n) => Math.round(n * 1000) / 1000).join(', ')} m, ${hero.sizeM.map((n) => Math.round(n * 1000) / 1000).join(' x ')} m${hero.rotationDeg.some((turn) => turn !== 0) ? `, turned ${hero.rotationDeg.join(', ')} deg` : ''}${sets.length ? `; SETS ${sets.join(', ')} of the stand-in's box` : ''}`);
        if (byCorner) console.log(`    corners (x, then y, then z, the low side first): ${hero.corners.map(([x, y]) => `${x},${y}`).join('  ')}`);
      }
      const others = frame.objects.filter((object) => !screen.hero.test(object.id)).map((object) => object.id);
      console.log(`  not taken: ${others.length ? others.join(', ') : 'none'}`);
    }
  }

  if (all) {
    const out = join(ROOT, 'out', 'work');
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, 'framing.json'), `${JSON.stringify(rows, null, 1)}\n`);
    for (const layout of LAYOUTS) {
      const size = config.sizes[layout];
      const w = Math.floor(SHEET_PX / SHEET_ACROSS[layout]);
      const k = w / size.width;
      const h = Math.round(size.height * k);
      const rect = (b, colour) => (b && b.x0 !== null && b.x1 !== null && b.y0 !== null && b.y1 !== null ? `<div style="position:absolute;left:${b.x0 * k}px;top:${b.y0 * k}px;width:${(b.x1 - b.x0) * k}px;height:${(b.y1 - b.y0) * k}px;box-sizing:border-box;border:1px solid ${colour}"></div>` : '');
      const line = (y, colour) => (y === null || y === undefined ? '' : `<div style="position:absolute;left:0;top:${y * k}px;width:100%;height:1px;background:${colour}"></div>`);
      // The counted sides that may be trusted, each as a line the length of the config's box.
      const sidesOf = (row, colour) => {
        const held = row.config.box; const found = row.counted.box;
        if (!held || !found) return '';
        return ['x0', 'x1', 'y0', 'y1'].filter((side) => ['firm', 'hand'].includes(row.counted.boxHow[side]) && found[side] !== null).map((side) => (side[0] === 'x'
          ? `<div style="position:absolute;left:${found[side] * k}px;top:${held.y0 * k}px;width:1px;height:${(held.y1 - held.y0) * k}px;background:${colour}"></div>`
          : `<div style="position:absolute;left:${held.x0 * k}px;top:${found[side] * k}px;width:${(held.x1 - held.x0) * k}px;height:1px;background:${colour}"></div>`)).join('');
      };
      const html = rows.filter((row) => row.layout === layout).map((row) => `<div style="position:relative;width:${w}px;height:${h}px;float:left;overflow:hidden"><img src="${pictures[`${layout} ${row.n}`]}" style="width:${w}px;height:${h}px;display:block">${rect(row.config.box, '#ff0')}${line(row.config.horizonY, '#ff0')}${sidesOf(row, '#f0f')}${line(row.counted.horizon, '#f0f')}${rect(row.standIn.box, '#0f0')}${line(row.standIn.horizonY, '#0f0')}<div style="position:absolute;left:0;bottom:0;width:100%;height:${LABEL_PX}px;background:#000;color:#fff;font:9px/${LABEL_PX}px sans-serif;padding-left:2px">${row.n} ${row.screen}</div></div>`).join('') + `<div style="clear:both;height:${LABEL_PX}px;background:#000;color:#fff;font:9px/${LABEL_PX}px sans-serif;padding-left:2px">${layout}: yellow the config, magenta the count on the picture (the horizon, and the sides of the hero's box that are firm or marked by hand; a weak side is not drawn), green the stand-in</div>`;
      const count = rows.filter((row) => row.layout === layout).length;
      await page.setViewportSize({ width: w * SHEET_ACROSS[layout], height: h * Math.ceil(count / SHEET_ACROSS[layout]) + LABEL_PX });
      await page.setContent(`<body style="margin:0;background:#000">${html}</body>`, { waitUntil: 'load' });
      await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => null))));
      const file = join(out, `framing-${layout}.jpg`);
      let quality = 85;
      for (;;) {
        await page.screenshot({ path: file, type: 'jpeg', quality });
        if (statSync(file).size <= MOST_BYTES || quality <= 40) break;
        quality -= 5;
      }
      console.log(`${file} ${statSync(file).size} bytes, quality ${quality}`);
    }
    console.log(join(out, 'framing.json'));
  }
  await context.close();
} finally {
  await browser.close();
  await vite.close();
}
if (noHero.length > 0) {
  console.error(`framing: ${noHero.length} of ${jobs.length} screen(s) with a hero's pattern that matches no staged object (tools/lib/framing-screens.mjs); exit ${NO_HERO_EXIT}`);
  process.exit(NO_HERO_EXIT);
}
