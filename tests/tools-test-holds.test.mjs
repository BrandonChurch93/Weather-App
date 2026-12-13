// tools/test-holds.mjs and tools/lib/test-units.mjs: the whole tests in holds of the heavy lock (kit/FAULTS.md row
// 461). The table's reading, a hold's plan, what becomes of a unit's one run, the last line and its exit code; then
// the tool itself over a small made tree of tests (out/work/, never the lock: --no-lock).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';
import { ROOT } from '../tools/lib/facts.mjs';
import { HOLD_SECONDS, WHOLE_HOLD_SECONDS, againstTree, countLine, holdPlan, leftOutByHanded, mayBegin, outcomeOf, parseUnits, unnamedUnits } from '../tools/lib/test-units.mjs';

const TABLE = readFileSync(join(ROOT, 'tools', 'test-units.txt'), 'utf8');

test('the tree\'s table reads without a problem; no unit has a hold of its own, and twice-same is three units of one file that each begin a hold', () => {
  const { units, problems } = parseUnits(TABLE);
  assert.deepEqual(problems, []);
  const own = units.filter((unit) => unit.own !== null);
  assert.deepEqual(own.map((unit) => [unit.id, unit.own, unit.files]), []);
  const twice = units.filter((unit) => unit.id.startsWith('T-twice-same'));
  assert.deepEqual(twice.map((unit) => [unit.id, unit.kind, unit.first, unit.files]), [
    ['T-twice-same', 'typed', true, ['tests/twice-same.test.ts']],
    ['T-twice-same-later', 'typed', true, ['tests/twice-same-later.test.ts']],
    ['T-twice-same-after', 'typed', true, ['tests/twice-same-after.test.ts']],
  ]);
  assert.ok(HOLD_SECONDS < 170, 'a hold is under 170 s');
});

