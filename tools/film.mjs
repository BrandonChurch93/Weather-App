// npm run film -- --preview 2 --what Blockout
//   Builds the film page (film.html, src/film/) into out/work/film-build/ (never into dist/), opens it in
//   capture in this machine's own Chromium, records the body frame by frame, shot by shot, and writes
//   out/work/previews/Weather App - Preview 02 - Blockout - 960x540.mp4 with a record beside it.
//   The recording runs detached, with a log; run the same command again to go on where it stopped.
//
//   --preview N        the preview's number (2)                 --what Name     the preview's name (Blockout)
//   --shots 4,6        only these shots (a partial file)        --every N       every Nth film frame (a partial file)
//   --prompt           record Part 0, the prompt opening, too   --fresh         forget the frames already recorded
//   --foreground       record in this process, not detached     --status        print how far the recording is
//   --build-only       only build the film page                 --serve         serve the film page with vite (dev)
//   --prompt-fallback  with --prompt: Part 0 by the film page's own plain dark page, not by the skill
//   --panes            record the desk's iPad and phone panes in their own passes (the app's own frame at the pane's
//                      own size, for the same film frame) and lay them into the desk by frame number
//   --standins         a preview's choice, never the final's: the app inside the film is drawn by the world's stand-in
//                      drawer alone, not through the world's pipeline of passes (about ten times faster in software
//                      drawing). The record says which. The build differs, so frames of the other kind are refused
//   --stills-real      beside the preview, one still of each shot recorded through the world's pipeline as it is on this
//                      tree (the shot's middle frame, or the middle one of its frames that show the app, 960x540), under
//                      out/work/previews/<the preview's name> - real stills/, with one sheet of them all. For previews
//                      recorded with --standins, so the look is still judged; the desk's two small panes are boxes in it
//   --stills a,b       no file of the film: one 1920x1080 PNG of the film page on each of these cues, under out/work/stills/;
//                      a whole number is a film frame (--stills 1850,sizes:gust). One page, no cue check, no Part 0
//   --panes-of <dir>   with --stills: lay the desk's iPad and phone panes of an earlier recording into the stills, from
//                      its panes folder (<dir>/ipad/f003400.jpg ...), read and never written; a frame it does not hold
//                      keeps the stand-in box. A proof of the desk with lit panes without their own passes.
//   --stop             end every recording of this tool, detached or not (by their pid files); the frames recorded stay
//   --loop             no film: the portfolio loop (kit/01-BRIEF.md, The card; kit/08-BUILD-ORDER.md, The final, 9). The app's
//                      own `loopFrame(n)` is drawn on the capture page of dist/ (run `npm run build` first) at loop.width
//                      px wide, 2:1, one PNG a frame, frames 0 to loop.seconds x loop.fps; the last is the proof and
//                      is not in the file: it must be frame 0, pixel for pixel. Then, under out/work/portfolio/: the
//                      looping video (no sound, no larger than loop.maxMb MB), the screenshot (the video's own decoded
//                      frame 0) and a record. In this process, never detached. --turn S draws in turns of S seconds
//                      (exit 4, the same command goes on); --fresh forgets the frames on disk
//
//   The recording page draws nothing but the film's frames, in the film's order: the cue check has a page of its own,
//   closed before the first frame is recorded. After each shot the ORDER PIN is taken: one frame of the shot is drawn
//   on a fresh page and must be the recorded frame byte for byte. The first that differs stops the run (exit 1); the
//   shot, the frame and both hashes stand in the log and in `<the preview's name> - order pin.json`.
//   --pins-noted       a preview's choice, never the final's: a pin that differs does not stop the run. It is written
//                      whole into the log, the pin's record and the preview's record (`orderPin.differing`), both
//                      pictures kept, and the run goes on. The file then carries frames that hang on their order
//                      and the run's last line reads red, with exit 3 (D394)
//   --turn S           record in turns, for a machine where a browser may run S seconds and no more at a time (D61):
//                      the run ends by itself (exit 4, "TURN OVER") once S seconds have gone, at the next frame, and
//                      the same command goes on from the frames on disk. What a turn learned (the cue check, Part 0,
//                      the pins, the timings) is kept in the frames' folder and is not made again while the commit
//                      and the build stay the same. The cue check takes a turn of its own. A turn that starts inside
//                      a shot draws the frame before its first one and does not record it. A turn never ends
//                      inside a move of size nor in the 60 film frames after it (faults row 595: there a fresh
//                      page and a page that came through the move draw the rain differently): it goes on to
//                      the first frame clear of it, however long that takes; give the browser that time
//                      (a turn that has run over 60 s ends where a move begins, so a move has a turn of its own).
//                      The 60 frames were not enough before the rain's mend (shot 20, below): a recording in
//                      turns that must be the recording in one go byte for byte carries --exact-joins (D1652)
//   --exact-joins      with --turn: a turn never ends after a move of size has begun in a shot until the shot is
//                      over, and a turn that finds its first missing frame there draws the road again from the
//                      frame before the move. MEASURED on main 1076d4dd, shot 3 at every 8th frame: a page begun
//                      at 2256, 62 frames after the move, draws every frame to the shot's end with other bytes
//                      than the page that came through the move (27 of 27), faintly, in the lower half; the road
//                      drawn again gives the same bytes (17 of 17). MEASURED again on 562ed2cb, which does not
//                      hold the rain's mend 84e68b71 (Dec 13 and 14, 2026), shot 20 at every 8th frame, turns of
//                      100 s: without this flag a turn began at 6104, the first frame the 60-frame rule frees,
//                      and drew 13 of the shot's 105 frames (6104 to 6200) with other bytes than the recording
//                      in one go (29 to 456 px a frame, by 1 to 6 of 255); with it 0 of 105. MEASURED on main
//                      304ddf4d, which holds the mend, the same shot and the same join at 6104 without the flag:
//                      0 of 105, and the shot's order pin the same. One shot's measure, so the rule stands (the
//                      lead's D1652): any recording in turns that must equal the recording in one go carries
//                      this flag. What it costs is the length of one turn, not the run's time: the turn that
//                      comes to the move runs on to the shot's end (shot 20 on 562ed2cb: 221 s in a turn of
//                      100 s, against 170 s without it; the whole run 862 s against 879 s). Without it a shot
//                      that holds a move of size prints a warning, and nothing else changes
//   --prompt-from N    with --prompt: Part 0 is not drawn again; the Part 0 file of Preview N on this machine is
//                      taken as it is, if N's record names the same skill and steps and N's commit holds the same
//                      prompt text. For a run in turns: the skill's own recording is one browser for minutes
//   --sound FILE       no recording: reads the quiet passages of a made file's sound beside the track's own and exits
//                      red (1) if the file is quiet where the track is not, a gap of the mix. With --music-at S when
//                      the music starts S seconds into the file (the With Prompt cut: 15.3)
//   --mix FILE         no recording (`npm run mix -- FILE`; kit/01-BRIEF.md, Mix): the track is joined to a finished
//                      picture FILE. The picture is copied as it is, never drawn or encoded again, and proven the
//                      same stream; a sound FILE already carries is left out. The music alone, whole, at
//                      audio.sampleRate Hz, brought to audio.loudnessLufs LUFS by one gain, the true peak under
//                      audio.truePeakDb dB, no other processing. The made file's loudness, peak and quiet passages
//                      are read back; one off the line is red (1). With --music-at S when the music starts S
//                      seconds into the picture (the With Prompt cut), and --out FILE for the made file's name
//                      (else `<FILE's name> - Mixed` beside it). A record is written beside the made file
//   --without-prompt FILE  no recording (kit/08-BUILD-ORDER.md, Phase 6, 8): the Without Prompt cut, trimmed from the
//                      With Prompt picture FILE and never drawn or encoded again. --music-at S says where the body
//                      starts (the prompt's seconds). The body's packets are copied from there, each decoded frame
//                      is proven the same as the With Prompt picture's own, and the track is joined from the first
//                      frame as in --mix. Red (1) if the body's first frame is no key frame of FILE or a frame
//                      differs. --out FILE names the made file (else `<FILE's name> - Without Prompt` beside it)
//   --final WxH        the final (kit/08-BUILD-ORDER.md, Phase 6): the film recorded at WxH (16:9, 1920x1080 or
//                      3840x2160), every frame, lossless frames (PNG), under out/work/film-frames/final-WxH/. With
//                      --every 2 the even frames come first: a whole film at half the frame rate, named so; the
//                      same command without it then draws only the frames still missing, none twice. When the frames
//                      are whole: the With Prompt picture is encoded once (Part 0 by the skill at this size, then
//                      the body, a key frame on the body's first frame), the track is joined to it without
//                      encoding it again, the Without Prompt cut is trimmed from it by copy and proven frame for
//                      frame, and the track is joined to that. The two files are named by export.files, under
//                      out/work/final/. With --shots: a partial file at the final's size, silent, no cuts. It
//                      refuses --standins, --pins-noted, --prompt-fallback, --prompt-from and a missing track.
//                      Disk: a 1920x1080 frame is a PNG of 1 to 3 MB, so the 6,600 of them want 10 to 20 GB
//   --check            with --final: the check that renders nothing (kit/08-BUILD-ORDER.md, Phase 6, 7 and 12). It
//                      reads the machine (chip, cores, memory, free disk, Node, ffmpeg, the browser and what draws
//                      its WebGL), then draws a few frames at --points P places spread through the film (40 unless
//                      given) at the final's size, with the panes of each, and from their seconds and bytes says
//                      the hours and the disk the whole final wants on this machine. No frame of the final is
//                      kept and no file of the film is made. It goes on in turns with --turn. Record:
//                      out/work/final/<name> - Final Check - WxH.json
//   --cuts-only        with --final: the two cuts from the frames already on disk. No page is built or opened and
//                      no frame of the film is drawn; a frame missing stops it. For encoding again
//   --help             print these lines and do nothing else
//
//   A flag the tool does not know stops it with one line. Frames on disk carry the commit and the build of the film
//   page they were recorded from (--status says which); a run from another commit or another build refuses them
//   unless --fresh, which records every frame again.
//
// It needs ffmpeg and ffprobe on the path. It lays the music only if audio/private/ holds it, and says so if not.
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, createReadStream, existsSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, statSync, statfsSync, symlinkSync, writeFileSync, appendFileSync } from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import { arch, cpus, homedir, platform, release, totalmem } from 'node:os';
import { extname, join, normalize, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DIST, LAUNCH_FLAGS, launch, openCapture, serveDist } from './lib/browser.mjs';
import { ROOT, readJson } from './lib/facts.mjs';
import { WORK, arg, flag, recordOf, writeJson } from './lib/record.mjs';

// What the tool takes. Anything else on the command line stops it: a mistyped flag must never start a recording.
const FLAGS = ['check', 'cuts-only', 'prompt', 'prompt-fallback', 'panes', 'standins', 'stills-real', 'pins-noted', 'exact-joins', 'fresh', 'foreground', 'status', 'build-only', 'serve', 'stop', 'loop', 'help'];
const VALUES = ['final', 'points', 'preview', 'what', 'shots', 'every', 'stills', 'sound', 'mix', 'without-prompt', 'out', 'music-at', 'turn', 'prompt-from', 'panes-of'];

/**
 * Checks of a run that are known to fail, each naming the fix it waits on. A case here is logged as EXPECTED FAIL
 * and written in the record; the run goes on. When the case passes, the run says so: take it off this list.
 */
// Empty since Dec 5, 2026, 3:31 AM MT: the case `recorded day` (shot 6) passes on main 4a332a9, MEASURED in the run of
// Preview 02 (world time 2026-12-05T06:39:00.000Z, the manifest's instant). A recorded day off its instant stops the run.
const EXPECTED_FAILS = [];
const SELF = fileURLToPath(import.meta.url);
function refuse(line) {
  console.error(`${line} Nothing was started. \`npm run film -- --help\` lists what the tool takes.`);
  process.exit(2);
}
{
  const words = process.argv.slice(2);
  if (words.includes('--help') || words.includes('-h')) {
    const source = readFileSync(SELF, 'utf8').split('\n');
    console.log(source.slice(0, source.findIndex((line) => !line.startsWith('//'))).map((line) => line.replace(/^\/\/ ?/, '')).join('\n'));
    process.exit(0);
  }
  for (let i = 0; i < words.length; i += 1) {
    const name = words[i].startsWith('--') ? words[i].slice(2) : null;
    if (name !== null && FLAGS.includes(name)) continue;
    if (name !== null && VALUES.includes(name)) {
      if (i + 1 >= words.length || words[i + 1].startsWith('--')) refuse(`--${name} needs a value after it.`);
      i += 1;
      continue;
    }
    refuse(`The film tool does not know \`${words[i]}\`.`);
  }
}

const config = readJson('config/showcase.json');
const cut = readJson('cut/CUTLIST.json');
if (cut.schema !== 'weather-app/cutlist 1') throw new Error(`cut/CUTLIST.json has the schema ${cut.schema}; this tool reads weather-app/cutlist 1. Run \`npm run cut\`.`);

const FILM_BUILD = join(WORK, 'film-build');
/** The same page built through the world's pipeline, for `--stills-real` beside a `--standins` preview. Never dist/. */
const FILM_BUILD_REAL = join(WORK, 'film-build-real');
const PREVIEWS = join(WORK, 'previews');
const number = String(arg('preview', '2')).padStart(2, '0');
const what = arg('what', 'Blockout');
// The final (--final WxH): the same recording at the final's size, every frame, lossless frames; else a preview.
const FINAL = arg('final') === null ? null : (() => {
  const given = /^(\d+)x(\d+)$/.exec(arg('final'));
  const size = given ? { width: Number(given[1]), height: Number(given[2]) } : null;
  if (!size || size.width * 9 !== size.height * 16 || ![1920, 3840].includes(size.width)) refuse(`--final takes the final's size, 1920x1080 or 3840x2160; it was given \`${arg('final')}\`.`);
  return size;
})();
const EVERY_OF_A_PREVIEW = cut.preview.film_frames_per_preview_frame;
const every = Number(arg('every', String(FINAL ? 1 : EVERY_OF_A_PREVIEW)));
const shotsWanted = arg('shots') ? arg('shots').split(',').map(Number) : null;
// The final is always both cuts, so Part 0 is always recorded with it.
const withPrompt = flag('prompt') || (FINAL !== null && shotsWanted === null);
const SIZE = FINAL
  ? { width: FINAL.width, height: FINAL.height, page: { width: 1920, height: 1080 }, scale: FINAL.width / 1920 }
  : { width: 960, height: 540, page: { width: 1920, height: 1080 }, scale: 0.5 };
// A whole film: a preview at its own step; the final at every frame or, the even frames first, at every second one.
const whole = shotsWanted === null && (FINAL ? every === 1 || every === 2 : every === EVERY_OF_A_PREVIEW);
const label = whole
  ? (FINAL && every === 2 ? ` - ${cut.fps / every} fps even frames` : '')
  : ` - partial${shotsWanted ? ` shots ${shotsWanted.join(' ')}` : ''}${every !== (FINAL ? 1 : EVERY_OF_A_PREVIEW) ? ` every ${every}` : ''}`;
const resolution = `${SIZE.width}x${SIZE.height}`;
// The check that renders nothing (--final WxH --check): a run of its own name, so its log and pid are its own.
const checkWanted = flag('check');
const checkPoints = Number(arg('points', '40'));
const NAME = checkWanted
  ? `${config.name} - Final Check - ${resolution}`
  : FINAL
  ? `${config.export.files.withoutPrompt.replace('<resolution>', resolution)}${label}`
  : `${config.name} - Preview ${number} - ${what} - ${SIZE.width}x${SIZE.height}${label}`;
// The final's frames stand in one folder whatever the step, so the odd frames fill in beside the even ones.
const FRAMES = FINAL
  ? join(WORK, 'film-frames', `final-${resolution}`)
  : join(WORK, 'film-frames', `preview-${number}${every !== EVERY_OF_A_PREVIEW ? `-every-${every}` : ''}`);
// The final's two files stand in a folder of their own; what the run writes beside them (log, record, pins) stays
// with the previews', where --status and --stop look.
const FINAL_FOLDER = join(WORK, 'final');
// A frame as it is written: lossless for the final, JPEG for a preview. The encode: the final's is slower and finer.
const FRAME = FINAL ? { ext: 'png', shot: { type: 'png' }, pane: { type: 'jpeg', quality: 100 } } : { ext: 'jpg', shot: { type: 'jpeg', quality: 92 }, pane: { type: 'jpeg', quality: 92 } };
const CUE_CHECK_SCALE = 0.5;
const ENCODE = FINAL ? { preset: 'slow', crf: '16' } : { preset: 'medium', crf: '21' };
const LOG = join(PREVIEWS, `${NAME}.log`);
const OUT = join(FINAL ? FINAL_FOLDER : PREVIEWS, `${NAME}.mp4`);
const RECORD = join(PREVIEWS, `${NAME}.json`);
const REAL_STILLS = join(PREVIEWS, `${NAME} - real stills`);
const OUT_WITH_PROMPT = FINAL
  ? join(FINAL_FOLDER, `${config.export.files.withPrompt.replace('<resolution>', resolution)}${label}.mp4`)
  : join(PREVIEWS, `${config.name} - Preview ${number} - ${what} With Prompt - ${SIZE.width}x${SIZE.height}${label}.mp4`);
const PROGRESS = join(FRAMES, 'progress.json');
const PANES = join(FRAMES, 'panes');
// The order pin: the fresh pages' own pictures, and the record of every pin of the run (written after each one).
const PIN = join(FRAMES, 'pin');
const PIN_RECORD = join(PREVIEWS, `${NAME} - order pin.json`);
// A recording in turns (--turn): what the turns before learned, kept beside the frames.
const TURNS = join(FRAMES, 'turns.json');
const turnSeconds = arg('turn') ? Number(arg('turn')) : null;
const promptFrom = arg('prompt-from') ? Number(arg('prompt-from')) : null;
const STILLS = join(WORK, 'stills');
const stillsWanted = arg('stills') ? arg('stills').split(',') : null;
/** A pane's own still: `pane:<name>:<frame>`. */
const PANE_STILL = /^pane:([a-z]+):(\d+)$/;
// The panes of an earlier recording, for stills alone (`--panes-of`).
const PANES_OF = stillsWanted && arg('panes-of') ? resolve(arg('panes-of')) : null;
const MUSIC = join(ROOT, cut.music.file);
const fps = cut.fps / every;

if (FINAL && every !== 1 && every !== 2) refuse(`--every with --final is 1 (every frame) or 2 (the even frames first); it was given \`${arg('every')}\`.`);
if (checkWanted && (!FINAL || shotsWanted !== null || flag('cuts-only'))) refuse('--check is the check before a final: it goes with --final WxH alone, without --shots and --cuts-only.');
if (checkWanted && (!Number.isInteger(checkPoints) || checkPoints < 2 || checkPoints > 400)) refuse(`--points takes a whole number of places, 2 to 400; it was given \`${arg('points')}\`.`);
if (flag('cuts-only') && (!FINAL || shotsWanted !== null)) refuse('--cuts-only makes the final\'s two cuts: it goes with --final WxH and without --shots.');
if (!Number.isInteger(every) || every < 1) refuse(`--every takes a whole number of film frames, 1 or more; it was given \`${arg('every')}\`.`);
if (FINAL) {
  for (const name of ['standins', 'pins-noted', 'prompt-fallback']) if (flag(name)) refuse(`--${name} is a preview's choice, never the final's.`);
  if (arg('prompt-from') !== null) refuse('--prompt-from takes a preview\'s Part 0; the final\'s is made by the skill at the final\'s own size.');
  if (arg('stills') !== null) refuse('--stills makes no film; it is not given with --final.');
  if (whole && !checkWanted && !existsSync(join(ROOT, cut.music.file))) refuse(`--final: ${cut.music.file} is not on this machine, and the final's two cuts carry it.`);
}
if (turnSeconds !== null && (!Number.isFinite(turnSeconds) || turnSeconds < 30)) refuse(`--turn takes seconds, 30 or more; it was given \`${arg('turn')}\`.`);
if (promptFrom !== null && (!Number.isInteger(promptFrom) || promptFrom < 1)) refuse(`--prompt-from takes a preview's number; it was given \`${arg('prompt-from')}\`.`);
if (shotsWanted) {
  const unknown = shotsWanted.filter((n) => !cut.shots.some((shot) => shot.shot === n));
  if (unknown.length > 0) refuse(`--shots names ${unknown.join(', ')}; the cut list has shots 1 to ${cut.shots.length}.`);
}
if (stillsWanted) {
  // A still is asked by a cue's name or, as a whole number, by a film frame; `pane:<name>:<frame>` asks for a pane's
  // own picture of that frame (the app's frame at the pane's size, as a recording's pane pass draws it).
  const unknown = stillsWanted.filter((id) => (PANE_STILL.test(id) ? Number(PANE_STILL.exec(id)[2]) >= cut.frames : /^\d+$/.test(id) ? Number(id) >= cut.frames : !cut.cues.some((cue) => cue.id === id)));
  if (unknown.length > 0) refuse(`--stills names ${unknown.join(', ')}; the cut list has no such cue and no such frame (it has frames 0 to ${cut.frames - 1}).`);
}

