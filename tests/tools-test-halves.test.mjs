// The two halves of `npm run test` in their order (tools/lib/test-halves.mjs). When vitest's half ends red, Node's
// half is not run: until Dec 9, 2026 no line said so, and a red `.test.ts` hid whether the `.test.mjs` files were
// green or had not run at all. The run now says it in one line; its exit code is as it was.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../tools/lib/facts.mjs';
import { notRunLine, runHalves } from '../tools/lib/test-halves.mjs';

const run = (typedStatus, plainStatus, typed = ['a.test.ts'], plain = ['b.test.mjs', 'c.test.mjs', 'd.test.mjs']) => {
  const said = [];
  const ran = [];
  const status = runHalves({
    typed, plain, say: (line) => said.push(line),
    runTyped: (files) => { ran.push(['typed', files]); return typedStatus; },
    runPlain: (files) => { ran.push(['plain', files]); return plainStatus; },
  });
  return { status, said, ran };
};

test('vitest red: Node\'s runner is not run, ONE line says so with the count of its files, and the exit code is vitest\'s', () => {
  const { status, said, ran } = run(1, 0);
  assert.equal(status, 1);
  assert.deepEqual(ran, [['typed', ['a.test.ts']]]);
  assert.deepEqual(said, ['NOT RUN: Node\'s runner, 3 files, because vitest ended red']);
  assert.equal(run(7, 0).status, 7);
});

test('the line counts one file as one file', () => {
  assert.equal(notRunLine(1), 'NOT RUN: Node\'s runner, 1 file, because vitest ended red');
  assert.equal(notRunLine(12), 'NOT RUN: Node\'s runner, 12 files, because vitest ended red');
  assert.deepEqual(run(1, 0, ['a.test.ts'], ['b.test.mjs']).said, ['NOT RUN: Node\'s runner, 1 file, because vitest ended red']);
});

test('vitest green: both run, in their order, no line; the exit code is Node\'s', () => {
  const green = run(0, 0);
  assert.equal(green.status, 0);
  assert.deepEqual(green.ran.map(([half]) => half), ['typed', 'plain']);
  assert.deepEqual(green.said, []);
  const red = run(0, 3);
  assert.equal(red.status, 3);
  assert.deepEqual(red.said, []);
});

test('vitest red and no file for Node\'s runner: nothing was left out, so no line', () => {
  const { status, said, ran } = run(1, 0, ['a.test.ts'], []);
  assert.equal(status, 1);
  assert.deepEqual(said, []);
  assert.equal(ran.length, 1);
});

test('no file for vitest: Node\'s runner runs and no line is said', () => {
  const { status, said, ran } = run(1, 0, [], ['b.test.mjs']);
  assert.equal(status, 0);
  assert.deepEqual(ran, [['plain', ['b.test.mjs']]]);
  assert.deepEqual(said, []);
});

test('a vitest that ends with no exit code is red', () => {
  const { status, said } = run(null, 0);
  assert.equal(status, 1);
  assert.equal(said.length, 1);
});

test('the tool runs its halves through this module and by no line of its own', () => {
  const text = readFileSync(join(ROOT, 'tools', 'test.mjs'), 'utf8');
  assert.match(text, /import \{ runHalves \} from '\.\/lib\/test-halves\.mjs';/);
  assert.match(text, /process\.exit\(runHalves\(/);
  assert.doesNotMatch(text, /status \|\| runPlainHalf/);
});
