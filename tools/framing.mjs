// npm run framing -- --all            every screen on the three reference frames
// npm run framing -- <screen> <layout>   one, for example `week ipad`
//
// The camera solver's measuring tool (kit/spec/MOTION.md section 12). For a
// screen and a layout it reads the approved picture in
// references/approved/screens/, counts pixels for the horizon's row and the
// hero's box, stages the same screen through the scenes (the blockout) and
// projects the hero's stand-in boxes with the staged camera, and prints the
// config's figure, the picture's and the blockout's side by side, with
// stand-in minus picture. `--all` writes out/work/framing.json and one sheet a
// layout, out/work/framing-<layout>.jpg.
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
// - Hero's box, one side at a time: from EDGE_REACH outside the config's side,
//   walking toward the hero along every second row (or column), the first run
//   of RUN_PX px whose colour departs from the background just outside the
//   reach by more than COLOUR_STEP. The side is the outermost such place (the
//   3rd percentile, so a few stray rows do not set it). Where the walk fires at
//   once (the background there is not flat: a card, a cloud, the water's
//   glitter) or too few rows find anything, the side is `null`: counting could
//   not find it. This tool never fills such a side in by eye. A hand-marked
//   figure may be given in HAND_MARKS below and is then reported as `hand`.
// - So the search is seeded by the config's box: it can confirm or correct a
//   side within the reach, and it cannot find a hero that is somewhere else.
// - The Map's camera looks down (12.7); this tool projects level cameras only
//   and gives no blockout box for the Map.
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createServer } from 'vite';
import { launch } from './lib/browser.mjs';
import { readJson, ROOT } from './lib/facts.mjs';

const HORIZON_REACH_PX = 40;
const WEAK_AGREE = 0.35;
const EDGE_REACH_SHARE = 0.08;
const EDGE_REACH_LEAST_PX = 24;
const BACKGROUND_PX = 6;
const RUN_PX = 3;
const COLOUR_STEP = 22;
const OUTER_SHARE = 0.03;
const LEAST_LINES = 5;
const SHEET_PX = 1200;
const SHEET_ACROSS = { desktop: 4, ipad: 4, iphone: 8 };
const MOST_BYTES = 400000;
const LABEL_PX = 12;
const DEG = Math.PI / 180;
/** Sides marked by hand where counting cannot find an edge: `<screen number> <layout>` to `{ x0?, x1?, y0?, y1?, horizon? }`. None yet. */
const HAND_MARKS = {};

const SCREENS = [
  { n: 1, label: 'Now', route: '/now', key: 'now', hero: /^now\.sculpture$/ },
  { n: 2, label: 'Tonight', route: '/tonight', key: 'tonight', hero: /^tonight\.(ribbon|hour)\./ },
  { n: 3, label: 'This Week', route: '/week', key: 'week', hero: /^week\.pillar\.\d+$/ },
  { n: 4, label: 'Wind', route: '/wind', key: 'wind', hero: /^wind\.ring$/ },
  { n: 5, label: 'Humidity', route: '/humidity', key: 'humidity', hero: /^humidity\.drop$/ },
  { n: 6, label: 'Pressure', route: '/pressure', key: 'pressure', hero: /^pressure\.ring$/ },
  { n: 7, label: 'Sun', route: '/sun', key: 'sun', hero: /^sun\.arch\./ },
  { n: 8, label: 'Moon', route: '/moon', key: 'moon', hero: /^moon\.ball$/ },
  { n: 9, label: 'Map Rain', route: '/map', key: 'map', hero: /^map\.slab$/ },
  { n: 10, label: 'Map Temperature', route: '/map', key: 'map', hero: /^map\.slab$/ },
  { n: 11, label: 'Map Wind', route: '/map', key: 'map', hero: /^map\.slab$/ },
  { n: 12, label: 'Map Cloud', route: '/map', key: 'map', hero: /^map\.slab$/ },
  { n: 13, label: 'Storm', route: '/storm', key: 'storm', hero: /^storm\.sculpture$/ },
  { n: 14, label: 'Warning', route: '/warning', key: 'storm', hero: /^storm\.sculpture$/ },
  { n: 15, label: 'Search', route: '/search', key: 'now', hero: /^now\.sculpture$/ },
  { n: 16, label: 'Places', route: '/places', key: 'places', hero: /^places\.(plate|dome)\./ },
];
const LAYOUTS = ['desktop', 'ipad', 'iphone'];
const FOLDER_WORD = { desktop: 'Desktop', ipad: 'iPad', iphone: 'iPhone' };