/** The commit the tree is on, and whether tracked files differ from it. */
function commitNow() {
  try {
    const git = (...words) => execFileSync('git', words, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return { commit: git('rev-parse', 'HEAD'), changed: git('status', '--porcelain', '--untracked-files=no') !== '' };
  } catch {
    return { commit: 'unknown', changed: false };
  }
}
/**
 * Where the head stands beside main, for the record: the branch, main as this clone last fetched it (nothing is fetched
 * here), and the head's own commits main does not hold yet. A preview recorded before its head lands says so itself.
 */
function headBesideMain() {
  try {
    const git = (...words) => execFileSync('git', words, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
    const head = git('rev-parse', '--short=8', 'HEAD');
    const main = git('rev-parse', '--short=8', 'origin/main');
    let holdsMain = true;
    try { git('merge-base', '--is-ancestor', 'origin/main', 'HEAD'); } catch { holdsMain = false; }
    const notOnMain = git('log', '--no-merges', '--format=%h %s', 'origin/main..HEAD').split('\n').filter(Boolean);
    const line = `${branch} at ${head}, ${holdsMain ? 'over' : 'NOT holding'} main ${main} as last fetched; ${notOnMain.length === 0 ? 'every commit of it is on main' : `${notOnMain.length} of its commits not on main yet`}`;
    return { line, branch, head, main, holdsMain, notOnMain };
  } catch {
    return { line: 'the head beside main is not known here (no git, or no origin/main)', branch: null, head: null, main: null, holdsMain: null, notOnMain: [] };
  }
}
const short = (commit) => (commit && commit !== 'unknown' ? `commit ${commit.slice(0, 7)}` : 'a commit that was not kept');
const framesBefore = () => (existsSync(PROGRESS) ? JSON.parse(readFileSync(PROGRESS, 'utf8')) : null);
/**
 * The browser's launch list as the progress record keeps it: the flags in their order and a short name for them.
 * The flags change what a frame's pixels are (O23: the type's edges differ between two lists), so frames taken on
 * one list never stand in a cut beside frames taken on another.
 */
function launchList() {
  return { flags: [...LAUNCH_FLAGS], hash: createHash('sha256').update(LAUNCH_FLAGS.join('\n')).digest('hex').slice(0, 12) };
}
/** Why the frames on disk are not this run's frames, or null. They are refused unless --fresh. */
function notThisRun(before, buildHash = null) {
  if (!before || flag('fresh')) return null;
  const here = commitNow();
  const where = relative(ROOT, FRAMES);
  const list = launchList();
  const kept = before.launch && typeof before.launch.hash === 'string' ? before.launch.hash : null;
  if (kept !== list.hash) return `The frames under ${where} were recorded with ${kept ? `another launch list of the browser (${kept}, now ${list.hash})` : 'a launch list of the browser that was not kept'}. Run with --fresh to record them again.`;
  if (before.commit && before.commit !== here.commit) return `The frames under ${where} were recorded from ${short(before.commit)}; the tree is on ${short(here.commit)}. Run with --fresh to record them again.`;
  if (buildHash && before.buildHash !== buildHash) return `The frames under ${where} were recorded from another build of the film page (${String(before.buildHash).slice(0, 12)}, now ${buildHash.slice(0, 12)}). Run with --fresh to record them again.`;
  return null;
}

const pidFile = (name = NAME) => join(PREVIEWS, `${name}.pid`);
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
/** The process, if it is a recording of this tool and still runs. */
function recordingOf(file) {
  if (!existsSync(file)) return null;
  const pid = Number(readFileSync(file, 'utf8').trim());
  if (!Number.isInteger(pid) || pid < 2 || !alive(pid)) return null;
  try {
    const command = execFileSync('ps', ['-p', String(pid), '-o', 'command='], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return command.includes('film.mjs') ? pid : null;
  } catch {
    return null;
  }
}
/** Ends every recording of this tool, detached or not, by its pid file. The frames recorded stay. */
function stop() {
  const files = existsSync(PREVIEWS) ? readdirSync(PREVIEWS).filter((name) => name.endsWith('.pid')) : [];
  let stopped = 0;
  for (const name of files) {
    const file = join(PREVIEWS, name);
    const pid = recordingOf(file);
    if (pid !== null) {
      // The recording leads its own process group (it was started detached): the browser goes with it.
      try { process.kill(-pid, 'SIGTERM'); } catch { process.kill(pid, 'SIGTERM'); }
      stopped += 1;
      console.log(`stopped: ${name.replace(/\.pid$/, '')} (process ${pid}); its frames stay, the same command goes on from them`);
    }
    rmSync(file, { force: true });
  }
  if (stopped === 0) console.log('no recording of the film is running');
}

const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const now = () => new Date().toISOString();
function say(line) {
  const text = `${now()} ${line}`;
  console.log(text);
  if (flag('foreground')) {
    mkdirSync(PREVIEWS, { recursive: true });
    if (!process.env.FILM_DETACHED) appendFileSync(LOG, `${text}\n`);
  }
}

/** The repo's recorded days, served to the film page under /data/recorded/. */
const RECORDED = join(ROOT, 'data', 'recorded');

function recordedDays() {
  const folder = RECORDED;
  return existsSync(folder) ? readdirSync(folder).filter((name) => /^\d{8}T\d{4}Z$/.test(name) && statSync(join(folder, name)).isDirectory()).sort() : [];
}

/**
 * `--standins`: for this build alone the world's entry is handed src/film/standin-world.ts where it asks for its
 * pipeline, so the app is drawn by the stand-in drawer alone. Nothing under src/world/ is changed.
 */
const STAND_INS_ONLY = {
  name: 'film-stand-ins-only',
  enforce: 'pre',
  resolveId(source, importer) {
    if (source !== './pipeline' || !importer) return null;
    if (normalize(importer.split('?')[0]) !== join(ROOT, 'src', 'world', 'index.ts')) return null;
    return join(ROOT, 'src', 'film', 'standin-world.ts');
  },
};
const APP_DRAWN_BY = flag('standins') ? 'the world\'s stand-in drawer alone (--standins): a preview\'s choice, never the final\'s' : 'the app as it is on this tree';

/** The repo's own vite config with the film's values handed in, and without the plugin that keeps src/film/ out of dist/. */
async function filmViteConfig(command, standIns = flag('standins')) {
  const { loadConfigFromFile } = await import('vite');
  const loaded = await loadConfigFromFile({ command, mode: command === 'build' ? 'production' : 'development' }, join(ROOT, 'vite.config.ts'), ROOT);
  if (!loaded) throw new Error('vite.config.ts could not be read.');
  const base = loaded.config;
  const plugins = (base.plugins ?? []).flat(Infinity).filter((plugin) => plugin && plugin.name !== 'never-in-dist');
  if (standIns) plugins.unshift(STAND_INS_ONLY);
  return {
    ...base,
    configFile: false,
    root: ROOT,
    plugins,
    define: {
      ...(base.define ?? {}),
      __FILM_BLOCK__: JSON.stringify(config.film),
      __FILM_RECORDED__: JSON.stringify(recordedDays()),
      __FILM_STAND_INS__: JSON.stringify(Boolean(standIns)),
    },
  };
}

async function buildFilm(into = FILM_BUILD, standIns = flag('standins')) {
  const FILM_BUILD = into;
  const { build } = await import('vite');
  const base = await filmViteConfig('build', standIns);
  await build({
    ...base,
    logLevel: 'warn',
    build: { ...(base.build ?? {}), outDir: FILM_BUILD, emptyOutDir: true, rollupOptions: { ...(base.build?.rollupOptions ?? {}), input: join(ROOT, 'film.html') } },
  });
  if (!existsSync(join(FILM_BUILD, 'film.html'))) throw new Error(`The film build left no film.html in ${relative(ROOT, FILM_BUILD)}/.`);
  const dist = join(ROOT, 'dist');
  if (FILM_BUILD.startsWith(dist)) throw new Error('The film must never be built into dist/.');
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wasm': 'application/wasm',
};

function serveFilm(from = FILM_BUILD) {
  const FILM_BUILD = from;
  // Every file of a recorded day the page asked for, and whether it was there.
  const recordedAsked = [];
  const server = createHttpServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname));
    let file = join(FILM_BUILD, path);
    // The panes' own passes are fetched by the film page from this same origin, by frame number.
    if (path.startsWith('/panes/')) file = join(PANES_OF ?? PANES, path.slice('/panes/'.length));
    else if (path.startsWith('/data/recorded/')) {
      // A recorded day is read by the app from this same origin (src/data/source.ts, RECORDED_ROOT) and the build of
      // the film page never holds it, so it is served from the repo's own data/recorded/. A file that is not there
      // is a 404 and never the film page: until Dec 5, 2026, 4:38 PM MT the manifest was answered with film.html,
      // the app refused the day and played the showcase day under the real-data line (kit/spec/DATA.md 1.3).
      file = join(RECORDED, path.slice('/data/recorded/'.length));
      const there = file.startsWith(RECORDED) && existsSync(file) && !statSync(file).isDirectory();
      recordedAsked.push({ path, there });
      if (!there) {
        response.writeHead(404);
        response.end();
        return;
      }
    } else if (!file.startsWith(FILM_BUILD) || !existsSync(file) || statSync(file).isDirectory()) file = join(FILM_BUILD, 'film.html');
    if (!existsSync(file)) {
      response.writeHead(404);
      response.end();
      return;
    }
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(file).pipe(response);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ origin: `http://127.0.0.1:${server.address().port}`, recordedAsked, close: () => new Promise((done) => server.close(done)) }));
  });
}

/**
 * Part 0 by the skill `org:synthetic-query-typing` (kit/03-METHOD.md, The prompt opening). The skill's renderer is
 * seeked frame by frame at the film's frame rate: a frame number in, a picture out. Its typeface stays in the copy
 * under out/work/ and is never committed. Three tries; then the named fallback, the film page's own plain dark page.
 */
const PROMPT_SKILL = {
  name: 'org:synthetic-query-typing',
  folders: [process.env.FILM_PROMPT_SKILL, join(homedir(), '.perplexity', 'skills', 'org', 'synthetic-query-typing')].filter(Boolean),
  /** Characters a second and the hold of the whole text before Send: the skill's own, named here so the film's typing is fixed. */
  cps: 17,
  holdSeconds: 0.55,
  /** The skill draws 1280 by 720 times this: 1.5 is 1920x1080, the least that is never enlarged for a 960x540 preview; 3 is 3840x2160. */
  scale: FINAL ? FINAL.width / 1280 : 1.5,
  /** The short build screen after Send: what the build did, as the skill's activity steps. The same titles, in the same order, as PROMPT.steps in src/film/settings.ts. */
  heading: 'Building your weather app',
  steps: [
    { title: 'Planning the app', detail: 'Screens, sizes and the weather to show', duration: 2 },
    { title: 'Building the weather', detail: 'Sky, water, glass and motion', duration: 2 },
    { title: 'Recording the film', detail: 'Frame by frame, on the music', duration: 4, highlight: true },
  ],
  mustBeTrue: ['sequenceLayout', 'oneActiveStep', 'completeHoldOk', 'readiness', 'fontLoaded', 'seekDeterminism', 'noRuntimeErrors', 'typingMonotonic', 'finalTextExact', 'fixedFraming', 'composerTextBounds'],
};

