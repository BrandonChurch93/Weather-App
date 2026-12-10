// Which files a run of `npm run test` is of (tools/lib/test-names.mjs; row 368): a name that has both a `.test.ts`
// and a `.test.mjs` runs both. Until Dec 9, 2026 `npm run test -- places` ran tests/places.test.ts and never
// reached tests/places.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../tools/lib/facts.mjs';
import { noTestLine, testFilesOf } from '../tools/lib/test-names.mjs';

const ALL = ['both.test.ts', 'both.test.mjs', 'typed.test.ts', 'plain.test.mjs', 'both.mjs', 'typed.setup.ts', 'plain-checks.mjs', 'notes.md'];

test('a name that has both files runs both, each by its runner', () => {
  assert.deepEqual(testFilesOf(['both'], ALL), { typed: ['both.test.ts'], plain: ['both.test.mjs'], missing: [] });
});

test('a name that has one file runs that one', () => {
  assert.deepEqual(testFilesOf(['typed'], ALL), { typed: ['typed.test.ts'], plain: [], missing: [] });
  assert.deepEqual(testFilesOf(['plain'], ALL), { typed: [], plain: ['plain.test.mjs'], missing: [] });
});

test('several names keep their order, and a name asked twice is run once', () => {
  assert.deepEqual(testFilesOf(['plain', 'both', 'typed', 'both'], ALL), { typed: ['both.test.ts', 'typed.test.ts'], plain: ['plain.test.mjs', 'both.test.mjs'], missing: [] });
});

test('a name with neither file is missing, by its name; a file that is not a test is no test', () => {
  assert.deepEqual(testFilesOf(['typed', 'nowhere', 'plain-checks', 'notes'], ALL), { typed: ['typed.test.ts'], plain: [], missing: ['nowhere', 'plain-checks', 'notes'] });
  assert.equal(noTestLine('nowhere'), 'No test named nowhere: neither tests/nowhere.test.ts nor tests/nowhere.test.mjs exists.');
});

test('no name is the whole run: every `.test.ts` and every `.test.mjs`, and nothing else', () => {
  assert.deepEqual(testFilesOf([], ALL), { typed: ['both.test.ts', 'typed.test.ts'], plain: ['both.test.mjs', 'plain.test.mjs'], missing: [] });
});

test('in this repo every name that has both files is run as both, and `places` is one of them', () => {
  const all = readdirSync(join(ROOT, 'tests'));
  const names = all.filter((file) => file.endsWith('.test.ts')).map((file) => file.slice(0, -'.test.ts'.length)).filter((name) => all.includes(`${name}.test.mjs`));
  assert.ok(names.includes('places'), `the names with both files: ${names.join(', ') || 'none'}`);
  for (const name of names) assert.deepEqual(testFilesOf([name], all), { typed: [`${name}.test.ts`], plain: [`${name}.test.mjs`], missing: [] }, name);
  // The whole run is of the same files as before: each file once.
  const whole = testFilesOf([], all);
  assert.equal(new Set([...whole.typed, ...whole.plain]).size, whole.typed.length + whole.plain.length);
  assert.equal(whole.typed.length + whole.plain.length, all.filter((file) => /\.test\.(ts|mjs)$/.test(file)).length);
});

test('the tool asks this module and looks no name up by itself', () => {
  const tool = readFileSync(join(ROOT, 'tools', 'test.mjs'), 'utf8');
  assert.match(tool, /const \{ typed, plain, missing \} = testFilesOf\(names, all\);/);
  assert.doesNotMatch(tool, /existsSync/);
  assert.doesNotMatch(tool, /else if/);
});
