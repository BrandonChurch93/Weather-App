// npm run kinds-sheet
// Redraws the looks of the 25 kinds' Now staging (out/looks/kinds/): each
// kind's stand-in still on desktop beside its approved showcase picture, with
// the stand-in's box and horizon in green and the picture's, as read, in
// magenta; one sheet of the 25 on iPad and one on iPhone; and offsets.json,
// stand-in minus picture in CSS px. Run `npm run build` first: it draws the
// built app in capture.
//
// The stand-in's box is the sculpture's box at its own plane, by the
// arithmetic of kit/spec/MOTION.md 12.2 from `config.camera.now`, the kind's
// width (`SCULPTURE_WIDTH_M` in its settings.ts, else `world.sculptureWidthM`)
// and its height share. The pictures' boxes and horizons below were read BY
// EYE on a 100 px grid laid over each picture, good to about 12 CSS px; they
// are not pixel counts.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, openCapture, withApp } from './lib/browser.mjs';
import { markLine, mustBeWhole } from './lib/build-mark.mjs';
import { readJson, ROOT } from './lib/facts.mjs';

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
const SHEET_PX = 1200;
const MOST_BYTES = 400000;
const QUALITY = 85;
const LEAST_QUALITY = 40;
const PAIRS_ACROSS = 2;
const KINDS_A_SHEET = 10;
const LABEL_PX = 13;
const ACROSS = { ipad: 5, iphone: 9 };

const config = readJson('config/showcase.json');
const kinds = Object.keys(config.kinds);
const out = join(ROOT, 'out', 'looks', 'kinds');
mkdirSync(out, { recursive: true });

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
const dataUrl = (file) => `data:image/${file.endsWith('.png') ? 'png' : 'jpeg'};base64,${readFileSync(file).toString('base64')}`;
const round = (n) => Math.round(n);

const rows = kinds.map((kind) => {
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
writeFileSync(join(out, 'offsets.json'), `${JSON.stringify(rows, null, 1)}\n`);

await withApp(async ({ browser, origin }) => {
  const stills = {};
  let errors = 0;
  let build = null;
  for (const size of ['desktop', 'ipad', 'iphone']) {
    const format = formatFor(config, size);
    for (const kind of kinds) {
      const app = await openCapture(browser, origin, format, `kind=${kind}`);
      await app.page.evaluate((n) => window.drawn.frame(n), 0);
      stills[`${size} ${kind}`] = `data:image/png;base64,${(await app.page.screenshot({ type: 'png' })).toString('base64')}`;
      errors += app.errors.length;
      // The mark of the build each page was served (tools/lib/build-mark.mjs): the run ends by one that is not whole; the last is written to out/work/kinds-sheet-build.json (the sheets' own folder is the repo's, and a mark names this machine's folders).
      build = mustBeWhole(await app.mark(await app.page.evaluate(() => window.drawn.info())));
      await app.close();
    }
  }
  mkdirSync(join(ROOT, 'out', 'work'), { recursive: true });
  writeFileSync(join(ROOT, 'out', 'work', 'kinds-sheet-build.json'), `${JSON.stringify(build, null, 1)}\n`);
  console.log(markLine(build));
  if (errors > 0) throw new Error(`${errors} page errors while drawing the kinds`);

  async function save(name, width, height, html) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.setContent(`<body style="margin:0;background:#000;font:10px sans-serif">${html}</body>`, { waitUntil: 'load' });
    await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => null))));
    const file = join(out, `${name}.jpg`);
    let quality = QUALITY;
    for (;;) {
      await page.screenshot({ path: file, type: 'jpeg', quality });
      if (statSync(file).size <= MOST_BYTES || quality <= LEAST_QUALITY) break;
      quality -= 5;
    }
    await context.close();
    console.log(`${file} ${width}x${height} ${statSync(file).size} bytes, quality ${quality}`);
  }

  // Desktop: each kind's stand-in beside its approved picture.
  const desktop = config.sizes.desktop;
  const cellW = SHEET_PX / (2 * PAIRS_ACROSS);
  const k = cellW / desktop.width;
  const cellH = Math.round(desktop.height * k);
  const rect = (b, colour) => `<div style="position:absolute;left:${b.x0 * k}px;top:${b.y0 * k}px;width:${(b.x1 - b.x0) * k}px;height:${(b.y1 - b.y0) * k}px;box-sizing:border-box;border:1px solid ${colour}"></div>`;
  const line = (y, colour) => (y === null ? '' : `<div style="position:absolute;left:0;top:${y * k}px;width:100%;height:1px;background:${colour}"></div>`);
  const cell = (src, row, label, colour) => `<div style="position:relative;width:${cellW}px;height:${cellH}px;overflow:hidden;float:left"><img src="${src}" style="width:${cellW}px;height:${cellH}px;display:block">${rect(row.pictureBox, '#f0f')}${line(row.horizon.picture, '#f0f')}${rect(row.standIn, '#0f0')}${line(row.horizon.standIn, '#0f0')}<div style="position:absolute;left:0;bottom:0;width:100%;height:${LABEL_PX}px;background:#000;color:${colour};line-height:${LABEL_PX}px;padding-left:3px">${label}</div></div>`;
  for (let first = 0; first < rows.length; first += KINDS_A_SHEET) {
    const group = rows.slice(first, first + KINDS_A_SHEET);
    const html = group.map((row) => cell(stills[`desktop ${row.kind}`], row, `${row.kind}: stand-in (green: its box, horizon)`, '#0f0') + cell(dataUrl(pictureFile(row.picture)), row, `approved: ${row.picture} (magenta: read by eye)`, '#f0f')).join('');
    await save(`desktop-${first / KINDS_A_SHEET + 1}`, SHEET_PX, cellH * Math.ceil(group.length / PAIRS_ACROSS), html);
  }

  // iPad and iPhone: the 25 kinds a sheet.
  for (const size of ['ipad', 'iphone']) {
    const frame = config.sizes[size];
    const w = Math.floor(SHEET_PX / ACROSS[size]);
    const h = Math.round((frame.height * w) / frame.width);
    const html = kinds.map((kind) => `<div style="position:relative;width:${w}px;height:${h}px;float:left"><img src="${stills[`${size} ${kind}`]}" style="width:${w}px;height:${h}px;display:block"><div style="position:absolute;left:0;bottom:0;width:100%;height:${LABEL_PX}px;background:#000;color:#fff;line-height:${LABEL_PX}px;padding-left:3px">${kind}</div></div>`).join('');
    await save(size, w * ACROSS[size], h * Math.ceil(kinds.length / ACROSS[size]), html);
  }
});
