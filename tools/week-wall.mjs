// npm run week-wall -- <layout> <still.png>     for example `desktop out/work/stills/still-desktop-f00000.png`
//
// THE RULER OF THE WEEK ROW'S ICONS on Now (the lead's order of Dec 8, 2026, 1:11 PM MT: one ruler for the graphics that the
// seats cannot hold for themselves). The seven icons over the plates, the approved picture's cell and ours read THE SAME WAY
// (tools/lib/week-wall.mjs says how), three numbers a cell: the wall's width on the left, on the right (px of the picture,
// 1 to 1, each with the wall's own colour), and the body's middle colour. One line a day, the last seven lines but one.
// Writes out/work/week-wall-<layout>.json and the sheets out/work/week-wall-<layout>-<a|b>.png: the picture's cell over
// ours at 1 to 1, never scaled, the ends of each wall ticked over the cell and the rows read ticked beside it, the sheet's
// label the still's mark (the build it was drawn from, read in the record beside it), and the still's FRAME in the label of
// each cell of ours and on each line (the drops are a loop: frame 0 shows one under TODAY's cloud, frame 600 three).
// The still is one of `npm run still -- --size <layout>` (Now is the page with no route), of the approved picture's own
// pixel size. In Node on the two files and one python step for the sheets: no browser, no build, no lock.
// THE GUARD: a side the ruler does not read as a hand does (a sun on any size, the sun's side of a cloud, the storm) prints
// NOT READ and why, never a number, by a table of the cell's name and the size (NOT_READ in the library).
// It judges nothing: exit 0 measured (a cell not read says so on its line), 2 a bad call.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { labelOf } from './lib/build-mark.mjs';
import { ROOT, readJson } from './lib/facts.mjs';
import { readPng } from './lib/png.mjs';
import { WORK, writeJson } from './lib/record.mjs';
import { ROWS, cellsOf, frameOf, frameWords, lineOf, totalOf } from './lib/week-wall.mjs';

const FOLDER_WORD = { desktop: 'Desktop', ipad: 'iPad', iphone: 'iPhone' };
const stop = (words) => { console.error(words); process.exit(2); };

const wanted = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
if (wanted.length !== 2) stop('usage: npm run week-wall -- <layout> <still.png>');
const [layout, file] = wanted;
if (!ROWS[layout]) stop(`no layout ${layout}: desktop, ipad or iphone`);
const still = resolve(file);
if (!existsSync(still)) stop(`no file ${still}`);
const size = readJson('config/showcase.json').sizes[layout];
const folder = join(ROOT, 'references', 'approved', 'screens', layout);
const name = readdirSync(folder).find((one) => one.startsWith(`Weather App - ${FOLDER_WORD[layout]} 01 `));
if (!name) stop(`no approved picture of Now on ${layout}`);
const approved = join(folder, name);

const picture = readPng(approved);
const ours = readPng(still);
const times = picture.width / size.width;
if (!Number.isInteger(times)) stop(`${approved} is not the ${layout} frame a whole number of times`);
if (ours.width !== picture.width || ours.height !== picture.height) stop(`${still} is ${ours.width} by ${ours.height}; the approved picture is ${picture.width} by ${picture.height}: the two are read 1 to 1, so the still must be of the picture's own size`);

const recordFile = still.replace(/\.png$/i, '.json');
let mark = 'no record beside it: its mark is UNKNOWN';
let frame = null;
if (existsSync(recordFile)) {
  const record = JSON.parse(readFileSync(recordFile, 'utf8'));
  frame = frameOf(record);
  mark = record.build ? labelOf(record.build) : record.codeHash ? `code ${String(record.codeHash).slice(0, 12)}, its record holds no build's mark` : 'its record holds no mark: UNKNOWN';
}

console.log(`week-wall: ${still} against references/approved/screens/${layout}/${name}, ${times} px to a CSS px; the still: ${mark}, ${frameWords(frame)}`);
const cells = cellsOf(layout, picture, ours, times);
for (const one of cells) console.log(`${layout} ${lineOf(one.day, one.picture, one.ours, frame)}`);
const total = totalOf(layout, cells);
const out = join(WORK, `week-wall-${layout}.json`);
writeJson(out, { layout, times, still: relative(ROOT, still), approved: relative(ROOT, approved), mark, frame, cells, total });
const sheets = execFileSync('python3', [join(ROOT, 'tools', 'lib', 'week_wall_sheet.py'), out], { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
for (const sheet of sheets) console.log(`sheet: ${sheet}`);
console.log(`record: ${relative(ROOT, out)}`);
console.log(total);
