// node --test tests/tools-held-layouts.test.mjs
// The gate's three lines of "the weather held and let go": tests/motion-held.mjs once for each layout, each line with
// its own exit code and count line, a red line naming the failing move by the file's own FAIL lines
// (tools/lib/held-layouts.mjs; the lead's rulings of 3:27 PM and 3:40 PM MT, Dec 9, 2026).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT } from '../tools/lib/facts.mjs';
import { HELD_LAYOUTS, HELD_MOVES, heldArgs, heldCountLine, heldFailLines, heldKept, heldLayoutLine, heldNotDone } from '../tools/lib/held-layouts.mjs';

// The lines as the file wrote them on tree 35 at 3407463b and on c1d832d0, Dec 9, 2026 (the move run alone on iPhone).
const FAIL_LINE = 'FAIL iphone, screen: its start is the left address drawn alone [78.8 s]';
const RED = [
  'ok   iphone, screen: the runtime names the move screen-to-screen at its start (screen-to-screen) [37.1 s]',
  'ok   iphone, screen: its 3 instants are 3 pictures [48.4 s]',
  FAIL_LINE,
  '     [78.8 s] iphone, screen: /now?kind=rain to /week?kind=rain, 1 bars',
  'ok   iphone: the page threw nothing () [78.8 s]',
  'ok   iphone: nothing was called outside the page [78.8 s]',
  'motion held: 1 failed', '',
].join('\n');
const green = (layout, moves = 5) => [
  `ok   ${layout}, size: the frame follows, 1440 desktop, 1194 ipad, 1194 ipad [138.7 s]`,
  `     [138.7 s] ${layout}, size: /now?kind=rain&size=${layout} to /now?kind=rain&size=ipad, 0.5 bars`,
  `ok   ${layout}: the page threw nothing () [138.7 s]`,
  `ok   ${layout}: nothing was called outside the page [138.7 s]`,
  `motion held: pass, ${moves} moves on ${layout}`, '',
].join('\n');
// What the limit leaves (tests/motion-steps.mjs): no count line, and the failure only as a number.
const OVER = 'ok   iphone, kind: its 3 instants are 3 pictures [1490.2 s]\nNOT DONE: over the limit of 25 minutes; 1 failed so far\n';

test('the file is run once for each layout, in the gate\'s order, with the file\'s own switch', () => {
  assert.deepEqual(HELD_LAYOUTS, ['desktop', 'ipad', 'iphone']);
  assert.deepEqual(heldArgs('ipad'), ['tests/motion-held.mjs', '--layouts', 'ipad']);
  assert.deepEqual(heldKept('iphone'), { log: 'out/work/gate/motion-held-iphone.log', record: 'out/work/gate/motion-held-iphone.json' });
});

test('the file\'s count line, its FAIL lines and the limit\'s line are read as the file wrote them', () => {
  assert.deepEqual(heldCountLine(green('desktop')), { line: 'motion held: pass, 5 moves on desktop', pass: true, moves: 5, layouts: 'desktop', failed: 0 });
  assert.deepEqual(heldCountLine(RED), { line: 'motion held: 1 failed', pass: false, moves: null, layouts: null, failed: 1 });
  assert.equal(heldCountLine(OVER), null);
  assert.equal(heldCountLine(''), null);
  assert.deepEqual(heldFailLines(RED), [FAIL_LINE]);
  assert.deepEqual(heldFailLines(green('ipad')), []);
  assert.equal(heldNotDone(OVER), 'NOT DONE: over the limit of 25 minutes; 1 failed so far');
  assert.equal(heldNotDone(RED), null);
});

