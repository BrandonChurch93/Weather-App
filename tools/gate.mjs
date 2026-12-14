// npm run gate -- --phase 0   (or --phase 1, or --phase 2 [--long] [--no-lock] [--base <ref>])
// npm run gate -- --phase 2 --owed [--base <ref>]   what this head's changed paths owe (tools/lib/owed.mjs); nothing is run
// npm run gate -- --phase 2 --owed --run [--no-lock] [--base <ref>]   the owed scripts alone, on the build that stands, by the whole gate's own lines
// One pass or fail line for each line of a phase's gate (kit/08-BUILD-ORDER.md)
// that a script can check. A line only a person or the log can settle is
// printed as BY HAND and never counted as a pass. The script decides nothing.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT, gatherFacts, loadSource, readJson, sha256 } from './lib/facts.mjs';
import { arg, flag } from './lib/record.mjs';
import { ADDRESS_PARTS, addressPartKept, addressPartText, addressPartsLine } from './lib/address-parts.mjs';
import { HELD_LAYOUTS, heldArgs, heldKept, heldLayoutLine } from './lib/held-layouts.mjs';
import { MOVE_PARTS, movePartKept, movePartText, movePartsLine } from './lib/move-parts.mjs';
import { roundLine } from './lib/rounds.mjs';
import { GATE_BASE_REF, gateCountLine, owedGateLines, owedLine, owedNow } from './lib/owed.mjs';

const phase = Number(arg('phase', '0'));
const lines = [];
const say = (state, name, note = '') => {
  lines.push({ state, name, note });
  console.log(`${state.padEnd(7)} ${name}${note ? `: ${note}` : ''}`);
};
const run = (command, args) => spawnSync(command, args, { cwd: ROOT, encoding: 'utf8' });
const node = (...args) => run(process.execPath, args);
const progress = existsSync(join(ROOT, 'kit', 'PROGRESS.md')) ? readFileSync(join(ROOT, 'kit', 'PROGRESS.md'), 'utf8') : '';

