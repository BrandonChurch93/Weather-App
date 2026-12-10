// npm run kinds-sheet -- [--kinds snow,fog] [--sizes desktop,ipad,iphone] [--only stills|sheets] [--minutes 9] [--fresh]
// Redraws the looks of the 25 kinds' Now staging (out/looks/kinds/): each
// kind's own still on desktop beside its approved showcase picture, with
// ours' box and horizon in green and the picture's, as read, in magenta; one
// sheet of the 25 on iPad and one on iPhone; and offsets.json, ours minus
// picture in CSS px. Run `npm run build` first: it draws the built app in
// capture. Wrap it in the heavy lock: `flock /tmp/heavy.lock npm run kinds-sheet`.
//
// The whole run is 75 stills, far over ten minutes on the software card, so it
// works in turns (fault 320, Dec 9, 2026): each still is a file with its record
// under out/work/kinds-sheet/stills/, drawn by tools/lib/draw.mjs and kept while
// its record matches (the same build, flags and address); a turn stops at its
// --minutes and ends 75 with the stills still owed counted; run it again until
// it ends 0. Every line goes to out/work/kinds-sheet/kinds-sheet.log as well.
// The sheets are made only when every still asked is there. A sheet's page
// names its pictures by their own addresses (small cells under
// out/work/kinds-sheet/cells/, made one picture at a time), never as data in
// the page's text: handed that way the iPad sheet closed the browser.
// Each cell's label names its frame and each sheet's own label says the
// build's mark (code hash and commit). A run of some kinds or sizes (--kinds,
// --sizes) writes its sheets to out/work/kinds-sheet/slice/ and leaves the
// repo's sheets and offsets.json as they are.
//
// Ours' box is the sculpture's box at its own plane, by the
// arithmetic of kit/spec/MOTION.md 12.2 from `config.camera.now`, the kind's
// width (`SCULPTURE_WIDTH_M` in its settings.ts, else `world.sculptureWidthM`)
// and its height share. The pictures' boxes and horizons below were read BY
// EYE on a 100 px grid laid over each picture, good to about 12 CSS px; they
// are not pixel counts.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch } from './lib/browser.mjs';
import { markLine, mustBeWhole } from './lib/build-mark.mjs';
import { MORE_TO_DO, drawFrames } from './lib/draw.mjs';
import { readJson, ROOT } from './lib/facts.mjs';
import { reusable, reuseKey } from './lib/judged.mjs';
import { FRAME, cellPx, desktopSheets, jobsOf, oneMark, sliceOf, smallSheet, stillName } from './lib/kinds-sheet.mjs';
import { arg, flag } from './lib/record.mjs';

