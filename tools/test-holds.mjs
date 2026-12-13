// npm run test:holds                      the whole tests, in holds of the heavy lock (kit/FAULTS.md row 461)
// npm run test:holds -- --list            the units and what the table says of each; runs nothing
// npm run test:holds -- --fresh           forgets the records of this tree first
// npm run test:holds -- --units <file> --tests <folder> --work <folder> --no-lock    the tool's own test's seams
// npm run test:holds -- --units <file>    A HANDED TABLE: a PART of the tests by its maker's word (row 501). A test
//                                         file the tree's own table (tools/test-units.txt) names and the handed table
//                                         does not is LEFT OUT: named in one line, NOT RUN, and no red. A file NEITHER
//                                         table names is still run in a unit made for it. The last line says it was a part.
//
// `npm run test` holds the heavy lock for as long as every test takes. This runs the same files in UNITS
// (tools/test-units.txt, tools/lib/test-units.mjs), taking the lock for one HOLD at a time, about 163 s, and
// giving it back between holds, so a seat that waits goes in between. DO NOT run it under the lock yourself: it
// takes the lock (/tmp/heavy.lock, kit/agents/RULES.md) for each hold.
//
// A UNIT OF ITS OWN (the table's `own:<seconds>`) has a hold to itself with the limit the table names, and that
// hold is LONGER than the others. The run says so before its first hold. The table names NONE today: its one such
// unit, tests/twice-same.test.ts at 300 s (row 461), is cut into three files that each begin a hold and end in it
// (the lead's row of Dec 12, 2026, 5:28 PM MT).
//
// NO RETRY: a unit that ended red, or ran out of a whole hold or of its own limit, is recorded and never run again
// by this tool on this tree. Only a unit cut by a hold's end when it began with less than a whole hold is run once
// more, at the start of a hold; the log names it.
// RESUMABLE: each unit's record (out/work/test-holds/done/<id>.json) is kept by the tree's head and the unit's own
// line; a run that is stopped (a file named `stop` in the work folder, read between holds) goes on where it was.
// THE WHOLE OUTPUT of each unit is kept as it runs: out/work/test-holds/logs/<id>.log. The log of the holds:
// out/work/test-holds/holds.log, each line printed here too.
// The plain tests that need the built app get one build, in the first hold that runs one of them (tools/build.mjs;
// the word of tools/lib/test-build.mjs is handed on only when that build ended 0); a build that fails is red, and
// the units that need it are recorded NOT RUN for want of it.
//
// Exit 0: every unit ended 0 and every test file of the tree is in a unit. Exit 1: a unit is red or ran out, the
// build failed, or test files are in no unit (they were NOT RUN). Exit 2: the table does not read. Exit 3: units
// are left not run (stopped, or a hold ran nothing).
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { ROOT, sha256 } from './lib/facts.mjs';
import { WORK, arg, flag } from './lib/record.mjs';
import { TEST_BUILT_WORD, filesThatBuild } from './lib/test-build.mjs';
import { HOLD_SECONDS, againstTree, countLine, countsOf, holdPlan, leftOutByHanded, mayBegin, outcomeOf, parseUnits, unnamedUnits } from './lib/test-units.mjs';