function promptBySkill() {
  const text = config.film.promptText;
  const source = PROMPT_SKILL.folders.find((folder) => existsSync(join(folder, 'scripts', 'render.mjs')));
  if (!source) return { made: false, why: `the skill ${PROMPT_SKILL.name} is not on this machine (looked in ${PROMPT_SKILL.folders.join(', ')})`, tries: [] };
  const copy = join(WORK, 'prompt', 'skill');
  const out = join(WORK, 'prompt', `${1280 * PROMPT_SKILL.scale}x${720 * PROMPT_SKILL.scale}`);
  const tries = [];
  const attempts = [
    ['the skill as it stands, with this machine\'s own playwright', () => { rmSync(copy, { recursive: true, force: true }); cpSync(source, copy, { recursive: true, filter: (path) => !path.includes('node_modules') }); }],
    ['after `npm ci --ignore-scripts` in the copy', () => run('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], { cwd: copy })],
    ['once more, the copy made again', () => { rmSync(copy, { recursive: true, force: true }); cpSync(source, copy, { recursive: true, filter: (path) => !path.includes('node_modules') }); }],
  ];
  for (const [how, prepare] of attempts) {
    try {
      prepare();
      rmSync(out, { recursive: true, force: true });
      // The prompt typed, sent, and a short build screen; no result: it ends on the hard cut to frame 0 of the body.
      const sequence = join(WORK, 'prompt', 'sequence.json');
      writeJson(sequence, { mode: 'both', query: text, composer: { preset: 'full', effort: 'Standard' }, thinking: { heading: PROMPT_SKILL.heading, steps: PROMPT_SKILL.steps } });
      run('node', [join(copy, 'scripts', 'render.mjs'), '--sequence', sequence, '--out', out, '--dpr', String(PROMPT_SKILL.scale), '--fps', String(cut.fps), '--no-video', '1'], { cwd: copy, timeout: 30 * 60 * 1000 });
      const checks = JSON.parse(readFileSync(join(out, 'checks.json'), 'utf8'));
      const manifest = JSON.parse(readFileSync(join(out, 'manifest.json'), 'utf8'));
      const failed = PROMPT_SKILL.mustBeTrue.filter((name) => checks[name] !== true);
      if (failed.length > 0) throw new Error(`the skill's own checks failed: ${failed.join(', ')}`);
      // Character for character: the text the skill was given, and the text it says stands on the screen when typing ends.
      const typed = manifest.events.find((event) => event.type === 'prompt');
      if (manifest.params.q !== text || manifest.params.cps !== PROMPT_SKILL.cps || manifest.params.hold !== PROMPT_SKILL.holdSeconds) throw new Error('the skill did not type film.promptText at the speed and hold this tool names');
      const steps = manifest.events.filter((event) => event.type === 'activity' || event.type === 'highlight').map((event) => event.label);
      if (steps.join('|') !== PROMPT_SKILL.steps.map((step) => step.title).join('|')) throw new Error('the build screen does not show the steps this tool names');
      if (!typed || typed.label !== text) throw new Error('the text the skill typed is not film.promptText character for character');
      const frames = readdirSync(join(out, 'frames')).filter((name) => name.endsWith('.png')).sort();
      if (frames.length !== manifest.frameCount) throw new Error(`the skill left ${frames.length} frames and names ${manifest.frameCount}`);
      tries.push({ how, ok: true });
      const version = JSON.parse(readFileSync(join(copy, 'package.json'), 'utf8')).version;
      return { made: true, tries, folder: join(out, 'frames'), frames, fps: manifest.fps, width: manifest.width, height: manifest.height, seconds: manifest.duration,
        steps, lastTypingFrame: typed.frame, sendFrame: manifest.events.find((event) => event.type === 'send')?.frame ?? null, madeBy: `the skill ${PROMPT_SKILL.name} ${version}`, checks };
    } catch (error) {
      tries.push({ how, ok: false, why: String(error.message).split('\n')[0].slice(0, 300) });
    }
  }
  return { made: false, why: `the skill ${PROMPT_SKILL.name} could not be used after ${tries.length} tries`, tries };
}

/**
 * `--prompt-from N`: Part 0 as Preview N made it on this machine, taken as it is. N's record must say the skill made
 * it at this run's step of frames with the steps this tool names, and the commit N was recorded from must hold the
 * same `film.promptText`. Nothing is drawn.
 */
function promptFromPreview(n) {
  const nn = String(n).padStart(2, '0');
  const names = existsSync(PREVIEWS) ? readdirSync(PREVIEWS).filter((name) => name.startsWith(`${config.name} - Preview ${nn} - `) && name.endsWith(`${SIZE.width}x${SIZE.height}.json`)) : [];
  for (const name of names) {
    const record = JSON.parse(readFileSync(join(PREVIEWS, name), 'utf8'));
    const prompt = record.prompt;
    if (!prompt || typeof prompt !== 'object' || !prompt.file) continue;
    const file = join(ROOT, prompt.file);
    if (!existsSync(file)) return { made: false, why: `Preview ${nn}'s record names ${prompt.file}, and it is not there` };
    if (record.filmFramesPerPreviewFrame !== every) return { made: false, why: `Preview ${nn} took every ${record.filmFramesPerPreviewFrame}th frame; this run takes every ${every}th` };
    if (!String(prompt.madeBy).startsWith(`the skill ${PROMPT_SKILL.name}`)) return { made: false, why: `Preview ${nn}'s Part 0 was made by ${prompt.madeBy}, not by the skill` };
    if ((prompt.steps ?? []).join('|') !== PROMPT_SKILL.steps.map((step) => step.title).join('|')) return { made: false, why: `Preview ${nn}'s build screen shows other steps than this tool names` };
    const head = record.recordedFrom?.head ?? null;
    let textThen = null;
    try {
      textThen = JSON.parse(execFileSync('git', ['show', `${head}:config/showcase.json`], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 })).film.promptText;
    } catch {
      textThen = null;
    }
    if (textThen !== config.film.promptText) return { made: false, why: `the prompt text at Preview ${nn}'s commit (${head}) ${textThen === null ? 'could not be read' : 'is not this tree\'s'}` };
    return { made: true, file, record: prompt, from: { preview: n, record: relative(ROOT, join(PREVIEWS, name)), commit: head, sha256: sha256(readFileSync(file)), promptText: 'the same as this tree\'s, read from that commit\'s config/showcase.json' } };
  }
  return { made: false, why: `no record of a Preview ${nn} with a Part 0 is under ${relative(ROOT, PREVIEWS)}` };
}

/** The film frames a shot gives the preview: every `every`th frame of the body that lies in the shot. */
/**
 * The cue sheet's events reach the app's frame (the runtime's `setCues`, handed once at ready): each cue's own frame
 * is drawn and `info().events` must hold the cue's event, fired by the cue, on what the cue names, begun by that
 * bar. The natural schedule is held off, so no event there is the schedule's. Nothing is recorded here.
 */
/**
 * `before`: the cues a turn before this one checked (--turn); they are not drawn again. `after`: called with the
 * list after each cue; when it answers true and cues are left, the check stops there and says so (`partial`).
 */
async function cueCheck(page, film, before = [], after = null) {
  if (!film.events.handedToTheApp.cues) return { handedToTheApp: false, cues: [] };
  const checked = [...before];
  const done = new Set(before.map((one) => `${one.cue}@${one.frame}`));
  for (const cue of film.events.cues) {
    if (done.has(`${cue.cue}@${cue.frame}`)) continue;
    const at = await page.evaluate(async (n) => {
      await window.drawn.frame(n);
      const state = window.drawn.filmState(n);
      return { address: state.address, events: window.drawn.info().events ?? null };
    }, cue.frame);
    const where = `The cue ${cue.cue} (frame ${cue.frame}, bar ${cue.atBars})`;
    if (at.address === null) throw new Error(`${where} fires ${cue.name}, and the film shows no app on that frame.`);
    if (!Array.isArray(at.events)) throw new Error(`${where}: the app's info() carries no events.`);
    const held = at.events.map((one) => `${one.name} by ${one.by}${one.waiting ? ' (waiting)' : ''}`).join(', ') || 'nothing';
    const fired = at.events
      .filter((one) => one.name === cue.name && one.by === 'cue' && !one.waiting && (one.on ?? null) === (cue.on ?? null) && one.startBars <= cue.atBars + 1e-9)
      .sort((a, b) => b.startBars - a.startBars)[0];
    if (!fired) throw new Error(`${where} did not fire ${cue.name} in the app: info().events holds ${held}.`);
    if (at.events.some((one) => one.by === 'schedule')) throw new Error(`${where}: the natural schedule fired in the film (info().events holds ${held}); with cues set only the cues fire (kit/spec/MOTION.md M6).`);
    if (cue.startsAtBars !== null && Math.abs(fired.startBars - cue.startsAtBars) > 1e-9) throw new Error(`${where}: ${cue.name} starts on bar ${fired.startBars} in the app; the cue sheet says ${cue.startsAtBars}.`);
    checked.push({ cue: cue.cue, frame: cue.frame, fires: cue.name, on: cue.on, instant: cue.instant, share: fired.share, startBars: fired.startBars, running: at.events.filter((one) => !one.waiting).map((one) => ({ name: one.name, by: one.by })), waiting: at.events.filter((one) => one.waiting).map((one) => ({ name: one.name, by: one.by })) });
    if (after && after([...checked]) && checked.length < film.events.cues.length) return { handedToTheApp: true, partial: true, cues: checked };
  }
  return { handedToTheApp: true, readFrom: 'info().events on each cue\'s own frame, before the recording', cues: checked };
}
/** The address's own instant: world time as the app shows it, less the hours its hand has turned the sky on (whole milliseconds). */
function instantUnderTheHand(shown, hoursTurned) {
  // The app shows whole milliseconds (the instant cut off below the point), so the whole milliseconds of the hours come off.
  return new Date(Date.parse(shown) - Math.floor(hoursTurned * 3600000)).toISOString();
}
function framesOfShot(shot) {
  const frames = [];
  for (let f = Math.ceil(shot.from_frame / every) * every; f < shot.to_frame; f += every) frames.push(f);
  return frames;
}
// A recorded day (kit/spec/DATA.md 48): the id a frame is checked for. The frame's address names it, and a frame
// inside a move counts only where the move leaves and arrives at that same day (a step of the Map's hours); a move
// between two days, or into one, glides between two instants and is left out.
// day:start
function dayOfFrame(address, move) {
  const of = (one) => /[?&]recorded=([^&]+)/.exec(String(one ?? ''))?.[1] ?? null;
  const id = of(address);
  if (id === null || move === null || move === undefined) return id;
  return of(move.from) === id && of(move.to) === id ? id : null;
}
// day:end
// Faults row 595 (the lead's D1172 and D1184, Dec 13, 2026). MEASURED on main 3bd133e7: for about half a second after
// a move of size ends, a page that came through the move and a fresh page draw the rain and its splash row
// differently (frame 2200: 10,330 px by over 24 of 255), and a page begun inside a move differs for about a second.
// So no turn begins inside a move of size, nor within CLEAR_OF_A_SIZE_MOVE film frames after its end. `frames` are a
// shot's frames in order and `sizes` the app's frame on each ('' where the app is not shown): held is every frame
// that comes after a frame whose size differs from the one before it, up to and with the 60th film frame after it.
// The first frame of a move is not held: a fresh page comes to it from the frame at rest before, as the film does.
// The lead's D1652 (Dec 14, 2026), MEASURED on shot 20: before the rain's mend (84e68b71) the 60 frames were not
// enough (a turn begun on the 61st drew 13 of 105 frames with other bytes); on main 304ddf4d, with the mend, the
// same join gave 0 of 105. One shot's measure: the rule's wording says so and a shot that holds a move of size,
// recorded in turns without --exact-joins, prints TURNS_WARNING. The default stays 60: nothing else changes.
// held:start
const CLEAR_OF_A_SIZE_MOVE = 60;
function heldByASizeMove(frames, sizes, clear = CLEAR_OF_A_SIZE_MOVE) {
  const held = new Set();
  let moved = null;
  for (let i = 0; i < frames.length; i += 1) {
    if (moved !== null && frames[i] - moved <= clear) held.add(frames[i]);
    if (i > 0 && sizes[i] !== '' && sizes[i - 1] !== '' && sizes[i] !== sizes[i - 1]) moved = frames[i];
  }
  return held;
}
// A move of size takes a turn of its own: a turn that has run longer than this when it comes to the first frame of a
// move ends there, so the turn that holds through the move is no longer than the move's stretch (the lead's D1220:
// turns of 15 minutes at most). The frames a move begins on are the free frames whose next frame is held.
// Only a turn that has recorded a frame ends there: a turn that begins on a move's first frame goes on, however long
// the page took to open (else a slow start, over 60 s, would end turn after turn on the same frame with nothing drawn).
const A_MOVE_BEGINS_A_TURN_AFTER = 60;
function beginsAMove(frames, held) {
  return new Set(frames.filter((f, i) => !held.has(f) && held.has(frames[i + 1])));
}
// held:end
const AFTER_A_MOVE = flag('exact-joins') ? 'the rest of its shot after it (--exact-joins)' : `the ${CLEAR_OF_A_SIZE_MOVE} frames after it`;
const NOT_ONE_GO = flag('exact-joins') ? '' : `; the ${CLEAR_OF_A_SIZE_MOVE} frames are not always enough (shot 20: 13 of 105 frames before the rain's mend, 0 of 105 on main 304ddf4d), so without --exact-joins a recording in turns is not held to be the recording in one go byte for byte (D1652)`;
const SIZE_MOVE_RULE = `no turn begins inside a move of size nor in ${AFTER_A_MOVE} (faults row 595): a turn that is over there goes on to the first frame clear of it, and a run that finds its first missing frame there draws the road again from the frame before the move, without recording it${NOT_ONE_GO}`;
const TURNS_WARNING = (shot, from, to) => `WARNING: shot ${shot} holds a move of size (frames ${from} to ${to} are held) and is recorded in turns without --exact-joins: a turn that begins after frame ${to} may draw the frames after it with other bytes than a recording in one go (MEASURED on shot 20: 13 of 105 frames before the rain's mend, 0 of 105 on main 304ddf4d; D1652). Where these frames must be the recording in one go, record with --exact-joins`;
const ORDER_PIN_RULE = 'after each shot one of its frames is drawn on a fresh page, the way the recording takes it, and must be the recorded frame byte for byte (sha256 of the two files); the first that differs stops the run';
/**
 * The frame of a shot the order pin is taken on: the middle one of the frames recorded for it where that shows the
 * app, else the middle one of those that do, else the middle (a shot with no app in it: the street alone).
 */
function pinFrameOf(frames, showsTheApp) {
  const middle = frames[Math.floor(frames.length / 2)];
  if (showsTheApp[frames.indexOf(middle)]) return middle;
  const shown = frames.filter((_, i) => showsTheApp[i]);
  return shown.length > 0 ? shown[Math.floor(shown.length / 2)] : middle;
}
const shotFolder = (shot) => join(FRAMES, `shot-${String(shot.shot).padStart(2, '0')}`);
const frameFile = (shot, f) => join(shotFolder(shot), `f${String(f).padStart(6, '0')}.${FRAME.ext}`);
const run = (command, args, options = {}) => execFileSync(command, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28, ...options });

// The music's level in the file (the lead, Dec 5, 2026): one fixed gain and nothing else, no limiter, so the music
// is not reshaped. The gain is the one that brings the track to audio.loudnessLufs (kit/01-BRIEF.md, Mix). MEASURED
// Dec 11, 2026 on this track, 0 to 110 s (ffmpeg, ebur128): -12.1 LUFS, true peak -0.6 dBFS in the WAV, so -1.9 dB
// gives -14.0 LUFS. Before that day the gain was -3 dB and every preview read -15.1 LUFS. The loudness and the peak
// of every file made are read back, and a file off the line or over the ceiling stops the run.
// The codec's rate, MEASURED the same day: this encoder at 192k throws one spike at 100.013 s of the track, whose
// height does not follow the gain (true peak -1.3 dBFS at -1.9 dB, -0.5 at -2.0, +1.6 at -2.2; -2.2 at -3). At 256k
// the body's file peaked at -1.5 dBFS and the With Prompt cut's (the music 15.3 s in) at -1.1, a tenth under the
// ceiling. At 320k: -2.0 and -1.7, and -2.2 to -1.4 with the music laid 14 to 17.8 s in (six starts read).
const MUSIC_GAIN_DB = -1.9;
const MUSIC_PEAK_CEILING_DB = -1;
const MUSIC_LUFS_WITHIN = 0.5;
const MUSIC_AAC = '320k';
const musicFilter = (seconds) => `atrim=0:${seconds},asetpts=PTS-STARTPTS,volume=${MUSIC_GAIN_DB}dB`;

/** The peak of a file's sound, dBFS: the true peak (EBU R 128, oversampled) and the highest sample. */
function soundPeak(file) {
  const read = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-map', '0:a:0', '-af', 'ebur128=peak=true,volumedetect', '-f', 'null', '-'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
  const text = `${read.stderr ?? ''}`;
  const truePeak = /True peak:\s*Peak:\s*(-?[\d.]+|-inf) dBFS/.exec(text)?.[1];
  const sample = /max_volume: (-?[\d.]+) dB/.exec(text)?.[1];
  if (truePeak === undefined || sample === undefined) throw new Error(`The peak of ${relative(ROOT, file)} could not be read (ffmpeg, ebur128 and volumedetect).`);
  // The integrated loudness of the same read (the summary's line, the last `I:` of the text).
  const loudness = [...text.matchAll(/^\s+I:\s+(-?[\d.]+) LUFS/gm)].pop()?.[1];
  return { truePeakDb: truePeak === '-inf' ? -Infinity : Number(truePeak), samplePeakDb: Number(sample), loudnessLufs: loudness === undefined ? null : Number(loudness) };
}

/** Reads the peak of a file with the music on it and stops the run if it is over the ceiling. */
function checkedPeak(file) {
  const peak = soundPeak(file);
  const highest = Math.max(peak.truePeakDb, peak.samplePeakDb);
  say(`music: the peak of ${relative(ROOT, file)} is ${peak.truePeakDb} dBFS true peak, ${peak.samplePeakDb} dB by sample (gain ${MUSIC_GAIN_DB} dB, ceiling ${MUSIC_PEAK_CEILING_DB} dB)`);
  if (highest > MUSIC_PEAK_CEILING_DB) throw new Error(`The sound of ${relative(ROOT, file)} peaks at ${highest} dB, over ${MUSIC_PEAK_CEILING_DB} dB. Lower MUSIC_GAIN_DB in tools/film.mjs; no limiter.`);
  // The loudness, beside the line of config/showcase.json (audio.loudnessLufs).
  const target = config.audio.loudnessLufs;
  say(`music: the loudness of ${relative(ROOT, file)} is ${peak.loudnessLufs} LUFS (audio.loudnessLufs ${target}, within ${MUSIC_LUFS_WITHIN})`);
  if (peak.loudnessLufs === null || Math.abs(peak.loudnessLufs - target) > MUSIC_LUFS_WITHIN) throw new Error(`The sound of ${relative(ROOT, file)} reads ${peak.loudnessLufs} LUFS; audio.loudnessLufs is ${target}. Set MUSIC_GAIN_DB in tools/film.mjs by the track's own loudness; one gain, nothing else.`);
  return { ...peak, gainDb: MUSIC_GAIN_DB, ceilingDb: MUSIC_PEAK_CEILING_DB, targetLufs: target, codec: `aac ${MUSIC_AAC}` };
}

// The quiet passages (the lead, Dec 11, 2026). The mix is the track with one gain and nothing else, so a made file
// may be quiet only where the track is quiet. MEASURED on this track: its ring-out before the riser stays under
// -47 dB from 70.721 to 71.628 s, so every file made of it is under -50 dB from 70.676 to 71.629 s (Previews 03 to
// 07, the same to the sample): the music's own quiet, the cut is written for it (cue desk:dive). The passages of
// every file made are read back and listed beside the track's, and a file that is quiet where the track is not, a
// gap of the mix, stops the run.
const QUIET_DB = -50;
const QUIET_LEAST_SECONDS = 0.3;
// A passage's own sample can sit this far over the line in the track and still be coded under it (AAC at 192k).
const QUIET_SLACK_DB = 3;
const thousandth = (n) => Math.round(n * 1000) / 1000;

/** Where a file's sound stays under `db` dB for QUIET_LEAST_SECONDS or longer (ffmpeg, silencedetect), in seconds. */
function quietPassages(file, db, before = '') {
  const read = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-map', '0:a:0', '-af', `${before}silencedetect=noise=${db}dB:d=${QUIET_LEAST_SECONDS}`, '-f', 'null', '-'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (read.status !== 0) throw new Error(`The quiet passages of ${relative(ROOT, file)} could not be read (ffmpeg, silencedetect): ${`${read.stderr ?? ''}`.trim().split('\n').pop()}`);
  const passages = [];
  let from = null;
  for (const [, edge, at] of `${read.stderr ?? ''}`.matchAll(/silence_(start|end): (-?[\d.]+)/g)) {
    if (edge === 'start') from = Math.max(0, Number(at));
    else if (from !== null) { passages.push({ from: thousandth(from), to: thousandth(Number(at)) }); from = null; }
  }
  // A passage still open where the sound ends runs to the end.
  if (from !== null) passages.push({ from: thousandth(from), to: thousandth(Number(run('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', file]).trim())) });
  return passages;
}

/** The highest sample of a span of a file's sound, dB; -Infinity where the span holds no sound. */
function peakOfSpan(file, from, to) {
  const read = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-ss', String(from), '-t', String(to - from), '-i', file, '-map', '0:a:0', '-af', 'volumedetect', '-f', 'null', '-'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
  const sample = /max_volume: (-?[\d.]+|-inf) dB/.exec(`${read.stderr ?? ''}`)?.[1];
  return sample === undefined || sample === '-inf' ? -Infinity : Number(sample);
}

/**
 * Reads the quiet passages of a file with the music on it, lists them beside the track's own and stops the run if
 * the file is quiet where the track is not. `seconds` of the track are laid, from `musicAt` seconds into the file.
 */
function checkedQuiet(file, seconds, musicAt = 0) {
  const span = (p) => `${p.from.toFixed(3)} to ${p.to.toFixed(3)} s`;
  const track = quietPassages(MUSIC, QUIET_DB - MUSIC_GAIN_DB, `atrim=0:${seconds},asetpts=PTS-STARTPTS,`).map((p) => ({ from: thousandth(p.from + musicAt), to: thousandth(p.to + musicAt) }));
  const mix = quietPassages(file, QUIET_DB).map((p) => {
    const from = Math.max(p.from, musicAt);
    const to = Math.min(p.to, musicAt + seconds);
    if (to - from < QUIET_LEAST_SECONDS) return { ...p, seconds: thousandth(p.to - p.from), gap: false, why: p.to <= musicAt + QUIET_LEAST_SECONDS ? 'no music is laid here: before its start' : 'no music is laid here: after its end' };
    const trackPeakDb = peakOfSpan(MUSIC, from - musicAt, to - musicAt);
    const atTheGainDb = Math.round((trackPeakDb + MUSIC_GAIN_DB) * 10) / 10;
    const gap = atTheGainDb > QUIET_DB + QUIET_SLACK_DB;
    return { ...p, seconds: thousandth(p.to - p.from), trackPeakDb, atTheGainDb, gap, why: gap ? 'the track is NOT quiet here: a gap of the mix' : 'the track\'s own quiet' };
  });
  say(`quiet: ${relative(ROOT, file)} is under ${QUIET_DB} dB for ${QUIET_LEAST_SECONDS} s or longer ${mix.length === 0 ? 'nowhere' : mix.map((p) => `from ${span(p)} (${p.why}${p.trackPeakDb === undefined ? '' : `, its peak there ${p.trackPeakDb} dB, ${p.atTheGainDb} dB at the gain`})`).join('; ')}`);
  say(`quiet: the track, laid from ${musicAt.toFixed(3)} s, is under ${QUIET_DB - MUSIC_GAIN_DB} dB (the same line before the gain of ${MUSIC_GAIN_DB} dB) ${track.length === 0 ? 'nowhere' : track.map((p) => `from ${span(p)}`).join('; ')}`);
  const gaps = mix.filter((p) => p.gap);
  if (gaps.length > 0) throw new Error(`The sound of ${relative(ROOT, file)} is quiet where the track is not, a gap of the mix: ${gaps.map((p) => `${span(p)} (the track peaks at ${p.trackPeakDb} dB there, ${p.atTheGainDb} dB at the gain)`).join('; ')}.`);
  return { rule: 'the mix is the track with one gain, so a file may be quiet only where the track is quiet; a gap of the mix stops the run', underDb: QUIET_DB, leastSeconds: QUIET_LEAST_SECONDS, slackDb: QUIET_SLACK_DB, musicStartsAtSeconds: musicAt, mix, track: { underDb: QUIET_DB - MUSIC_GAIN_DB, passages: track }, gaps: 0 };
}

function status() {
  const shots = cut.shots.filter((shot) => !shotsWanted || shotsWanted.includes(shot.shot));
  let have = 0;
  let want = 0;
  for (const shot of shots) {
    const frames = framesOfShot(shot);
    const done = frames.filter((f) => existsSync(frameFile(shot, f))).length;
    have += done;
    want += frames.length;
    console.log(`shot ${String(shot.shot).padStart(2)} ${shot.starts_on.padEnd(20)} ${done} of ${frames.length} frames`);
  }
  console.log(`${have} of ${want} frames recorded under ${relative(ROOT, FRAMES)}`);
  const before = framesBefore();
  const here = commitNow();
  if (before) {
    console.log(`recorded from: ${short(before.commit)}${before.changed ? ', with changes not committed' : ''}, film page build ${String(before.buildHash).slice(0, 12)}`);
    console.log(`the tree is on: ${short(here.commit)}${here.changed ? ', with changes not committed' : ''}${before.commit && before.commit !== here.commit ? ' (another commit: a run refuses these frames unless --fresh)' : ''}`);
    const kept = before.launch && typeof before.launch.hash === 'string' ? before.launch.hash : null;
    console.log(`launch list of the frames: ${kept ?? 'not kept'}; of this tool: ${launchList().hash} (${LAUNCH_FLAGS.length} flags)${kept !== launchList().hash ? ' (another list: a run refuses these frames unless --fresh)' : ''}`);
  } else {
    console.log(`the tree is on: ${short(here.commit)}${here.changed ? ', with changes not committed' : ''}; no frames recorded yet`);
    console.log(`launch list of this tool: ${launchList().hash} (${LAUNCH_FLAGS.length} flags)`);
  }
  const running = recordingOf(pidFile());
  console.log(running !== null ? `recording now: process ${running} (npm run film -- --stop ends it)` : 'recording now: no');
  console.log(existsSync(OUT) ? `made: ${relative(ROOT, OUT)}` : `not made yet: ${relative(ROOT, OUT)}`);
  console.log(`log: ${relative(ROOT, LOG)}`);
  console.log(`the head: ${headBesideMain().line}`);
}

/**
 * `--final WxH --check`: the check that renders nothing. At `checkPoints` places spread evenly through the film a
 * frame is drawn to warm the page, then the two after it are drawn and taken as the final's frames are (their
 * seconds and bytes are the measure), and each pane those frames show is drawn and taken the same way on a page of
 * its own. From the places' mean: the hours and the disk of the whole final on this machine. An estimate: a real
 * run draws its frames in a row, and its panes in passes of their own. Nothing is kept but the record.
 */
