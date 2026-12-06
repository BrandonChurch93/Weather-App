// npm run seq -- --name <name> --from 0 --to 479 [--step 1] [--size desktop] [--scale 1] [--route r] [--query q] [--minutes 9] [--fresh]
// npm run seq -- --unit <unit> [--part loop] [--step 1] [--rows <path>] [--minutes 9] [--fresh]
// A run of frames (kit/05-ARCHITECTURE.md, The helper commands): frames
// `from` to `to`, every `step`-th, of the built app in capture, each drawn
// alone by its frame number, on Showcase data, with no outside call.
// With `--unit` the run is the unit's clip (or one named part of it) as its
// judged rows give it, into the unit's own clip folder, where `npm run unit`
// and `npm run sheet` find the frames.
//
//   out/work/seq/<name>/f<frame>.png and f<frame>.json (the record), seq.json, seq.log
//
// A frame whose record still matches is not drawn again. The run stops cleanly
// after `--minutes` (work.stepMinutes less one by default) and exits 75 with
// frames owed: run it again, detached, until it ends 0. Run `npm run build` first.
import { appendFileSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT, readJson } from './lib/facts.mjs';
import { WORK, arg, flag, writeJson } from './lib/record.mjs';
import { MORE_TO_DO, drawFrames } from './lib/draw.mjs';
import { SIZES, builtHashOf, drawOfFrame, frameName, readRows, unitFolder } from './lib/judged.mjs';

const config = readJson('config/showcase.json');
const unit = arg('unit');
const step = Number(arg('step', '1'));
let draw;
let from;
let to;
let folder;
let name;
let extra = {};
let clip = null;
if (unit) {
  const rows = readRows(unit, arg('rows'), config);
  console.log(`seq ${unit}: rows read from ${rows.file} (${rows.from}; ${rows.sha256.slice(0, 12)}${rows.provisional ? ', PROVISIONAL' : ''})`);
  if (!rows.clip) throw new Error(`The rows of ${unit} give no clip.`);
  const part = arg('part') ? rows.clip.parts.find((one) => one.name === arg('part')) : { firstFrame: rows.clip.firstFrame, frames: rows.clip.frames };
  if (!part) throw new Error(`The clip of ${unit} has no part named ${arg('part')}: ${rows.clip.parts.map((one) => one.name).join(', ')}.`);
  draw = rows.clip;
  clip = rows.clip;
  from = part.firstFrame;
  to = part.firstFrame + part.frames - 1;
  folder = join(unitFolder(unit), 'clip');
  name = `${unit} clip${arg('part') ? `, ${arg('part')}` : ''}`;
  extra = { unit, shows: rows.clip.shows, key: null, compare: null, rows: { file: rows.file, sha256: rows.sha256, provisional: rows.provisional } };
} else {
  name = arg('name');
  from = Number(arg('from', '0'));
  to = Number(arg('to'));
  const size = arg('size', 'desktop');
  if (!name || !/^[A-Za-z0-9._-]+$/.test(name) || !Number.isInteger(from) || !Number.isInteger(to) || to < from || !SIZES.includes(size)) {
    console.error('Usage: npm run seq -- --name <plain-name> --from <n> --to <n> [--step 1] [--size desktop|ipad|iphone] [--scale 1] [--route r] [--query q]\n   or: npm run seq -- --unit <unit> [--part <name>] [--step 1]');
    process.exit(2);
  }
  draw = { size, scale: Number(arg('scale', String(config.sizes[size].pixelRatio))), route: arg('route', ''), query: arg('query', ''), before: [] };
  if (!(draw.scale > 0 && draw.scale <= config.sizes[size].pixelRatio)) throw new Error('--scale is over the size\'s pixel ratio or not above 0.');
  if (/(^|&)(mode|size)=/.test(draw.query)) throw new Error('--query names mode or size; the tool writes those.');
  folder = join(WORK, 'seq', name);
}
if (!Number.isInteger(step) || step < 1) throw new Error('--step is a whole number from 1.');
const minutes = Number(arg('minutes', String(config.work.stepMinutes - 1)));
mkdirSync(folder, { recursive: true });
const log = join(folder, 'seq.log');
const say = (line) => {
  console.log(line);
  appendFileSync(log, `${line}\n`);
};
const jobs = [];
for (let frame = from; frame <= to; frame += step) {
  jobs.push({ what: `${unit ? 'clip' : name} ${frameName(frame)}`, draw: clip ? drawOfFrame(clip, frame) : draw, clip, frame, png: join(folder, `${frameName(frame)}.png`), record: join(folder, `${frameName(frame)}.json`), ownPage: false, extra });
}
say(`seq ${name}: frames ${from} to ${to}, every ${step}, ${draw.size} at scale ${draw.scale}${draw.route ? `, route ${draw.route}` : ''}${draw.query ? `, query ${draw.query}` : ''}`);
const { drawn, owed, notDrawable, stopped, seconds } = await drawFrames(config, jobs, { minutes, fresh: flag('fresh'), say });
writeJson(join(folder, 'seq.json'), {
  name, folder: relative(ROOT, folder), distHash: builtHashOf(draw), fps: config.film.fps, from, to, step, asked: jobs.length, notDrawable,
  draw: { size: draw.size, scale: draw.scale, route: draw.route, query: draw.query, before: draw.before ?? [] }, owed: owed.map((job) => job.frame),
});
const code = owed.length > 0 ? MORE_TO_DO : notDrawable.length > 0 ? 1 : 0;
say(`seq ${name}: ${drawn} drawn in ${seconds.toFixed(0)} s, ${owed.length} owed${notDrawable.length ? `, ${notDrawable.length} NOT DRAWABLE` : ''}${stopped ? ' (stopped at the limit; run again to carry on)' : ''}; ended ${code}`);
process.exit(code);
