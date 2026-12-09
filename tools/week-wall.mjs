// npm run week-wall -- <layout> <across-still.png> <height-still.png>
//   for example `desktop out/work/stills/now-desktop-f240.png out/work/stills/now-desktop-f600.png`
//
// THE RULER OF THE WEEK ROW'S ICONS on Now (the lead's order of Dec 8, 2026, 1:11 PM MT: one ruler for the graphics that the
// seats cannot hold for themselves). The seven icons over the plates, the approved picture's cell and ours read THE SAME WAY
// (tools/lib/week-wall.mjs says how), three numbers a cell: the wall's width on the left, on the right (px of the picture,
// 1 to 1, each with the wall's own colour), and the body's middle colour. One line a day, the last seven lines but one.
// TWO STILLS OF OURS (the lead's order of Dec 8, 2026, 2:55 PM MT): the camera breathes 2 mm aside and 1 mm in height once
// a loop of 480 frames (kit MOTION 12.10), so what is read ACROSS (the walls, the body's ends, the middle) is read on a
// still where the side is 0 (`npm run still -- --size <layout> --frame 240`) and what is read in HEIGHT (the rows) on one
// where the height's part is 0 (`--frame 600`, the picture's pose: three drops hang). A still at a frame where the breath
// is not at rest for its reading is refused (exit 2) and so are two stills of two builds. Every line says both frames.
// Writes out/work/week-wall-<layout>.json and the sheets out/work/week-wall-<layout>-<a|b>.png: the picture's cell over
// ours (the ACROSS still) at 1 to 1, never scaled, the ends of each wall ticked over the cell and the rows read ticked
// beside it, the sheet's label the stills' mark (the build they were drawn from, read in the record beside each), and
// both FRAMES in the label of each cell of ours and on each line.
// The stills are of `npm run still -- --size <layout>` (Now is the page with no route), of the approved picture's own
// pixel size. In Node on the files and one python step for the sheets: no browser, no build, no lock.
// THE GUARD: a side the ruler does not read as a hand does (a sun on any size, the sun's side of a cloud, the storm) prints
// NOT READ and why, never a number, by a table of the cell's name and the size (NOT_READ in the library).
// It judges nothing: exit 0 measured (a cell not read says so on its line), 2 a bad call.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { labelOf } from './lib/build-mark.mjs';
import { recordNotDrawn } from './lib/drawn-whole.mjs';
import { ROOT, readJson } from './lib/facts.mjs';
import { readPng } from './lib/png.mjs';
import { WORK, writeJson } from './lib/record.mjs';
import { ROWS, cellsOf, frameOf, frameWords, lineOf, notFor, totalOf } from './lib/week-wall.mjs';

const FOLDER_WORD = { desktop: 'Desktop', ipad: 'iPad', iphone: 'iPhone' };
const stop = (words) => { console.error(words); process.exit(2); };

const wanted = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
if (wanted.length !== 3) stop('usage: npm run week-wall -- <layout> <across-still.png> <height-still.png>   (the across still at frame 240, where the camera\'s breath has no side; the height still at frame 600, where it has no height)');
const [layout, acrossFile, heightFile] = wanted;
if (!ROWS[layout]) stop(`no layout ${layout}: desktop, ipad or iphone`);

/** A still and the record beside it: its frame, its mark, and whether it serves the reading it is given for. */
function stillOf(file, way) {
  const png = resolve(file);
  if (!existsSync(png)) stop(`no file ${png}`);
  const recordFile = png.replace(/\.png$/i, '.json');
  if (!existsSync(recordFile)) stop(`${png} has no record beside it: its frame is UNKNOWN, so it cannot be read ${way}`);
  const record = JSON.parse(readFileSync(recordFile, 'utf8'));
  const unseen = recordNotDrawn(record);
  if (unseen) stop(`${png}: NOT DRAWN: ${unseen}; nothing is read from it`);
  const why = notFor(way, record);
  if (why) stop(`${png}: ${why}`);
  const mark = record.build ? labelOf(record.build) : record.codeHash ? `code ${String(record.codeHash).slice(0, 12)}, its record holds no build's mark` : 'its record holds no mark: UNKNOWN';
  return { png, frame: frameOf(record), mark, code: record.codeHash ?? null };
}
const across = stillOf(acrossFile, 'across');
const height = stillOf(heightFile, 'height');
if (across.code !== height.code || across.mark !== height.mark) stop(`the two stills are of two builds: across ${across.mark}; height ${height.mark}`);
const frames = { across: across.frame, height: height.frame };
const mark = across.mark;

const size = readJson('config/showcase.json').sizes[layout];
const folder = join(ROOT, 'references', 'approved', 'screens', layout);
const name = readdirSync(folder).find((one) => one.startsWith(`Weather App - ${FOLDER_WORD[layout]} 01 `));
if (!name) stop(`no approved picture of Now on ${layout}`);
const approved = join(folder, name);

const picture = readPng(approved);
const times = picture.width / size.width;
if (!Number.isInteger(times)) stop(`${approved} is not the ${layout} frame a whole number of times`);
const read = (still) => {
  const ours = readPng(still.png);
  if (ours.width !== picture.width || ours.height !== picture.height) stop(`${still.png} is ${ours.width} by ${ours.height}; the approved picture is ${picture.width} by ${picture.height}: the two are read 1 to 1, so the still must be of the picture's own size`);
  return ours;
};

console.log(`week-wall: ACROSS ${across.png} (${frameWords(across.frame)}), HEIGHT ${height.png} (${frameWords(height.frame)}) against references/approved/screens/${layout}/${name}, ${times} px to a CSS px; the stills: ${mark}`);
const cells = cellsOf(layout, picture, read(across), times, read(height));
for (const one of cells) console.log(`${layout} ${lineOf(one.day, one.picture, one.ours, frames)}`);
const total = totalOf(layout, cells);
const out = join(WORK, `week-wall-${layout}.json`);
writeJson(out, { layout, times, still: relative(ROOT, across.png), stillHeight: relative(ROOT, height.png), approved: relative(ROOT, approved), mark, frames, cells, total });
const sheets = execFileSync('python3', [join(ROOT, 'tools', 'lib', 'week_wall_sheet.py'), out], { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
for (const sheet of sheets) console.log(`sheet: ${sheet}`);
console.log(`record: ${relative(ROOT, out)}`);
console.log(total);
