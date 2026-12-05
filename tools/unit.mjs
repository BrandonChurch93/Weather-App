// npm run unit -- <unit> [--rows <path>] [--only stills|clip|sheet] [--frames 0,60,120] [--minutes 9] [--fresh]
// A unit's judged pictures (kit/05-ARCHITECTURE.md, The helper commands;
// kit/07-QUALITY-BAR.md, Judged stills and frames): its stills on the three
// layouts and its close-up, and its clip as frames, each at the frame and the
// length the unit's judged rows give (tools/judged/README.md). Every frame is
// drawn by the built app in capture, on Showcase data, with no outside call.
//
//   out/work/unit/<unit>/stills/<id>.png and <id>.json (the record)
//   out/work/unit/<unit>/clip/f<frame>.png and f<frame>.json
//   out/work/unit/<unit>/unit.json   what is drawn and what is owed
//   out/work/unit/<unit>/unit.log    one line a frame, with the seconds it took
//
// `--only sheet` draws of the clip only the frames a motion sheet needs
// (`clip.sheetFrames` of the rows, evenly spaced in each part); `--only clip`
// draws every frame of it. With no `--only`: the stills, then the sheet's frames.
// A frame whose record still matches the built app and its row is not drawn
// again (`--fresh` draws it anyway). The run stops cleanly after `--minutes`
// (work.stepMinutes less one, by default) and exits 75 with frames still owed:
// run it again and it carries on. Exit 0: nothing owed. Run `npm run build` first.
import { appendFileSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT, readJson } from './lib/facts.mjs';
import { arg, flag, writeJson } from './lib/record.mjs';
import { MORE_TO_DO, drawFrames } from './lib/draw.mjs';
import { distHash, frameName, readRows, reusable, reuseKey, sheetFramesOf, unitFolder } from './lib/judged.mjs';

const config = readJson('config/showcase.json');
const unit = process.argv.slice(2).find((word, at, all) => !word.startsWith('--') && !(at > 0 && all[at - 1].startsWith('--') && !['--fresh'].includes(all[at - 1])));
if (!unit) {
  console.error('Usage: npm run unit -- <unit> [--rows <path>] [--only stills|clip|sheet] [--frames 0,60] [--minutes 9] [--fresh]');
  process.exit(2);
}
const rows = readRows(unit, arg('rows'), config);
const only = arg('only');
const fresh = flag('fresh');
const minutes = Number(arg('minutes', String(config.work.stepMinutes - 1)));
const folder = unitFolder(unit);
const log = join(folder, 'unit.log');
mkdirSync(join(folder, 'stills'), { recursive: true });
mkdirSync(join(folder, 'clip'), { recursive: true });
const say = (line) => {
  console.log(line);
  appendFileSync(log, `${line}\n`);
};

const rowsRecord = { file: rows.file, sha256: rows.sha256, provisional: rows.provisional };
// The work, in order: the stills, then the clip's frames.
const jobs = [];
if (!only || only === 'stills') {
  for (const still of rows.stills) jobs.push({ what: `still ${still.id}`, draw: still, frame: still.frame, png: join(folder, 'stills', `${still.id}.png`), record: join(folder, 'stills', `${still.id}.json`), ownPage: true, extra: { unit, shows: still.shows, key: still.key, compare: still.compare, rows: rowsRecord } });
}
let clipFrames = [];
if (rows.clip && only !== 'stills') {
  if (arg('frames')) clipFrames = arg('frames').split(',').map(Number);
  else if (only === 'clip') clipFrames = Array.from({ length: rows.clip.frames }, (_, i) => rows.clip.firstFrame + i);
  else clipFrames = sheetFramesOf(rows.clip);
  const last = rows.clip.firstFrame + rows.clip.frames - 1;
  for (const frame of clipFrames) {
    if (!Number.isInteger(frame) || frame < rows.clip.firstFrame || frame > last) throw new Error(`Frame ${frame} is not in the clip (${rows.clip.firstFrame} to ${last}).`);
    jobs.push({ what: `clip ${frameName(frame)}`, draw: rows.clip, frame, png: join(folder, 'clip', `${frameName(frame)}.png`), record: join(folder, 'clip', `${frameName(frame)}.json`), ownPage: false, extra: { unit, shows: rows.clip.shows, key: null, compare: null, rows: rowsRecord } });
  }
}
say(`unit ${unit}: rows read from ${rows.file} (${rows.from}; ${rows.sha256.slice(0, 12)}${rows.provisional ? ', PROVISIONAL' : ''})`);
const { drawn, owed: left, stopped, seconds } = await drawFrames(config, jobs, { minutes, fresh, say });

writeJson(join(folder, 'unit.json'), {
  unit, rows: { file: rows.file, sha256: rows.sha256, provisional: rows.provisional, says: rows.says }, distHash: distHash(), fps: rows.fps,
  stills: rows.stills.map((still) => ({ ...still, file: relative(ROOT, join(folder, 'stills', `${still.id}.png`)), drawn: reusable(join(folder, 'stills', `${still.id}.png`), join(folder, 'stills', `${still.id}.json`), reuseKey(still, still.frame)) })),
  clip: rows.clip ? { ...rows.clip, sheetFrameList: sheetFramesOf(rows.clip), folder: relative(ROOT, join(folder, 'clip')) } : null,
  asked: jobs.length, owed: left.map((job) => job.what),
});
say(`unit ${unit}: ${drawn} drawn in ${seconds.toFixed(0)} s, ${left.length} owed${stopped ? ' (stopped at the limit; run again to carry on)' : ''}; ended ${left.length === 0 ? 0 : MORE_TO_DO}`);
process.exit(left.length === 0 ? 0 : MORE_TO_DO);