async function finalCheck({ openPage, buildHash, here, started, turnOver, errors, outside, version, executablePath }) {
  mkdirSync(FINAL_FOLDER, { recursive: true });
  const record = join(FINAL_FOLDER, `${NAME}.json`);
  const scratch = join(FINAL_FOLDER, `check-${resolution}`);
  mkdirSync(scratch, { recursive: true });
  const before = existsSync(record) ? JSON.parse(readFileSync(record, 'utf8')) : null;
  const kept = before && before.build === buildHash && before.commit === here.commit && before.points === checkPoints && !flag('fresh') ? before : null;
  const samples = kept ? kept.samples : [];
  const body = await openPage(SIZE.scale);
  const panes = await openPage(SIZE.scale);
  const drawnBy = await body.page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    const named = gl?.getExtension('WEBGL_debug_renderer_info');
    return gl ? String(gl.getParameter(named ? named.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : 'no WebGL 2';
  });
  const disk = statfsSync(ROOT);
  const gb = (bytes) => Math.round(bytes / 1e7) / 100;
  const machine = {
    system: `${platform()} ${release()} ${arch()}`, chip: cpus()[0]?.model ?? 'unknown', cores: cpus().length, memoryGb: gb(totalmem()),
    node: process.version, ffmpeg: run('ffmpeg', ['-version']).split('\n')[0], browser: version, browserAt: executablePath, webglDrawnBy: drawnBy,
    freeDiskGb: gb(disk.bavail * disk.bsize),
  };
  if (!kept) say(`check: ${machine.system}, ${machine.chip}, ${machine.cores} cores, ${machine.memoryGb} GB memory, ${machine.freeDiskGb} GB free; Node ${machine.node}; ${machine.ffmpeg}; browser ${machine.browser}; WebGL drawn by ${machine.webglDrawnBy}`);
  const save = (ended, estimate = null) => writeJson(record, {
    what: 'the check before a final: frames drawn at places spread through the film, measured and not kept; no film is made',
    size: resolution, fps: cut.fps, frames: cut.frames, points: checkPoints, build: buildHash, commit: here.commit, machine, samples,
    seconds: (kept?.seconds ?? 0) + (Date.now() - started) / 1000, turns: (kept?.turns ?? 0) + 1, estimate, pageErrors: errors, outsideCalls: outside, ended, made: now(),
  });
  const timed = async (draw) => { const from = Date.now(); const bytes = await draw(); return { seconds: (Date.now() - from) / 1000, bytes }; };
  const part = join(scratch, `frame.${FRAME.ext}`);
  const pane = join(scratch, 'pane.jpg');
  try {
    for (let i = samples.length; i < checkPoints; i += 1) {
      if (turnOver()) {
        save(`the check has ${samples.length} of its ${checkPoints} places`);
        throw Object.assign(new Error(`the check has ${samples.length} of its ${checkPoints} places measured`), { turnOver: true });
      }
      const f = Math.min(cut.frames - 3, Math.floor((i + 0.5) * cut.frames / checkPoints));
      const shot = cut.shots.find((one) => f >= one.from_frame && f < one.to_frame);
      const warm = await timed(async () => { await body.page.evaluate((n) => window.drawn.frame(n), f); return 0; });
      const frames = [];
      for (const g of [f + 1, f + 2]) {
        frames.push(await timed(async () => {
          await body.page.evaluate((n) => window.drawn.frame(n), g);
          await body.page.screenshot({ path: part, ...FRAME.shot });
          return statSync(part).size;
        }));
      }
      const names = await body.page.evaluate((n) => window.drawn.filmState(n).layer.devices.map((device) => device.name), f + 1);
      const paneRows = [];
      for (const name of names) {
        await panes.page.evaluate(([one, n]) => window.drawn.paneFrame(one, n), [name, f]);
        const row = await timed(async () => {
          const drawn = await panes.page.evaluate(([one, n]) => window.drawn.paneFrame(one, n), [name, f + 1]);
          if (!drawn) throw new Error(`Frame ${f + 1} names the pane ${name}, and the page has none there.`);
          await panes.page.screenshot({ path: pane, ...FRAME.pane, clip: { x: 0, y: 0, width: drawn.width, height: drawn.height } });
          return statSync(pane).size;
        });
        paneRows.push({ name, ...row });
      }
      if (errors.length > 0) throw new Error(`The page threw near frame ${f}: ${errors.join('; ')}`);
      const mean = (list, key) => list.reduce((sum, one) => sum + one[key], 0) / list.length;
      const sample = {
        place: i + 1, frame: f, shot: shot.shot, startsOn: shot.starts_on, warmSeconds: warm.seconds, frameSeconds: mean(frames, 'seconds'), frameBytes: Math.round(mean(frames, 'bytes')),
        panes: paneRows, secondsAFrame: mean(frames, 'seconds') + paneRows.reduce((sum, one) => sum + one.seconds, 0), bytesAFrame: Math.round(mean(frames, 'bytes')) + paneRows.reduce((sum, one) => sum + one.bytes, 0),
      };
      samples.push(sample);
      save(null);
      say(`check: place ${sample.place} of ${checkPoints}, frame ${f} (shot ${shot.shot}, ${shot.starts_on}): ${sample.secondsAFrame.toFixed(2)} s a frame${paneRows.length > 0 ? ` (${sample.frameSeconds.toFixed(2)} s the frame, ${paneRows.map((one) => `${one.seconds.toFixed(2)} s the ${one.name}`).join(', ')})` : ''}, ${(sample.bytesAFrame / 1e6).toFixed(2)} MB`);
    }
  } finally {
    await body.context.close();
    await panes.context.close();
    rmSync(scratch, { recursive: true, force: true });
  }
  const secondsAFrame = samples.reduce((sum, one) => sum + one.secondsAFrame, 0) / samples.length;
  const bytesAFrame = samples.reduce((sum, one) => sum + one.bytesAFrame, 0) / samples.length;
  const slowest = samples.reduce((worst, one) => (one.secondsAFrame > worst.secondsAFrame ? one : worst));
  const hours = secondsAFrame * cut.frames / 3600;
  const framesGb = gb(bytesAFrame * cut.frames);
  // Beside the frames: Part 0's frames and the two files with the silent picture, taken as a tenth of the frames.
  const wantGb = Math.round(framesGb * 1.1 * 10) / 10;
  const estimate = {
    rule: 'the mean of the places times the film\'s frames; a real run draws frames in a row and panes in their own passes, so this is an estimate',
    secondsAFrame, slowest: { frame: slowest.frame, shot: slowest.shot, secondsAFrame: slowest.secondsAFrame }, hoursEveryFrame: hours, hoursEvenFramesFirst: hours / 2,
    framesGb, diskWantedGb: wantGb, freeDiskGb: machine.freeDiskGb, diskIsEnough: machine.freeDiskGb > wantGb,
    drawnInSoftware: /swiftshader|llvmpipe|software/i.test(machine.webglDrawnBy),
  };
  save('whole', estimate);
  say(`check, ${resolution}: ${secondsAFrame.toFixed(2)} s a frame over ${samples.length} places (slowest ${slowest.secondsAFrame.toFixed(2)} s at frame ${slowest.frame}, shot ${slowest.shot}); the ${cut.frames} frames want about ${hours.toFixed(1)} hours here, the even frames first about ${(hours / 2).toFixed(1)}`);
  say(`check, disk: the frames want about ${framesGb} GB, the run about ${wantGb} GB; ${machine.freeDiskGb} GB are free: ${estimate.diskIsEnough ? 'enough' : 'NOT enough'}`);
  if (estimate.drawnInSoftware) say('check: this machine draws WebGL in software, with no graphics chip; the hours are this machine\'s and say nothing of one that has a chip.');
  say(`check: page errors ${errors.length}, requests outside ${outside.length}; record: ${relative(ROOT, record)}`);
  if (outside.length > 0) throw new Error(`The film page called outside: ${[...new Set(outside)].join(', ')}`);
  if (!estimate.diskIsEnough) { say(`RED: this machine has ${machine.freeDiskGb} GB free and the final at ${resolution} wants about ${wantGb} GB.`); process.exitCode = 1; }
}

/** One numbered row of the body's frames, in the film's order, counted against the cut list. */
function bodyRow(shots) {
  const sequence = join(FRAMES, 'sequence');
  rmSync(sequence, { recursive: true, force: true });
  mkdirSync(sequence, { recursive: true });
  let total = 0;
  for (const shot of shots) {
    for (const f of framesOfShot(shot)) {
      if (!existsSync(frameFile(shot, f))) throw new Error(`Frame ${f} of shot ${shot.shot} is missing after the recording.`);
      symlinkSync(frameFile(shot, f), join(sequence, `${String(total).padStart(6, '0')}.${FRAME.ext}`));
      total += 1;
    }
  }
  // The frame count, asserted against the cut list.
  const expected = whole ? (FINAL ? cut.frames / every : cut.preview.frames) : shots.reduce((sum, shot) => sum + framesOfShot(shot).length, 0);
  if (total !== expected) throw new Error(`${total} frames recorded; the cut list asks for ${expected}.`);
  if (whole && total * every !== cut.frames) throw new Error(`${total} ${FINAL ? '' : 'preview '}frames are not the ${cut.frames} frames of the body at every ${every}th.`);
  say(`frames: ${total}, as the cut list asks`);
  return { sequence, total, expected };
}

/**
 * The final's Part 0: the skill's own frames at the final's size, kept as frames (no file of its own), every one
 * or the even ones as the body's are. No fallback: a final's prompt opening is the skill's or the run stops.
 */
function finalPart0() {
  const folder = join(WORK, 'prompt', `final-${resolution}${every === 2 ? '-even-frames' : ''}`);
  // Made once: its record stands beside its frames and is taken again while the prompt text is the same and every
  // frame it names is still there.
  const kept = `${folder}.json`;
  const made = existsSync(kept) ? JSON.parse(readFileSync(kept, 'utf8')) : null;
  const there = existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith('.png') && existsSync(join(folder, name))).length : 0;
  if (made?.folder === relative(ROOT, folder) && made.promptText === config.film.promptText && there === made.previewFrames && there > 0) {
    say(`Part 0, the prompt opening: made before this run, ${there} frames under ${made.folder}; not again`);
    return made;
  }
  const skill = promptBySkill();
  for (const one of skill.tries) say(`Part 0, try: ${one.how}: ${one.ok ? 'worked' : `failed (${one.why})`}`);
  if (!skill.made) throw new Error(`The final's Part 0 is the skill's and ${skill.why}. Set FILM_PROMPT_SKILL to the folder of the skill ${PROMPT_SKILL.name}; a final has no fallback page.`);
  if (skill.width !== SIZE.width || skill.height !== SIZE.height) throw new Error(`The skill drew Part 0 at ${skill.width}x${skill.height}; the final is ${resolution}.`);
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
  // Copied, not linked: the skill's own folder is emptied by the next run of the skill at this size.
  const frames = skill.frames.filter((_, i) => i % every === 0);
  frames.forEach((name, i) => cpSync(join(skill.folder, name), join(folder, `${String(i).padStart(6, '0')}.png`)));
  say(`Part 0, the prompt opening: ${skill.frames.length} frames at ${skill.width}x${skill.height} by ${skill.madeBy}; ${frames.length} of them go before the body, under ${relative(ROOT, folder)}`);
  const record = { promptText: config.film.promptText, madeBy: skill.madeBy, tries: skill.tries, frames: skill.frames.length, previewFrames: frames.length, seconds: skill.seconds, drawnAt: `${skill.width}x${skill.height}`, lastTypingFrame: skill.lastTypingFrame, sendFrame: skill.sendFrame, steps: skill.steps, checks: skill.checks, file: null, folder: relative(ROOT, folder) };
  writeJson(kept, record);
  return record;
}

/**
 * The final's two cuts from its frames (kit/08-BUILD-ORDER.md, Phase 6, 7 and 8). The With Prompt picture is encoded
 * once, Part 0's frames then the body's, with a key frame on the body's first frame; the track is joined to it from
 * the first frame of the body with the picture copied; the Without Prompt cut is that picture's body copied from
 * its key frame, proven frame for frame, with the track joined from its first frame. Nothing is encoded twice.
 */
function finalFiles(bodySequence, total, promptRecord) {
  if (!promptRecord?.folder) throw new Error('The final\'s cuts need Part 0\'s frames, and this run has none.');
  if (!existsSync(MUSIC)) throw new Error(`${cut.music.file} is not on this machine, and the final's two cuts carry it.`);
  const promptFrames = promptRecord.previewFrames;
  const promptSeconds = promptFrames / fps;
  const row = join(FRAMES, 'sequence-with-prompt');
  rmSync(row, { recursive: true, force: true });
  mkdirSync(row, { recursive: true });
  for (let i = 0; i < promptFrames; i += 1) symlinkSync(join(ROOT, promptRecord.folder, `${String(i).padStart(6, '0')}.png`), join(row, `${String(i).padStart(6, '0')}.png`));
  for (let i = 0; i < total; i += 1) symlinkSync(join(bodySequence, `${String(i).padStart(6, '0')}.${FRAME.ext}`), join(row, `${String(promptFrames + i).padStart(6, '0')}.png`));
  mkdirSync(FINAL_FOLDER, { recursive: true });
  const picture = `${withoutExt(OUT_WITH_PROMPT)} - silent picture.mp4`;
  const began = Date.now();
  run('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', join(row, '%06d.png'),
    '-vf', `scale=${SIZE.width}:${SIZE.height}:flags=lanczos:out_range=tv,setsar=1,format=yuv420p`, '-c:v', 'libx264', '-preset', ENCODE.preset, '-crf', ENCODE.crf, '-pix_fmt', 'yuv420p', '-color_range', 'tv',
    '-r', String(fps), '-fps_mode', 'cfr', '-force_key_frames', `expr:eq(n,${promptFrames})`, '-forced-idr', '1', '-frames:v', String(promptFrames + total), '-an', '-movflags', '+faststart', picture], { cwd: ROOT });
  say(`the final's picture: ${promptFrames} frames of Part 0, then ${total} of the body, encoded once (${ENCODE.preset}, crf ${ENCODE.crf}) in ${((Date.now() - began) / 1000).toFixed(0)} s: ${relative(ROOT, picture)}`);
  const withPromptJoin = joinMusic(picture, OUT_WITH_PROMPT, promptSeconds, '--final');
  const trimmed = bodyTrimmed(picture, promptSeconds, OUT, '--final');
  const red = [...withPromptJoin.red, ...trimmed.red];
  if (red.length === 0) rmSync(picture, { force: true });
  say(`made: ${relative(ROOT, OUT_WITH_PROMPT)} (${promptFrames} frames of Part 0, then ${total} of the body; the music starts at ${promptSeconds.toFixed(3)} s)`);
  return {
    red,
    encodedOnce: { preset: ENCODE.preset, crf: ENCODE.crf, frames: promptFrames + total, fps, seconds: (Date.now() - began) / 1000 },
    withPrompt: withPromptJoin,
    withoutPrompt: trimmed.joined ?? { music: { peak: null, quiet: null } },
    trimProof: trimmed.proof ?? null,
    withPromptRecord: {
      file: relative(ROOT, OUT_WITH_PROMPT), frames: promptFrames + total, promptFrames, bodyFrames: total, bodyStartsOnFrame: promptFrames, seconds: (promptFrames + total) / fps, promptSeconds,
      music: { file: cut.music.file, startsAtSeconds: promptSeconds, codec: 'aac', peak: withPromptJoin.music.peak, quiet: withPromptJoin.music.quiet },
      musicNote: 'the prompt section is silent; the music starts on the first frame after it', bytes: withPromptJoin.file.bytes,
    },
  };
}

/** `--final WxH --cuts-only`: the two cuts from the frames on disk; no page is built or opened, no frame drawn. */
function finalCutsOnly() {
  mkdirSync(PREVIEWS, { recursive: true });
  say(`the final's cuts alone (--cuts-only), ${resolution}, ${fps} fps, from ${relative(ROOT, FRAMES)}/`);
  const promptRecord = finalPart0();
  const { sequence, total } = bodyRow(cut.shots);
  const cuts = finalFiles(sequence, total, promptRecord);
  const record = join(FINAL_FOLDER, `${NAME} - cuts only.json`);
  writeJson(record, { what: 'the final\'s two cuts made from the frames on disk (--cuts-only): no page opened, no frame drawn', commit: commitNow().commit, made: now(), size: resolution, fps, frames: total, prompt: promptRecord, ...cuts });
  say(`record: ${relative(ROOT, record)}`);
  if (cuts.red.length > 0) { say(`RED: ${cuts.red.join('; ')}`); process.exitCode = 1; }
}

