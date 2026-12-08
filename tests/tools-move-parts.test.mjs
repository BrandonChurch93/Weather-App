// node --test tests/tools-move-parts.test.mjs
// The gate's long form of the pixel proof of a move: the two parts of tests/motion-move.mjs, part 1 then part 2, both
// exits 0, each part's own count line quoted and their sum given (tools/lib/move-parts.mjs; the lead's ruling of
// 5:37 AM MT, Dec 8, 2026).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT } from '../tools/lib/facts.mjs';
import { MOVE_PARTS, countLineOf, movePartsLine } from '../tools/lib/move-parts.mjs';

// The lines as the file wrote them on tree 34 at take 86 (3580d0ed), Dec 8, 2026.
const ONE_RED = 'ok   a line [2020.1 s]\n     [2023.5 s] part 1\'s page, threw nothing and called nothing outside\nmotion-move, part 1 of 2: 93 check lines, 1 failed, in 2024.4 s\n1 failed\n';
const ONE = 'ok   a line [2020.1 s]\nmotion-move, part 1 of 2: 93 check lines, 0 failed, in 2024.4 s\n';
const TWO = 'ok   nothing was called outside the page [1297.7 s]\nmotion-move, part 2 of 2: 28 check lines, 0 failed, in 1298.0 s\n';

test('a part\'s count line is read where the file wrote it, and only its own', () => {
  assert.deepEqual(countLineOf(ONE_RED, '1'), { line: 'motion-move, part 1 of 2: 93 check lines, 1 failed, in 2024.4 s', lines: 93, failed: 1 });
  assert.deepEqual(countLineOf(TWO, '2'), { line: 'motion-move, part 2 of 2: 28 check lines, 0 failed, in 1298.0 s', lines: 28, failed: 0 });
  assert.equal(countLineOf(TWO, '1'), null);
  assert.equal(countLineOf('motion-move, the whole: 121 check lines, 0 failed, in 2238.8 s\n', '1'), null);
  assert.equal(countLineOf('NOT DONE: over the limit of 45 minutes; 0 failed so far\n', '1'), null);
  assert.equal(countLineOf('', '2'), null);
});

test('the gate\'s line is green only where both parts ended 0 with 0 failed, and it quotes both count lines and their sum', () => {
  const green = movePartsLine([{ part: '1', status: 0, text: ONE, seconds: '2031 s' }, { part: '2', status: 0, text: TWO, seconds: '1304 s' }]);
  assert.equal(green.pass, true);
  assert.equal(green.note, 'part 1: exit 0, "motion-move, part 1 of 2: 93 check lines, 0 failed, in 2024.4 s", 2031 s; part 2: exit 0, "motion-move, part 2 of 2: 28 check lines, 0 failed, in 1298.0 s", 1304 s; together 121 check lines, 0 failed');
});

test('a red part is red in the gate\'s line, with the other part still quoted and the sum still given', () => {
  const red = movePartsLine([{ part: '1', status: 1, text: ONE_RED, seconds: '2031 s' }, { part: '2', status: 0, text: TWO, seconds: '1304 s' }]);
  assert.equal(red.pass, false);
  assert.equal(red.note, 'part 1: exit 1, "motion-move, part 1 of 2: 93 check lines, 1 failed, in 2024.4 s", 2031 s; part 2: exit 0, "motion-move, part 2 of 2: 28 check lines, 0 failed, in 1298.0 s", 1304 s; together 121 check lines, 1 failed');
  // An exit that is not 0 is red even where the count line says 0 failed (part 1's own page line is red by its exit).
  assert.equal(movePartsLine([{ part: '1', status: 1, text: ONE, seconds: '1 s' }, { part: '2', status: 0, text: TWO, seconds: '1 s' }]).pass, false);
  // And a count line that says a failure is red even where the exit is 0.
  assert.equal(movePartsLine([{ part: '1', status: 0, text: ONE_RED, seconds: '1 s' }, { part: '2', status: 0, text: TWO, seconds: '1 s' }]).pass, false);
});

test('a part with no count line, or not run, is red and no sum is given for the whole', () => {
  const notDone = movePartsLine([{ part: '1', status: 3, text: 'ok   a line [2699.0 s]\nNOT DONE: over the limit of 45 minutes; 0 failed so far\n', seconds: '2702 s' }, { part: '2', status: 0, text: TWO, seconds: '1304 s' }]);
  assert.equal(notDone.pass, false);
  assert.equal(notDone.note, 'part 1: exit 3, NO COUNT LINE (its last line: "NOT DONE: over the limit of 45 minutes; 0 failed so far"), 2702 s; part 2: exit 0, "motion-move, part 2 of 2: 28 check lines, 0 failed, in 1298.0 s", 1304 s; together: not given, part 1 wrote no count line');
  const half = movePartsLine([{ part: '1', status: 0, text: ONE, seconds: '2031 s' }]);
  assert.equal(half.pass, false);
  assert.match(half.note, /; part 2: not run; together: not given, part 2 wrote no count line$/);
  assert.equal(movePartsLine([]).pass, false);
});

test('the gate runs the two parts in turn under --long and no longer the whole, and the file still writes the count line the gate reads', () => {
  assert.deepEqual(MOVE_PARTS, ['1', '2']);
  const gate = readFileSync(join(ROOT, 'tools', 'gate.mjs'), 'utf8');
  assert.ok(gate.includes("const runs = MOVE_PARTS.map((part) => ({ part, ...timed(() => heavy(file, '--part', part)) }));"));
  assert.ok(gate.includes('const line = movePartsLine(runs);'));
  assert.ok(!gate.includes("['tests/motion-move.mjs', 'the pixel proof of a move (the long form)']"));
  const file = readFileSync(join(ROOT, 'tests', 'motion-move.mjs'), 'utf8');
  assert.ok(file.includes("console.log(`motion-move, ${PART === null ? 'the whole' : `part ${PART} of 2`}: ${lines} check lines, ${failures.length} failed, in ${sinceS()} s`);"));
  assert.ok(file.includes('const LIMIT_MINUTES = 45;'));
});