const config = readJson('config/showcase.json');
const args = process.argv.slice(2);
const all = args.includes('--all');
const wanted = args.filter((arg) => !arg.startsWith('--'));
if (!all && wanted.length !== 2) {
  console.error('usage: npm run framing -- --all | <screen> <layout>');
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

/** The hero's box as the staged camera sees it, CSS px; null for a camera that is not level. Each box is taken at its own plane (its centre's depth), as section 12 solves a box. */
function standInBox(frame, screen) {
  const { camera } = frame;
  if (camera.pitchDeg !== 0 || camera.horizonY === null) return null;
  const heroes = frame.objects.filter((object) => screen.hero.test(object.id));
  if (heroes.length === 0) return null;
  const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  for (const hero of heroes) {
    const depth = camera.position[2] - hero.at.position[2];
    for (const [x, y] of corners(hero)) {
      const px = camera.axisX + (camera.focalPx * (x - camera.position[0])) / depth;
      const py = camera.horizonY - (camera.focalPx * (y - camera.position[1])) / depth;
      box.x0 = Math.min(box.x0, px); box.x1 = Math.max(box.x1, px); box.y0 = Math.min(box.y0, py); box.y1 = Math.max(box.y1, py);
    }
  }
  return box;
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
        const far = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])) > set.colourStep;
        // One side: `lines` are the rows (or columns) walked, `from` the place the walk starts, `dir` its direction, `point` turns (line, place) into (x, y).
        const side = (lines, from, dir, limit, point) => {
          const start = from - dir * 0;
          const outside = [];
          for (let k = 1; k <= set.background; k += 1) outside.push(from - dir * k);
          if (outside.some((p) => p < 0 || p >= limit)) return { at: null, why: 'cut by the frame', lines: 0 };
          const found = [];
          let atOnce = 0;
          for (const line of lines) {
            const ref = [0, 0, 0];
            for (const p of outside) { const c = at(...point(line, p)); ref[0] += c[0]; ref[1] += c[1]; ref[2] += c[2]; }
            for (let i = 0; i < 3; i += 1) ref[i] /= outside.length;
            let run = 0;
            for (let step = 0; step <= 2 * reach; step += 1) {
              const p = start + dir * step;
              if (p < 0 || p >= limit) break;
              run = far(at(...point(line, p)), ref) ? run + 1 : 0;
              if (run >= set.run) { const first = p - dir * (set.run - 1); found.push(first); if (step < set.run + 1) atOnce += 1; break; }
            }
          }
          if (found.length < set.leastLines) return { at: null, why: 'too few lines found an edge', lines: found.length };
          if (atOnce > found.length / 4) return { at: null, why: 'the background outside is not flat', lines: found.length };
          const sorted = found.sort((a, b) => (a - b) * dir);
          const outer = sorted[Math.floor(sorted.length * set.outerShare)];
          if (Math.abs(outer - start) <= set.run + 1) return { at: null, why: 'the walk fired where it started', lines: found.length };
          return { at: outer, why: 'counted', lines: found.length };
        };
        const rowsOf = []; for (let y = Math.max(0, Math.round(box.y0)); y <= Math.min(height - 1, Math.round(box.y1)); y += 2) rowsOf.push(y);
        const colsOf = []; for (let x = Math.max(0, Math.round(box.x0)); x <= Math.min(width - 1, Math.round(box.x1)); x += 2) colsOf.push(x);
        out.box = {
          x0: side(rowsOf, Math.round(box.x0) - reach, 1, width, (line, p) => [p, line]),
          x1: side(rowsOf, Math.round(box.x1) + reach, -1, width, (line, p) => [p, line]),
          y0: side(colsOf, Math.round(box.y0) - reach, 1, height, (line, p) => [line, p]),
          y1: side(colsOf, Math.round(box.y1) + reach, -1, height, (line, p) => [line, p]),
          reach,
        };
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
      set: { horizonReach: HORIZON_REACH_PX, horizonPx: config.framing.horizonPx, edgeShare: EDGE_REACH_SHARE, edgeLeast: EDGE_REACH_LEAST_PX, background: BACKGROUND_PX, run: RUN_PX, colourStep: COLOUR_STEP, outerShare: OUTER_SHARE, leastLines: LEAST_LINES },
    });
    const frame = stageFrame({
      address: parseAddress(screen.route, app),
      format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
      motionBars: 0, worldMs: Date.parse(app.showcase.moment),
      place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 }, values: null, config: app,
    });
    const standIn = standInBox(frame, screen);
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
      const html = rows.filter((row) => row.layout === layout).map((row) => `<div style="position:relative;width:${w}px;height:${h}px;float:left;overflow:hidden"><img src="${pictures[`${layout} ${row.n}`]}" style="width:${w}px;height:${h}px;display:block">${rect(row.config.box, '#ff0')}${line(row.config.horizonY, '#ff0')}${rect(row.counted.box, '#f0f')}${line(row.counted.horizon, '#f0f')}${rect(row.standIn.box, '#0f0')}${line(row.standIn.horizonY, '#0f0')}<div style="position:absolute;left:0;bottom:0;width:100%;height:${LABEL_PX}px;background:#000;color:#fff;font:9px/${LABEL_PX}px sans-serif;padding-left:2px">${row.n} ${row.screen}</div></div>`).join('') + `<div style="clear:both;height:${LABEL_PX}px;background:#000;color:#fff;font:9px/${LABEL_PX}px sans-serif;padding-left:2px">${layout}: yellow the config, magenta the count on the picture (not validated for boxes), green the stand-in</div>`;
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