async function record() {
  mkdirSync(PREVIEWS, { recursive: true });
  mkdirSync(FRAMES, { recursive: true });
  const started = Date.now();
  // What this turn itself made: frames of shots, frames of panes, order pins. A turn that made none makes the file.
  let madeInTurn = 0;
  // Faults row 595: the stretches no turn may begin in, the turns held open through one, the roads drawn again.
  const sizeMoves = [];
  let turnsHeldOpen = 0;
  let roadsDrawnAgain = 0;
  let recordedThisTurn = 0;
  say(`film: ${NAME}`);
  say(`cut list: ${cut.frames} frames at ${cut.fps} fps, ${cut.shots.length} shots, ${cut.cues.length} cues; ${every === 1 ? 'every frame' : `every ${every}th frame`}, ${fps} fps`);

  say('building the film page into out/work/film-build/ ...');
  await buildFilm();
  const built = readdirSync(join(FILM_BUILD, 'assets')).map((name) => readFileSync(join(FILM_BUILD, 'assets', name)));
  const buildHash = sha256(Buffer.concat([readFileSync(join(FILM_BUILD, 'film.html')), ...built]));
  say(`built: ${buildHash.slice(0, 12)}`);

  // Frames recorded from another commit or another build of the film page are not this film's frames.
  const before = framesBefore();
  // Stills make no frames of the film: they neither read the frames on disk nor change what is known of them.
  const refused = stillsWanted || checkWanted ? null : notThisRun(before, buildHash);
  if (refused) throw Object.assign(new Error(refused), { refused: true });
  if (flag('fresh') && !stillsWanted && !checkWanted) {
    say('fresh: recording every frame again');
    rmSync(FRAMES, { recursive: true, force: true });
    mkdirSync(FRAMES, { recursive: true });
  }
  const here = commitNow();
  say(`recording from: ${short(here.commit)}${here.changed ? ', with changes not committed' : ''}`);
  say(`the head: ${headBesideMain().line}`);
  // A recording in turns (--turn): what the turns before this one learned stands if they were this commit's and this
  // build's. Anything else is forgotten and learned again.
  const inTurns = turnSeconds !== null && !stillsWanted;
  const keptTurns = inTurns && !flag('fresh') && existsSync(TURNS) ? JSON.parse(readFileSync(TURNS, 'utf8')) : null;
  const kept = keptTurns && keptTurns.buildHash === buildHash && keptTurns.commit === here.commit ? keptTurns : null;
  const turnOver = () => inTurns && (Date.now() - started) / 1000 > turnSeconds;
  if (inTurns) say(`in turns of ${turnSeconds} s (--turn): this is turn ${(kept?.turns ?? 0) + 1}${kept ? `, ${kept.seconds.toFixed(0)} s recorded in the turns before` : ''}`);
  const progress = { buildHash, commit: here.commit, changed: here.changed, launch: launchList(), name: NAME, every, shots: {}, started: now() };
  const saveProgress = () => { if (!stillsWanted && !checkWanted) writeJson(PROGRESS, progress); };
  saveProgress();
  // The pins of a run before this one are not this run's: its record is written anew with the first pin.
  if (!stillsWanted && !checkWanted && !kept) rmSync(PIN_RECORD, { force: true });

  const shots = cut.shots.filter((shot) => !shotsWanted || shotsWanted.includes(shot.shot));
  if (shotsWanted && shots.length !== shotsWanted.length) throw new Error(`--shots names a shot the cut list does not have. It has 1 to ${cut.shots.length}.`);

  const server = await serveFilm();
  const { browser, executablePath, version } = await launch();
  let info = null;
  let film = null;
  let eventCues = { handedToTheApp: false, cues: [] };
  const eventFrames = {};
  const eventWaits = {};
  const outside = [];
  const errors = [];
  const timings = [];
  const worldTimes = [];
  const recordedDays = [];
  // The frames of a recorded day, shot by shot, kept across turns (Dec 13, 2026: Preview 17 and 18 were recorded in
  // turns, shot 6's last turn held 14 frames, all inside a step move, and the check below had nothing to read: the
  // record's recordedDays was empty in both). Each row: the day's frames so far, their world times, what the page read.
  const dayFrames = [];
  let promptRecord = null;
  const panesLaid = {};
  const orderPins = [];
  let paneCheck = null;
  const paneSizes = {};
  let cueChecked = false;
  // The cues a cue check checked before its turn ended: the next turn goes on after them (Dec 12, 2026: on main
  // 7dde7959 the 29 cues outlasted a turn of 168 s three times running, and each turn began the check again).
  let cuesSoFar = [];
  if (kept) {
    cueChecked = Boolean(kept.cueChecked);
    if (!cueChecked && Array.isArray(kept.cuesSoFar)) cuesSoFar = kept.cuesSoFar;
    if (cueChecked) eventCues = kept.eventCues;
    orderPins.push(...kept.orderPins);
    timings.push(...kept.timings);
    worldTimes.push(...kept.worldTimes);
    recordedDays.push(...kept.recordedDays);
    dayFrames.push(...(kept.dayFrames ?? []));
    Object.assign(eventFrames, kept.eventFrames);
    Object.assign(eventWaits, kept.eventWaits);
    Object.assign(paneSizes, kept.paneSizes);
    outside.push(...kept.outside);
  }
  /** Written after each thing a turn learns, so a turn cut off from outside loses only the shot it was in. */
  const saveTurns = (ended = null) => {
    if (!inTurns) return;
    writeJson(TURNS, {
      rule: 'a recording in turns (--turn): what its turns learned, for this commit and this build of the film page alone',
      buildHash, commit: here.commit, turns: (kept?.turns ?? 0) + 1, seconds: (kept?.seconds ?? 0) + (Date.now() - started) / 1000,
      cueChecked, cuesSoFar: cueChecked ? [] : cuesSoFar, eventCues, promptRecord, orderPins, timings, worldTimes, recordedDays, dayFrames, eventFrames, eventWaits, paneSizes, outside, ended, saved: now(),
    });
  };
  const endTurn = (where) => {
    saveTurns(where);
    throw Object.assign(new Error(where), { turnOver: true });
  };
  /** A shot recorded over several turns has one row of timings: its frames and its seconds are summed. */
  const addTiming = (shot, frames, seconds) => {
    const row = timings.find((one) => one.shot === shot.shot);
    if (row) Object.assign(row, { frames: row.frames + frames, seconds: row.seconds + seconds, secondsAFrame: (row.seconds + seconds) / (row.frames + frames), turns: (row.turns ?? 1) + 1 });
    else timings.push({ shot: shot.shot, starts_on: shot.starts_on, frames, seconds, secondsAFrame: seconds / frames });
  };
  try {
    // The film page, opened fresh: a context and a page of its own that has drawn no frame yet. `scale` is the drawn
    // pixels to a CSS px (SIZE.scale for the film's frames, 1 for stills and for the panes' own passes).
    const openPage = async (scale) => {
      const context = await browser.newContext({ viewport: SIZE.page, deviceScaleFactor: scale });
      const page = await context.newPage();
      page.on('request', (request) => {
        const url = request.url();
        if (!url.startsWith(server.origin) && !url.startsWith('data:') && !url.startsWith('blob:')) outside.push(url);
      });
      page.on('pageerror', (error) => errors.push(String(error)));
      await page.goto(`${server.origin}/film.html?mode=capture&size=desktop`, { waitUntil: 'load' });
      await page.waitForFunction(() => Boolean(window.drawn && typeof window.drawn.film === 'function'), null, { timeout: 180000 });
      await page.evaluate(() => window.drawn.ready);
      return { context, page };
    };
    if (stillsWanted) {
      mkdirSync(STILLS, { recursive: true });
      // Stills draw their own cues' frames and nothing else: one page, one drawn pixel to a CSS px, no recording page,
      // no cue check and no Part 0 before them (Dec 11, 2026: those came first and two stills took more than 165 s).
      const { context: wholeContext, page: wholePage } = await openPage(1);
      film = await wholePage.evaluate(() => window.drawn.film());
      if (film.frames !== cut.frames || film.fps !== cut.fps || film.shots.length !== cut.shots.length) throw new Error('The film page does not describe the film of cut/CUTLIST.json. Build again after `npm run cut`.');
      // The panes of an earlier recording, laid by frame number as a preview lays its own.
      const panesOf = {};
      if (PANES_OF) {
        if (!existsSync(PANES_OF)) throw new Error(`--panes-of names ${PANES_OF}; there is no such folder.`);
        for (const name of readdirSync(PANES_OF).filter((one) => statSync(join(PANES_OF, one)).isDirectory())) {
          panesOf[name] = readdirSync(join(PANES_OF, name)).map((one) => /^f(\d{6})\.jpg$/.exec(one)).filter(Boolean).map((found) => Number(found[1])).sort((x, y) => x - y);
        }
        await wholePage.evaluate(([base, frames]) => window.drawn.usePanes(base, frames), ['/panes', panesOf]);
        say(`panes of an earlier recording laid into the stills: ${Object.entries(panesOf).map(([name, frames]) => `${name} ${frames.length}`).join(', ') || 'none'}, from ${PANES_OF}`);
      }
      const made = [];
      for (const id of stillsWanted) {
        const paneAsked = PANE_STILL.exec(id);
        if (paneAsked) {
          // The pane alone, as a recording's pane pass draws it (`paneFrame`): so a change of how panes are drawn is
          // proved on a few frames without a recording.
          const name = paneAsked[1];
          const frame = Number(paneAsked[2]);
          const drawnFrom = Date.now();
          const drawn = await wholePage.evaluate(([pane, n]) => window.drawn.paneFrame(pane, n), [name, frame]);
          if (!drawn) throw new Error(`--stills names ${id}; frame ${frame} has no pane ${name}.`);
          const file = join(STILLS, `${config.name} - Film Still - pane ${name} - frame ${frame} - ${drawn.width}x${drawn.height}.png`);
          await wholePage.screenshot({ path: file, type: 'png', clip: { x: 0, y: 0, width: drawn.width, height: drawn.height } });
          made.push({ cue: id, frame, at: null, file: relative(ROOT, file), sha256: sha256(readFileSync(file)), pane: name });
          say(`still: pane ${name}, frame ${frame}: ${relative(ROOT, file)} (${((Date.now() - drawnFrom) / 1000).toFixed(1)} s, ${((Date.now() - started) / 1000).toFixed(1)} s since the start)`);
          continue;
        }
        const cue = /^\d+$/.test(id) ? { frame: Number(id), at: null } : cut.cues.find((one) => one.id === id);
        if (!cue) throw new Error(`--stills names ${id}; cut/CUTLIST.json has no such cue.`);
        const drawnFrom = Date.now();
        await wholePage.evaluate((n) => window.drawn.frame(n), cue.frame);
        const file = join(STILLS, `${config.name} - Film Still - ${id.replace(':', ' ')} - frame ${cue.frame} - ${SIZE.page.width}x${SIZE.page.height}.png`);
        await wholePage.screenshot({ path: file, type: 'png' });
        const state = await wholePage.evaluate((n) => { const s = window.drawn.filmState(n); return { part: s.part, shot: s.shot, address: s.address, standIns: s.layer.standIns }; }, cue.frame);
        made.push({ cue: id, frame: cue.frame, at: cue.at ?? null, file: relative(ROOT, file), sha256: sha256(readFileSync(file)), ...state });
        say(`still: ${id}, frame ${cue.frame}: ${relative(ROOT, file)} (${((Date.now() - drawnFrom) / 1000).toFixed(1)} s, ${((Date.now() - started) / 1000).toFixed(1)} s since the start)`);
      }
      const street = (await wholePage.evaluate(() => window.drawn.info())).street ?? null;
      if (errors.length > 0) throw new Error(`The page threw: ${errors.join('; ')}`);
      writeJson(join(STILLS, `${config.name} - Film Stills.json`), { stills: made, street, build: buildHash, panesOf: PANES_OF ? { folder: PANES_OF, frames: Object.fromEntries(Object.entries(panesOf).map(([name, frames]) => [name, frames.length])) } : null, outsideCalls: outside, made: now() });
      await wholeContext.close();
      if (outside.length > 0) throw new Error(`The film page called outside: ${[...new Set(outside)].join(', ')}`);
      return;
    }

    if (checkWanted) {
      await finalCheck({ openPage, buildHash, here, started, turnOver, errors, outside, version, executablePath });
      return;
    }

    // The recording page. It draws the film's frames in the film's order and nothing else.
    const { context, page } = await openPage(SIZE.scale);
    film = await page.evaluate(() => window.drawn.film());

    // The page's film is the cut list's film, frame for frame.
    const same = film.frames === cut.frames && film.fps === cut.fps && film.shots.length === cut.shots.length
      && film.shots.every((shot, i) => shot.from_frame === cut.shots[i].from_frame && shot.to_frame === cut.shots[i].to_frame);
    if (!same) throw new Error('The film page does not describe the film of cut/CUTLIST.json. Build again after `npm run cut`.');
    say(`the app inside the film is drawn by: ${APP_DRAWN_BY}`);
    say(`page ready: ${film.frames} frames, ${film.shots.length} shots, real-data day ${film.realData.day ?? 'none'} on the ${film.realData.screen} screen${film.realData.lineShown ? '' : ' (no recorded day: the real-data line is left out)'}`);

    // The cue check draws the cues' own frames, close views among them, out of the film's order. It has a page of its
    // own, closed before the first frame is recorded (the lead's order of Dec 6, 2026, after fault 112: the frames it
    // drew on the recording page left their view on the plain frames recorded after them).
    // In turns the check is a turn of its own, on its own page as ever: the recording starts with the next turn.
    const checkedBefore = cueChecked;
    if (checkedBefore) say('cues: checked in a turn before this one, on this commit and this build; not again (--turn)');
    else {
      // At a preview's own scale whatever the film's: the check reads what the app says, not its pixels, and at the
      // final's size its frames outlast a turn (MEASURED Dec 11, 2026: 155 s at 1920x1080 and not done).
      const cues = await openPage(CUE_CHECK_SCALE);
      if (cuesSoFar.length > 0) say(`cues: ${cuesSoFar.length} of ${film.events.cues.length} checked in the turns before this one; the check goes on after them`);
      // In turns each cue checked is written down at once, and the check stops when the turn is over.
      const found = await cueCheck(cues.page, film, cuesSoFar, inTurns ? (checked) => { cuesSoFar = checked; saveTurns(); return turnOver(); } : null);
      await cues.context.close();
      if (found.partial) endTurn(`the cue check is at ${cuesSoFar.length} of ${film.events.cues.length} cues; the next turn goes on with it`);
      eventCues = found;
      cueChecked = true;
    }
    if (eventCues.handedToTheApp) say(`cues: ${eventCues.cues.length} of ${film.events.cues.length} events fired in the app on their own frames, each by its cue (info().events)`);
    else say('cues: the cue sheet\'s events are not handed to the app (EVENT_CUES_IN_THE_APP is false)');
    if (inTurns && !checkedBefore) endTurn('the cue check took this turn; the recording starts with the next one');

    if (withPrompt && FINAL) {
      // The final's Part 0: the skill's frames at the final's size, kept as frames; the With Prompt picture is
      // encoded from them and the body's in one go.
      promptRecord = finalPart0();
      saveTurns();
    } else if (withPrompt) {
      // Part 0, With Prompt cut only, silent. By the skill; by the film page's own plain dark page if the skill cannot be used.
      const part0 = join(PREVIEWS, `${NAME} - Part 0 prompt.mp4`);
      if (kept?.promptRecord && existsSync(part0)) {
        promptRecord = kept.promptRecord;
        say(`Part 0, the prompt opening: made in a turn before this one, ${relative(ROOT, part0)}; not again (--turn)`);
      } else if (promptFrom !== null) {
        const taken = promptFromPreview(promptFrom);
        if (!taken.made) throw new Error(`--prompt-from ${promptFrom}: ${taken.why}.`);
        cpSync(taken.file, part0);
        promptRecord = { ...taken.record, file: relative(ROOT, part0), takenFrom: taken.from };
        say(`Part 0, the prompt opening: taken as it is from Preview ${String(promptFrom).padStart(2, '0')} (${relative(ROOT, taken.file)}, sha256 ${taken.from.sha256.slice(0, 12)}; the same skill, steps and prompt text), not drawn again (--prompt-from)`);
      } else {
        const skill = flag('prompt-fallback') ? { made: false, why: 'the fallback was asked for (--prompt-fallback)', tries: [] } : promptBySkill();
        for (const one of skill.tries) say(`Part 0, try: ${one.how}: ${one.ok ? 'worked' : `failed (${one.why})`}`);
        const encode = ['-vf', `scale=${SIZE.width}:${SIZE.height}:flags=lanczos:out_range=tv,setsar=1,format=yuv420p`, '-c:v', 'libx264', '-preset', ENCODE.preset, '-crf', ENCODE.crf, '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-an', '-movflags', '+faststart', part0];
        if (skill.made) {
          const folder = join(WORK, 'prompt', `preview-${number}-skill`);
          rmSync(folder, { recursive: true, force: true });
          mkdirSync(folder, { recursive: true });
          const kept = skill.frames.filter((_, i) => i % every === 0);
          kept.forEach((name, i) => symlinkSync(join(skill.folder, name), join(folder, `${String(i).padStart(6, '0')}.png`)));
          run('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', join(folder, '%06d.png'), ...encode], { cwd: ROOT });
          promptRecord = { madeBy: skill.madeBy, tries: skill.tries, frames: skill.frames.length, previewFrames: kept.length, seconds: skill.seconds, drawnAt: `${skill.width}x${skill.height}`, lastTypingFrame: skill.lastTypingFrame, sendFrame: skill.sendFrame, steps: skill.steps, checks: skill.checks, file: relative(ROOT, part0) };
          say(`Part 0, the prompt opening: ${skill.frames.length} frames at ${skill.width}x${skill.height} by ${skill.madeBy}, under ${relative(ROOT, skill.folder)}; ${kept.length} of them in ${relative(ROOT, part0)}`);
        } else {
          say(`Part 0: ${skill.why}. Building the named fallback: a plain dark prompt and build-step page.`);
          const folder = join(WORK, 'prompt', `preview-${number}-fallback`);
          rmSync(folder, { recursive: true, force: true });
          mkdirSync(folder, { recursive: true });
          let count = 0;
          for (let f = 0; f < film.prompt.frames; f += every) {
            await page.evaluate((n) => window.drawn.promptFrame(n), f);
            await page.screenshot({ path: join(folder, `${String(count).padStart(6, '0')}.jpg`), type: 'jpeg', quality: 92 });
            count += 1;
          }
          run('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', join(folder, '%06d.jpg'), ...encode], { cwd: ROOT });
          promptRecord = { madeBy: film.prompt.madeBy, fallback: true, why: skill.why, tries: skill.tries, frames: film.prompt.frames, previewFrames: count, seconds: film.prompt.seconds, lastTypingFrame: film.prompt.lastTypingFrame, file: relative(ROOT, part0) };
          say(`Part 0, the prompt opening: ${count} frames by the fallback page, in ${relative(ROOT, part0)}`);
        }
      }
      saveTurns();
    }

    const openWhole = async () => {
      // The film page again for the panes' own passes: one drawn pixel to a CSS px in a preview; in the final as many
      // as the film's own frames have, so a pane is never enlarged at 3840x2160.
      const whole = await openPage(FINAL ? SIZE.scale : 1);
      return { wholeContext: whole.context, wholePage: whole.page };
    };


    if (flag('panes')) {
      // Ruling 2: each pane is the app's own frame at its own size for that film frame, recorded in its own pass.
      const paneStarted = Date.now();
      let fresh = 0;
      // Which frames hold which pane, first; then one pane at a time through all its frames in their order. A pane's
      // own pass is its frames in a row: taking the panes turn about on each frame made the app change its size and
      // its address on every call (MEASURED Dec 5, 2026: 8 s a film frame for the two turn about, 4 to 5 s apart).
      const passes = {};
      // Asked of the page in one call (Dec 12, 2026: one call a frame was 3,300 calls and 12 s of every turn).
      const asked = shots.flatMap((shot) => framesOfShot(shot).map((f) => ({ shot, f })));
      const namesOf = await page.evaluate((list) => list.map((n) => window.drawn.filmState(n).layer.devices.map((device) => device.name)), asked.map((one) => one.f));
      asked.forEach(({ shot, f }, i) => {
        for (const name of namesOf[i]) {
          (panesLaid[name] ??= []).push(f);
          (passes[name] ??= []).push({ shot, f });
        }
      });
      // The panes' own page is opened only when a pane's frame is still to be recorded (Dec 12, 2026: it was opened
      // by every turn, about 20 s of each, also when every pane was on disk).
      const paneLeft = Object.entries(passes).some(([name, frames]) => frames.some(({ f }) => !existsSync(join(PANES, name, `f${String(f).padStart(6, '0')}.jpg`))));
      const { wholeContext, wholePage } = paneLeft ? await openWhole() : { wholeContext: null, wholePage: null };
      for (const [name, frames] of Object.entries(passes)) {
        const passStarted = Date.now();
        let made = 0;
        for (const { shot, f } of frames) {
          const file = join(PANES, name, `f${String(f).padStart(6, '0')}.jpg`);
          if (existsSync(file)) continue;
          if (turnOver()) endTurn(`the pane ${name} is recorded up to frame ${f}; ${frames.filter((one) => !existsSync(join(PANES, name, `f${String(one.f).padStart(6, '0')}.jpg`))).length} of its ${frames.length} frames are left`);
          mkdirSync(join(PANES, name), { recursive: true });
          const drawn = await wholePage.evaluate(([pane, n]) => window.drawn.paneFrame(pane, n), [name, f]);
          if (!drawn) throw new Error(`Frame ${f} names the pane ${name}, and the page has none there.`);
          await wholePage.screenshot({ path: `${file}.part.jpg`, ...FRAME.pane, clip: { x: 0, y: 0, width: drawn.width, height: drawn.height } });
          execFileSync('mv', [`${file}.part.jpg`, file]);
          paneSizes[name] = `${drawn.width}x${drawn.height}`;
          // A body frame recorded before its panes were is recorded again, with them laid in.
          rmSync(frameFile(shot, f), { force: true });
          fresh += 1;
          made += 1;
          madeInTurn += 1;
        }
        if (made > 0) say(`pane ${name}: ${made} frames in its own pass, ${((Date.now() - passStarted) / 1000 / made).toFixed(2)} s a frame`);
      }
      if (wholeContext) await wholeContext.close();
      await page.evaluate(([base, frames]) => window.drawn.usePanes(base, frames), ['/panes', panesLaid]);
      const count = Object.entries(panesLaid).map(([name, frames]) => `${name} ${frames.length}`).join(', ') || 'none in these shots';
      say(`panes, each in its own pass: ${count} (${fresh} recorded now, in ${((Date.now() - paneStarted) / 1000).toFixed(1)} s), under ${relative(ROOT, PANES)}`);
      saveTurns();
    }

    // THE ORDER PIN (the lead's order of Dec 6 and Dec 7, 2026). A frame of the film is a function of its number: the
    // page that draws it after a thousand others and a page that draws it first must give the same picture. After
    // each shot one of its frames is drawn on a fresh page, taken the same way (JPG 92, the panes laid in), and must
    // be the recorded frame byte for byte. The first that differs stops the run: the shot, the frame and both hashes
    // go to the log and to the pin's record. Measured Dec 7, 2026, Preview 05 on main daa23e9d: nine shots' frames
    // were not the fresh page's (the cloud's vapour held what the page drew before), and nothing stopped the run.
    const pinShot = async (shot, frames) => {
      // In turns: a pin taken in a turn before stands (the frames are the same files). One that differed and was not
      // noted is taken again.
      const pinned = orderPins.findIndex((p) => p.shot === shot.shot);
      if (pinned >= 0 && (orderPins[pinned].same || flag('pins-noted'))) {
        say(`order pin: shot ${shot.shot}, frame ${orderPins[pinned].frame}: taken in a turn before this one (${orderPins[pinned].same ? 'the same' : 'DIFFERS, noted'}); not again (--turn)`);
        return;
      }
      if (pinned >= 0) orderPins.splice(pinned, 1);
      if (turnOver()) endTurn(`shot ${shot.shot} is recorded; its order pin is the next turn's`);
      const showsTheApp = await page.evaluate((list) => list.map((n) => window.drawn.filmState(n).address !== null), frames);
      const frame = pinFrameOf(frames, showsTheApp);
      const recordedFile = frameFile(shot, frame);
      const freshFile = join(PIN, `shot-${String(shot.shot).padStart(2, '0')}-f${String(frame).padStart(6, '0')}.${FRAME.ext}`);
      mkdirSync(PIN, { recursive: true });
      const began = Date.now();
      madeInTurn += 1;
      const fresh = await openPage(SIZE.scale);
      try {
        if (flag('panes')) await fresh.page.evaluate(([base, laid]) => window.drawn.usePanes(base, laid), ['/panes', panesLaid]);
        await fresh.page.evaluate((n) => window.drawn.frame(n), frame);
        await fresh.page.screenshot({ path: freshFile, ...FRAME.shot });
      } finally {
        await fresh.context.close();
      }
      const pin = { shot: shot.shot, starts_on: shot.starts_on, frame, showsTheApp: showsTheApp[frames.indexOf(frame)], recorded: sha256(readFileSync(recordedFile)), fresh: sha256(readFileSync(freshFile)), recordedFile: relative(ROOT, recordedFile), freshFile: relative(ROOT, freshFile), seconds: (Date.now() - began) / 1000 };
      pin.same = pin.recorded === pin.fresh;
      orderPins.push(pin);
      saveTurns();
      const differing = orderPins.filter((p) => !p.same).map((p) => ({ shot: p.shot, starts_on: p.starts_on, frame: p.frame, recorded: p.recorded, fresh: p.fresh, recordedFile: p.recordedFile, freshFile: p.freshFile }));
      writeJson(PIN_RECORD, { rule: ORDER_PIN_RULE, film: NAME, build: buildHash, commit: here.commit, pins: orderPins, pinsNoted: flag('pins-noted'), differing, stoppedOn: pin.same || flag('pins-noted') ? null : { shot: pin.shot, frame: pin.frame, recorded: pin.recorded, fresh: pin.fresh }, made: now() });
      if (!pin.same && flag('pins-noted')) {
        say(`ORDER PIN DIFFERS, NOTED (--pins-noted), the run goes on: shot ${pin.shot} (${pin.starts_on}), frame ${pin.frame}: the recorded frame is ${pin.recorded} and the same frame drawn on a fresh page is ${pin.fresh}. Both pictures are kept (${pin.recordedFile}, ${pin.freshFile}).`);
        return;
      }
      if (!pin.same) throw new Error(`ORDER PIN: shot ${pin.shot} (${pin.starts_on}), frame ${pin.frame}: the recorded frame is ${pin.recorded} and the same frame drawn on a fresh page is ${pin.fresh}. The frame hangs on what the page drew before it. Both pictures are kept (${pin.recordedFile}, ${pin.freshFile}); the pins of this run: ${relative(ROOT, PIN_RECORD)}.`);
      say(`order pin: shot ${pin.shot}, frame ${pin.frame}: byte for byte the frame a fresh page draws (${pin.recorded.slice(0, 12)})`);
    };

    // A recorded day: world time is the manifest's instant and nothing else (kit/spec/DATA.md 48; the lead's ruling
    // of Dec 5, 2026, 2:05 AM MT), on every frame of the day, in whichever turn it was recorded. Each frame is counted
    // as it is recorded and the count is kept across turns; the check runs once a shot, when the shot is whole.
    const countDay = (shot, f, at) => {
      const day = dayOfFrame(at.address, at.move);
      if (day === null) return;
      let row = dayFrames.find((one) => one.shot === shot.shot && one.id === day);
      if (!row) dayFrames.push(row = { shot: shot.shot, id: day, address: at.address, checked: [], worldTimes: {}, manifestRead: false, filesRead: 0, filesNotThere: [] });
      if (row.checked.includes(f)) return;
      row.checked.push(f);
      row.worldTimes[at.worldTime] = (row.worldTimes[at.worldTime] ?? 0) + 1;
      const asked = server.recordedAsked.filter((one) => one.path.startsWith(`/data/recorded/${day}/`));
      row.manifestRead = row.manifestRead || asked.some((one) => one.there && one.path === `/data/recorded/${day}/manifest.json`);
      row.filesRead = Math.max(row.filesRead, asked.filter((one) => one.there).length);
      for (const one of asked) if (!one.there && !row.filesNotThere.includes(one.path)) row.filesNotThere.push(one.path);
    };
    const checkDays = async (shot, frames) => {
      if (recordedDays.some((one) => one.shot === shot.shot)) return;
      const states = await page.evaluate((list) => list.map((n) => { const state = window.drawn.filmState(n); return { address: String(state.address), move: state.move ? { from: state.move.from, to: state.move.to } : null }; }), frames);
      const ofADay = frames.filter((f, i) => dayOfFrame(states[i].address, states[i].move) !== null);
      // A shot whose address names a recorded day on some frame, and has no frame of it to check (every one inside a
      // move into the day or out of it), stops the run: a day nobody checked is never recorded as played.
      const named = [...new Set(states.map((one) => /[?&]recorded=([^&]+)/.exec(one.address)?.[1]).filter(Boolean))];
      if (ofADay.length === 0 && named.length > 0) throw new Error(`Shot ${shot.shot} names the recorded day ${named.join(', ')} and has no frame of it to check: each of its frames is inside a move into the day or out of it.`);
      if (ofADay.length === 0) return;
      // A frame of the day that no turn counted (a turn cut off from outside before it saved, or frames another tree
      // recorded and carried here without their rows) is drawn again on this page, not recorded, and counted.
      const counted = new Set(dayFrames.filter((one) => one.shot === shot.shot).flatMap((one) => one.checked));
      const uncounted = ofADay.filter((f) => !counted.has(f));
      if (uncounted.length > 0) say(`shot ${shot.shot}: ${uncounted.length} of the ${ofADay.length} frames of its recorded day were not counted by the turn that recorded them; they are drawn again, not recorded, and counted`);
      for (const f of uncounted) {
        const at = await page.evaluate(async (n) => {
          await window.drawn.frame(n);
          const state = window.drawn.filmState(n);
          const turned = window.drawn.hours.read();
          return { address: String(state.address), move: state.move ? { from: state.move.from, to: state.move.to } : null, shown: window.drawn.info().worldTime, hoursTurned: turned ? turned.skyHoursFromNow : 0 };
        }, f);
        at.worldTime = instantUnderTheHand(at.shown, at.hoursTurned);
        countDay(shot, f, at);
      }
      const rows = dayFrames.filter((one) => one.shot === shot.shot);
      const left = ofADay.filter((f) => !rows.some((row) => row.checked.includes(f)));
      if (rows.length === 0 || left.length > 0) throw new Error(`Shot ${shot.shot}: ${left.length} of the ${ofADay.length} frames of its recorded day were not checked (the first is ${left[0]}).`);
      for (const row of rows) {
        const manifest = join('data', 'recorded', row.id, 'manifest.json');
        if (!existsSync(manifest)) throw new Error(`Shot ${shot.shot} asks for the recorded day ${row.id}, and data/recorded/${row.id}/manifest.json is not there.`);
        // The day is played only if the page read it: world time alone does not say so (the app shows a refused
        // day's instant too). The manifest must have been read by the page in a turn that drew the day's frames.
        if (!row.manifestRead) throw new Error(`Shot ${shot.shot} asks for the recorded day ${row.id}, and the film page never read data/recorded/${row.id}/manifest.json: the app would play the showcase day in its place.`);
        const wanted = new Date(JSON.parse(readFileSync(manifest, 'utf8')).instant).toISOString();
        const got = Object.keys(row.worldTimes);
        const passes = got.length === 1 && got[0] === wanted;
        const expected = EXPECTED_FAILS.find((fail) => fail.case === 'recorded day');
        const first = Math.min(...row.checked);
        const last = Math.max(...row.checked);
        recordedDays.push({ shot: shot.shot, address: row.address, wanted, got: got.length === 1 ? got[0] : row.worldTimes, passes, frames: row.checked.length, first, last, filesRead: row.filesRead, filesNotThere: row.filesNotThere, expectedFail: expected ? expected.waitsOn : null });
        if (passes && expected) say(`shot ${shot.shot}: the expected fail \`recorded day\` now passes (world time is ${wanted}); take it off EXPECTED_FAILS in tools/film.mjs`);
        else if (!passes && expected) say(`shot ${shot.shot}: EXPECTED FAIL, recorded day: world time is ${got.join(', ')}, the manifest's instant is ${wanted}. Waits on: ${expected.waitsOn}`);
        else if (!passes) throw new Error(`World time on the recorded day ${row.id} in shot ${shot.shot} is ${got.join(', ')}; the manifest's instant is ${wanted} (kit/spec/DATA.md 48).`);
        else say(`shot ${shot.shot}: the recorded day ${row.id} played on ${row.checked.length} frames (${first} to ${last}), world time ${wanted} on each, ${row.filesRead} of its files read`);
      }
      saveTurns();
    };

    for (const shot of shots) {
      const frames = framesOfShot(shot);
      mkdirSync(shotFolder(shot), { recursive: true });
      const missing = frames.filter((f) => !existsSync(frameFile(shot, f)));
      // The frames no turn may begin on (faults row 595), read from the film's own state of each frame.
      const held = heldByASizeMove(frames, await page.evaluate((list) => list.map((n) => { const size = window.drawn.filmState(n).appFrame; return size ? `${size.width}x${size.height}` : ''; }), frames), flag('exact-joins') ? Infinity : CLEAR_OF_A_SIZE_MOVE);
      if (held.size > 0) sizeMoves.push({ shot: shot.shot, starts_on: shot.starts_on, heldFrom: Math.min(...held), heldTo: Math.max(...held), framesHeld: held.size });
      if (inTurns && held.size > 0 && !flag('exact-joins')) say(TURNS_WARNING(shot.shot, Math.min(...held), Math.max(...held)));
      if (missing.length === 0) {
        say(`shot ${shot.shot} ${shot.starts_on}: ${frames.length} frames already recorded`);
        progress.shots[shot.shot] = { frames: frames.length, done: true };
        saveProgress();
        await checkDays(shot, frames);
        // Frames recorded by a run before this one are pinned too: they are this film's frames.
        await pinShot(shot, frames);
        continue;
      }
      const shotStarted = Date.now();
      say(`shot ${shot.shot} ${shot.starts_on}: recording ${missing.length} of ${frames.length} frames (${shot.from_frame} to ${shot.to_frame - 1})`);
      // World time in the film comes from the cue sheet, never from the frame number (the lead's ruling D50): through a
      // shot one address is one instant, whichever frame asks for it. Read on every frame; the run stops if it moves.
      // The frames of a move are left out: there a cue moves it, and it glides from one address's instant to the next.
      // The hours the hand turns the ring (shot 3: `hand:close` to `hand:gust`) are the cue sheet's too, and the app
      // adds them to the address's instant (src/capture/drawn.ts, `captureWorldMs`, on main since 4a332a9): they are
      // read from the app's own hand and taken off, so what is held to one value is the address's instant itself.
      const instants = new Map();
      let movedByCue = 0;
      let turnedByTheHand = 0;
      let recordedNow = 0;
      // A turn that starts inside a shot draws the frame before its first one, and does not record it: the page then
      // comes to its first frame from the frame the film comes from.
      // A first missing frame inside a move of size or the frames after it (a run cut off there, or frames of a tool
      // before this rule): the page draws the road again from the frame before the move, and records none of it.
      if (held.has(missing[0])) {
        const at = frames.indexOf(missing[0]);
        let clear = at;
        while (held.has(frames[clear])) clear -= 1;
        say(`shot ${shot.shot}: its first missing frame ${missing[0]} is inside a move of size or ${AFTER_A_MOVE}; the road is drawn again from frame ${frames[Math.max(0, clear - 1)]}, ${at - Math.max(0, clear - 1)} frames, not recorded (faults row 595)`);
        for (const before of frames.slice(Math.max(0, clear - 1), at)) await page.evaluate((n) => window.drawn.frame(n), before);
        roadsDrawnAgain += 1;
      } else if (inTurns && missing[0] !== frames[0]) await page.evaluate((n) => window.drawn.frame(n), frames[frames.indexOf(missing[0]) - 1]);
      let heldOpen = false;
      const moveBegins = beginsAMove(frames, held);
      for (const f of missing) {
        if (inTurns && moveBegins.has(f) && recordedThisTurn > 0 && (Date.now() - started) / 1000 > A_MOVE_BEGINS_A_TURN_AFTER) {
          if (recordedNow > 0) addTiming(shot, recordedNow, (Date.now() - shotStarted) / 1000);
          endTurn(`shot ${shot.shot} is recorded up to frame ${f}; a move of size begins there and takes a turn of its own (faults row 595); ${missing.length - recordedNow} of its ${frames.length} frames are left`);
        }
        if (turnOver() && held.has(f) && !heldOpen) {
          heldOpen = true;
          turnsHeldOpen += 1;
          say(`turn over at frame ${f}, inside a move of size or ${AFTER_A_MOVE}: the turn goes on to the first frame clear of it (faults row 595)`);
        }
        if (turnOver() && !held.has(f)) {
          if (recordedNow > 0) addTiming(shot, recordedNow, (Date.now() - shotStarted) / 1000);
          endTurn(`shot ${shot.shot} is recorded up to frame ${f}; ${missing.length - recordedNow} of its ${frames.length} frames are left`);
        }
        const at = await page.evaluate(async (n) => {
          await window.drawn.frame(n);
          const info = window.drawn.info();
          const state = window.drawn.filmState(n);
          const turned = window.drawn.hours.read();
          return { events: info.events ?? [], address: String(state.address).replace(/([?&])size=[^&]*&?/, '$1'), inMove: state.move !== null, move: state.move ? { from: state.move.from, to: state.move.to } : null, shown: info.worldTime, hoursTurned: turned ? turned.skyHoursFromNow : 0, minutes: info.worldTimeMinutes };
        }, f);
        at.worldTime = instantUnderTheHand(at.shown, at.hoursTurned);
        // With the cues handed over, the natural schedule is held off through the whole film (kit/spec/MOTION.md M6).
        const bySchedule = eventCues.handedToTheApp && at.address !== 'null' ? at.events.filter((one) => one.by === 'schedule') : [];
        if (bySchedule.length > 0) throw new Error(`The natural schedule fired in the film on frame ${f}: ${bySchedule.map((one) => one.name).join(', ')}. With cues set only the cues fire.`);
        // A bow that waits (held dark until its cue launches it: `waiting` in info().events) is not running: its frames
        // are counted apart (the runtime keeper, Dec 5, 2026).
        for (const one of at.events) {
          if (at.address === 'null') continue;
          const into = one.waiting ? eventWaits : eventFrames;
          into[`${one.name} by ${one.by}`] = (into[`${one.name} by ${one.by}`] ?? 0) + 1;
        }
        if (at.hoursTurned !== 0) turnedByTheHand += 1;
        // A recorded day's frames, a step move's among them, are counted for the check at the shot's end.
        countDay(shot, f, at);
        const first = at.inMove ? at : instants.get(at.address);
        if (at.inMove) movedByCue += 1;
        else if (!first) instants.set(at.address, { frame: f, ...at });
        // One millisecond is let by: the sum of an instant and a fraction of an hour is cut to whole milliseconds. Time
        // moving with the frame number moves 16 ms and more a frame.
        else if (Math.abs(Date.parse(first.worldTime) - Date.parse(at.worldTime)) > 1) throw new Error(`World time moved with the frame number in shot ${shot.shot}: ${at.address} is ${first.worldTime} on frame ${first.frame} and ${at.worldTime} on frame ${f}.`);
        // Written under another name first, so a frame cut off in the writing is never taken for a recorded frame.
        const part = `${frameFile(shot, f)}.part.${FRAME.ext}`;
        await page.screenshot({ path: part, ...FRAME.shot });
        execFileSync('mv', [part, frameFile(shot, f)]);
        recordedNow += 1;
        recordedThisTurn += 1;
        madeInTurn += 1;
        if (errors.length > 0) throw new Error(`The page threw on frame ${f}: ${errors.join('; ')}`);
      }
      const seconds = (Date.now() - shotStarted) / 1000;
      addTiming(shot, missing.length, seconds);
      worldTimes.push({ shot: shot.shot, frames: missing.length, framesInAMove: movedByCue, framesTheHandTurned: turnedByTheHand, first: missing[0], last: missing[missing.length - 1], instants: [...instants.values()].map((one) => ({ address: one.address, worldTime: one.worldTime, minutesOfDay: one.minutes })) });
      await checkDays(shot, frames);
      progress.shots[shot.shot] = { frames: frames.length, done: true };
      saveProgress();
      say(`shot ${shot.shot} done in ${seconds.toFixed(1)} s (${(seconds / missing.length).toFixed(2)} s a frame)`);
      saveTurns();
      await pinShot(shot, frames);
    }
    // In turns the file is made by a turn that has recorded little: the encode is not short. A turn that recorded
    // nothing makes it however long its start took (Dec 12, 2026, Preview 13: with a second browser up, the start alone
    // took 62 s, and turn after turn ended here with every frame on disk and no file).
    if (inTurns && madeInTurn > 0 && (Date.now() - started) / 1000 > Math.min(turnSeconds, 50)) endTurn('every frame is recorded and pinned; the file is made by the next turn');
    if (flag('panes')) {
      // What the page holds on the last frame recorded that has panes: each laid pane is a picture, not a label.
      const withPanes = Object.values(panesLaid).flat().sort((a, b) => a - b)[0];
      if (withPanes !== undefined) {
        await page.evaluate((n) => window.drawn.frame(n), withPanes);
        const seen = await page.evaluate(() => ({ pictures: [...document.querySelectorAll('img[data-film^="pane-"]')].map((img) => ({ name: img.dataset.film, width: img.naturalWidth, height: img.naturalHeight })), texts: window.drawn.filmTexts() }));
        if (seen.pictures.length !== Object.keys(panesLaid).length || seen.pictures.some((picture) => picture.width === 0)) throw new Error(`Frame ${withPanes}: the panes laid are ${JSON.stringify(seen.pictures)}; ${Object.keys(panesLaid).join(', ')} were recorded.`);
        paneCheck = { frame: withPanes, ...seen };
      }
    }
    info = await page.evaluate(() => window.drawn.info());
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }

  const { sequence, total, expected } = bodyRow(shots);

  const music = whole && existsSync(MUSIC);
  if (!whole) say('music: not laid on a partial file');
  else if (!music) say(`music: ${cut.music.file} is not on this machine; the preview is silent`);
  else say(`music: ${cut.music.file}`);
  const seconds = total / fps;
  // The final's two cuts, when the film is whole: the picture encoded once, the track joined, the body trimmed.
  const finalCuts = FINAL && whole ? finalFiles(sequence, total, promptRecord) : null;
  if (finalCuts && finalCuts.red.length > 0) throw new Error(`The final's cuts are red: ${finalCuts.red.join('; ')}`);
  const args = ['-v', 'error', '-y', '-framerate', String(fps), '-i', join(sequence, `%06d.${FRAME.ext}`)];
  if (music) args.push('-i', MUSIC, '-af', musicFilter(seconds), '-c:a', 'aac', '-b:a', MUSIC_AAC);
  args.push('-vf', `scale=${SIZE.width}:${SIZE.height}:flags=lanczos:out_range=tv,setsar=1,format=yuv420p`, '-c:v', 'libx264', '-preset', ENCODE.preset, '-crf', ENCODE.crf, '-pix_fmt', 'yuv420p', '-color_range', 'tv',
    '-r', String(fps), '-fps_mode', 'cfr', '-frames:v', String(total), '-t', String(seconds), '-movflags', '+faststart', OUT);
  if (!finalCuts) {
    mkdirSync(resolve(OUT, '..'), { recursive: true });
    run('ffmpeg', args, { cwd: ROOT });
  }
  // (The final's Without Prompt file is read once more here, as a preview's is: the same two checks.)
  const peak = music ? checkedPeak(OUT) : null;
  const quiet = music ? checkedQuiet(OUT, seconds) : null;

  const probe = JSON.parse(run('ffprobe', ['-v', 'error', '-count_frames', '-show_entries', 'stream=codec_type,codec_name,pix_fmt,width,height,r_frame_rate,nb_read_frames,duration:format=duration,size', '-of', 'json', OUT]));
  const video = probe.streams.find((stream) => stream.codec_type === 'video');
  const audio = probe.streams.find((stream) => stream.codec_type === 'audio') ?? null;
  if (Number(video.nb_read_frames) !== total) throw new Error(`The file holds ${video.nb_read_frames} frames; ${total} were recorded.`);
  if (video.pix_fmt !== 'yuv420p') throw new Error(`The file's pixel format is ${video.pix_fmt}, not yuv420p.`);
  if (video.width !== SIZE.width || video.height !== SIZE.height) throw new Error(`The file is ${video.width}x${video.height}, not ${SIZE.width}x${SIZE.height}.`);

  // The With Prompt cut: Part 0, then a hard cut to frame 0 of the body. The prompt section is silent and the music
  // starts on the first frame after it (kit/03-METHOD.md, Sound and music; kit/spec/FILM.md, The two cuts).
  let withPromptRecord = null;
  if (finalCuts) {
    withPromptRecord = finalCuts.withPromptRecord;
  } else if (withPrompt && promptRecord) {
    const part0 = join(PREVIEWS, `${NAME} - Part 0 prompt.mp4`);
    const promptFrames = promptRecord.previewFrames;
    const promptSeconds = promptFrames / fps;
    const join2 = ['-v', 'error', '-y', '-i', part0, '-i', OUT];
    // The music comes from the track itself with the same gain: one encode, not the body's AAC encoded a second time.
    if (music) join2.push('-i', MUSIC);
    const graph = ['[0:v][1:v]concat=n=2:v=1:a=0,format=yuv420p[v]'];
    if (music) graph.push(`[2:a]${musicFilter(seconds)},adelay=${Math.round(promptSeconds * 1000)}:all=1[a]`);
    join2.push('-filter_complex', graph.join(';'), '-map', '[v]');
    if (music) join2.push('-map', '[a]', '-c:a', 'aac', '-b:a', MUSIC_AAC);
    // A key frame on the body's first frame, so the Without Prompt cut can be trimmed from this picture by copy
    // (--without-prompt). MEASURED on Preview 09: without it the frame was an I picture but no key frame (the key
    // frame before it stood at 14.6 s, the body starts at 15.3 s).
    join2.push('-c:v', 'libx264', '-preset', ENCODE.preset, '-crf', ENCODE.crf, '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-r', String(fps), '-fps_mode', 'cfr',
      '-force_key_frames', `expr:eq(n,${promptFrames})`, '-forced-idr', '1', '-frames:v', String(promptFrames + total), '-movflags', '+faststart', OUT_WITH_PROMPT);
    run('ffmpeg', join2, { cwd: ROOT });
    const joinedPeak = music ? checkedPeak(OUT_WITH_PROMPT) : null;
    const joinedQuiet = music ? checkedQuiet(OUT_WITH_PROMPT, seconds, promptSeconds) : null;
    const joined = JSON.parse(run('ffprobe', ['-v', 'error', '-count_frames', '-show_entries', 'stream=codec_type,codec_name,pix_fmt,width,height,nb_read_frames,start_time:format=duration,size', '-of', 'json', OUT_WITH_PROMPT]));
    const joinedVideo = joined.streams.find((stream) => stream.codec_type === 'video');
    const joinedAudio = joined.streams.find((stream) => stream.codec_type === 'audio') ?? null;
    if (Number(joinedVideo.nb_read_frames) !== promptFrames + total) throw new Error(`The With Prompt cut holds ${joinedVideo.nb_read_frames} frames; Part 0 has ${promptFrames} and the body ${total}.`);
    if (joinedVideo.width !== SIZE.width || joinedVideo.height !== SIZE.height || joinedVideo.pix_fmt !== 'yuv420p') throw new Error(`The With Prompt cut is ${joinedVideo.width}x${joinedVideo.height} ${joinedVideo.pix_fmt}.`);
    withPromptRecord = {
      file: relative(ROOT, OUT_WITH_PROMPT), frames: promptFrames + total, promptFrames, bodyFrames: total, bodyStartsOnFrame: promptFrames,
      seconds: (promptFrames + total) / fps, promptSeconds,
      music: music ? { file: cut.music.file, startsAtSeconds: promptSeconds, codec: joinedAudio?.codec_name ?? null, peak: joinedPeak, quiet: joinedQuiet } : null,
      musicNote: music ? 'the prompt section is silent; the music starts on the first frame after it' : 'silent: no music was laid on the body in this run',
      bytes: Number(joined.format.size),
    };
    say(`made: ${relative(ROOT, OUT_WITH_PROMPT)} (${promptFrames} frames of Part 0, then ${total} of the body${music ? `; the music starts at ${promptSeconds.toFixed(3)} s` : '; silent'})`);
  }

  const realStillsRecord = flag('stills-real') ? await realStills(shots) : null;

  writeJson(RECORD, recordOf(info, {
    file: relative(ROOT, OUT),
    preview: FINAL ? null : Number(number),
    what: FINAL ? 'the final' : what,
    final: FINAL ? { size: resolution, frames: 'PNG, lossless', encode: ENCODE, everyFrame: every === 1, evenFramesFirst: every === 2 ? 'this file holds the even frames; the same command without --every 2 draws the odd ones beside them' : false, cuts: finalCuts ?? 'a partial file at the final\'s size: no cuts' } : null,
    whole,
    shots: shots.map((shot) => shot.shot),
    filmFramesPerPreviewFrame: every,
    fps,
    frames: total,
    framesTheCutListAsks: expected,
    seconds,
    size: `${video.width}x${video.height}`,
    video: { codec: video.codec_name, pixelFormat: video.pix_fmt, frames: Number(video.nb_read_frames), bytes: Number(probe.format.size) },
    music: music ? { file: cut.music.file, codec: audio?.codec_name ?? null, peak, quiet } : null,
    musicNote: music ? null : whole ? `${cut.music.file} is not on this machine: silent` : 'a partial file carries no music',
    cutList: { schema: cut.schema, sha256: sha256(readFileSync(join(ROOT, 'cut', 'CUTLIST.json'))), frames: cut.frames, shots: cut.shots.length, cues: cut.cues.length },
    film: { build: buildHash, realData: film.realData, cuts: film.cuts },
    prompt: promptRecord ?? 'not recorded in this run (add --prompt)',
    withPromptCut: withPromptRecord ?? 'not made in this run (add --prompt)',
    panes: flag('panes') ? { how: 'each pane is the app\'s own frame at its own size for the film frame, recorded in its own pass and laid in by frame number', folder: relative(ROOT, PANES), sizes: paneSizes, frames: panesLaid, seenOnThePage: paneCheck } : 'not recorded in this run (add --panes): the iPad and the phone on the desk are labelled boxes',
    timings,
    orderPin: { rule: ORDER_PIN_RULE, pins: orderPins, pinsNoted: flag('pins-noted') ? 'a pin that differs was noted and the run went on (--pins-noted): a preview\'s choice, never the final\'s' : false, differing: orderPins.filter((p) => !p.same).map((p) => ({ shot: p.shot, starts_on: p.starts_on, frame: p.frame, recorded: p.recorded, fresh: p.fresh })), record: relative(ROOT, PIN_RECORD) },
    appDrawnBy: APP_DRAWN_BY,
    events: { ...eventCues, framesRunning: eventFrames, framesWaiting: eventWaits },
    realStills: realStillsRecord ?? 'not made in this run (add --stills-real)',
    worldTime: { rule: 'one address is one instant through a shot, whichever frame asks for it; the run stops if it moves (D50). Frames inside a move are left out: there a cue moves it. The hours the app\'s hand turns the sky on (shot 3) are taken off first: what is held is the address\'s own instant', readFrom: 'info().worldTime on every frame recorded in this run', recordedDay: { rule: 'with ?recorded=<id> world time is the manifest\'s instant and nothing else (kit/spec/DATA.md 48)', expectedFails: EXPECTED_FAILS, shots: recordedDays }, shots: worldTimes },
    secondsToMake: (kept?.seconds ?? 0) + (Date.now() - started) / 1000,
    inTurns: inTurns ? { turns: (kept?.turns ?? 0) + 1, turnSeconds, rule: 'recorded in turns (--turn, D61): each turn opened the film page anew and went on from the frames on disk; a turn that started inside a shot drew the frame before its first one first. secondsToMake is the turns\' sum. A shot split over turns has its world time listed for its last part alone' } : false,
    sizeMoves: { rule: SIZE_MOVE_RULE, exactJoins: flag('exact-joins'), held: sizeMoves, turnsHeldOpenInThisTurn: turnsHeldOpen, roadsDrawnAgainInThisTurn: roadsDrawnAgain },
    recordedFrom: headBesideMain(),
    browser: { executablePath, version, flags: LAUNCH_FLAGS, launchList: launchList().hash },
    phone: 'the phone is a solid drawn by the film itself (src/film/phone/: three.js, one body with a bevel, a band, front glass and four buttons), through the shot\'s own lens and distance, its glass square to the camera; its band and bevel are lit by the street plate\'s light of the frame; no hand, thumb or walker is drawn or stood in for (the street\'s named fallback, FILM.md)',
    outsideCalls: outside,
    pageErrors: errors,
    made: now(),
  }));
  if (outside.length > 0) throw new Error(`The film page called outside: ${[...new Set(outside)].join(', ')}`);
  say(`made: ${relative(ROOT, OUT)} (${total} frames, ${seconds.toFixed(3)} s, ${video.width}x${video.height}${music ? ', with the music' : ', silent'})`);
  say(`record: ${relative(ROOT, RECORD)}`);
  if (FINAL) cpSync(RECORD, join(FINAL_FOLDER, `${NAME}.json`));
  // D394: a file made with pins noted never ends green. Its last line is red and the exit is 3.
  const pinsDiffering = orderPins.filter((p) => !p.same);
  if (pinsDiffering.length > 0) {
    process.exitCode = 3;
    say(`RED, WITH PINS NOTED (--pins-noted): ${pinsDiffering.length} of ${orderPins.length} order pins differ from the fresh page: ${pinsDiffering.map((p) => `shot ${p.shot} (${p.starts_on}) frame ${p.frame}, recorded ${p.recorded.slice(0, 12)}, fresh ${p.fresh.slice(0, 12)}`).join('; ')}. The file is a preview's alone: no final may be made this way.`);
  }
}

