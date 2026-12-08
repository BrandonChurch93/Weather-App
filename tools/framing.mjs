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
// A hero that is a ball (the Moon's, `ball: true` in tools/lib/framing-screens.mjs) is boxed by its outline as the staged camera
// sees it, not by its box at its centre's depth (tools/lib/framing-box.mjs, `ballBox`): in perspective the outline is the wider.
// The Map's hero (rows 09 to 12, `land: true`) is boxed by the land the staged slab holds, not by the slab's rectangle: the land's
// extreme points live beside the tool (tools/lib/framing-land.json, the slab's own metres; nothing of them is in the page) and
// are placed by the staged slab and seen by the staged camera (`landBox`). tests/tools-framing-land.test.ts recomputes them
// from the land's data.
// The Map's BAR is one picture, Map Rain (row 09, the config's; the lead's ruling of Dec 8, 2026, 12:24 PM MT): the four Map
// pictures do not hold the land at one place, so under each of rows 10 to 12 a NOTE says that picture's own firm sides minus
// Map Rain's (the row keeps them as `minusBar`), and under the last the spread of the four. A note is never a failure
// (tools/lib/framing-bar.mjs).
//
// HOW IT COUNTS, and what that is worth (the counting and its settings are tools/lib/framing-count.mjs).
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
//   then put on the hero's own outline within BLUR_PX inside it: counted from
//   the sky, the first place where the picture steps by the loud step and by
//   at least OUTLINE_SHARE of the steepest step of that reach, at the steepest
//   px of that one climb or fall. (Until Dec 8, 2026 it was the steepest step
//   of the reach: on glass that is the wall's inner edge, a few px inside the
//   hero's own side. tests/tools-framing-finder.test.mjs holds it on approved
//   iPhone 08.) Where nothing steps so, the steepest place stands. A LABEL OF
//   THE INTERFACE is left out first: a pill (two thin flat lines of light,
//   one under the other, a flat fill inside) is no part of the hero, and what
//   lies in its box is not counted (until Dec 8, 2026 a city's pill past the
//   Map's slab was read as the slab's side); a row says how many were left
//   out (`labelsLeftOut`). A side
//   is the outermost such place over the rows (or columns) of the box (the
//   OUTER_SHARE percentile, so a few stray lines do not set it), in edge
//   coordinates: the first hero pixel on the left and top, one past the last
//   on the right and bottom. A flat top or foot has no step along its own
//   row. So A TOP is read down its column too (a pixel loud against its own
//   column blurred BLUR_PX each way), with the world's lines kept quiet (a row
//   loud so in a quarter of the columns beside the config's box: the horizon);
//   until Dec 8, 2026 a ball's top was found by what the glass shows inside it
//   (our drawn Desktop Moon: 219 for a rim that begins at 207). A FOOT still
//   is, if by anything: a hero stands in its shadow and its reflection.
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
import { labelOf, markLine, treeMark } from './lib/build-mark.mjs';
import { readJson, ROOT } from './lib/facts.mjs';
import { heroBox, landSeen, objectCorners } from './lib/framing-box.mjs';
import { countPixels, setOf } from './lib/framing-count.mjs';
import { cutAtFrame, NO_HERO, SCREENS } from './lib/framing-screens.mjs';
import { MAP_BAR_ROW, barNote, minusBar, spreadNote } from './lib/framing-bar.mjs';

const WEAK_AGREE = 0.35;
/** The crop for marking a side by hand: CROP_MARGIN_PX each way across the config's side and CROP_ALONG_PX each way along it, drawn CROP_TIMES larger, a ruler line every GRID_PX and a figure every GRID_LABEL_PX (CSS px of the reference frame). */
const CROP_MARGIN_PX = 40;
const CROP_ALONG_PX = 80;
const CROP_TIMES = 4;
const GRID_PX = 10;
const GRID_LABEL_PX = 50;
const SHEET_PX = 1200;
const SHEET_ACROSS = { desktop: 4, ipad: 4, iphone: 8 };
const MOST_BYTES = 400000;
// The sheet's page waits for its pictures under the tool's own limit, not the browser's 30 s: on a machine that gates share,
// a page can take several times its quiet seconds. Each sheet's line says how long its page took.
const SHEET_WAIT_MS = 180000;
const LABEL_PX = 12;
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
/**
 * The tool is served no build: it stages from the tree's own src/ and config through Vite. Its mark is the tree's (tools/lib/build-mark.mjs
 * `treeMark`): printed, written to out/work/framing-build.json with `--all`, and in each sheet's label. The commit is said only where the
 * tree's code, config and tools/ (the tool's own lines set the boxes) are as HEAD has them.
 */