/** Each kind's approved picture and what was read on it: the sculpture's box [x0, x1, y0, y1] and the horizon row, CSS px of 1408 by 792. */
const PICTURES = {
  sunny: {"picture": "Sunny", "box": [439, 963, 126, 620], "horizon": 652, "stands": "the orb with its 12 rays"},
  partly_cloudy: {"picture": "Partly Cloudy", "box": [333, 1002, 89, 541], "horizon": 649, "stands": "the cloud with the sun behind its upper right"},
  cloudy: {"picture": "Cloudy", "box": [366, 1058, 113, 528], "horizon": 602, "stands": "the two clouds"},
  rain: {"picture": "Rain", "box": [386, 1079, 123, 502], "horizon": 616, "stands": "the cloud"},
  showers: {"picture": "Showers", "box": [321, 978, 92, 536], "horizon": 652, "stands": "the cloud with the sun behind its upper right"},
  rainbow: {"picture": "Rain With a Rainbow", "box": [408, 1067, 92, 490], "horizon": 647, "stands": "the cloud"},
  heavy_rain: {"picture": "Heavy Rain", "box": [337, 1104, 92, 501], "horizon": 598, "stands": "the cloud"},
  thunderstorm: {"picture": "Thunderstorm", "box": [410, 1033, 116, 473], "horizon": 647, "stands": "the storm cloud"},
  snow: {"picture": "Snow", "box": [391, 1043, 109, 488], "horizon": 596, "stands": "the cloud"},
  blizzard: {"picture": "Blizzard", "box": [400, 1040, 110, 500], "horizon": 595, "stands": "the cloud"},
  ice: {"picture": "Freezing Rain and Sleet", "box": [407, 1029, 101, 446], "horizon": 646, "stands": "the cloud, without its icicles"},
  fog: {"picture": "Fog", "box": [381, 1065, 120, 535], "horizon": null, "stands": "the cloud"},
  haze: {"picture": "Haze", "box": [504, 928, 145, 564], "horizon": 655, "stands": "the orb with its rays"},
  smoke: {"picture": "Smoke", "box": [500, 929, 121, 536], "horizon": 690, "stands": "the orb with its rays"},
  dust: {"picture": "Dust", "box": [282, 1101, 133, 542], "horizon": 685, "stands": "the wind sculpture: three streams"},
  windy: {"picture": "Windy", "box": [253, 1098, 109, 572], "horizon": 652, "stands": "the wind sculpture: three streams"},
  hot: {"picture": "Hot", "box": [402, 986, 31, 586], "horizon": 646, "stands": "the orb with its 12 rays, without the thermometer"},
  cold: {"picture": "Cold", "box": [482, 904, 92, 578], "horizon": 602, "stands": "the snow crystal, without its ring of light and the thermometer"},
  tornado: {"picture": "Tornado", "box": [282, 1139, 99, 485], "horizon": 659, "stands": "the wide flat cloud"},
  hurricane: {"picture": "Hurricane", "box": [237, 1135, 60, 647], "horizon": 643, "stands": "the spiral with its two trailing arms"},
  clear_night: {"picture": "Clear Night", "box": [535, 945, 133, 578], "horizon": 607, "stands": "the crescent"},
  stars: {"picture": "Clear Night Moon Down", "box": [470, 872, 145, 602], "horizon": 602, "stands": "the large eight-pointed star"},
  partly_cloudy_night: {"picture": "Partly Cloudy Night", "box": [471, 954, 94, 604], "horizon": 649, "stands": "the crescent with the small cloud in front"},
  full_moon: {"picture": "Full Moon", "box": [494, 904, 149, 554], "horizon": 643, "stands": "the sphere"},
  northern_lights: {"picture": "Northern Lights", "box": [464, 983, 109, 604], "horizon": 632, "stands": "the crescent"},
};
const MOST_BYTES = 400000;
const QUALITY = 85;
const LEAST_QUALITY = 40;

const config = readJson('config/showcase.json');
const kinds = Object.keys(config.kinds);
const slice = sliceOf({ kinds: arg('kinds'), sizes: arg('sizes') }, kinds);
const only = arg('only');
if (only && !['stills', 'sheets'].includes(only)) throw new Error(`--only is stills or sheets, not ${only}.`);
const minutes = Number(arg('minutes', String(config.work.stepMinutes - 1)));
const work = join(ROOT, 'out', 'work', 'kinds-sheet');
// The repo's sheets are the whole run's; a slice's go beside its stills.
const out = slice.whole ? join(ROOT, 'out', 'looks', 'kinds') : join(work, 'slice');
for (const folder of [out, join(work, 'stills'), join(work, 'cells'), join(work, 'sheets')]) mkdirSync(folder, { recursive: true });
const log = join(work, 'kinds-sheet.log');
const say = (line) => {
  console.log(line);
  appendFileSync(log, `${line}\n`);
};

function settingOf(kind, name) {
  const file = join(ROOT, 'src', 'scenes', kind, 'settings.ts');
  if (!existsSync(file)) return null;
  const found = new RegExp(`export const ${name} = ([0-9.]+);`).exec(readFileSync(file, 'utf8'));
  return found ? Number(found[1]) : null;
}

/** The sculpture's box at its own plane on desktop, CSS px (MOTION 12.2). */
function standInBox(kind) {
  const now = config.camera.now.desktop;
  const wide = config.world.sculptureWidthM;
  const pxPerM = (now.box.x1 - now.box.x0) / wide;
  const width = settingOf(kind, 'SCULPTURE_WIDTH_M') ?? wide;
  const share = settingOf(kind, 'SCULPTURE_HEIGHT_SHARE') ?? (now.box.y1 - now.box.y0) / (now.box.x1 - now.box.x0);
  const bottom = now.horizonY - (config.world.sculptureLowM - now.heightM) * pxPerM;
  return { x0: now.axisX - (width * pxPerM) / 2, x1: now.axisX + (width * pxPerM) / 2, y0: bottom - width * share * pxPerM, y1: bottom, horizon: now.horizonY, axis: now.axisX, widthM: width };
}