const LOCK = '/tmp/heavy.lock';
const OWN_TABLE = resolve(ROOT, 'tools/test-units.txt');
const table = resolve(ROOT, arg('units') ?? 'tools/test-units.txt');
const testsFolder = resolve(ROOT, arg('tests') ?? 'tests');
const work = resolve(ROOT, arg('work') ?? join(WORK, 'test-holds'));
const holdSeconds = Number(process.env.TEST_HOLD_SECONDS ?? HOLD_SECONDS);
const log = join(work, 'holds.log');
const clock = () => new Date().toLocaleTimeString('en-GB', { timeZone: 'America/Boise', hour12: false });
const git = (...args) => { try { return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
const head = git('rev-parse', 'HEAD') || 'no head';
const statusLines = () => git('status', '--porcelain').split('\n').filter(Boolean).length;
const say = (line) => { appendFileSync(log, `${line}\n`); console.log(line); };

if (!existsSync(table)) { console.error(`test-holds: no table at ${relative(ROOT, table)}`); process.exit(2); }
const { units, problems } = parseUnits(readFileSync(table, 'utf8'));
if (problems.length > 0) {
  for (const line of problems) console.error(`test-holds: ${relative(ROOT, table)}, ${line}`);
  process.exit(2);
}
const treeFiles = readdirSync(testsFolder).filter((name) => /\.test\.(ts|mjs)$/.test(name)).sort().map((name) => relative(ROOT, join(testsFolder, name)));
// A test file the table does not name yet is RUN, in a unit made for it (unnamedUnits), and named each time.
// A HANDED TABLE (`--units` with a file other than the tree's own) is a part of the tests: what the tree's own table
// names and the handed one does not is left out by the handed table's maker, and is not run (row 501: a table of the
// plain units alone ran 26 typed units, 8 min 10 s of holds nobody asked for).
const { unlisted: notInTable, missing } = againstTree(units, treeFiles);
const ownUnits = table !== OWN_TABLE && existsSync(OWN_TABLE) ? parseUnits(readFileSync(OWN_TABLE, 'utf8')).units : [];
const { leftOut, unnamed } = leftOutByHanded(notInTable, ownUnits);
const leftOutWords = leftOut.length === 0 ? '' : `LEFT OUT by the handed table ${relative(ROOT, table)}, NOT RUN: ${leftOut.length} test file${leftOut.length === 1 ? '' : 's'} that ${relative(ROOT, OWN_TABLE)} names; this is a PART of the tests, not the whole set`;
const made = unnamedUnits(unnamed, new Set(units.map((unit) => unit.id)));
units.push(...made);
const unlisted = unnamed.filter((file) => !made.some((unit) => unit.files.includes(file)));
const madeWords = made.length === 0 ? '' : ` (${made.length} unit${made.length === 1 ? '' : 's'} made for ${unnamed.length - unlisted.length} file${unnamed.length - unlisted.length === 1 ? '' : 's'} the table does not name yet: ${made.map((unit) => `${unit.id}: ${unit.files.join(' ')}`).join('; ')})`;

if (flag('list')) {
  for (const unit of units) console.log(`${unit.id}: ${unit.kind}, ${unit.own !== null ? `a hold of its own, limit ${unit.own} s` : unit.first ? 'begins a hold' : `begins with ${unit.floor} s of a hold left`}, ${unit.files.length} file${unit.files.length === 1 ? '' : 's'}`);
  console.log(`test-holds: ${units.length} units of ${units.reduce((sum, unit) => sum + unit.files.length, 0)} files${madeWords}; ${unlisted.length} test files of the tree in no unit${unlisted.length > 0 ? ` (${unlisted.join(', ')})` : ''}; ${missing.length} files of the table the tree does not hold${missing.length > 0 ? ` (${missing.join(', ')})` : ''}`);
  if (leftOutWords) console.log(`  ${leftOutWords}`);
  process.exit(unlisted.length > 0 || missing.length > 0 ? 1 : 0);
}

mkdirSync(join(work, 'done'), { recursive: true });
mkdirSync(join(work, 'logs'), { recursive: true });
mkdirSync(join(work, 'again'), { recursive: true });
const keyOf = (unit) => sha256(JSON.stringify({ head, unit: unit.line }));
const recordOf = (unit) => {
  const file = join(work, 'done', `${unit.id}.json`);
  if (!existsSync(file)) return null;
  const record = JSON.parse(readFileSync(file, 'utf8'));
  return record.key === keyOf(unit) ? record : null;
};
const results = () => new Map(units.map((unit) => [unit.id, recordOf(unit)]).filter(([, record]) => record));
const againOf = () => new Set(units.filter((unit) => existsSync(join(work, 'again', unit.id))).map((unit) => unit.id));
const keep = (unit, record) => writeFileSync(join(work, 'done', `${unit.id}.json`), `${JSON.stringify({ key: keyOf(unit), id: unit.id, head, ...record }, null, 2)}\n`);

/**
 * A command run as the leader of its own group of processes, so that when its seconds run out the whole group is
 * ended (a test runner's workers with it) and nothing of a unit runs on after its hold, outside the lock.
 * Resolves `{ status, timedOut }`. Only this tool's own children are ever signalled.
 */
function runFor(command, seconds, env, out) {
  return new Promise((done) => {
    const child = spawn(process.execPath, command, { cwd: ROOT, env, stdio: ['ignore', out, out], detached: true });
    let timedOut = false;
    const end = (signal) => { try { process.kill(-child.pid, signal); } catch { /* the group has ended */ } };
    const limit = setTimeout(() => { timedOut = true; end('SIGTERM'); setTimeout(() => end('SIGKILL'), 3000).unref(); }, Math.max(1, Math.round(seconds * 1000)));
    child.on('error', () => { clearTimeout(limit); done({ status: 127, timedOut: false }); });
    child.on('exit', (status) => { clearTimeout(limit); if (timedOut) end('SIGKILL'); done({ status, timedOut }); });
  });
}

/** One unit's one run, its whole output kept as it runs; `seconds` is what it is given. */
async function runUnit(unit, seconds, { own = false, beganHold = false, built = false } = {}) {
  const out = openSync(join(work, 'logs', `${unit.id}.log`), 'w');
  const began = Date.now();
  const env = { ...process.env };
  delete env[TEST_BUILT_WORD];
  // A unit is a run of its own even where this tool is itself run inside a test: node's word to a child of its test runner is not handed on.
  delete env.NODE_TEST_CONTEXT;
  if (built) env[TEST_BUILT_WORD] = '1';
  const command = unit.kind === 'typed' ? [join(ROOT, 'node_modules', 'vitest', 'vitest.mjs'), 'run', ...unit.files] : ['--test', ...unit.files];
  const done = await runFor(command, seconds, env, out);
  closeSync(out);
  const took = (Date.now() - began) / 1000;
  const { timedOut } = done;
  const outcome = outcomeOf({ timedOut, hadSeconds: seconds, own, beganHold });
  const counts = countsOf(unit.kind, readFileSync(join(work, 'logs', `${unit.id}.log`), 'utf8'));
  rmSync(join(work, 'again', unit.id), { force: true });
  if (outcome === 'cut') {
    writeFileSync(join(work, 'again', unit.id), '');
    say(`  CUT ${unit.id} by the hold's end after ${took.toFixed(0)} s (it had ${seconds.toFixed(0)} s, less than a whole hold): not a red; once more at the start of a hold`);
    return;
  }
  keep(unit, { outcome, exit: timedOut ? null : done.status, seconds: took, hadSeconds: seconds, files: unit.files.length, counts, at: clock() });
  say(outcome === 'ran out'
    ? `  UNIT ${unit.id} RAN OUT of ${own ? `its own hold's named limit of ${seconds.toFixed(0)} s` : `a whole hold (${seconds.toFixed(0)} s)`}, ${unit.files.length} files: red, no second run | ${counts}`
    : `  UNIT ${unit.id} EXIT ${done.status} seconds ${took.toFixed(0)} (it had ${seconds.toFixed(0)}) files ${unit.files.length} | ${counts}`);
}

/** One hold, run with the lock had: the units that fit, by the table. Exit 0 where a unit ran, 4 where none did. */
async function hold(number) {
  const began = Date.now();
  const left = () => holdSeconds - (Date.now() - began) / 1000;
  const done = new Set(results().keys());
  const plan = holdPlan(units, done, againOf());
  say(`HOLD ${number} BEGINS ${clock()} head ${head.slice(0, 8)} status lines ${statusLines()} units left ${units.length - done.size}`);
  let ran = 0;
  if (plan.own) {
    say(`  HOLD ${number} is the unit ${plan.own.id}'s own: NAMED limit ${plan.own.own} s (the table's)`);
    await runUnit(plan.own, plan.own.own, { own: true, built: builtFor([plan.own]) });
    ran = 1;
  } else {
    const builtWord = builtFor([...plan.first, ...plan.rest]);
    for (const unit of plan.first) {
      if (left() <= 0) break;
      if (unit.kind === 'plain' && builtWord === null && needsBuild(unit)) { notBuilt(unit); ran += 1; continue; }
      await runUnit(unit, left(), { beganHold: ran === 0, built: builtWord === true });
      ran += 1;
    }
    for (const unit of plan.rest) {
      if (!mayBegin(unit, left())) continue;
      if (unit.kind === 'plain' && builtWord === null && needsBuild(unit)) { notBuilt(unit); ran += 1; continue; }
      await runUnit(unit, left(), { beganHold: ran === 0, built: builtWord === true });
      ran += 1;
    }
  }
  say(`HOLD ${number} ENDS ${clock()} seconds ${((Date.now() - began) / 1000).toFixed(0)} units run ${ran}${plan.own ? ` (its own hold, limit ${plan.own.own} s)` : ''} status lines ${statusLines()}`);
  return ran > 0 ? 0 : 4;
}

/** Whether a plain unit holds a file that asks for the built app. */
function needsBuild(unit) {
  return unit.kind === 'plain' && filesThatBuild(unit.files, (file) => readFileSync(resolve(ROOT, file), 'utf8')).length > 0;
}
/**
 * The one build for the plain units of a hold that need it: true where dist/ is this head's build (made now, or by
 * a hold before on this head and said in the work folder), false where no unit of the hold needs it, null where the
 * build FAILED (its units are then not run on a dist/ that is not this tree's).
 */
function builtFor(list) {
  if (!list.some(needsBuild)) return false;
  const stamp = join(work, 'built.json');
  if (existsSync(stamp) && JSON.parse(readFileSync(stamp, 'utf8')).head === head && existsSync(join(ROOT, 'dist', 'index.html'))) return true;
  const began = Date.now();
  const out = openSync(join(work, 'logs', 'build.log'), 'w');
  const env = { ...process.env };
  delete env[TEST_BUILT_WORD];
  const build = spawnSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, env, stdio: ['ignore', out, out] });
  closeSync(out);
  say(`  build EXIT ${build.status} seconds ${((Date.now() - began) / 1000).toFixed(0)} (the one build for the plain units that need the built app; its output: ${relative(ROOT, join(work, 'logs', 'build.log'))})`);
  if (build.status !== 0) return null;
  writeFileSync(stamp, `${JSON.stringify({ head, at: clock() })}\n`);
  return true;
}
function notBuilt(unit) {
  keep(unit, { outcome: 'ended', exit: 1, seconds: 0, hadSeconds: 0, files: unit.files.length, counts: 'NOT RUN: the build failed', at: clock() });
  say(`  UNIT ${unit.id} NOT RUN for want of the build, which failed: red`);
}