const build = treeMark(ROOT, ['tools']);
console.log(markLine(build));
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

/** The staged objects the screen's pattern takes as the hero, each with its own box (`--objects` prints them). */
function heroBoxes(frame, screen, size) {
  return frame.objects.filter((object) => screen.hero.test(object.id)).map((object) => ({ id: object.id, object, box: heroBox(frame.camera, object, size, screen) }));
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

/**
 * Runs in the page: draws one picture at the frame's size and counts its pixels. The counting is tools/lib/framing-count.mjs,
 * handed over as its own text (`count`), so a test runs the same lines in Node with no page.
 */
function countInPage({ url, width, height, seed, box, set, count, thumb }) {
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
      const counted = new Function(`return (${count})`)()({ data, width, height, seed, box, set });
      // A small copy of the picture for the sheet, made here where the picture is already open: the sheet's page then holds
      // sixteen small pictures, not sixteen whole ones as text.
      let small = null;
      if (thumb) {
        const copy = document.createElement('canvas');
        copy.width = thumb.width; copy.height = thumb.height;
        const pen = copy.getContext('2d');
        pen.imageSmoothingQuality = 'high';
        pen.drawImage(image, 0, 0, thumb.width, thumb.height);
        small = copy.toDataURL('image/png');
      }
      resolve({ counted, small });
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
  // The sheet's small copies, by layout and row; and the size of one cell of a layout's sheet, in the sheet's own px.
  const thumbs = {};
  const sheetCell = (layout) => { const width = Math.floor(SHEET_PX / SHEET_ACROSS[layout]); return { width, height: Math.round(config.sizes[layout].height * (width / config.sizes[layout].width)) }; };

  for (const { screen, layout } of jobs) {
    const size = config.sizes[layout];
    const held = configOf(screen, layout);
    const file = pictureFile(screen, layout);
    const url = dataUrl(file);
    const { counted, small } = await page.evaluate(countInPage, {
      url, width: size.width, height: size.height, seed: held.horizonY, box: held.box,
      set: setOf(config.framing.horizonPx), count: countPixels.toString(), thumb: all ? sheetCell(layout) : null,
    });
    thumbs[`${layout} ${screen.n}`] = small;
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
      picture.labelsLeftOut = counted.labels.length;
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
    if (screen.land) {
      // The Map's bar is one picture, Map Rain (tools/lib/framing-bar.mjs): the other three are said against it, as a note.
      const bar = rows.find((one) => one.layout === layout && one.n === MAP_BAR_ROW);
      if (bar && bar !== row && minusBar(row, bar)) {
        row.minusBar = minusBar(row, bar);
        console.log(barNote(row, bar));
      }
      const maps = rows.filter((one) => one.layout === layout && SCREENS.some((other) => other.land && other.n === one.n));
      if (bar && maps.length > 1 && maps.some((one) => one.counted.box) && maps.length === jobs.filter((job) => job.layout === layout && job.screen.land).length) console.log(spreadNote(maps));
    }
    if (byObject) {
      // The stand-in's box by object: every staged object the pattern takes, its own box, its box minus the config's, and
      // the sides of the whole stand-in's box that it sets (so an excess or a lack is named by the object that makes it).
      const heroes = heroBoxes(frame, screen, size);
      row.standIn.objects = heroes.map((hero) => ({ id: hero.id, corners: objectCorners(frame.camera, hero.object, size).map(([x, y]) => [round(x), round(y)]), box: { x0: round(hero.box.x0), x1: round(hero.box.x1), y0: round(hero.box.y0), y1: round(hero.box.y1) }, positionM: hero.object.at.position, sizeM: hero.object.box.map((side, i) => side * hero.object.at.scale[i]), rotationDeg: hero.object.at.rotation }));
      console.log(`  pattern ${String(screen.hero)}: ${heroes.length} of the ${frame.objects.length} staged objects${screen.cut ? `, their box cut at the frame (${size.width} x ${size.height}); each object's own box below is whole` : ''}${screen.land ? "; the box is the land's that the staged slab holds (tools/lib/framing-land.json), the corners are the staged rectangle's own" : ''}; config's box ${show(held.box)}, tolerance ${round(tol) ?? 'none'}`);
      for (const hero of row.standIn.objects) {
        const sets = standIn ? ['x0', 'x1', 'y0', 'y1'].filter((sideName) => Math.abs(hero.box[sideName] - round(standIn[sideName])) < 0.05) : [];
        const off = sides(hero.box, held.box);
        console.log(`  ${hero.id}: box ${show(hero.box)}; minus config ${off ? `x0 ${off.x0}, x1 ${off.x1}, y0 ${off.y0}, y1 ${off.y1}` : 'n/a'}; at ${hero.positionM.map((n) => Math.round(n * 1000) / 1000).join(', ')} m, ${hero.sizeM.map((n) => Math.round(n * 1000) / 1000).join(' x ')} m${hero.rotationDeg.some((turn) => turn !== 0) ? `, turned ${hero.rotationDeg.join(', ')} deg` : ''}${sets.length ? `; SETS ${sets.join(', ')} of the stand-in's box` : ''}`);
        if (byCorner) console.log(`    corners (x, then y, then z, the low side first): ${hero.corners.map(([x, y]) => `${x},${y}`).join('  ')}`);
        if (byCorner && screen.land) console.log(`    the land's extreme points (tools/lib/framing-land.json, in its order): ${landSeen(frame.camera, heroes.find((one) => one.id === hero.id).object, size).map(([x, y]) => `${round(x)},${round(y)}`).join('  ')}`);
      }
      const others = frame.objects.filter((object) => !screen.hero.test(object.id)).map((object) => object.id);
      console.log(`  not taken: ${others.length ? others.join(', ') : 'none'}`);
    }
  }

  if (all) {
    const out = join(ROOT, 'out', 'work');
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, 'framing.json'), `${JSON.stringify(rows, null, 1)}\n`);
    writeFileSync(join(out, 'framing-build.json'), `${JSON.stringify(build, null, 1)}\n`);
    for (const layout of LAYOUTS) {
      const size = config.sizes[layout];
      const { width: w, height: h } = sheetCell(layout);
      const k = w / size.width;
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
      const html = rows.filter((row) => row.layout === layout).map((row) => `<div style="position:relative;width:${w}px;height:${h}px;float:left;overflow:hidden"><img src="${thumbs[`${layout} ${row.n}`]}" style="width:${w}px;height:${h}px;display:block">${rect(row.config.box, '#ff0')}${line(row.config.horizonY, '#ff0')}${sidesOf(row, '#f0f')}${line(row.counted.horizon, '#f0f')}${rect(row.standIn.box, '#0f0')}${line(row.standIn.horizonY, '#0f0')}<div style="position:absolute;left:0;bottom:0;width:100%;height:${LABEL_PX}px;background:#000;color:#fff;font:9px/${LABEL_PX}px sans-serif;padding-left:2px">${row.n} ${row.screen}</div></div>`).join('') + `<div style="clear:both;height:${LABEL_PX}px;background:#000;color:#fff;font:9px/${LABEL_PX}px sans-serif;padding-left:2px">${layout}: yellow the config, magenta the count on the picture (the horizon, and the sides of the hero's box that are firm or marked by hand; a weak side is not drawn), green the stand-in; staged from ${labelOf(build)}</div>`;
      const count = rows.filter((row) => row.layout === layout).length;
      await page.setViewportSize({ width: w * SHEET_ACROSS[layout], height: h * Math.ceil(count / SHEET_ACROSS[layout]) + LABEL_PX });
      const body = `<body style="margin:0;background:#000">${html}</body>`;
      const began = Date.now();
      await page.setContent(body, { waitUntil: 'load', timeout: SHEET_WAIT_MS });
      await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => null))));
      const loaded = `its page of ${body.length} bytes loaded in ${((Date.now() - began) / 1000).toFixed(1)} s (the limit is ${SHEET_WAIT_MS / 1000} s)`;
      const file = join(out, `framing-${layout}.jpg`);
      let quality = 85;
      for (;;) {
        await page.screenshot({ path: file, type: 'jpeg', quality });
        if (statSync(file).size <= MOST_BYTES || quality <= 40) break;
        quality -= 5;
      }
      console.log(`${file} ${statSync(file).size} bytes, quality ${quality}; ${loaded}; its label says: staged from ${labelOf(build)}`);
    }
    console.log(join(out, 'framing.json'));
    console.log(join(out, 'framing-build.json'));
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