test('a layout\'s line is green only where the file ended 0 and its count line says pass with the five moves on that layout', () => {
  const line = heldLayoutLine('desktop', { status: 0, text: green('desktop'), seconds: '697 s' });
  assert.equal(line.pass, true);
  assert.equal(line.note, 'exit 0, "motion held: pass, 5 moves on desktop", 697 s; the whole of it: out/work/gate/motion-held-desktop.log');
  // Fewer moves than the layout has, another layout, or all three at once: not what the gate asked for.
  for (const text of [green('desktop', 4), green('ipad'), green('desktop, ipad, iphone', 15)]) {
    const other = heldLayoutLine('desktop', { status: 0, text, seconds: '1 s' });
    assert.equal(other.pass, false);
    assert.match(other.note, /; not the 5 moves on desktop the gate asked for; /);
  }
  assert.equal(HELD_MOVES, 5);
  // An exit that is not 0 is red whatever the count line says.
  assert.equal(heldLayoutLine('desktop', { status: 1, text: green('desktop'), seconds: '1 s' }).pass, false);
});

test('a red line names the failing move: the file\'s FAIL lines are quoted whole beside its exit and its count line', () => {
  const line = heldLayoutLine('iphone', { status: 1, text: RED, seconds: '301 s' });
  assert.equal(line.pass, false);
  assert.equal(line.note, `exit 1, "motion held: 1 failed", 301 s; its FAIL lines whole: "${FAIL_LINE}"; the whole of it: out/work/gate/motion-held-iphone.log`);
  // A FAIL line is red even where the exit is 0 and the count line says pass.
  assert.equal(heldLayoutLine('iphone', { status: 0, text: `${FAIL_LINE}\n${green('iphone')}`, seconds: '1 s' }).pass, false);
  // More than six are counted, not all quoted.
  const many = heldLayoutLine('iphone', { status: 1, text: `${Array.from({ length: 8 }, (_, i) => `FAIL iphone, kind: line ${i} [1.0 s]`).join('\n')}\nmotion held: 8 failed\n`, seconds: '1 s' });
  assert.match(many.note, /"FAIL iphone, kind: line 5 \[1\.0 s\]" and 2 more; the whole of it/);
  assert.doesNotMatch(many.note, /line 6/);
});

test('a run the limit ended is red, with the limit\'s line quoted and no count line claimed', () => {
  const line = heldLayoutLine('iphone', { status: 3, text: OVER, seconds: '1501 s' });
  assert.equal(line.pass, false);
  assert.equal(line.note, 'exit 3, NO COUNT LINE (its last line: "NOT DONE: over the limit of 25 minutes; 1 failed so far"), 1501 s; "NOT DONE: over the limit of 25 minutes; 1 failed so far"; the whole of it: out/work/gate/motion-held-iphone.log');
  // A browser that ended with nothing printed.
  const none = heldLayoutLine('ipad', { status: 1, text: '', seconds: '2 s' });
  assert.equal(none.pass, false);
  assert.match(none.note, /^exit 1, NO COUNT LINE \(its last line: ""\), 2 s; the whole of it/);
});

test('the gate runs the file by layout and no longer with no switch, and the file still takes the switch and writes the count line read here', () => {
  const gate = readFileSync(join(ROOT, 'tools', 'gate.mjs'), 'utf8');
  assert.match(gate, /for \(const layout of HELD_LAYOUTS\)/);
  assert.match(gate, /timed\(\(\) => heavy\(\.\.\.heldArgs\(layout\)\)\)/);
  assert.match(gate, /heldLayoutLine\(layout, one\)/);
  assert.doesNotMatch(gate, /\['tests\/motion-held\.mjs', /);
  const file = readFileSync(join(ROOT, 'tests', 'motion-held.mjs'), 'utf8');
  assert.match(file, /arg\('layouts', 'desktop,ipad,iphone'\)\.split\(','\)/);
  assert.match(file, /`motion held: pass, \$\{record\.length\} moves on \$\{LAYOUTS\.join\(', '\)\}`/);
  assert.match(file, /`motion held: \$\{failures\.length\} failed`/);
  assert.match(file, /arg\('moves', 'kind,place,screen,hour,size'\)/);
});
