// node --test tests/tools-move-parts.test.mjs
// The gate's long form of the pixel proof of a move: the three parts of tests/motion-move.mjs, part 1, part 2, then part 3
// (three since the lead's D1596 and D1597 of Dec 14, 2026: part 3 was the end of part 1), all
// exits 0, each part's own count line quoted and their sum given (tools/lib/move-parts.mjs; the lead's ruling of
// 5:37 AM MT, Dec 8, 2026).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT } from '../tools/lib/facts.mjs';
import { MOVE_PARTS, countLineOf, moveFailLines, movePartKept, movePartText, movePartsLine } from '../tools/lib/move-parts.mjs';

// The lines as the file wrote them on tree 34 at take 86 (3580d0ed), Dec 8, 2026.
const ONE_RED = 'ok   a line [2020.1 s]\n     [2023.5 s] part 1\'s page, threw nothing and called nothing outside\nmotion-move, part 1 of 3: 93 check lines, 1 failed, in 2024.4 s\n1 failed\n';
const ONE = 'ok   a line [2020.1 s]\nmotion-move, part 1 of 3: 93 check lines, 0 failed, in 2024.4 s\n';
const TWO = 'ok   nothing was called outside the page [1297.7 s]\nmotion-move, part 2 of 3: 28 check lines, 0 failed, in 1298.0 s\n';
// Part 3's line in the same form. Its numbers are a form and no run's: the 93 lines above were part 1's when it still held part 3's.
const THREE = 'ok   a line [1700.0 s]\n     [1702.0 s] part 3\'s page, threw nothing and called nothing outside\nmotion-move, part 3 of 3: 40 check lines, 0 failed, in 1703.1 s\n';

test('a part\'s count line is read where the file wrote it, and only its own', () => {
  assert.deepEqual(countLineOf(ONE_RED, '1'), { line: 'motion-move, part 1 of 3: 93 check lines, 1 failed, in 2024.4 s', lines: 93, failed: 1 });
  assert.deepEqual(countLineOf(TWO, '2'), { line: 'motion-move, part 2 of 3: 28 check lines, 0 failed, in 1298.0 s', lines: 28, failed: 0 });
  assert.deepEqual(countLineOf(THREE, '3'), { line: 'motion-move, part 3 of 3: 40 check lines, 0 failed, in 1703.1 s', lines: 40, failed: 0 });
  assert.equal(countLineOf(TWO, '1'), null);
  assert.equal(countLineOf(THREE, '1'), null);
  assert.equal(countLineOf('motion-move, the whole: 121 check lines, 0 failed, in 2238.8 s\n', '1'), null);
  assert.equal(countLineOf('NOT DONE: over the limit of 45 minutes; 0 failed so far\n', '1'), null);
  assert.equal(countLineOf('', '2'), null);
});

test('the gate\'s line is green only where all three parts ended 0 with 0 failed, and it quotes the three count lines and their sum', () => {
  const green = movePartsLine([{ part: '1', status: 0, text: ONE, seconds: '2031 s' }, { part: '2', status: 0, text: TWO, seconds: '1304 s' }, { part: '3', status: 0, text: THREE, seconds: '1710 s' }]);
  assert.equal(green.pass, true);
  assert.equal(green.note, 'part 1: exit 0, "motion-move, part 1 of 3: 93 check lines, 0 failed, in 2024.4 s", 2031 s, the whole of it: out/work/gate/motion-move-part-1.log; part 2: exit 0, "motion-move, part 2 of 3: 28 check lines, 0 failed, in 1298.0 s", 1304 s, the whole of it: out/work/gate/motion-move-part-2.log; part 3: exit 0, "motion-move, part 3 of 3: 40 check lines, 0 failed, in 1703.1 s", 1710 s, the whole of it: out/work/gate/motion-move-part-3.log; together 161 check lines, 0 failed');
});