/**
 * `--stills-real` (D67): one still of each shot through the world's pipeline as it is on this tree, beside a preview
 * whose app is drawn by the stand-in drawer. The frame is the shot's middle one, or where that shows no app the middle
 * one of the shot's frames that do, at the preview's size. The page is built again without the stand-in swap
 * into out/work/film-build-real/; the preview's own build and frames are not touched.
 */
async function realStills(shots) {
  const started = Date.now();
  const folder = flag('standins') ? FILM_BUILD_REAL : FILM_BUILD;
  if (flag('standins')) {
    say('real stills: building the film page through the world\'s pipeline into out/work/film-build-real/ ...');
    await buildFilm(FILM_BUILD_REAL, false);
  }
  rmSync(REAL_STILLS, { recursive: true, force: true });
  mkdirSync(REAL_STILLS, { recursive: true });
  const server = await serveFilm(folder);
  const { browser } = await launch();
  const made = [];
  const errors = [];
  try {
    const context = await browser.newContext({ viewport: SIZE.page, deviceScaleFactor: SIZE.scale });
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(`${server.origin}/film.html?mode=capture&size=desktop`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && typeof window.drawn.film === 'function'), null, { timeout: 180000 });
    await page.evaluate(() => window.drawn.ready);
    for (const shot of shots) {
      const middle = Math.floor((shot.from_frame + shot.to_frame - 1) / 2);
      // The middle frame where it shows the app; else the middle one of the shot's frames that do; else the middle.
      const frame = await page.evaluate(({ from, to, middle }) => {
        if (window.drawn.filmState(middle).address !== null) return middle;
        const shown = [];
        for (let n = from; n < to; n += 1) if (window.drawn.filmState(n).address !== null) shown.push(n);
        return shown.length > 0 ? shown[Math.floor(shown.length / 2)] : middle;
      }, { from: shot.from_frame, to: shot.to_frame, middle });
      const began = Date.now();
      await page.evaluate((n) => window.drawn.frame(n), frame);
      const file = join(REAL_STILLS, `shot-${String(shot.shot).padStart(2, '0')} - frame ${String(frame).padStart(4, '0')} - ${SIZE.width}x${SIZE.height}.jpg`);
      await page.screenshot({ path: file, type: 'jpeg', quality: 92 });
      const state = await page.evaluate((n) => { const s = window.drawn.filmState(n); return { part: s.part, address: s.address }; }, frame);
      made.push({ shot: shot.shot, startsOn: shot.starts_on, frame, middle, showsTheApp: state.address !== null, part: state.part, address: state.address, file: relative(ROOT, file), seconds: (Date.now() - began) / 1000 });
      say(`real still: shot ${shot.shot}, frame ${frame}${frame === middle ? '' : ` (the middle, ${middle}, shows no app)`}${state.address === null ? ' (no app in this shot)' : ''}: ${(Date.now() - began) / 1000} s`);
    }
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
  if (errors.length > 0) throw new Error(`The page threw while the real stills were made: ${errors.join('; ')}`);
  // One sheet of them all, five across, 1200 px wide.
  const across = 5;
  const sheet = join(REAL_STILLS, 'sheet.jpg');
  const row = join(REAL_STILLS, '.row');
  mkdirSync(row, { recursive: true });
  made.forEach((one, i) => symlinkSync(join(ROOT, one.file), join(row, `${String(i).padStart(3, '0')}.jpg`)));
  run('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', join(row, '%03d.jpg'), '-vf', `scale=240:135:flags=lanczos,tile=${across}x${Math.ceil(made.length / across)}`, '-frames:v', '1', '-q:v', '3', sheet], { cwd: ROOT });
  rmSync(row, { recursive: true, force: true });
  say(`real stills: ${made.length} under ${relative(ROOT, REAL_STILLS)}/ with sheet.jpg, in ${((Date.now() - started) / 1000).toFixed(1)} s`);
  return { how: 'the film page built without the stand-in swap, one frame a shot: the shot\'s middle frame, or where that shows no app the middle one of its frames that do', drawnBy: 'the app as it is on this tree (the world\'s pipeline)', folder: relative(ROOT, REAL_STILLS), sheet: relative(ROOT, sheet), stills: made, secondsToMake: (Date.now() - started) / 1000 };
}

