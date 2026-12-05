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
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { formatFor, openCapture, withApp, LAUNCH_FLAGS } from './lib/browser.mjs';
import { ROOT, readJson, sha256 } from './lib/facts.mjs';
import { arg, flag, recordOf, writeJson } from './lib/record.mjs';
import { distHash, frameName, readRows, reusable, reuseKey, sheetFramesOf, unitFolder } from './lib/judged.mjs';

const MORE_TO_DO = 75;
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

// The work, in order: the stills, then the clip's frames.
const jobs = [];
if (!only || only === 'stills') {
  for (const still of rows.stills) jobs.push({ what: `still ${still.id}`, draw: still, frame: still.frame, png: join(folder, 'stills', `${still.id}.png`), record: join(folder, 'stills', `${still.id}.json`), still });
}
let clipFrames = [];
if (rows.clip && only !== 'stills') {
  if (arg('frames')) clipFrames = arg('frames').split(',').map(Number);
  else if (only === 'clip') clipFrames = Array.from({ length: rows.clip.frames }, (_, i) => rows.clip.firstFrame + i);
  else clipFrames = sheetFramesOf(rows.clip);
  const last = rows.clip.firstFrame + rows.clip.frames - 1;
  for (const frame of clipFrames) {
    if (!Number.isInteger(frame) || frame < rows.clip.firstFrame || frame > last) throw new Error(`Frame ${frame} is not in the clip (${rows.clip.firstFrame} to ${last}).`);
    jobs.push({ what: `clip ${frameName(frame)}`, draw: rows.clip, frame, png: join(folder, 'clip', `${frameName(frame)}.png`), record: join(folder, 'clip', `${frameName(frame)}.json`), still: null });
  }
}
for (const job of jobs) job.key = reuseKey(job.draw, job.frame);
const owed = jobs.filter((job) => fresh || !reusable(job.png, job.record, job.key));
const began = process.hrtime.bigint();
const sinceStart = () => Number(process.hrtime.bigint() - began) / 1e9;
say(`unit ${unit}: rows ${rows.file} (${rows.sha256.slice(0, 12)}${rows.provisional ? ', PROVISIONAL' : ''}), built app ${distHash().slice(0, 12)}; ${jobs.length} frames asked, ${jobs.length - owed.length} kept, ${owed.length} to draw; limit ${minutes} min`);

const formatOf = (draw) => ({ ...formatFor(config, draw.size), scale: draw.scale });
let drawn = 0;
let stopped = false;
const outside = [];
if (owed.length > 0) {
  await withApp(async ({ browser, origin, executablePath, version }) => {
    const write = async (app, job) => {
      const started = process.hrtime.bigint();
      await app.page.evaluate((n) => window.drawn.frame(n), job.frame);
      const info = await app.page.evaluate(() => window.drawn.info());
      const pixelSha256 = await app.page.evaluate(() => window.drawn.pixelHash());
      await app.page.screenshot({ path: job.png, type: 'png' });
      if (app.errors.length > 0) throw new Error(`The page threw at ${job.what}: ${app.errors.join('; ')}`);
      if (app.outside.length > 0) throw new Error(`An outside call at ${job.what}: ${app.outside.join(', ')}`);
      const seconds = Number(process.hrtime.bigint() - started) / 1e9;
      // The record holds nothing that differs between two runs of the same input: the seconds go to the log.
      writeJson(job.record, recordOf(info, {
        unit, what: job.what, shows: job.still ? job.still.shows : rows.clip.shows, file: relative(ROOT, job.png), fileSha256: sha256(readFileSync(job.png)),
        pixelSha256, reuseKey: job.key, distHash: distHash(), rows: { file: rows.file, sha256: rows.sha256, provisional: rows.provisional },
        asked: { size: job.draw.size, scale: job.draw.scale, route: job.draw.route, query: job.draw.query, before: job.draw.before, frame: job.frame },
        key: job.still ? job.still.key : null, compare: job.still ? job.still.compare : null,
        browser: { executablePath, version, flags: LAUNCH_FLAGS }, outsideCalls: app.outside.length, pageErrors: app.errors.length,
      }));
      drawn += 1;
      say(`  ${job.what}: ${info.format.pixelWidth}x${info.format.pixelHeight} ${info.tier}, frame ${job.frame}, ${seconds.toFixed(1)} s, pixels ${pixelSha256.slice(0, 12)}, stand-ins ${info.standIns}`);
    };
    const open = async (draw) => {
      const app = await openCapture(browser, origin, formatOf(draw), draw.query, draw.route);
      for (const step of draw.before) await app.page.evaluate(({ call, args }) => window.drawn[call](...args), step);
      return app;
    };
    // A still has a page of its own, as `npm run still` gives it. The clip's frames share one page a run.
    let clipApp = null;
    for (const job of owed) {
      if (sinceStart() > minutes * 60) {
        stopped = true;
        break;
      }
      if (job.still) {
        const app = await open(job.draw);
        try {
          await write(app, job);
        } finally {
          outside.push(...app.outside);
          await app.close();
        }
      } else {
        clipApp ??= await open(job.draw);
        await write(clipApp, job);
      }
    }
    if (clipApp) await clipApp.close();
  });
}

const left = jobs.filter((job) => !reusable(job.png, job.record, job.key));
writeJson(join(folder, 'unit.json'), {
  unit, rows: { file: rows.file, sha256: rows.sha256, provisional: rows.provisional, says: rows.says }, distHash: distHash(), fps: rows.fps,
  stills: rows.stills.map((still) => ({ ...still, file: relative(ROOT, join(folder, 'stills', `${still.id}.png`)), drawn: reusable(join(folder, 'stills', `${still.id}.png`), join(folder, 'stills', `${still.id}.json`), reuseKey(still, still.frame)) })),
  clip: rows.clip ? { ...rows.clip, sheetFrameList: sheetFramesOf(rows.clip), folder: relative(ROOT, join(folder, 'clip')) } : null,
  asked: jobs.length, owed: left.map((job) => job.what),
});
say(`unit ${unit}: ${drawn} drawn in ${sinceStart().toFixed(0)} s, ${left.length} owed${stopped ? ' (stopped at the limit; run again to carry on)' : ''}; ended ${left.length === 0 ? 0 : MORE_TO_DO}`);
process.exit(left.length === 0 ? 0 : MORE_TO_DO);
