// The test set builds the app ONCE for its plain half (tools/lib/test-build.mjs; the lead's order of Dec 8, 2026,
// 4:35 PM MT, after a red in the family's gate: ENOENT copying public/land/read/tops.png, two builds at once).
// 1. No plain test file runs tools/build.mjs by itself: it asks through `buildForTest`, which builds only when
//    the run that started it has not.
// 2. `buildForTest` reads the word: 1 is no build, anything else is one build.
// 3. The plain half (`runPlainHalf`, with a spawn of the test's own): one build before the files when any asks,
//    the word handed on only after a build that ended 0, never an inherited word, and a failed build is red with
//    the files that need it not run.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../tools/lib/facts.mjs';
import { TEST_BUILT_WORD, asksForBuild, buildForTest, buildsByItself, filesThatBuild, runPlainHalf } from '../tools/lib/test-build.mjs';

const plainFiles = () => readdirSync(join(ROOT, 'tests')).filter((file) => file.endsWith('.test.mjs'));
const textOf = (file) => readFileSync(join(ROOT, 'tests', file), 'utf8');

test('the reader sees a build run by a test itself, in the forms the tree has held, and not a read or a note of the file', () => {
  // The two lines as they stood before the mend (tests/cloud-order.test.mjs line 22, tests/cloud-wisp-loop.test.mjs line 20).
  assert.equal(buildsByItself("  execFileSync('node', ['tools/build.mjs'], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });"), true);
  assert.equal(buildsByItself("const build = spawnSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, stdio: 'inherit' });"), true);
  assert.equal(buildsByItself("const build = spawnSync(\n  process.execPath,\n  [join(ROOT, 'tools/build.mjs')],\n);"), true);
  assert.equal(buildsByItself("const text = readFileSync(join(ROOT, 'tools/build.mjs'), 'utf8');"), false);
  assert.equal(buildsByItself('// It builds the app first (tools/build.mjs).'), false);
  assert.equal(buildsByItself('buildForTest();'), false);
  assert.equal(asksForBuild('  buildForTest();'), true);
  assert.equal(asksForBuild("import { buildForTest } from '../tools/lib/test-build.mjs';"), false);
});

test('no plain test file runs tools/build.mjs by itself: the files run side by side, and two builds at once break each other', () => {
  const alone = plainFiles().filter((file) => file !== 'tools-test-build.test.mjs' && buildsByItself(textOf(file)));
  assert.deepEqual(alone, [], `these run the build themselves; they must call buildForTest() of tools/lib/test-build.mjs: ${alone.join(', ')}`);
});

test('the files that need the built app are found by their call, and the two that raced are among them', () => {
  const found = filesThatBuild(plainFiles());
  for (const file of ['cloud-order.test.mjs', 'cloud-wisp-loop.test.mjs']) assert.ok(found.includes(file), `${file} asks for the built app through buildForTest()`);
  assert.deepEqual(filesThatBuild(['a.test.mjs', 'b.test.mjs'], (file) => (file === 'a.test.mjs' ? 'await x();\nbuildForTest();' : 'nothing')), ['a.test.mjs']);
});

test('buildForTest: the word 1 is no build; no word, or any other, is one build', () => {
  const count = (env) => { let runs = 0; const built = buildForTest({ env, run: () => { runs += 1; } }); return { runs, built }; };
  assert.deepEqual(count({ [TEST_BUILT_WORD]: '1' }), { runs: 0, built: false });
  assert.deepEqual(count({}), { runs: 1, built: true });
  assert.deepEqual(count({ [TEST_BUILT_WORD]: '0' }), { runs: 1, built: true });
  assert.deepEqual(count({ [TEST_BUILT_WORD]: '' }), { runs: 1, built: true });
  assert.throws(() => buildForTest({ env: {}, run: () => { throw new Error('the build failed'); } }), /the build failed/);
});