/**
 * The portfolio loop (`--loop`): the desktop Now screen changing through `loop.kinds` and back, drawn by the app's own
 * `loopFrame(n)` as a ring (kit/01-BRIEF.md, The card). The film page is not opened and no cue is read.
 */
async function loop() {
  const tell = (line) => console.log(`${now()} ${line}`);
  const { width, seconds, fps, maxMb, kinds } = config.loop;
  const height = width / 2;
  const frames = Math.round(seconds * fps);
  if (seconds < config.loop.minSeconds || seconds > config.loop.maxSeconds) refuse(`config/showcase.json: loop.seconds is ${seconds}; it lies from ${config.loop.minSeconds} to ${config.loop.maxSeconds}.`);
  if (!existsSync(join(DIST, 'index.html'))) refuse('--loop draws the app as it is built: dist/ is not there. Run `npm run build` first.');
  const folder = join(WORK, 'loop-frames');
  const out = join(WORK, 'portfolio');
  const known = join(folder, 'loop.json');
  const file = (n) => join(folder, `f${String(n).padStart(4, '0')}.png`);
  // The frames on disk belong to one commit and one build of the app; another refuses them unless --fresh.
  const from = { ...commitNow(), build: createHash('sha256').update(readFileSync(join(DIST, 'index.html'))).digest('hex').slice(0, 12), width, height, frames, kinds };
  if (flag('fresh')) rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
  const before = existsSync(known) ? JSON.parse(readFileSync(known, 'utf8')) : null;
  if (before && JSON.stringify(before.from) !== JSON.stringify(from)) refuse(`The loop's frames on disk are of commit ${String(before.from.commit).slice(0, 8)}, build ${before.from.build}; this tree is ${from.commit.slice(0, 8)}, build ${from.build}. --fresh draws every frame again.`);
  const kept = before ?? { from, hashes: {}, info: null, errors: [], outside: 0, drawSeconds: 0 };
  // Frame `frames` is drawn too: it must be frame 0 (the ring closes).
  const want = [];
  for (let n = 0; n <= frames; n += 1) if (!existsSync(file(n)) || kept.hashes[n] === undefined) want.push(n);
  if (want.length > 0) {
    const began = Date.now();
    const { origin, close } = await serveDist();
    const { browser } = await launch();
    const app = await openCapture(browser, origin, { name: 'loop', query: `size=${width}x${height}`, viewport: { width, height }, scale: 1 }, '', '');
    let drawn = 0;
    try {
      // The frame before the first wanted one is drawn first, so a turn that begins mid-ring meets the state a run through would.
      if (want[0] > 0) await app.page.evaluate(async (n) => { await window.drawn.loopFrame(n); }, want[0] - 1);
      for (const n of want) {
        if (turnSeconds !== null && (Date.now() - began) / 1000 > turnSeconds) break;
        const read = await app.page.evaluate(async (at) => {
          const where = await window.drawn.loopFrame(at);
          return { where, hash: await window.drawn.pixelHash(), info: window.drawn.info() };
        }, n);
        await app.page.screenshot({ path: file(n) });
        kept.hashes[n] = read.hash;
        if (n === 0) kept.info = read.info;
        drawn += 1;
      }
    } finally {
      kept.errors.push(...app.errors);
      kept.outside += app.outside.length;
      kept.drawSeconds += (Date.now() - began) / 1000;
      writeJson(known, kept);
      await app.close();
      await browser.close();
      await close();
    }
    tell(`loop: ${drawn} frame${drawn === 1 ? '' : 's'} drawn in ${((Date.now() - began) / 1000).toFixed(0)} s, ${want.length - drawn} left of ${frames + 1}; page errors ${kept.errors.length}`);
    if (drawn < want.length) {
      tell(`TURN OVER (--turn ${turnSeconds}): the loop is drawn up to frame ${want[drawn] - 1}. Run the same command again to go on.`);
      process.exitCode = 4;
      return;
    }
  }
  if (kept.errors.length > 0) { tell(`RED: the loop's page threw ${kept.errors.length} error${kept.errors.length === 1 ? '' : 's'}: ${kept.errors[0]}`); process.exitCode = 1; return; }
  // The proof (kit/08-BUILD-ORDER.md, The final, 9): the frame after the last equals frame 0, by the pictures' own pixels.
  const pixels = (path) => execFileSync('ffmpeg', ['-v', 'error', '-i', path, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 28 });
  const first = pixels(file(0));
  const after = pixels(file(frames));
  let differing = 0;
  let largest = 0;
  for (let i = 0; i < first.length; i += 3) {
    const d = Math.max(Math.abs(first[i] - after[i]), Math.abs(first[i + 1] - after[i + 1]), Math.abs(first[i + 2] - after[i + 2]));
    if (d > 0) { differing += 1; if (d > largest) largest = d; }
  }
  const closes = { frame: frames, pixels: first.length / 3, differing, largestStep: largest, worldHashEqual: kept.hashes[0] === kept.hashes[frames] };
  // A picture that stands still is no loop: how many of the frames differ from the one before, by the world's own hash.
  let moving = 0;
  for (let n = 1; n < frames; n += 1) if (kept.hashes[n] !== kept.hashes[n - 1]) moving += 1;
  tell(`loop closes: frame ${frames} beside frame 0, ${differing} of ${closes.pixels} pixels differ${differing ? `, by ${largest} of 255 at most` : ''}; ${moving} of ${frames - 1} frames differ from the one before`);
  // The file: no sound, the frames 0 to frames - 1 as they are, the quality stepped down only as far as loop.maxMb asks.
  mkdirSync(out, { recursive: true });
  const video = join(out, `${config.export.files.loop}.mp4`);
  const still = join(out, `${config.export.files.loopStill}.png`);
  let crf = null;
  let bytes = 0;
  for (const tried of [14, 16, 18, 20, 22, 24, 26, 28, 30, 32]) {
    run('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-start_number', '0', '-i', join(folder, 'f%04d.png'), '-frames:v', String(frames),
      '-vf', 'scale=out_range=tv,setsar=1,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(tried), '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-an', '-movflags', '+faststart', video], { cwd: ROOT });
    bytes = statSync(video).size;
    crf = tried;
    if (bytes <= maxMb * 1e6) break;
  }
  const probe = JSON.parse(run('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,nb_read_frames,r_frame_rate,codec_name,pix_fmt:format=duration,nb_streams', '-of', 'json', video], { cwd: ROOT }));
  // The screenshot is the file's own decoded frame 0 (kit/01-BRIEF.md, The card), not the frame it was encoded from.
  run('ffmpeg', ['-v', 'error', '-y', '-i', video, '-frames:v', '1', '-vf', 'scale=in_range=tv:out_range=pc,format=rgb24', still], { cwd: ROOT });
  const stream = probe.streams[0];
  const whole = Number(stream.nb_read_frames) === frames && stream.width === width && stream.height === height && Number(probe.format.nb_streams) === 1;
  const red = [];
  if (differing > 0) red.push(`the frame after the last is not frame 0 (${differing} pixels differ)`);
  if (bytes > maxMb * 1e6) red.push(`the file is ${(bytes / 1e6).toFixed(2)} MB at crf ${crf}; loop.maxMb is ${maxMb}`);
  if (!whole) red.push(`the file reads ${stream.nb_read_frames} frames, ${stream.width}x${stream.height}, ${probe.format.nb_streams} stream(s); ${frames} frames, ${width}x${height}, one stream were asked`);
  if (moving === 0) red.push('no frame differs from the one before');
  writeJson(join(out, `${config.export.files.loop}.json`), recordOf(kept.info, {
    what: 'the portfolio loop', commit: from.commit, changedFiles: from.changed, build: from.build, kinds, seconds, fps, frames, size: { width, height },
    drawnBy: 'window.drawn.loopFrame(n) on the capture page of dist/, one PNG a frame', drawSeconds: Math.round(kept.drawSeconds), closes, framesThatMove: moving,
    file: { name: relative(ROOT, video), bytes, crf, codec: stream.codec_name, pixelFormat: stream.pix_fmt, frames: Number(stream.nb_read_frames), seconds: Number(probe.format.duration), sound: false },
    still: { name: relative(ROOT, still), from: 'the file\'s own decoded frame 0' }, pageErrors: kept.errors, requestsOutside: kept.outside, red,
  }));
  tell(`loop: ${relative(ROOT, video)}, ${(bytes / 1e6).toFixed(2)} MB at crf ${crf}, ${stream.nb_read_frames} frames, ${Number(probe.format.duration).toFixed(2)} s, no sound`);
  tell(`screenshot: ${relative(ROOT, still)}`);
  if (red.length > 0) { tell(`RED: ${red.join('; ')}`); process.exitCode = 1; }
}