if (arg('hold') !== null) process.exit(await hold(Number(arg('hold'))));

// The run: one hold a turn of the lock, until every unit has its record.
if (flag('fresh')) for (const folder of ['done', 'again']) for (const name of readdirSync(join(work, folder))) rmSync(join(work, folder, name));
if (flag('fresh')) rmSync(join(work, 'built.json'), { force: true });
const locked = !flag('no-lock');
const passed = process.argv.slice(2).filter((word, at, all) => !['--fresh', '--no-lock'].includes(word) && word !== '--hold' && all[at - 1] !== '--hold');
const owns = units.filter((unit) => unit.own !== null && !results().has(unit.id));
say(`test-holds BEGINS ${clock()} head ${head.slice(0, 8)} status lines ${statusLines()}: ${units.length} units, ${results().size} kept from before; holds of ${holdSeconds} s${owns.length > 0 ? `; LONGER HOLDS, each a unit's own with the table's named limit: ${owns.map((unit) => `${unit.id} ${unit.own} s`).join(', ')}` : ''}`);
if (made.length > 0) say(`  NOT NAMED in ${relative(ROOT, table)}, and RUN in units made for them: ${made.map((unit) => `${unit.id}: ${unit.files.join(' ')}`).join('; ')}`);
if (unlisted.length > 0) say(`  NOT RUN, in no unit of ${relative(ROOT, table)}: ${unlisted.join(', ')}`);
if (leftOutWords) say(`  ${leftOutWords}`);
if (missing.length > 0) say(`  the table names files the tree does not hold: ${missing.join(', ')}`);
let holds = 0;
let stopped = '';
while (units.some((unit) => !results().has(unit.id))) {
  if (existsSync(join(work, 'stop'))) { stopped = 'STOPPED by the file `stop` in the work folder, between two holds'; break; }
  holds += 1;
  const self = [process.execPath, join(ROOT, 'tools', 'test-holds.mjs'), ...passed, '--hold', String(holds)];
  const turn = locked ? spawnSync('flock', [LOCK, ...self], { cwd: ROOT, stdio: 'inherit' }) : spawnSync(self[0], self.slice(1), { cwd: ROOT, stdio: 'inherit' });
  if (turn.status !== 0) { stopped = turn.status === 4 ? 'STOPPED: a hold ran nothing (no unit left fits a hold; see the table\'s floors)' : `STOPPED: a hold ended ${turn.status ?? turn.signal}`; break; }
}
const end = countLine({ units, results: results(), holds, unlisted, missing, stopped: [stopped, leftOutWords].filter(Boolean).join('; ') });
say(`test-holds ENDS ${clock()} status lines ${statusLines()}`);
say(end.line);
process.exit(end.exit);
