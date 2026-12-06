// npm run unit -- <unit> [--rows <path>] [--only stills|clip|sheet|loop] [--still <id>] [--frames 0,60,120] [--size 960x540] [--loop] [--minutes 9] [--fresh]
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
// `--still <id>` draws one still alone. `--size` draws a film unit's rows at another of the film's three frames
// (a smaller look of a 1920x1080 row; the record says which). `--loop` (or `--only loop`) holds the clip's part
// named `loop` to its first frame and the frame one loop later (tools/judged/README.md, The loop check); a loop that
// does not hold, or whose row is not drawable, ends the run 1.
// A row the page cannot draw as asked is printed NOT DRAWABLE with the words for it, is not drawn, and the run ends 1.
// A frame whose record still matches the built app and its row is not drawn
// again (`--fresh` draws it anyway). The run stops cleanly after `--minutes`
// (work.stepMinutes less one, by default) and exits 75 with frames still owed:
// run it again and it carries on. Exit 0: nothing owed. Run `npm run build` first.
import { spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT, readJson } from './lib/facts.mjs';
import { arg, flag, writeJson } from './lib/record.mjs';
import { MORE_TO_DO, drawFrames } from './lib/draw.mjs';
import { FILM_SIZES, builtHashOf, drawOfFrame, frameName, readRows, reusable, reuseKey, sheetFramesOf, unitFolder } from './lib/judged.mjs';

const config = readJson('config/showcase.json');
const unit = process.argv.slice(2).find((word, at, all) => !word.startsWith('--') && !(at > 0 && all[at - 1].startsWith('--') && !['--fresh', '--loop'].includes(all[at - 1])));
if (!unit) {
  console.error('Usage: npm run unit -- <unit> [--rows <path>] [--only stills|clip|sheet] [--frames 0,60] [--minutes 9] [--fresh]');
  process.exit(2);
}
const rows = readRows(unit, arg('rows'), config);
const only = arg('only');
const size = arg('size');
if (size) {
  if (rows.page !== 'film' || !FILM_SIZES.includes(size)) throw new Error(`--size is for a film unit's rows and one of ${FILM_SIZES.join(', ')}.`);
  const scale = { '1920x1080': 1, '960x540': 0.5, '3840x2160': 2 }[size];
  for (const row of [...rows.stills, ...(rows.clip ? [rows.clip] : [])]) Object.assign(row, { size, scale });
}
const oneStill = arg('still');
if (oneStill && !rows.stills.some((still) => still.id === oneStill)) throw new Error(`The unit ${unit} has no still named ${oneStill}: ${rows.stills.map((still) => still.id).join(', ')}.`);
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
  for (const still of rows.stills.filter((one) => !oneStill || one.id === oneStill)) jobs.push({ what: `still ${still.id}`, draw: still, frame: still.frame, png: join(folder, 'stills', `${still.id}.png`), record: join(folder, 'stills', `${still.id}.json`), ownPage: true, extra: { unit, shows: still.shows, key: still.key, compare: still.compare, rows: rowsRecord } });
}
let clipFrames = [];
if (rows.clip && only !== 'stills' && only !== 'loop' && !oneStill) {
  if (arg('frames')) clipFrames = arg('frames').split(',').map(Number);
  else if (only === 'clip') clipFrames = Array.from({ length: rows.clip.frames }, (_, i) => rows.clip.firstFrame + i);
  else clipFrames = sheetFramesOf(rows.clip);
  const last = rows.clip.firstFrame + rows.clip.frames - 1;
  for (const frame of clipFrames) {
    if (!Number.isInteger(frame) || frame < rows.clip.firstFrame || frame > last) throw new Error(`Frame ${frame} is not in the clip (${rows.clip.firstFrame} to ${last}).`);
    jobs.push({ what: `clip ${frameName(frame)}`, draw: drawOfFrame(rows.clip, frame), clip: rows.clip, frame, png: join(folder, 'clip', `${frameName(frame)}.png`), record: join(folder, 'clip', `${frameName(frame)}.json`), ownPage: false, extra: { unit, shows: rows.clip.shows, key: null, compare: null, rows: rowsRecord } });
  }
}
say(`unit ${unit}: rows read from ${rows.file} (${rows.from}; ${rows.sha256.slice(0, 12)}${rows.provisional ? ', PROVISIONAL' : ''})`);
const { drawn, owed: left, notDrawable, stopped, seconds } = jobs.length > 0 ? await drawFrames(config, jobs, { minutes, fresh, say }) : { drawn: 0, owed: [], notDrawable: [], stopped: false, seconds: 0 };
for (const still of rows.stills) if (still.outsideClip) say(`  still ${still.id}: ${still.outsideClip} (allowed on a film unit; said in the pack)`);