test('a red part is red in the gate\'s line, with the other parts still quoted and the sum still given', () => {
  const red = movePartsLine([{ part: '1', status: 1, text: ONE_RED, seconds: '2031 s' }, { part: '2', status: 0, text: TWO, seconds: '1304 s' }, { part: '3', status: 0, text: THREE, seconds: '1710 s' }]);
  assert.equal(red.pass, false);
  assert.equal(red.note, 'part 1: exit 1, "motion-move, part 1 of 3: 93 check lines, 1 failed, in 2024.4 s", 2031 s, the whole of it: out/work/gate/motion-move-part-1.log; part 2: exit 0, "motion-move, part 2 of 3: 28 check lines, 0 failed, in 1298.0 s", 1304 s, the whole of it: out/work/gate/motion-move-part-2.log; part 3: exit 0, "motion-move, part 3 of 3: 40 check lines, 0 failed, in 1703.1 s", 1710 s, the whole of it: out/work/gate/motion-move-part-3.log; together 161 check lines, 1 failed');
  // An exit that is not 0 is red even where the count line says 0 failed (part 1's own page line is red by its exit).
  assert.equal(movePartsLine([{ part: '1', status: 1, text: ONE, seconds: '1 s' }, { part: '2', status: 0, text: TWO, seconds: '1 s' }, { part: '3', status: 0, text: THREE, seconds: '1 s' }]).pass, false);
  // And a count line that says a failure is red even where the exit is 0.
  assert.equal(movePartsLine([{ part: '1', status: 0, text: ONE_RED, seconds: '1 s' }, { part: '2', status: 0, text: TWO, seconds: '1 s' }, { part: '3', status: 0, text: THREE, seconds: '1 s' }]).pass, false);
});

test('a part with no count line, or not run, is red and no sum is given for the whole', () => {
  const notDone = movePartsLine([{ part: '1', status: 3, text: 'ok   a line [2699.0 s]\nNOT DONE: over the limit of 45 minutes; 0 failed so far\n', seconds: '2702 s' }, { part: '2', status: 0, text: TWO, seconds: '1304 s' }, { part: '3', status: 0, text: THREE, seconds: '1710 s' }]);
  assert.equal(notDone.pass, false);
  assert.equal(notDone.note, 'part 1: exit 3, NO COUNT LINE (its last line: "NOT DONE: over the limit of 45 minutes; 0 failed so far"), 2702 s, the whole of it: out/work/gate/motion-move-part-1.log; part 2: exit 0, "motion-move, part 2 of 3: 28 check lines, 0 failed, in 1298.0 s", 1304 s, the whole of it: out/work/gate/motion-move-part-2.log; part 3: exit 0, "motion-move, part 3 of 3: 40 check lines, 0 failed, in 1703.1 s", 1710 s, the whole of it: out/work/gate/motion-move-part-3.log; together: not given, part 1 wrote no count line');
  const half = movePartsLine([{ part: '1', status: 0, text: ONE, seconds: '2031 s' }]);
  assert.equal(half.pass, false);
  assert.match(half.note, /; part 2: not run; part 3: not run; together: not given, part 2 and part 3 wrote no count line$/);
  assert.equal(movePartsLine([]).pass, false);
});

test('the gate runs the three parts in turn under --long and no longer the whole, and the file still writes the count line the gate reads', () => {
  assert.deepEqual(MOVE_PARTS, ['1', '2', '3']);
  const gate = readFileSync(join(ROOT, 'tools', 'gate.mjs'), 'utf8');
  assert.ok(gate.includes("const one = timed(() => heavy(file, '--part', part));"));
  assert.ok(gate.includes('const line = movePartsLine(runs);'));
  assert.ok(!gate.includes("['tests/motion-move.mjs', 'the pixel proof of a move (the long form)']"));
  const file = readFileSync(join(ROOT, 'tests', 'motion-move.mjs'), 'utf8');
  assert.ok(file.includes("console.log(`motion-move, ${PART === null ? 'the whole' : `part ${PART} of 3`}: ${lines} check lines, ${failures.length} failed, in ${sinceS()} s`);"));
  assert.ok(file.includes('const LIMIT_MINUTES = 45;'));
});

// The lead's ruling of 7:55 PM MT, Dec 10, 2026: on that day's gate part 1 ended "93 check lines, 6 failed" and the gate
// had kept the count line alone, so which six was lost with the run. Each part's whole output is kept, a file a part,
// and a red part's FAIL lines are quoted whole in the gate's line.
const SIX_RED = [
  'ok   a first line [10.0 s]',
  ...[1, 2, 3, 4, 5, 6].map((n) => `FAIL the move ${n}: its end is not the arrived address [${n * 100}.0 s]`),
  "     [2657.0 s] part 1's page, threw nothing and called nothing outside",
  'motion-move, part 1 of 3: 93 check lines, 6 failed, in 2658.7 s',
  '6 failed',
  '',
].join('\n');