/** A spawn that keeps what it was handed and answers with the statuses given, the build's first. */
function fake(buildStatus, testsStatus = 0) {
  const calls = [];
  const spawn = (command, args, options) => {
    calls.push({ args, word: options.env[TEST_BUILT_WORD] });
    return { status: args[0] === 'tools/build.mjs' ? buildStatus : testsStatus };
  };
  return { calls, spawn };
}
const READ = (file) => (file.startsWith('needs') ? 'buildForTest();' : 'no build here');
const quiet = { say: () => {}, warn: () => {} };

test('the plain half: one build before the files when one asks, and the word is handed to the tests after it ended 0', () => {
  const { calls, spawn } = fake(0);
  const said = [];
  const status = runPlainHalf(['needs-a.test.mjs', 'plain.test.mjs', 'needs-b.test.mjs'], { spawn, env: {}, read: READ, say: (line) => said.push(line), warn: () => {} });
  assert.equal(status, 0);
  assert.equal(calls.length, 2, 'one build and one run of the files');
  assert.deepEqual(calls[0], { args: ['tools/build.mjs'], word: undefined });
  assert.deepEqual(calls[1].args, ['--test', join('tests', 'needs-a.test.mjs'), join('tests', 'plain.test.mjs'), join('tests', 'needs-b.test.mjs')]);
  assert.equal(calls[1].word, '1');
  assert.match(said.join('\n'), /built once \(dist\/\) for the 2 plain test file\(s\).*needs-a\.test\.mjs, needs-b\.test\.mjs/);
});

test('the plain half: no file asks, so nothing is built, and a word inherited from outside is not handed on', () => {
  const { calls, spawn } = fake(0);
  assert.equal(runPlainHalf(['plain.test.mjs'], { spawn, env: { [TEST_BUILT_WORD]: '1' }, read: READ, ...quiet }), 0);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].args[0], '--test');
  assert.equal(calls[0].word, undefined);
  // And where a file asks, the inherited word does not stand in for the build.
  const again = fake(0);
  runPlainHalf(['needs-a.test.mjs'], { spawn: again.spawn, env: { [TEST_BUILT_WORD]: '1' }, read: READ, ...quiet });
  assert.deepEqual(again.calls.map((call) => call.args[0]), ['tools/build.mjs', '--test']);
  assert.equal(again.calls[0].word, undefined);
});

test('the plain half: a build that fails is red, the files that need it are not run and are named, the others run', () => {
  const { calls, spawn } = fake(3);
  const warned = [];
  const status = runPlainHalf(['needs-a.test.mjs', 'plain.test.mjs'], { spawn, env: {}, read: READ, say: () => {}, warn: (line) => warned.push(line) });
  assert.equal(status, 3);
  assert.deepEqual(calls[1].args, ['--test', join('tests', 'plain.test.mjs')]);
  assert.equal(calls[1].word, undefined);
  assert.match(warned.join('\n'), /the build FAILED \(exit 3\); NOT RUN for want of it: needs-a\.test\.mjs/);
  // Only files that need it: nothing else is run, and it is still red.
  const only = fake(1);
  assert.equal(runPlainHalf(['needs-a.test.mjs'], { spawn: only.spawn, env: {}, read: READ, ...quiet }), 1);
  assert.equal(only.calls.length, 1);
  // The tests' own red is the half's when the build was good.
  const red = fake(0, 1);
  assert.equal(runPlainHalf(['needs-a.test.mjs'], { spawn: red.spawn, env: {}, read: READ, ...quiet }), 1);
});

test('npm run test hands its plain half to runPlainHalf and to nothing else', () => {
  const text = readFileSync(join(ROOT, 'tools', 'test.mjs'), 'utf8');
  assert.match(text, /if \(plain\.length > 0\) status = status \|\| runPlainHalf\(plain\);/);
  assert.equal((text.match(/'--test'/g) ?? []).length, 0, 'tools/test.mjs starts no `node --test` of its own');
});