// The loop check (kit/spec/MOTION.md, 2.1): the first frame of the part named `loop` and the frame one loop later.
// On the view `raw` where the page has it, pixel for pixel; else on the page as drawn, where a grain follows the
// frame number: the largest difference of 255 and the count of pixels over 3 are printed, so a true break still shows.
let loop = null;
if ((flag('loop') || only === 'loop') && !stopped) {
  const part = rows.clip?.parts.find((one) => one.name === 'loop');
  if (!part) {
    say(`  loop check: the clip of ${unit} has no part named loop`);
    loop = { checked: false, why: 'no part named loop' };
  } else {
    const first = part.firstFrame;
    const later = part.firstFrame + part.frames;
    const base = drawOfFrame(rows.clip, first);
    mkdirSync(join(folder, 'loop'), { recursive: true });
    const pair = (draw, name) => [first, later].map((frame) => ({ what: `loop ${name} ${frameName(frame)}`, draw, clip: rows.clip, frame, png: join(folder, 'loop', `${name}-${frameName(frame)}.png`), record: join(folder, 'loop', `${name}-${frameName(frame)}.json`), ownPage: false, extra: { unit, shows: `the loop's ${frame === first ? 'first frame' : 'frame one loop later'}`, key: null, compare: null, rows: rowsRecord } }));
    let view = 'raw';
    let jobsOfLoop = [];
    let result = { owed: [], notDrawable: [{ words: 'the film\'s page has no views' }] };
    if (rows.page !== 'film' && !/(^|&)diag=/.test(base.query)) {
      jobsOfLoop = pair({ ...base, query: [base.query, 'diag=raw'].filter(Boolean).join('&') }, 'raw');
      result = await drawFrames(config, jobsOfLoop, { minutes, fresh, say });
    }
    if (result.notDrawable.length > 0) {
      say(`  loop check: the view raw is not on this page (${result.notDrawable[0].words}); the page as drawn is read`);
      view = 'page';
      jobsOfLoop = pair(base, 'page');
      result = await drawFrames(config, jobsOfLoop, { minutes, fresh, say });
    }
    if (result.owed.length > 0 || result.notDrawable.length > 0) {
      // A loop row the page cannot draw ends the run 1, as any other row that is not drawable does.
      loop = { checked: false, why: result.notDrawable[0]?.words ?? 'frames still owed', notDrawable: result.notDrawable.length > 0 };
      say(`  loop check: not made${loop.notDrawable ? ', NOT DRAWABLE' : ''} (${loop.why})`);
    } else {
      const read = spawnSync('python3', [join(ROOT, 'tools', 'lib', 'loopdiff.py'), jobsOfLoop[0].png, jobsOfLoop[1].png], { encoding: 'utf8' });
      if (read.status !== 0) throw new Error(`The loop's two frames could not be compared: ${read.stderr}`);
      const diff = JSON.parse(read.stdout);
      const holds = view === 'raw' ? diff.largestOf255 === 0 : diff.pixelsOver3 === 0;
      loop = { checked: true, view, firstFrame: first, oneLoopLater: later, ...diff, holds, files: jobsOfLoop.map((job) => relative(ROOT, job.png)) };
      say(`  loop check (${view === 'raw' ? 'view raw, pixel for pixel' : 'the page as drawn, no view raw'}): frames ${first} and ${later}: largest difference ${diff.largestOf255} of 255, ${diff.pixelsOver3} of ${diff.pixels} pixels over 3, ${diff.pixelsDiffer} differ at all: ${holds ? 'HOLDS' : 'BROKEN'}`);
    }
  }
}

const stillRows = rows.stills.map((still) => {
  const file = join(folder, 'stills', `${still.id}.png`);
  const words = notDrawable.find((one) => one.what === `still ${still.id}`)?.words ?? (still.notDrawable ? `the row says: ${still.notDrawable}` : null);
  return { ...still, file: relative(ROOT, file), drawn: !words && reusable(file, join(folder, 'stills', `${still.id}.json`), reuseKey(still, still.frame)), ...(words ? { notDrawable: words } : {}) };
});
writeJson(join(folder, 'unit.json'), {
  unit, page: rows.page, rows: { file: rows.file, sha256: rows.sha256, provisional: rows.provisional, says: rows.says }, distHash: builtHashOf({ page: rows.page }), fps: rows.fps,
  stills: stillRows,
  clip: rows.clip ? { ...rows.clip, sheetFrameList: sheetFramesOf(rows.clip), folder: relative(ROOT, join(folder, 'clip')) } : null,
  asked: jobs.length, owed: left.map((job) => job.what), notDrawable, ...(loop ? { loop } : {}),
});
const broken = notDrawable.length > 0 || (loop && ((loop.checked && !loop.holds) || loop.notDrawable === true));
const code = left.length > 0 ? MORE_TO_DO : broken ? 1 : 0;
say(`unit ${unit}: ${drawn} drawn in ${seconds.toFixed(0)} s, ${left.length} owed${notDrawable.length ? `, ${notDrawable.length} NOT DRAWABLE` : ''}${stopped ? ' (stopped at the limit; run again to carry on)' : ''}; ended ${code}`);
process.exit(code);