function pictureFile(label) {
  const folder = join(ROOT, 'references', 'approved', 'showcases');
  const name = readdirSync(folder).find((file) => file.startsWith(`Weather App - Showcase ${label} - `));
  if (!name) throw new Error(`No approved picture for ${label}`);
  return join(folder, name);
}
const round = (n) => Math.round(n);

const rows = slice.kinds.map((kind) => {
  const read = PICTURES[kind];
  const s = standInBox(kind);
  const [x0, x1, y0, y1] = read.box;
  return {
    kind, picture: read.picture, stands: read.stands, sculptureWidthM: s.widthM,
    standIn: { x0: round(s.x0), x1: round(s.x1), y0: round(s.y0), y1: round(s.y1) },
    pictureBox: { x0, x1, y0, y1 },
    boxOffset: { x0: round(s.x0 - x0), x1: round(s.x1 - x1), y0: round(s.y0 - y0), y1: round(s.y1 - y1) },
    widthPx: { standIn: round(s.x1 - s.x0), picture: x1 - x0 },
    horizon: { standIn: s.horizon, picture: read.horizon, offset: read.horizon === null ? null : round(s.horizon - read.horizon) },
    axis: { standIn: s.axis, picture: (x0 + x1) / 2, offset: round(s.axis - (x0 + x1) / 2) },
  };
});
if (slice.whole) writeFileSync(join(out, 'offsets.json'), `${JSON.stringify(rows, null, 1)}\n`);

// The stills: each a file with its record, kept while the record matches, drawn until the turn's minutes end.
const jobs = jobsOf(config, slice, work);
say(`kinds-sheet: ${slice.kinds.length} kinds on ${slice.sizes.join(', ')} at frame ${FRAME}, ${jobs.length} stills${slice.whole ? ', the whole run' : `, a slice (its sheets go to ${relative(ROOT, out)}/)`}${only ? `, only the ${only}` : ''}`);
let left = [];
if (only !== 'sheets') {
  const result = await drawFrames(config, jobs, { minutes, fresh: flag('fresh'), say });
  left = result.owed;
  say(`kinds-sheet: ${result.drawn} stills drawn in ${Math.round(result.seconds)} s, ${result.kept} kept, ${left.length} owed${result.notDrawable.length ? `, ${result.notDrawable.length} NOT DRAWABLE` : ''}`);
  if (result.notDrawable.length > 0) process.exit(1);
} else {
  // Only the sheets: every still must be there with a record that still matches this build.
  left = jobs.filter((job) => !reusable(job.png, job.record, reuseKey(job.draw, job.frame)));
}
if (left.length > 0) {
  say(`kinds-sheet: ${left.length} of ${jobs.length} stills are owed (the first: ${left[0].what}); no sheet is made until none is. ${only === 'sheets' ? 'Draw them first.' : 'Run it again.'}`);
  process.exit(MORE_TO_DO);
}

// One build drew them all (a still of another build is not kept: its record no longer matches). Its mark goes on every sheet,
// and alone to out/work/kinds-sheet-build.json (`npm run build-mark` reads it there).
const records = jobs.map((job) => JSON.parse(readFileSync(job.record, 'utf8')));
const build = mustBeWhole(oneMark(records));
writeFileSync(join(ROOT, 'out', 'work', 'kinds-sheet-build.json'), `${JSON.stringify(build, null, 1)}\n`);
say(markLine(build));
if (only === 'stills') process.exit(0);

