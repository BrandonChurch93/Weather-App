// npm run gate -- --phase 0   (or --phase 1)
// One pass or fail line for each line of a phase's gate (kit/08-BUILD-ORDER.md)
// that a script can check. A line only a person or the log can settle is
// printed as BY HAND and never counted as a pass. The script decides nothing.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, gatherFacts, loadSource, readJson, sha256 } from './lib/facts.mjs';
import { arg } from './lib/record.mjs';

const phase = Number(arg('phase', '0'));
const lines = [];
const say = (state, name, note = '') => {
  lines.push({ state, name, note });
  console.log(`${state.padEnd(7)} ${name}${note ? `: ${note}` : ''}`);
};
const run = (command, args) => spawnSync(command, args, { cwd: ROOT, encoding: 'utf8' });
const node = (...args) => run(process.execPath, args);
const progress = existsSync(join(ROOT, 'kit', 'PROGRESS.md')) ? readFileSync(join(ROOT, 'kit', 'PROGRESS.md'), 'utf8') : '';

if (phase !== 0 && phase !== 1) {
  console.error(`Only the gates of Phase 0 and Phase 1 are written so far. Asked for: ${phase}`);
  process.exit(2);
}
if (phase === 1) {
  await phaseOne();
  finish();
  process.exit(lines.some((line) => line.state === 'FAIL') ? 1 : 0);
}
const config = readJson('config/showcase.json');

// 1. A push succeeded.
{
  const head = run('git', ['rev-parse', 'HEAD']).stdout.trim();
  const remote = run('git', ['branch', '-r', '--contains', head]).stdout.trim();
  say(remote ? 'PASS' : 'FAIL', 'a push succeeded', remote ? `${head.slice(0, 7)} is on ${remote.split('\n')[0].trim()}` : `${head.slice(0, 7)} is on no remote branch`);
}

// 2. kit/shared/ copied with its commit.
{
  const there = existsSync(join(ROOT, 'kit', 'shared', 'HOUSE-RULES.md'));
  const logged = progress.split('\n').find((line) => /shared|studio-workflow/i.test(line) && /\b[0-9a-f]{40}\b/.test(line));
  say(there && logged ? 'PASS' : 'FAIL', 'kit/shared/ copied with its commit', there ? (logged ? logged.match(/\b[0-9a-f]{40}\b/)[0] : 'no commit found in kit/PROGRESS.md') : 'kit/shared/HOUSE-RULES.md is missing');
}

// 3. The manifest check green: every key exists, and every hash in the manifest matches its file.
{
  const base = join(ROOT, 'references', 'approved');
  const manifest = join(base, 'MANIFEST.sha256');
  if (!existsSync(manifest)) say('FAIL', 'the manifest check', 'references/approved/MANIFEST.sha256 is missing');
  else {
    const bad = [];
    const rows = readFileSync(manifest, 'utf8').split('\n').filter((line) => line.trim());
    for (const row of rows) {
      const [hash, ...rest] = row.trim().split(/\s+/);
      const file = join(base, rest.join(' ').replace(/^\*/, ''));
      if (!existsSync(file)) bad.push(`missing ${rest.join(' ')}`);
      else if (sha256(readFileSync(file)) !== hash) bad.push(`changed ${rest.join(' ')}`);
    }
    for (const key of config.keys) if (!existsSync(join(ROOT, key.file))) bad.push(`key ${key.id} has no file`);
    say(bad.length === 0 ? 'PASS' : 'FAIL', 'the manifest check', bad.length === 0 ? `${rows.length} hashes match, ${config.keys.length} keys exist` : bad.slice(0, 5).join('; '));
  }
}