/** The first stream of a kind in a file, with its packets counted; null where the file has none. */
const streamOf = (file, kind) => JSON.parse(run('ffprobe', ['-v', 'error', '-select_streams', `${kind}:0`, '-count_packets', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,nb_read_packets,sample_rate,channels', '-of', 'json', file])).streams[0] ?? null;
/** The hash of a file's picture as it is stored, not decoded: the same for a stream copied. */
const pictureHash = (file) => run('ffmpeg', ['-v', 'error', '-i', file, '-map', '0:v:0', '-c', 'copy', '-f', 'md5', '-']).trim().replace(/^MD5=/, '');
const withoutExt = (file) => file.slice(0, file.length - extname(file).length);

/**
 * The track joined to a finished picture (kit/01-BRIEF.md, Mix): the picture's stream copied, the music laid from
 * `musicAt` seconds with the one gain, then the made file read back. Returns what was read and what is red.
 */
function joinMusic(picture, made, musicAt, word) {
  const seconds = cut.frames / cut.fps;
  const before = streamOf(picture, 'v');
  if (!before) refuse(`${word}: ${relative(ROOT, picture)} holds no picture.`);
  const [rateUp, rateDown] = before.r_frame_rate.split('/').map(Number);
  const pictureSeconds = Number(before.nb_read_packets) / (rateUp / (rateDown || 1));
  // The whole track on the whole picture: the picture ends where the music does, to a frame.
  if (Math.abs(pictureSeconds - (musicAt + seconds)) > rateDown / rateUp + 0.001) refuse(`${word}: the picture is ${pictureSeconds.toFixed(3)} s (${before.nb_read_packets} frames at ${before.r_frame_rate}); the track's ${seconds} s laid from ${musicAt} s end at ${(musicAt + seconds).toFixed(3)} s. Give --music-at for a picture with the prompt before the body.`);
  mkdirSync(resolve(made, '..'), { recursive: true });
  const laid = `[1:a]${musicFilter(seconds)}${musicAt > 0 ? `,adelay=${Math.round(musicAt * 1000)}:all=1` : ''}[a]`;
  run('ffmpeg', ['-v', 'error', '-y', '-i', picture, '-i', MUSIC, '-filter_complex', laid, '-map', '0:v:0', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', MUSIC_AAC,
    '-ar', String(config.audio.sampleRate), '-map_metadata', '-1', '-fflags', '+bitexact', '-movflags', '+faststart', made], { cwd: ROOT });
  const red = [];
  const hashes = { picture: pictureHash(picture), made: pictureHash(made) };
  say(`mix: ${relative(ROOT, made)}, the picture of ${relative(ROOT, picture)} ${hashes.picture === hashes.made ? 'copied, the same stream' : 'NOT the same stream'} (md5 ${hashes.picture}${hashes.picture === hashes.made ? '' : ` against ${hashes.made}`})`);
  if (hashes.picture !== hashes.made) red.push('the picture of the made file is not the picture given');
  const sound = streamOf(made, 'a');
  if (!sound || Number(sound.sample_rate) !== config.audio.sampleRate) red.push(`the sound is at ${sound?.sample_rate ?? 'no'} Hz; audio.sampleRate is ${config.audio.sampleRate}`);
  let peak = null;
  let quiet = null;
  try {
    peak = checkedPeak(made);
    quiet = checkedQuiet(made, seconds, musicAt);
    say(`quiet: no gap of the mix in ${quiet.mix.length} quiet passage${quiet.mix.length === 1 ? '' : 's'}`);
  } catch (error) {
    red.push(error.message);
  }
  const bytes = statSync(made).size;
  say(`mix: ${(bytes / 1e6).toFixed(2)} MB, the music from ${musicAt.toFixed(3)} s, gain ${MUSIC_GAIN_DB} dB${peak ? `, ${peak.loudnessLufs} LUFS, true peak ${peak.truePeakDb} dBFS` : ''}`);
  return {
    red,
    picture: { file: relative(ROOT, picture), frames: Number(before.nb_read_packets), fps: before.r_frame_rate, seconds: thousandth(pictureSeconds), codec: before.codec_name, size: { width: before.width, height: before.height }, md5: hashes.picture },
    music: { file: cut.music.file, sha256: sha256(readFileSync(MUSIC)), seconds, startsAtSeconds: musicAt, gainDb: MUSIC_GAIN_DB, sampleRate: sound ? Number(sound.sample_rate) : null, channels: sound?.channels ?? null, peak, quiet },
    file: { name: relative(ROOT, made), bytes, sha256: sha256(readFileSync(made)), pictureMd5: hashes.made },
  };
}

/**
 * `npm run mix -- FILE`: the track joined to a finished picture (kit/01-BRIEF.md, Mix). Nothing is built, opened or
 * drawn, and the picture is not encoded again: its stream is copied and proven the same by its hash.
 */
function mix() {
  const picture = resolve(ROOT, arg('mix'));
  const musicAt = Number(arg('music-at', '0'));
  if (!existsSync(picture)) refuse(`--mix: ${arg('mix')} is not there.`);
  if (!existsSync(MUSIC)) refuse(`--mix: ${cut.music.file} is not on this machine, so there is no track to join.`);
  if (!Number.isFinite(musicAt) || musicAt < 0) refuse(`--music-at takes seconds, 0 or more; it was given \`${arg('music-at')}\`.`);
  const made = arg('out') ? resolve(ROOT, arg('out')) : `${withoutExt(picture)} - Mixed${extname(picture)}`;
  if (made === picture) refuse('--out names the picture itself; the picture is never written over.');
  const joined = joinMusic(picture, made, musicAt, '--mix');
  writeJson(`${withoutExt(made)}.json`, { what: 'the mix: the track joined to a finished picture, the picture copied', commit: commitNow().commit, made: now(), ...joined });
  if (joined.red.length > 0) { say(`RED: ${joined.red.join('; ')}`); process.exitCode = 1; }
}

/**
 * `--without-prompt FILE`: the Without Prompt cut, trimmed from the With Prompt picture and never drawn or encoded
 * again (kit/08-BUILD-ORDER.md, Phase 6, 8). The body's packets are copied from its first frame, which must be a
 * key frame of the With Prompt picture (the tool's own With Prompt cut has one there); every decoded frame of the
 * trim is then proven the same as the frame of the With Prompt picture it came from; then the track is joined from
 * the first frame, as in the mix.
 */
function withoutPrompt() {
  const source = resolve(ROOT, arg('without-prompt'));
  if (!existsSync(source)) refuse(`--without-prompt: ${arg('without-prompt')} is not there.`);
  if (!existsSync(MUSIC)) refuse(`--without-prompt: ${cut.music.file} is not on this machine, so there is no track to join.`);
  if (arg('music-at') === null) refuse('--without-prompt needs --music-at S: the seconds of the prompt, where the body starts in the With Prompt picture.');
  const at = Number(arg('music-at'));
  const video = streamOf(source, 'v');
  if (!video) refuse(`--without-prompt: ${arg('without-prompt')} holds no picture.`);
  const [rateUp, rateDown] = video.r_frame_rate.split('/').map(Number);
  const rate = rateUp / (rateDown || 1);
  const first = Math.round(at * rate);
  if (!Number.isFinite(at) || at <= 0 || Math.abs(first / rate - at) > 0.0005) refuse(`--music-at ${arg('music-at')} is no frame of the picture (${video.r_frame_rate} fps); it is the prompt's seconds, over 0.`);
  const frames = Number(video.nb_read_packets) - first;
  if (Math.abs(frames / rate - cut.frames / cut.fps) > 1 / rate + 0.001) refuse(`--without-prompt: after ${at} s the picture holds ${frames} frames, ${(frames / rate).toFixed(3)} s; the body is ${cut.frames / cut.fps} s.`);
  const made = arg('out') ? resolve(ROOT, arg('out')) : `${withoutExt(source)} - Without Prompt${extname(source)}`;
  if (made === source) refuse('--out names the With Prompt file itself; it is never written over.');
  const trimmed = bodyTrimmed(source, at, made, '--without-prompt');
  if (trimmed.joined) {
    writeJson(`${withoutExt(made)}.json`, {
      what: 'the Without Prompt cut: trimmed from the With Prompt picture, never drawn or encoded again, the track joined from the first frame', commit: commitNow().commit, made: now(),
      from: { file: relative(ROOT, source), sha256: sha256(readFileSync(source)), promptSeconds: at }, proof: trimmed.proof, ...trimmed.joined, picture: { ...trimmed.joined.picture, file: `the body of ${relative(ROOT, source)}` },
    });
  }
  if (trimmed.red.length > 0) { say(`RED: ${trimmed.red.join('; ')}`); process.exitCode = 1; }
}

/**
 * The body of a With Prompt picture as a file of its own: its packets copied from the body's first frame (a key
 * frame, or it is red), every decoded frame proven the same as the With Prompt picture's, then the track joined.
 * Returns what is red, the proof and what the join read.
 */
function bodyTrimmed(source, at, made, word) {
  const video = streamOf(source, 'v');
  const [rateUp, rateDown] = video.r_frame_rate.split('/').map(Number);
  const rate = rateUp / (rateDown || 1);
  const first = Math.round(at * rate);
  // The body's first frame must be a key frame: only then can its packets be copied from there.
  const packets = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'packet=pts_time,flags', '-of', 'csv=p=0', source]).trim().split('\n').map((line) => line.split(','));
  const start = packets.find(([time]) => Math.abs(Number(time) - at) < 0.5 / rate);
  if (!start || !start[1].startsWith('K')) {
    const keys = packets.filter(([, flags]) => flags.startsWith('K')).map(([time]) => Number(time));
    const before = keys.filter((time) => time < at).pop();
    return { red: [`the With Prompt picture has no key frame on the body's first frame (frame ${first}, ${at} s; the key frame before it is at ${before ?? 'none'} s), so the body cannot be trimmed from it without encoding it again. Make the With Prompt cut with this tool as it is now: it forces a key frame there.`] };
  }
  mkdirSync(resolve(made, '..'), { recursive: true });
  const silent = `${withoutExt(made)} - silent picture${extname(made)}`;
  run('ffmpeg', ['-v', 'error', '-y', '-ss', String(at), '-i', source, '-map', '0:v:0', '-c:v', 'copy', '-an', '-avoid_negative_ts', 'make_zero', '-map_metadata', '-1', '-fflags', '+bitexact', '-movflags', '+faststart', silent], { cwd: ROOT });
  // The proof, frame for frame: each decoded frame of the trim against the frame of the With Prompt picture.
  const decoded = (file) => run('ffmpeg', ['-v', 'error', '-i', file, '-map', '0:v:0', '-f', 'framemd5', '-']).split('\n').filter((line) => line !== '' && !line.startsWith('#')).map((line) => line.split(',').pop().trim());
  const whole = decoded(source).slice(first);
  const trimmed = decoded(silent);
  const differing = trimmed.length === whole.length ? trimmed.reduce((sum, hash, i) => sum + (hash === whole[i] ? 0 : 1), 0) : null;
  const proof = { rule: 'every decoded frame of the trim is the frame of the With Prompt picture it came from (ffmpeg, framemd5)', withPromptFrames: Number(video.nb_read_packets), bodyStartsOnFrame: first, bodyFrames: whole.length, trimmedFrames: trimmed.length, differing };
  say(`trim: ${trimmed.length} frames copied from frame ${first} of ${relative(ROOT, source)} (${video.nb_read_packets} frames); ${differing === null ? `the With Prompt picture holds ${whole.length} from there` : `${differing} of ${whole.length} differ from the With Prompt picture's own`}`);
  if (differing !== 0) {
    rmSync(silent, { force: true });
    return { red: [differing === null ? `the trim holds ${trimmed.length} frames; the With Prompt picture holds ${whole.length} from frame ${first}` : `${differing} frames of the trim are not the With Prompt picture's own`], proof };
  }
  const joined = joinMusic(silent, made, 0, word);
  rmSync(silent, { force: true });
  return { red: joined.red, proof, joined };
}

if (flag('loop')) {
  await loop();
} else if (flag('cuts-only')) {
  try {
    finalCutsOnly();
  } catch (error) {
    say(`STOPPED: ${error.message}`);
    process.exitCode = 1;
  }
} else if (arg('mix')) {
  mix();
} else if (arg('without-prompt')) {
  withoutPrompt();
} else if (arg('sound')) {
  // The sound alone: nothing is built, opened or recorded.
  const file = resolve(ROOT, arg('sound'));
  const musicAt = Number(arg('music-at', '0'));
  if (!existsSync(file)) refuse(`--sound: ${arg('sound')} is not there.`);
  if (!existsSync(MUSIC)) refuse(`--sound: ${cut.music.file} is not on this machine, so there is no track to read the file beside.`);
  if (!Number.isFinite(musicAt) || musicAt < 0) refuse(`--music-at takes seconds, 0 or more; it was given \`${arg('music-at')}\`.`);
  try {
    const read = checkedQuiet(file, cut.frames / cut.fps, musicAt);
    say(`quiet: no gap of the mix in ${read.mix.length} quiet passage${read.mix.length === 1 ? '' : 's'}`);
  } catch (error) {
    say(`RED: ${error.message}`);
    process.exitCode = 1;
  }
} else if (flag('stop')) {
  stop();
} else if (flag('status')) {
  status();
} else if (flag('build-only')) {
  await buildFilm();
  console.log(`built: ${relative(ROOT, FILM_BUILD)}/film.html`);
} else if (flag('serve')) {
  const { createServer } = await import('vite');
  const server = await createServer(await filmViteConfig('serve'));
  await server.listen();
  const local = server.resolvedUrls?.local[0] ?? 'http://localhost:5173/';
  console.log(`the film page: ${local}film.html?mode=capture&size=desktop`);
} else if (flag('foreground')) {
  // A recording in this process leaves its pid too, so `--stop` ends every recording of the tool.
  const mine = !process.env.FILM_DETACHED && !stillsWanted;
  if (mine) {
    mkdirSync(PREVIEWS, { recursive: true });
    const running = recordingOf(pidFile());
    if (running !== null) refuse(`This recording is already running (process ${running}); \`npm run film -- --stop\` ends it.`);
    writeFileSync(pidFile(), `${process.pid}\n`);
  }
  try {
    await record();
  } catch (error) {
    if (error.turnOver) {
      say(`TURN OVER (--turn ${turnSeconds}): ${error.message}. Run the same command again to go on.`);
      process.exitCode = 4;
    } else {
      say(`STOPPED: ${error.message}`);
      if (!error.refused) say('Run the same command again to go on from the frames already recorded.');
      process.exitCode = 1;
    }
  }
  // A detached recording takes its pid file with it when it ends.
  if ((process.env.FILM_DETACHED || mine) && existsSync(pidFile()) && readFileSync(pidFile(), 'utf8').trim() === String(process.pid)) rmSync(pidFile(), { force: true });
} else {
  // Detached, with a log: the recording can outrun one step.
  mkdirSync(PREVIEWS, { recursive: true });
  const running = recordingOf(pidFile());
  if (running !== null) refuse(`This recording is already running (process ${running}); \`npm run film -- --stop\` ends it.`);
  const refused = stillsWanted || checkWanted ? null : notThisRun(framesBefore());
  if (refused) refuse(refused);
  const log = openSync(LOG, 'a');
  const child = spawn(process.execPath, [SELF, ...process.argv.slice(2), '--foreground'], {
    cwd: ROOT, detached: true, stdio: ['ignore', log, log], env: { ...process.env, FILM_DETACHED: '1' },
  });
  child.unref();
  writeFileSync(pidFile(), `${child.pid}\n`);
  console.log(`recording, detached (process ${child.pid})`);
  console.log(`log: ${relative(ROOT, LOG)}`);
  console.log(`how far: npm run film -- ${process.argv.slice(2).join(' ')} --status`);
  console.log(`it will write: ${relative(ROOT, OUT)}`);
}