const { browser } = await launch();
let cut = 0;
try {
  // The cells: each still, and each approved picture of a Desktop sheet, made small ONE picture at a time on a page
  // of this folder, so no page ever holds more than one full picture.
  const px = cellPx(config);
  const cells = join(work, 'cells');
  writeFileSync(join(cells, 'cell.html'), '<!doctype html><meta charset="utf-8"><body style="margin:0;background:#000"><img id="one" style="display:block"></body>\n');
  const context = await browser.newContext({ viewport: { width: px.desktop.w, height: px.desktop.h }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto(pathToFileURL(join(cells, 'cell.html')).href, { waitUntil: 'load' });
  const makeCell = async (name, file, { w, h }) => {
    await page.setViewportSize({ width: w, height: h });
    const drawn = await page.evaluate(async ({ src, w, h }) => {
      const one = document.getElementById('one');
      one.style.width = `${w}px`;
      one.style.height = `${h}px`;
      one.src = src;
      await one.decode();
      return one.naturalWidth;
    }, { src: pathToFileURL(file).href, w, h });
    if (!(drawn > 0)) throw new Error(`The picture ${relative(ROOT, file)} did not load on the cell's page.`);
    await page.screenshot({ path: join(cells, `${name}.png`), type: 'png' });
  };
  for (const job of jobs) await makeCell(stillName(job.draw.size, job.kind), job.png, px[job.draw.size]);
  if (slice.sizes.includes('desktop')) for (const row of rows) await makeCell(`approved-${row.kind}`, pictureFile(row.picture), px.desktop);
  await context.close();
  say(`kinds-sheet: ${jobs.length + (slice.sizes.includes('desktop') ? rows.length : 0)} cells made, one picture a page`);

  const cellOf = (name) => `../cells/${name}.png`;
  const sheets = [
    ...(slice.sizes.includes('desktop') ? desktopSheets(rows, { cellOf, desktop: config.sizes.desktop, mark: build }) : []),
    ...slice.sizes.filter((size) => size !== 'desktop').map((size) => smallSheet(size, slice.kinds, { cellOf, frame: config.sizes[size], mark: build })),
  ];
  for (const sheet of sheets) {
    const html = join(work, 'sheets', `${sheet.name}.html`);
    writeFileSync(html, `${sheet.html}\n`);
    const sheetContext = await browser.newContext({ viewport: { width: sheet.width, height: sheet.height }, deviceScaleFactor: 1 });
    const sheetPage = await sheetContext.newPage();
    await sheetPage.goto(pathToFileURL(html).href, { waitUntil: 'load' });
    const read = await sheetPage.evaluate(async () => {
      await Promise.all([...document.images].map((image) => image.decode().catch(() => null)));
      return {
        missing: [...document.images].filter((image) => !(image.naturalWidth > 0)).map((image) => image.getAttribute('src')),
        cut: [...document.querySelectorAll('.label')].filter((label) => label.scrollWidth > label.clientWidth).map((label) => label.textContent),
      };
    });
    if (read.missing.length > 0) throw new Error(`${sheet.name}: ${read.missing.length} pictures did not load on the sheet's page: ${read.missing.join(', ')}`);
    const file = join(out, `${sheet.name}.jpg`);
    let quality = QUALITY;
    for (;;) {
      await sheetPage.screenshot({ path: file, type: 'jpeg', quality });
      if (statSync(file).size <= MOST_BYTES || quality <= LEAST_QUALITY) break;
      quality -= 5;
    }
    await sheetContext.close();
    say(`${relative(ROOT, file)} ${sheet.width}x${sheet.height} ${statSync(file).size} bytes, quality ${quality}, page text ${sheet.html.length} characters`);
    // A label wider than its cell is said and the run ends red: a label cut short names its frame or its mark to nobody.
    for (const label of read.cut) say(`LABEL CUT: ${sheet.name}: "${label}" is wider than its cell`);
    cut += read.cut.length;
  }
} finally {
  await browser.close();
}
const bytes = (folder) => readdirSync(folder).reduce((sum, name) => sum + statSync(join(folder, name)).size, 0);
say(`kinds-sheet: ${jobs.length} stills, ${cut} labels cut; out/work/kinds-sheet holds ${bytes(join(work, 'stills')) + bytes(join(work, 'cells')) + bytes(join(work, 'sheets'))} B on disk (as written), safe to remove once the sheets are read; ended ${cut > 0 ? 1 : 0}`);
process.exit(cut > 0 ? 1 : 0);