// 4. The config loads and its failure cases fail.
{
  const { module: validator, close } = await loadSource('/src/core/config/validate.ts');
  const failures = validator.validateConfig(config, gatherFacts({ hashPictures: true }));
  await close();
  say(failures.length === 0 ? 'PASS' : 'FAIL', 'the config loads', failures.length === 0 ? 'every check that can be run today' : failures.slice(0, 3).join('; '));
  const cases = node('tools/test.mjs', 'config');
  const count = /Tests\s+.*?(\d+) passed/.exec(cases.stdout.replace(/\x1b\[[0-9;]*m/g, ''));
  say(cases.status === 0 ? 'PASS' : 'FAIL', 'the config\'s failure cases fail', cases.status === 0 ? `${count ? count[1] : 'all'} cases` : 'npm run test -- config failed');
}

// 5. The clock.
{
  const file = join(ROOT, 'kit', 'CLOCK.json');
  const clock = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
  say(clock && clock.lastTickAt ? 'BY HAND' : 'FAIL', '`npm run clock` ticks and survives a restart', clock && clock.lastTickAt ? `kit/CLOCK.json holds a tick at ${clock.lastTickAt}; the restart is proven by hand` : 'kit/CLOCK.json holds no tick');
}

// 6. The test scene draws on the three reference frames in capture, twice, with the same hashes.
{
  const build = node('tools/build.mjs');
  if (build.status !== 0) say('FAIL', 'npm run build', (build.stderr || build.stdout).trim().split('\n').slice(-3).join(' '));
  else {
    say('PASS', 'npm run build', build.stdout.trim().split('\n').find((line) => line.startsWith('dist:')) ?? '');
    const proof = node('tools/determinism.mjs');
    const result = existsSync(join(ROOT, 'out', 'work', 'determinism.json')) ? readJson('out/work/determinism.json') : null;
    const sizes = result ? Object.entries(result.sizes).map(([name, size]) => `${name} ${size.twiceSame && size.bAfterA.same ? 'same' : 'DIFFERENT'}`).join(', ') : 'no result';
    say(proof.status === 0 ? 'PASS' : 'FAIL', 'the test scene draws on the three reference frames in capture, twice, with the same hashes (npm run determinism)', sizes);
  }
}

// 7. The first recorded day, with its manifest.
{
  const base = join(ROOT, 'data', 'recorded');
  const days = existsSync(base) ? readdirSync(base).filter((id) => existsSync(join(base, id, 'manifest.json'))) : [];
  say(days.length > 0 ? 'PASS' : 'BY HAND', 'the first recorded day written with its manifest, or the reason logged', days.length > 0 ? days.join(', ') : 'no data/recorded/<id>/manifest.json; the reason must be in kit/PROGRESS.md');
}

// 8. The music's hash.
{
  const file = join(ROOT, config.music.file);
  if (existsSync(file)) {
    const same = sha256(readFileSync(file)) === config.music.sha256;
    say(same ? 'PASS' : 'FAIL', 'the music\'s hash checked', same ? 'matches music.sha256' : 'does not match music.sha256');
  } else say('BY HAND', 'the music\'s hash checked or the reason logged', 'the music file is not on this machine; the reason must be in kit/PROGRESS.md');
}

// The lines only the log can settle.
for (const name of [
  'records, delivery test and PSNR logged', 'deployed or reason logged', 'the wake-up `set`, or `not set:` with the reason',
  'the source record written', 'each of the job\'s limits written, or its measure logged under "Running jobs"',
  'the glass route chosen and logged',
]) say('BY HAND', name, 'read kit/PROGRESS.md');

finish();

// The count of stand-ins, one number (kit/05-ARCHITECTURE.md, Placeholders), and the gate's one summary line.
function finish() {
  const parts = existsSync(join(ROOT, 'parts', 'PARTS.json')) ? readJson('parts/PARTS.json').parts : [];
  const standIns = parts.filter((part) => part.state === 'stand-in');
  console.log(`stand-ins: ${standIns.length}${standIns.length ? ` (${standIns.map((part) => part.name).join(', ')})` : ''}`);
  const failed = lines.filter((line) => line.state === 'FAIL').length;
  const byHand = lines.filter((line) => line.state === 'BY HAND').length;
  console.log(`Phase ${phase} gate: ${lines.length - failed - byHand} pass, ${failed} fail, ${byHand} by hand`);
}

// Phase 1, The rough cut (kit/08-BUILD-ORDER.md): the seven parts of its gate line, in its order.
async function phaseOne() {
  const config = readJson('config/showcase.json');
  const clean = (text) => (text || '').replace(/\x1b\[[0-9;]*m/g, '');

  // 1 to 3. The cue sheet, linted afresh (nothing is written), and the cut list on disk counted by this script too.
  const cut = node('tools/cut.mjs', '--check');
  const lint = new Map();
  for (const row of clean(cut.stdout).split('\n')) {
    const m = /^(PASS|FAIL) ([a-z-]+): (.*)$/.exec(row);
    if (m) lint.set(m[2], { pass: m[1] === 'PASS', line: m[3] });
  }
  const listFile = join(ROOT, 'cut', 'CUTLIST.json');
  if (!existsSync(listFile)) say('FAIL', 'the cut list has no gap and no overlap', 'cut/CUTLIST.json is missing; run npm run cut');
  else {
    const list = readJson('cut/CUTLIST.json');
    const ofSheet = list.sources.cues_sha256 === sha256(readFileSync(join(ROOT, 'cut', 'cues.json')))
      && list.sources.map_sha256 === sha256(readFileSync(join(ROOT, 'cut', 'MAP.json')));
    const holes = [];
    let at = 0;
    for (const shot of list.shots) {
      if (shot.from_frame !== at) holes.push(`shot ${shot.shot} starts on frame ${shot.from_frame}, the one before ends on ${at - 1}`);
      at = shot.to_frame;
    }
    if (at !== list.frames) holes.push(`the shots end on frame ${at - 1}, the film on ${list.frames - 1}`);
    const tool = lint.get('no-gap-no-overlap');
    const pass = ofSheet && holes.length === 0 && tool && tool.pass;
    say(pass ? 'PASS' : 'FAIL', 'the cut list has no gap and no overlap',
      !ofSheet ? 'cut/CUTLIST.json is not of cut/cues.json and cut/MAP.json as they stand; run npm run cut'
        : holes.length ? holes.slice(0, 3).join('; ') : `${list.shots.length} shots cover frames 0 to ${list.frames - 1} once each, by this script's count and by the tool's`);
  }
  const failedLint = [...lint].filter(([, v]) => !v.pass).map(([k]) => k);
  say(cut.status === 0 && lint.size > 0 && failedLint.length === 0 ? 'PASS' : 'FAIL', '`npm run cut` stops on no cue',
    cut.status === 0 ? `${lint.size} lint lines pass` : `exit ${cut.status}${failedLint.length ? `: ${failedLint.join(', ')}` : ''}`);
  {
    const names = lint.get('fixed-cues');
    const hits = lint.get('fixed-on-hit');
    say(names && names.pass && hits && hits.pass ? 'PASS' : 'FAIL', 'every cue marked `fixed` lands on the frame of its hit or the frame before',
      hits ? hits.line : 'the lint line fixed-on-hit was not printed');
  }

  // 4. Preview 01: frames = length times rate. The file is never committed, so it is read where the build keeps it.
  {
    const dir = join(ROOT, 'out', 'work', 'in', 'preview01');
    const file = existsSync(dir) ? readdirSync(dir).find((name) => /^Weather App - Preview 01 - .*\.mp4$/.test(name)) : null;
    if (!file) say('BY HAND', 'the frame count of Preview 01 equals its length times its rate', 'the file is not on this machine (out/work/in/preview01/); read the count in kit/PROGRESS.md');
    else {
      const probe = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=nb_read_frames,r_frame_rate', '-of', 'default=nw=1', join(dir, file)]);
      const frames = Number((/nb_read_frames=(\d+)/.exec(probe.stdout) || [])[1]);
      const rate = /r_frame_rate=(\d+)\/(\d+)/.exec(probe.stdout);
      const fps = rate ? Number(rate[1]) / Number(rate[2]) : NaN;
      const want = config.film.seconds !== undefined ? config.film.seconds * fps : NaN;
      const list = existsSync(listFile) ? readJson('cut/CUTLIST.json') : null;
      const seconds = list ? list.seconds : NaN;
      const expect = Number.isFinite(want) ? want : seconds * fps;
      say(frames === expect ? 'PASS' : 'FAIL', 'the frame count of Preview 01 equals its length times its rate', `${frames} frames; ${Number.isFinite(want) ? config.film.seconds : seconds} s at ${fps} frames a second is ${expect}`);
    }
  }

  // 5. Every address opens on the three reference frames (the built app, in a browser).
  {
    const build = node('tools/build.mjs');
    if (build.status !== 0) say('FAIL', 'every address opens on the three reference frames', 'npm run build failed');
    else {
      const walk = node('tests/every-address.mjs');
      const tail = clean(walk.stdout).trim().split('\n').slice(-1)[0] || '';
      say(walk.status === 0 ? 'PASS' : 'FAIL', 'every address opens on the three reference frames (node tests/every-address.mjs)', tail.slice(0, 200));
    }
  }

  // 6. SCREENS section 7, Numbers that must agree. The script runs the test files that hold its lines; which of the
  // forty lines has a test on which day is a table only the log can settle, so the line is never a pass by this script.
  {
    const base = join(ROOT, 'data', 'recorded');
    const days = existsSync(base) ? readdirSync(base).filter((id) => existsSync(join(base, id, 'manifest.json'))) : [];
    const tests = node('tools/test.mjs', 'values', 'screens-now', 'screens-reading', 'recorded-days', 'showcase');
    const count = /Tests\s+.*?(\d+) passed/.exec(clean(tests.stdout));
    say(tests.status === 0 ? 'BY HAND' : 'FAIL', 'the tests of SCREENS 7, Numbers that must agree, green on the showcase day and on each recorded day that exists',
      tests.status === 0 ? `the files that hold them pass (${count ? count[1] : 'all'} tests; recorded days here: ${days.join(', ') || 'none'}); the table of the forty lines against their tests is read in kit/PROGRESS.md` : 'npm run test -- values screens-now screens-reading recorded-days showcase failed');
  }

  // 7. The lines only the log can settle.
  for (const name of ['the rough cut is on the review page', 'a status was delivered with Preview 01',
    'the street\'s proof shot made, or the fallback of kit/spec/FILM.md named', 'the unit sheets of `rainbow`, `interface` and `stage` written',
    'a recorded day still owed is logged under "Running jobs" with the day it is due']) say('BY HAND', name, 'read kit/PROGRESS.md');
}
process.exit(failed > 0 ? 1 : 0);
