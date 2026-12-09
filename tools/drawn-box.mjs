// npm run drawn-box -- <screen> <layout> <still.png>     for example `moon desktop out/work/stills/still-desktop-moon-f00000.png`
//
// The DRAWN hero's box beside the approved picture's. `npm run framing` says the picture's box and the STAGED stand-in's;
// this says what was DRAWN: the still (one of `npm run still`, or any PNG of the frame's size times a whole number) and the
// approved picture of the same screen and layout are both read by the same finder (tools/lib/framing-count.mjs; how it counts
// and what a weak side is are said in tools/framing.mjs), from the config's box, and the four sides are printed side by
// side on ONE LINE, the last: drawn, picture, drawn minus picture, the config's box and tolerance, and the still's mark
// (the build it was drawn from, read in the record beside it; a still with no record says so).
// In Node on the two files: no browser, no build, no lock. It judges nothing: exit 0 measured, 2 a bad call.
// A side marked (weak) did not stop by itself or moves with the step; a difference marked (weak on one) rests on such a side.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { labelOf } from './lib/build-mark.mjs';
import { against, boxOf, heldOf, line, toleranceOf } from './lib/drawn-box.mjs';
import { ROOT, readJson } from './lib/facts.mjs';
import { SCREENS } from './lib/framing-screens.mjs';
import { readPng, shrink } from './lib/png.mjs';

const LAYOUTS = ['desktop', 'ipad', 'iphone'];
const FOLDER_WORD = { desktop: 'Desktop', ipad: 'iPad', iphone: 'iPhone' };
const stop = (words) => { console.error(words); process.exit(2); };

const wanted = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
if (wanted.length !== 3) stop('usage: npm run drawn-box -- <screen> <layout> <still.png>');
const [word, layout, file] = wanted;
const screen = SCREENS.find((one) => word === one.key || word === one.label.toLowerCase().replace(/ /g, '-') || Number(word) === one.n);
if (!screen || !LAYOUTS.includes(layout)) stop(`nothing matches ${word} ${layout}`);
const config = readJson('config/showcase.json');
const size = config.sizes[layout];
const held = heldOf(config, screen, layout);
if (!held.box) stop(`${layout} ${screen.label}: the config holds no box of the hero, so there is nothing to read from`);
const still = resolve(file);
if (!existsSync(still)) stop(`no file ${still}`);

const whole = readPng(still);
const times = whole.width / size.width;
if (!Number.isInteger(times) || times < 1 || whole.height !== size.height * times) stop(`${still} (${whole.width} by ${whole.height}) is not the ${layout} frame (${size.width} by ${size.height}) a whole number of times`);
const folder = join(ROOT, 'references', 'approved', 'screens', layout);
const start = `Weather App - ${FOLDER_WORD[layout]} ${String(screen.n).padStart(2, '0')} `;
const name = readdirSync(folder).find((one) => one.startsWith(start));
if (!name) stop(`no approved picture starts ${start}`);

const drawn = boxOf(shrink(whole, times), held, config);
const picture = boxOf(shrink(readPng(join(folder, name)), size.pixelRatio), held, config);
// The still's mark: the record `npm run still` writes beside it.
const recordFile = still.replace(/\.png$/i, '.json');
let mark = 'no record beside it: its mark is UNKNOWN';
if (existsSync(recordFile)) {
  const record = JSON.parse(readFileSync(recordFile, 'utf8'));
  mark = record.build ? labelOf(record.build) : record.codeHash ? `code ${String(record.codeHash).slice(0, 12)}, its record holds no build's mark` : 'its record holds no mark: UNKNOWN';
}
console.log(`drawn-box: ${still} (${whole.width} by ${whole.height}, ${times} to the frame's px) against references/approved/screens/${layout}/${name}`);
const both = against(drawn, picture);
if (both) for (const side of ['x0', 'x1', 'y0', 'y1']) if (drawn.how[side] !== 'firm' || picture.how[side] !== 'firm') console.log(`  ${side}: drawn ${drawn.how[side]}; picture ${picture.how[side]}`);
if (drawn?.labelsLeftOut || picture?.labelsLeftOut) console.log(`  labels of the interface left out: drawn ${drawn?.labelsLeftOut ?? 0}, picture ${picture?.labelsLeftOut ?? 0}`);
console.log(line({ screen, layout, drawn, picture, held, tolerancePx: toleranceOf(config, held.box), mark }));