test('a part\'s FAIL lines are read whole and in order, and the gate\'s line quotes them and names the kept file', () => {
  assert.deepEqual(moveFailLines(SIX_RED), [1, 2, 3, 4, 5, 6].map((n) => `FAIL the move ${n}: its end is not the arrived address [${n * 100}.0 s]`));
  assert.deepEqual(moveFailLines(ONE), []);
  assert.deepEqual(moveFailLines(''), []);
  assert.deepEqual(moveFailLines(undefined), []);
  // A line that only holds the word is not one: the file writes `FAIL ` at the line's start.
  assert.deepEqual(moveFailLines('ok   no FAIL here [1.0 s]\n     FAIL indented\n'), []);
  const red = movePartsLine([{ part: '1', status: 1, text: SIX_RED, seconds: '2660 s' }, { part: '2', status: 0, text: TWO, seconds: '1840 s' }, { part: '3', status: 0, text: THREE, seconds: '1710 s' }]);
  assert.equal(red.pass, false);
  assert.equal(red.note, `part 1: exit 1, "motion-move, part 1 of 3: 93 check lines, 6 failed, in 2658.7 s", 2660 s, its FAIL lines whole: ${[1, 2, 3, 4, 5, 6].map((n) => `"FAIL the move ${n}: its end is not the arrived address [${n * 100}.0 s]"`).join(' ')}, the whole of it: out/work/gate/motion-move-part-1.log; part 2: exit 0, "motion-move, part 2 of 3: 28 check lines, 0 failed, in 1298.0 s", 1840 s, the whole of it: out/work/gate/motion-move-part-2.log; part 3: exit 0, "motion-move, part 3 of 3: 40 check lines, 0 failed, in 1703.1 s", 1710 s, the whole of it: out/work/gate/motion-move-part-3.log; together 161 check lines, 6 failed`);
  // Past six, the rest are counted, not dropped unsaid.
  const eight = SIX_RED.replace('motion-move, part 1', 'FAIL a seventh [1.0 s]\nFAIL an eighth [2.0 s]\nmotion-move, part 1');
  assert.match(movePartsLine([{ part: '1', status: 1, text: eight, seconds: '1 s' }]).note, /\[600\.0 s\]" and 2 more, the whole of it: out\/work\/gate\/motion-move-part-1\.log; part 2: not run/);
  // A FAIL line is red whatever the exit and the count line say.
  assert.equal(movePartsLine([{ part: '1', status: 0, text: `FAIL a line [1.0 s]\n${ONE}`, seconds: '1 s' }, { part: '2', status: 0, text: TWO, seconds: '1 s' }, { part: '3', status: 0, text: THREE, seconds: '1 s' }]).pass, false);
});

test('the kept file of a part: its place, and what is written into it', () => {
  assert.equal(movePartKept('1'), 'out/work/gate/motion-move-part-1.log');
  assert.equal(movePartKept('2'), 'out/work/gate/motion-move-part-2.log');
  assert.equal(movePartKept('3'), 'out/work/gate/motion-move-part-3.log');
  assert.equal(new Set(MOVE_PARTS.map(movePartKept)).size, MOVE_PARTS.length);
  // What the part printed is kept to the letter; what it wrote as errors comes after it, under a line that says so.
  assert.equal(movePartText(SIX_RED, ''), SIX_RED);
  assert.equal(movePartText(SIX_RED, '  \n'), SIX_RED);
  assert.equal(movePartText(SIX_RED, undefined), SIX_RED);
  assert.equal(movePartText('', ''), '');
  assert.equal(movePartText(SIX_RED, 'Error: the page closed\n'), `${SIX_RED}\n--- written as errors (stderr) ---\nError: the page closed\n`);
  // The count line and the FAIL lines are read from the kept file as from the run.
  assert.equal(countLineOf(movePartText(SIX_RED, 'Error: x\n'), '1').failed, 6);
  assert.equal(moveFailLines(movePartText(SIX_RED, 'Error: x\n')).length, 6);
});

test('the gate keeps each part\'s output as the part ends, before the next part begins, and drops an earlier run\'s file first', () => {
  const gate = readFileSync(join(ROOT, 'tools', 'gate.mjs'), 'utf8');
  const from = gate.indexOf('const runs = MOVE_PARTS.map((part) => {');
  const to = gate.indexOf('const line = movePartsLine(runs);');
  assert.ok(from > 0 && to > from, 'the gate does not run the parts in a block that ends in movePartsLine(runs)');
  const block = gate.slice(from, to);
  const order = ['rmSync(join(ROOT, movePartKept(part)), { force: true });', "const one = timed(() => heavy(file, '--part', part));", 'writeFileSync(join(ROOT, movePartKept(part)), movePartText(one.text, clean(one.stderr)));', 'return { part, ...one };'];
  let at = -1;
  for (const piece of order) {
    const found = block.indexOf(piece);
    assert.ok(found > at, `the gate's block for the parts lacks, or has out of order: ${piece}`);
    at = found;
  }
  // The folder is one the repo never commits.
  assert.match(readFileSync(join(ROOT, '.gitignore'), 'utf8'), /^out\/work\/$/m);
  assert.ok(movePartKept('1').startsWith('out/work/'));
});