test('every test file of the tree is run, in a unit of the table or in one made for those it does not name yet, and the table names no file the tree lacks', () => {
  const list = spawnSync(process.execPath, ['tools/test-holds.mjs', '--list'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(list.status, 0, list.stdout.trim().split('\n').pop());
  assert.match(list.stdout.trim().split('\n').pop(), /^test-holds: \d+ units of \d+ files(?: \(\d+ units? made for \d+ files? the table does not name yet: [^)]+\))?; 0 test files of the tree in no unit; 0 files of the table the tree does not hold$/);
});

test('files the table does not name are given units: typed files eight to a unit, a plain file a unit to itself, each beginning a hold, no id taken twice', () => {
  const typed = Array.from({ length: 10 }, (_, at) => `tests/n${at}.test.ts`);
  const made = unnamedUnits([...typed, 'tests/p.test.mjs', 'tests/notes.txt'], new Set(['T-new-01']));
  assert.deepEqual(made.map((unit) => [unit.id, unit.kind, unit.first, unit.own, unit.files.length]), [['T-new-02', 'typed', true, null, 8], ['T-new-03', 'typed', true, null, 2], ['P-new-01', 'plain', true, null, 1]]);
  assert.equal(made[1].line, 'T-new-03|typed|first|tests/n8.test.ts tests/n9.test.ts');
  assert.deepEqual(parseUnits(made.map((unit) => unit.line).join('\n')).problems, []);
  assert.deepEqual(unnamedUnits([]), []);
});

test('a table that does not read says each problem by its line', () => {
  const { problems } = parseUnits([
    'A|typed|first|tests/a.test.ts',
    'A|typed|10|tests/b.test.ts',
    'B|quick|10|tests/c.test.mjs',
    'C|plain|soon|tests/d.test.mjs',
    'D|plain|10|tests/a.test.ts',
    'E|plain|200|tests/e.test.mjs',
    'F|plain|10|',
    'G|plain',
  ].join('\n'));
  assert.deepEqual(problems, [
    'line 2: the id A is entered twice',
    'line 3 (B): the kind "quick" is neither typed nor plain',
    'line 4 (C): the floor "soon" is not first, a count of seconds or own:<seconds>',
    'line 5 (D): tests/a.test.ts is in the unit A too',
    'line 5 (D): tests/a.test.ts is not a plain test (.test.mjs) in a plain unit',
    `line 6 (E): a floor of 200 s is more than a whole hold gives (${WHOLE_HOLD_SECONDS} s); such a unit begins a hold (first) or has its own (own:<seconds>)`,
    'line 7 (F): no files',
    'line 8: not id|kind|floor|files',
  ]);
});

test('a test file of the tree in no unit is named, and so is a file of the table the tree does not hold', () => {
  const { units } = parseUnits('A|plain|10|tests/a.test.mjs tests/gone.test.mjs');
  assert.deepEqual(againstTree(units, ['tests/a.test.mjs', 'tests/new.test.mjs']), { unlisted: ['tests/new.test.mjs'], missing: ['tests/gone.test.mjs'] });
});

test('a hold\'s plan: a unit of its own has the hold alone; else those that begin a hold and those cut before, then the rest by their floors', () => {
  const { units } = parseUnits(['A|plain|first|tests/a.test.mjs', 'B|plain|40|tests/b.test.mjs', 'O|typed|own:300|tests/o.test.ts', 'C|plain|10|tests/c.test.mjs'].join('\n'));
  const ids = (plan) => ({ own: plan.own?.id ?? null, first: plan.first.map((unit) => unit.id), rest: plan.rest.map((unit) => unit.id) });
  assert.deepEqual(ids(holdPlan(units, new Set(), new Set())), { own: 'O', first: [], rest: [] });
  assert.deepEqual(ids(holdPlan(units, new Set(['O']), new Set())), { own: null, first: ['A'], rest: ['B', 'C'] });
  assert.deepEqual(ids(holdPlan(units, new Set(['O', 'A']), new Set(['C']))), { own: null, first: ['C'], rest: ['B'] });
  assert.equal(mayBegin(units[1], 40), true);
  assert.equal(mayBegin(units[1], 39.9), false);
});

test('a unit cut with less than a whole hold is not a red; one that had a whole hold, began the hold or had its own limit ran out', () => {
  assert.equal(outcomeOf({ timedOut: false, hadSeconds: 20 }), 'ended');
  assert.equal(outcomeOf({ timedOut: true, hadSeconds: WHOLE_HOLD_SECONDS - 1 }), 'cut');
  assert.equal(outcomeOf({ timedOut: true, hadSeconds: WHOLE_HOLD_SECONDS }), 'ran out');
  assert.equal(outcomeOf({ timedOut: true, hadSeconds: 20, beganHold: true }), 'ran out');
  assert.equal(outcomeOf({ timedOut: true, hadSeconds: 300, own: true }), 'ran out');
});

test('the last line counts each unit once, and its exit code is 0 only where all ended 0 and no file is left out', () => {
  const { units } = parseUnits(['A|plain|first|tests/a.test.mjs', 'B|plain|40|tests/b.test.mjs', 'C|plain|10|tests/c.test.mjs'].join('\n'));
  const ended = (exit) => ({ outcome: 'ended', exit });
  const green = countLine({ units, results: new Map([['A', ended(0)], ['B', ended(0)], ['C', ended(0)]]), holds: 2 });
  assert.equal(green.exit, 0);
  assert.equal(green.line, 'test-holds: 3 units of 3 files, 2 holds now: 3 ended 0, 0 red, 0 ran out, 0 not run; 0 test files of the tree in no unit');
  const red = countLine({ units, results: new Map([['A', ended(0)], ['B', ended(1)], ['C', { outcome: 'ran out', exit: null }]]), holds: 2 });
  assert.equal(red.exit, 1);
  assert.equal(red.line, 'test-holds: 3 units of 3 files, 2 holds now: 1 ended 0, 1 red (B), 1 ran out (C), 0 not run; 0 test files of the tree in no unit');
  assert.equal(countLine({ units, results: new Map([['A', ended(0)]]), holds: 1, stopped: 'STOPPED' }).exit, 3);
  const left = countLine({ units, results: new Map([['A', ended(0)], ['B', ended(0)], ['C', ended(0)]]), holds: 1, unlisted: ['tests/new.test.mjs'] });
  assert.equal(left.exit, 1);
  assert.match(left.line, /1 test files of the tree in no unit \(tests\/new\.test\.mjs\)$/);
});

test('the tool over a small made tree: holds one after another, a red stays red and is not run again, a unit of its own has its named limit, a file the table does not name is RUN in a unit made for it', () => {
  const work = join(ROOT, 'out', 'work', 'test-holds-fixture');
  rmSync(work, { recursive: true, force: true });
  mkdirSync(join(work, 'tests'), { recursive: true });
  const file = (name, body) => { writeFileSync(join(work, 'tests', name), `import { test } from 'node:test';\nimport assert from 'node:assert/strict';\n${body}\n`); return relative(ROOT, join(work, 'tests', name)); };
  const count = join(work, 'runs.txt');
  const tally = `import { appendFileSync } from 'node:fs';\nappendFileSync(${JSON.stringify(count)}, NAME + '\\n');`;
  const green = file('green.test.mjs', `const NAME = 'green';\n${tally}\ntest('holds', () => assert.equal(1, 1));`);
  const red = file('red.test.mjs', `const NAME = 'red';\n${tally}\ntest('does not hold', () => assert.equal(1, 2));`);
  const slow = file('slow.test.mjs', `const NAME = 'slow';\n${tally}\ntest('never ends in its limit', async () => { await new Promise((done) => setTimeout(done, 20000)); });`);
  file('left.test.mjs', `const NAME = 'left';\n${tally}\ntest('in no unit', () => assert.equal(1, 1));`);
  const table = join(work, 'units.txt');
  writeFileSync(table, [`G|plain|first|${green}`, `R|plain|1|${red}`, `S|plain|own:2|${slow}`].join('\n'));
  const run = () => spawnSync(process.execPath, ['tools/test-holds.mjs', '--units', table, '--tests', join(work, 'tests'), '--work', join(work, 'work'), '--no-lock'], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, TEST_HOLD_SECONDS: '30' } });
  const first = run();
  const lines = first.stdout.trim().split('\n');
  assert.equal(first.status, 1, first.stdout + first.stderr);
  assert.match(lines.at(-1), /^test-holds: 4 units of 4 files, 2 holds now: 2 ended 0, 1 red \(R\), 1 ran out \(S\), 0 not run; 0 test files of the tree in no unit$/);
  assert.ok(lines.some((line) => /LONGER HOLDS, each a unit's own with the table's named limit: S 2 s/.test(line)), 'the longer hold is announced before the first hold');
  assert.ok(lines.some((line) => /^ {2}HOLD 1 is the unit S's own: NAMED limit 2 s/.test(line)));
  assert.ok(lines.some((line) => /^ {2}UNIT S RAN OUT of its own hold's named limit of 2 s, 1 files: red, no second run/.test(line)));
  assert.ok(lines.some((line) => /^ {2}UNIT G EXIT 0 .*\| # tests 1; # pass 1; # fail 0/.test(line)), lines.join('\n'));
  assert.ok(lines.some((line) => /^ {2}UNIT R EXIT 1 .*# fail 1/.test(line)));
  assert.ok(lines.some((line) => /NOT NAMED in .*units\.txt, and RUN in units made for them: P-new-01: .*left\.test\.mjs/.test(line)));
  assert.ok(lines.some((line) => /^ {2}UNIT P-new-01 EXIT 0 .*# pass 1; # fail 0/.test(line)), lines.join('\n'));
  // The whole output of each unit is kept as it runs.
  assert.match(readFileSync(join(work, 'work', 'logs', 'R.log'), 'utf8'), /does not hold/);
  assert.ok(existsSync(join(work, 'work', 'holds.log')));
  // No retry: a second run on the same head runs no unit again and says the same.
  const second = run();
  assert.equal(second.status, 1);
  assert.match(second.stdout.trim().split('\n').at(-1), /^test-holds: 4 units of 4 files, 0 holds now: 2 ended 0, 1 red \(R\), 1 ran out \(S\), 0 not run/);
  assert.deepEqual(readFileSync(count, 'utf8').trim().split('\n').sort(), ['green', 'left', 'red', 'slow']);
  rmSync(work, { recursive: true, force: true });
});

test('a handed table is a part of the tests: what the tree\'s own table names and it does not is left out and not run; what neither names is still run (row 501)', () => {
  const ownUnits = [{ files: ['tests/a.test.ts', 'tests/b.test.mjs'] }, { files: ['tests/c.test.ts'] }];
  assert.deepEqual(leftOutByHanded(['tests/a.test.ts', 'tests/c.test.ts', 'tests/new.test.ts'], ownUnits), { leftOut: ['tests/a.test.ts', 'tests/c.test.ts'], unnamed: ['tests/new.test.ts'] });
  assert.deepEqual(leftOutByHanded(['tests/a.test.ts']), { leftOut: [], unnamed: ['tests/a.test.ts'] }, 'under the tree\'s own table nothing is left out');
  // The tool itself, over this tree, with a table of one plain unit: no unit is made for the tree's other files.
  const work = join(ROOT, 'out', 'work', 'test-holds-handed');
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  const table = join(work, 'units.txt');
  writeFileSync(table, 'P-one|plain|first|tests/tools-test-holds.test.mjs\n');
  const list = spawnSync(process.execPath, ['tools/test-holds.mjs', '--units', table, '--work', join(work, 'work'), '--list'], { cwd: ROOT, encoding: 'utf8' });
  const lines = list.stdout.trim().split('\n');
  assert.equal(list.status, 0, list.stdout + list.stderr);
  assert.equal(lines[0], 'P-one: plain, begins a hold, 1 file');
  // A file NEITHER table names (a seat's new test, on its own head) is still given a made unit: only the own table's files are looked for.
  const own = new Set(parseUnits(readFileSync(join(ROOT, 'tools', 'test-units.txt'), 'utf8')).units.flatMap((unit) => unit.files));
  const inTree = readdirSync(join(ROOT, 'tests')).filter((name) => /\.test\.(ts|mjs)$/.test(name)).map((name) => `tests/${name}`).filter((file) => own.has(file));
  const summary = lines.find((line) => line.startsWith('test-holds: '));
  assert.match(summary, /; 0 test files of the tree in no unit; 0 files of the table the tree does not hold$/);
  assert.deepEqual(inTree.filter((file) => file !== 'tests/tools-test-holds.test.mjs' && summary.includes(`${file} `)), [], 'a unit was made for a file the handed table left out');
  const left = lines.find((line) => line.startsWith('  LEFT OUT '));
  assert.match(left, /^ {2}LEFT OUT by the handed table .*units\.txt, NOT RUN: \d+ test files that tools\/test-units\.txt names; this is a PART of the tests, not the whole set$/);
  assert.equal(Number(left.match(/NOT RUN: (\d+) /)[1]), inTree.length - 1, 'the count left out is not the own table\'s files of the tree less the one handed');
  rmSync(work, { recursive: true, force: true });
});

test('a table that does not read ends 2 and runs nothing', () => {
  const work = join(ROOT, 'out', 'work', 'test-holds-fixture-2');
  mkdirSync(work, { recursive: true });
  writeFileSync(join(work, 'units.txt'), 'A|quick|10|tests/a.test.mjs\n');
  const run = spawnSync(process.execPath, ['tools/test-holds.mjs', '--units', join(work, 'units.txt'), '--work', join(work, 'work'), '--no-lock'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(run.status, 2);
  assert.match(run.stderr, /line 1 \(A\): the kind "quick" is neither typed nor plain/);
  assert.equal(existsSync(join(work, 'work')), false);
  rmSync(work, { recursive: true, force: true });
});
