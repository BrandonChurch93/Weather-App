// The reader of a run's own count lines (tools/lib/test-units.mjs `countsOf`), kit/FAULTS.md row 461, its second
// mend: vitest writes its two count lines with a terminal's colour codes even into a file, each line BEGINNING with
// a code, so a reader that asks for "Test Files" at a line's start found nothing and a unit's record held no count.
// The lines below are vitest's own, copied whole from a kept log of Dec 10, 2026 (unit T-light-11, 40 files).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countsOf } from '../tools/lib/test-units.mjs';

const ESC = '\x1b';
const VITEST = [
  `${ESC}[2m Test Files ${ESC}[22m ${ESC}[1m${ESC}[32m40 passed${ESC}[39m${ESC}[22m${ESC}[90m (40)${ESC}[39m`,
  `${ESC}[2m      Tests ${ESC}[22m ${ESC}[1m${ESC}[32m422 passed${ESC}[39m${ESC}[22m${ESC}[2m | ${ESC}[22m${ESC}[33m3 skipped${ESC}[39m${ESC}[90m (425)${ESC}[39m`,
  `${ESC}[2m   Start at ${ESC}[22m 19:02:11`,
].join('\n');

test('vitest\'s two count lines are read through their colour codes, and nothing of a code is left in them', () => {
  const counts = countsOf('typed', `some output\n${VITEST}\n`);
  assert.equal(counts, 'Test Files 40 passed (40); Tests 422 passed | 3 skipped (425)');
  assert.ok(!counts.includes(ESC));
});

test('a red run\'s lines are read the same, the failed count first as vitest writes it', () => {
  const red = `${ESC}[2m Test Files ${ESC}[22m ${ESC}[1m${ESC}[31m1 failed${ESC}[39m${ESC}[22m${ESC}[2m | ${ESC}[22m${ESC}[1m${ESC}[32m39 passed${ESC}[39m${ESC}[22m${ESC}[90m (40)${ESC}[39m\n${ESC}[2m      Tests ${ESC}[22m ${ESC}[1m${ESC}[31m2 failed${ESC}[39m${ESC}[22m${ESC}[2m | ${ESC}[22m${ESC}[1m${ESC}[32m420 passed${ESC}[39m${ESC}[22m${ESC}[90m (422)${ESC}[39m`;
  assert.equal(countsOf('typed', red), 'Test Files 1 failed | 39 passed (40); Tests 2 failed | 420 passed (422)');
});

test('the same lines without codes read the same, and a line that only holds the word in its middle is not a count line', () => {
  assert.equal(countsOf('typed', ' Test Files  40 passed (40)\n      Tests  422 passed | 3 skipped (425)\n'), 'Test Files 40 passed (40); Tests 422 passed | 3 skipped (425)');
  assert.equal(countsOf('typed', 'ok the Tests 3 of the day\n'), '');
});

test('node\'s six count lines are read whole, and a test\'s own line that begins with # is not one of them', () => {
  const plain = '# Subtest: a\nok 1 - a\n# tests 9\n# suites 0\n# pass 8\n# fail 1\n# cancelled 0\n# skipped 0\n# todo 0\n# duration_ms 912.5\n# tests are fine\n';
  assert.equal(countsOf('plain', plain), '# tests 9; # pass 8; # fail 1; # cancelled 0; # skipped 0; # todo 0');
});

test('a run that printed no count line has an empty count, never a made one', () => {
  assert.equal(countsOf('typed', 'Error: no test files found\n'), '');
  assert.equal(countsOf('plain', ''), '');
});