if (phase !== 0 && phase !== 1 && phase !== 2) {
  console.error(`Only the gates of Phase 0, Phase 1 and Phase 2 are written so far. Asked for: ${phase}`);
  process.exit(2);
}
if (phase === 2 && flag('owed') && !flag('run')) {
  for (const line of owedNow(ROOT, arg('base', GATE_BASE_REF))) console.log(owedLine(line));
  process.exit(0);
}
if (phase === 2) {
  await phaseTwo();
  finish();
  process.exit(lines.some((line) => line.state === 'FAIL') ? 1 : 0);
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
  // A part not made (the state `not-made`: a thing of the approved pictures no file makes yet) is no stand-in: it is counted apart, on the same line.
  const notMade = parts.filter((part) => part.state === 'not-made');
  console.log(`stand-ins: ${standIns.length}${standIns.length ? ` (${standIns.map((part) => part.name).join(', ')})` : ''}; not made: ${notMade.length}${notMade.length ? ` (${notMade.map((part) => part.name).join(', ')})` : ''}`);
  // A script not owed by the head's paths (NOT OWED) is no pass: it is counted apart (tools/lib/owed.mjs).
  console.log(gateCountLine(phase, lines));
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
// Phase 2, Engine and blockout (kit/08-BUILD-ORDER.md): the seven parts of its gate line, in its order.
// `--long` adds the long forms (every address over the world, and the pixel proof of a move).
// Every line that runs a command (a test file, the build, a browser) is run alone under the machine's one lock
// (/tmp/heavy.lock, kit/agents/RULES.md), so do not run this gate under that lock yourself; `--no-lock` is for a
// caller that holds it. A line's seconds are counted from when the lock was had; the wait for it is printed apart.
async function phaseTwo() {
  const config = readJson('config/showcase.json');
  const clean = (text) => (text || '').replace(/\x1b\[[0-9;]*m/g, '');
  const long = flag('long');
  const locked = !flag('no-lock') && run('flock', ['--version']).status === 0;
  // tools/lib/held.mjs, run behind the lock, writes the instant the lock was had and then runs the script.
  const heavy = (...args) => {
    if (!locked) return { ...node(...args), hadLockAt: null };
    const stamp = join(tmpdir(), `gate-held-${process.pid}.txt`);
    rmSync(stamp, { force: true });
    const out = run('flock', ['/tmp/heavy.lock', process.execPath, 'tools/lib/held.mjs', stamp, ...args]);
    const hadLockAt = existsSync(stamp) ? Number(readFileSync(stamp, 'utf8')) : null;
    rmSync(stamp, { force: true });
    return { ...out, hadLockAt };
  };
  // A command with the seconds it took, for the line's note: the time is a measurement, never a pass or a fail.
  // The seconds run from when the lock was had; a wait for the lock of a second or more is printed apart.
  const timed = (call) => {
    const began = Date.now();
    const out = call();
    const ended = Date.now();
    const from = Number.isFinite(out.hadLockAt) && out.hadLockAt >= began ? out.hadLockAt : began;
    const waited = Math.round((from - began) / 1000);
    return { ...out, status: out.status, text: clean(`${out.stdout || ''}`), seconds: `${Math.round((ended - from) / 1000)} s${waited >= 1 ? ` (and ${waited} s before it, waiting for the lock)` : ''}` };
  };
  const lastLine = (text) => (text.trim().split('\n').slice(-1)[0] || '').slice(0, 200);
  const passed = (text) => (/Tests\s+.*?(\d+) passed/.exec(text) || [])[1];
  const there = (file) => existsSync(join(ROOT, file));
  // The scripts owed by the head's changed paths (tools/lib/owed.mjs), by one maker for the whole gate and for this door.
  const owedLines = (isBuilt, noBuild) => owedGateLines(owedNow(ROOT, arg('base', GATE_BASE_REF)), { there, built: isBuilt, noBuild, run: (file) => timed(() => heavy(file)), lastLine });
  // `--owed --run`: the owed scripts alone, on the build that stands (nothing is built here), and the count line.
  if (flag('owed')) {
    for (const line of owedLines(there('dist/index.html'), 'dist/ is not built (npm run build)')) say(...line);
    return;
  }

  // 1. The five tests of kit/spec/MOTION.md 12.15, each by its own file, so each has its own line.
  for (const name of ['level-horizon', 'framing', 'rigid-glass', 'heading', 'comfort']) {
    const file = `tests/camera-${name}.test.ts`;
    if (!there(file)) {
      say('FAIL', `the test \`${name}\` green on the three reference frames`, `${file} is not on this tree`);
      continue;
    }
    const test = timed(() => heavy('tools/test.mjs', `camera-${name}`));
    say(test.status === 0 ? 'PASS' : 'FAIL', `the test \`${name}\` green on the three reference frames (npm run test -- camera-${name})`,
      test.status === 0 ? `${passed(test.text) ?? 'all'} tests, ${test.seconds}` : `exit ${test.status}, ${test.seconds}`);
  }

  // 2. `npm run determinism` green, on a build made now.
  const build = timed(() => heavy('tools/build.mjs'));
  if (build.status !== 0) say('FAIL', 'npm run build', (build.stderr || build.stdout || '').trim().split('\n').slice(-3).join(' '));
  else say('PASS', 'npm run build', `${build.text.trim().split('\n').find((line) => line.startsWith('dist:')) ?? ''}, ${build.seconds}`);
  const built = build.status === 0;
  {
    const proof = built ? timed(() => heavy('tools/determinism.mjs')) : null;
    const result = proof && there('out/work/determinism.json') ? readJson('out/work/determinism.json') : null;
    const sizes = result ? Object.entries(result.sizes).map(([name, size]) => `${name} ${size.twiceSame && size.bAfterA.same ? 'same' : 'DIFFERENT'}`).join(', ') : 'no result';
    say(proof && proof.status === 0 ? 'PASS' : 'FAIL', '`npm run determinism` green', proof ? `${sizes}, ${proof.seconds}` : 'not run: npm run build failed');
  }

  // 3. Every address. What tests/every-address.mjs proves: the 16 screens and the Sources page open on the three
  // reference frames in capture with no console error, page error or outside call, with their shared controls and
  // touch targets. What it does not: by default it opens `diag=interface`, where no world is built or drawn, so it
  // says nothing of the weather; it opens no `?kind=` but the showcase kind; it plays no move.
  {
    const walk = built ? timed(() => heavy('tests/every-address.mjs')) : null;
    say(walk && walk.status === 0 ? 'PASS' : 'FAIL', 'every address opens on the three reference frames, the interface alone: no world is drawn, so no weather is proven by this line (node tests/every-address.mjs)',
      walk ? `${lastLine(walk.text)}, ${walk.seconds}` : 'not run: npm run build failed');
    if (long) {
      // Over the world the file runs in its parts, one after another, each a hold of its own under the part's own
      // limit (the file's, tools/lib/address-parts.mjs) and each kept whole in out/work/gate/ as soon as it ends: on
      // Dec 10 the whole no longer ended in one hold (the lead's ruling of 7:55 PM MT). The line is green only where
      // every part ended 0 with its count line and the parts' addresses are the whole list's in sum.
      const what = `every address opens over the world, one frame each, in ${ADDRESS_PARTS.length} parts (node tests/every-address.mjs --world --part ${ADDRESS_PARTS.map((part) => part.name).join(' | ')})`;
      if (!built) say('FAIL', what, 'not run: npm run build failed');
      else {
        const runs = ADDRESS_PARTS.map((part) => {
          rmSync(join(ROOT, addressPartKept(part.name)), { force: true });
          const one = timed(() => heavy('tests/every-address.mjs', '--world', '--part', part.name));
          mkdirSync(join(ROOT, 'out', 'work', 'gate'), { recursive: true });
          writeFileSync(join(ROOT, addressPartKept(part.name)), addressPartText(one.text, clean(one.stderr)));
          return { part: part.name, ...one };
        });
        const line = addressPartsLine(runs);
        say(line.pass ? 'PASS' : 'FAIL', what, line.note);
      }
    }
  }

  // 4. Every one of the 25 kinds by `?kind=` and every move of section 9, without a stop in the weather (law M11).
  // In Node, through the real staging and no browser: the nine test files of the moves.
  {
    const names = ['motion-every', 'motion-stage', 'motion-events', 'motion-opening', 'motion-sizes', 'motion-hand', 'motion-touch', 'motion-map-hand', 'motion-layout'];
    const missing = names.filter((name) => !there(`tests/${name}.test.ts`));
    if (missing.length > 0) say('FAIL', 'every kind by `?kind=`, every route and every move staged without a stop in the weather, in Node', `not on this tree: ${missing.map((name) => `tests/${name}.test.ts`).join(', ')}`);
    else {
      const tests = timed(() => heavy('tools/test.mjs', ...names));
      const every = there('out/work/motion/every.json') ? readJson('out/work/motion/every.json') : null;
      const list = (value) => (Array.isArray(value) ? `${value.length}${value.length ? ` (${value.join(', ')})` : ''}` : 'not written');
      const owed = every ? `; kinds on the fallback scene, not their own: ${list(every.kindsOnTheFallbackScene)}; routes staged as Now, not their own: ${list(every.routesStagedAsNow)}` : '; out/work/motion/every.json was not written';
      say(tests.status === 0 ? 'PASS' : 'FAIL', `every kind by \`?kind=\`, every route and every move staged without a stop in the weather, in Node and no browser (npm run test -- ${names.join(' ')})`,
        tests.status === 0 ? `${passed(tests.text) ?? 'all'} tests, ${tests.seconds}${owed}` : `exit ${tests.status}, ${tests.seconds}`);
    }
  }
  // In a browser, on the built app: the keeper's list, each a script that opens one browser, one at a time.
  // The first of them by layout, three lines, each under the file's own limit and each with its own exit code and
  // count line: on this machine the file with no switch does not end inside its limit (tools/lib/held-layouts.mjs).
  for (const layout of HELD_LAYOUTS) {
    const file = 'tests/motion-held.mjs';
    const what = `the weather held and let go, on ${layout} (node ${heldArgs(layout).join(' ')})`;
    if (!there(file)) say('FAIL', what, `${file} is not on this tree`);
    else if (!built) say('FAIL', what, 'not run: npm run build failed');
    else {
      const kept = heldKept(layout);
      // The file's record of an earlier run is not taken for this one's: a run the limit ends writes none.
      for (const stale of ['out/work/motion/held.json', kept.record]) rmSync(join(ROOT, stale), { force: true });
      const one = timed(() => heavy(...heldArgs(layout)));
      mkdirSync(join(ROOT, 'out', 'work', 'gate'), { recursive: true });
      writeFileSync(join(ROOT, kept.log), one.text);
      if (there('out/work/motion/held.json')) copyFileSync(join(ROOT, 'out/work/motion/held.json'), join(ROOT, kept.record));
      const line = heldLayoutLine(layout, one);
      say(line.pass ? 'PASS' : 'FAIL', what, line.note);
    }
  }
  const live = [
    ['tests/live-move.mjs', 'the live path of a move: a tap and a link, to the arrived picture'],
    ['tests/motion-opening-live.mjs', 'the opening, live'], ['tests/motion-touch-live.mjs', 'the touches, live'],
    ['tests/motion-live.mjs', 'the hours dragged, let go and back to NOW, and the Map\'s time bar, twice the same'],
    ['tests/motion-map-live.mjs', 'the Map, live'], ['tests/motion-reduced-live.mjs', 'reduced motion, live'],
  ];
  for (const [file, what] of live) {
    if (!there(file)) say('FAIL', `${what} (node ${file})`, `${file} is not on this tree`);
    else if (!built) say('FAIL', `${what} (node ${file})`, 'not run: npm run build failed');
    else {
      const one = timed(() => heavy(file));
      say(one.status === 0 ? 'PASS' : 'FAIL', `${what} (node ${file})`, `${one.status === 0 ? '' : `exit ${one.status}: `}${lastLine(one.text)}, ${one.seconds}`);
    }
  }
  // The live scripts owed only where the head's changed paths touch what they prove (tools/lib/owed.mjs): the line says the
  // base and the count of changed paths; one not owed is printed NOT OWED with its reason; where the paths tell nothing it is run.
  for (const line of owedLines(built, 'npm run build failed')) say(...line);
  // The long form: tests/motion-move.mjs in its three parts, part 1, part 2, then part 3, each under the file's own limit; all
  // must end 0. The line quotes each part's own count line and their sum, and a red part's FAIL lines whole; the whole
  // of what each part printed is kept in out/work/gate/motion-move-part-N.log (tools/lib/move-parts.mjs).
  if (!long) say('BY HAND', 'the pixel proof of a move', 'not run: `node tests/motion-move.mjs --part 1`, `--part 2` and `--part 3` are the long form, run by `--long`');
  else {
    const file = 'tests/motion-move.mjs';
    const what = `the pixel proof of a move, the long form in its three parts (node ${file} --part 1, then --part 2, then --part 3)`;
    if (!there(file)) say('FAIL', what, `${file} is not on this tree`);
    else if (!built) say('FAIL', what, 'not run: npm run build failed');
    else {
      // Each part's whole output is kept as soon as the part ends, before the next begins: a red part's lines are not lost with the run.
      const runs = MOVE_PARTS.map((part) => {
        rmSync(join(ROOT, movePartKept(part)), { force: true });
        const one = timed(() => heavy(file, '--part', part));
        mkdirSync(join(ROOT, 'out', 'work', 'gate'), { recursive: true });
        writeFileSync(join(ROOT, movePartKept(part)), movePartText(one.text, clean(one.stderr)));
        return { part, ...one };
      });
      const line = movePartsLine(runs);
      say(line.pass ? 'PASS' : 'FAIL', what, line.note);
    }
  }
  // Every kind in a browser, over the world: tests/no-magenta.mjs draws every kind of config/showcase.json on Now, on
  // the built app, and fails on a not-a-number in the last pass, a page error or a call outside. What it does not
  // prove is in the line's note, so that no reader takes it for more.
  {
    const file = 'tests/no-magenta.mjs';
    const all = Object.keys(config.kinds).length;
    const name = `every one of the ${all} kinds drawn over the world on Now, in a browser (node ${file})`;
    if (!there(file)) say('FAIL', name, `${file} is not on this tree`);
    else if (!built) say('FAIL', name, 'not run: npm run build failed');
    else {
      const one = timed(() => heavy(file));
      const told = /no-magenta: (\d+) kinds at (\S+), frame (\d+): (\d+) with a not-a-number, proof (\S+),/.exec(one.text);
      const pass = one.status === 0 && told && Number(told[1]) === all && Number(told[4]) === 0 && told[5] === 'holds';
      say(pass ? 'PASS' : 'FAIL', name, `${one.status === 0 ? '' : `exit ${one.status}: `}${lastLine(one.text)}, ${one.seconds}${told && Number(told[1]) !== all ? `; ${told[1]} kinds drawn, ${all} are in the config` : ''}`
        + '; proven: each kind, set by its address `/?kind=` on one page at one small size, draws with no not-a-number, no page error and no call outside'
        + '; not proven here: the three reference frames, a fresh page opened at each `?kind=`, the console\'s errors, and that each kind shows its own weather (looked at by hand: `npm run kinds-sheet`, out/looks/kinds/)');
    }
  }

  // 5. The floor round "R4 blockout" logged: the round's record, a line under the heading `## Rounds` of the log
  // that begins `- R4 blockout`, not the first line that holds the name; what it says is read by a person.
  {
    const named = roundLine(progress, 'R4 blockout');
    say(named ? 'BY HAND' : 'FAIL', 'the floor round "R4 blockout" is logged', named ? `kit/PROGRESS.md, Rounds, holds its record; read it: ${named.trim().slice(0, 160)}` : 'kit/PROGRESS.md holds no line beginning "- R4 blockout" under the heading "## Rounds"');
  }

  // 6. The blockout plays from the deployed address: only a person, signed in, can see that.
  {
    const host = config.host.public ?? config.host.whileBuilding;
    say(host ? 'BY HAND' : 'FAIL', 'the blockout plays from the deployed address', host
      ? `open ${host} (${config.host.public ? 'host.public' : 'host.whileBuilding, signed in'}), walk Now, Map and Places on the stand-ins, and see the weather keep moving through each move`
      : 'the config holds no host');
  }

  // 7. Every part registered: every stand-in flagged in code is in parts/PARTS.json and the reverse, and each row's file is there.
  {
    const parts = there('parts/PARTS.json') ? readJson('parts/PARTS.json').parts : [];
    // A part not made has no file (tests/stand-ins.test.ts holds it to none): the made rows alone are asked for theirs.
    const noFile = parts.filter((part) => part.state !== 'not-made' && (!part.file || !there(part.file))).map((part) => part.name);
    const test = there('tests/stand-ins.test.ts') ? timed(() => heavy('tools/test.mjs', 'stand-ins')) : null;
    const units = new Set(parts.map((part) => part.unit));
    const none = config.units.map((unit) => unit.id).filter((id) => !units.has(id));
    const pass = parts.length > 0 && noFile.length === 0 && test && test.status === 0;
    say(pass ? 'PASS' : 'FAIL', 'every part registered (parts/PARTS.json; npm run test -- stand-ins)',
      parts.length === 0 ? 'parts/PARTS.json holds no part' : noFile.length ? `rows whose file is not there: ${noFile.slice(0, 5).join(', ')}` : !test ? 'tests/stand-ins.test.ts is not on this tree' : test.status !== 0 ? `npm run test -- stand-ins failed, ${test.seconds}`
        : `${parts.length} parts, ${parts.filter((part) => part.state === 'stand-in').length} stand-ins, ${parts.filter((part) => part.state === 'not-made').length} not made; ${config.units.length - none.length} of ${config.units.length} units have a row${none.length ? ` (none for: ${none.join(', ')}; whether each shares its parts is read by hand)` : ''}`);
  }

  // 8. The judged list written: every unit's four stills have their frames and its clip its length (`units` of the config).
  {
    const whole = (n) => Number.isInteger(n) && n >= 0;
    const owed = config.units.filter((unit) => !(Array.isArray(unit.stills) && unit.stills.length > 0 && unit.stills.every((still) => whole(still.frame)) && unit.clip && whole(unit.clip.frames) && unit.clip.frames > 0)).map((unit) => unit.id);
    say(owed.length === 0 ? 'PASS' : 'FAIL', 'the judged list is written',
      owed.length === 0 ? `${config.units.length} units, each still with its frame and each clip with its length` : `${config.units.length - owed.length} of ${config.units.length} units have a frame for every still and a length for the clip; owed: ${owed.slice(0, 6).join(', ')}${owed.length > 6 ? `, and ${owed.length - 6} more` : ''}`);
  }
}
process.exit(lines.some((line) => line.state === 'FAIL') ? 1 : 0);
