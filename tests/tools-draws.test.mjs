// The draws of a frame against the kit's table, with no browser (tools/lib/draws.mjs; the page is tools/draws.mjs's:
// `npm run draws -- --kind blizzard --level low`). The lead's order of Dec 8, 2026, 7:00 PM MT (fault 163).
// 1. `lineOf`: the table's own number for a size and a level, null where it holds none.
// 2. `verdict`: a frame over the line is exit 1 and is named; a frame with no count is NOT READ (exit 2), never within the line;
//    a frame AT the line is within it.
// 3. `partTable` and `countLine`: the parts in order, the draws in no part, and the last line's words.
// 4. tools/draws.mjs, read as text: it opens a live page (no capture word), retries nothing, and has its script row.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readJson } from '../tools/lib/facts.mjs';
import { countLine, lineOf, ownedOf, partTable, phaseOf, verdict } from '../tools/lib/draws.mjs';

const frame = (at, phase, calls, parts = {}) => ({ at, phase, calls, byPart: Object.fromEntries(Object.entries(parts).map(([name, n]) => [name, { calls: n }])) });

test('lineOf: the line is the table\'s own, for every named size and level; a size of the table\'s none has no line', () => {
  const config = readJson('config/showcase.json');
  for (const size of ['desktop', 'ipad', 'iphone']) for (const level of ['high', 'medium', 'low']) {
    assert.equal(lineOf(config, size, level), config.tiers.budgets[size][level].maxDrawCalls);
    assert.ok(lineOf(config, size, level) > 0);
  }
  assert.equal(lineOf(config, '704x396', 'low'), null);
  assert.equal(lineOf(config, 'desktop', 'lowest'), null);
  assert.equal(lineOf({}, 'desktop', 'low'), null);
});

test('verdict: over the line is exit 1 and named; at the line is within; no count is NOT READ and never green', () => {
  const within = verdict([frame(40, 'opening', 100), frame(90, 'opening', 140), frame(340, 'rest', 138)], 140);
  assert.equal(within.exit, 0);
  assert.equal(within.over.length, 0);
  assert.deepEqual([within.most.calls, within.most.at], [140, 90]);
  const over = verdict([frame(40, 'opening', 100), frame(90, 'opening', 146), frame(340, 'rest', 141), frame(590, 'rest', 140)], 140);
  assert.equal(over.exit, 1);
  assert.deepEqual(over.over.map((one) => [one.at, one.calls]), [[90, 146], [340, 141]]);
  const unread = verdict([frame(40, 'opening', 100), frame(90, 'opening', null)], 140);
  assert.equal(unread.exit, 2, 'a frame with no count is not within the line');
  assert.equal(unread.unread.length, 1);
  assert.equal(verdict([frame(40, 'opening', 146), frame(90, 'opening', null)], 140).exit, 1, 'over is over, read whole or not');
  assert.equal(verdict([frame(40, 'opening', 100)], null).exit, 2, 'no line: nothing is judged');
  assert.equal(verdict([], 140).exit, 2, 'no frame: nothing is judged');
});

test('phaseOf, partTable, countLine: the most and the last of a phase, the parts most first, the draws in no part, the last line', () => {
  const frames = [frame(40, 'opening', 100, { snow: 20, sky: 2 }), frame(90, 'opening', 146, { snow: 51, 'small-icons': 30, sky: 2 }), frame(340, 'rest', 142, { snow: 47, 'small-icons': 30, sky: 2 }), frame(590, 'rest', 140, { snow: 45, 'small-icons': 30, sky: 2 })];
  const opening = phaseOf(frames, 'opening'), rest = phaseOf(frames, 'rest');
  assert.deepEqual([opening.frames, opening.most.calls, opening.least.calls], [2, 146, 100]);
  assert.deepEqual([rest.frames, rest.most.calls, rest.least.calls, rest.last.calls], [2, 142, 140, 140]);
  assert.equal(phaseOf(frames, 'none').most, null);
  assert.equal(ownedOf(frames[1]), 83);
  const table = partTable([{ title: 'peak', frame: opening.most }, { title: 'rest most', frame: rest.most }, { title: 'rest last', frame: rest.last }]);
  assert.match(table[0], /^part\s+peak\s+rest most\s+rest last$/);
  assert.match(table[1], /^snow\s+51\s+47\s+45$/);
  assert.match(table[2], /^small-icons\s+30\s+30\s+30$/);
  assert.equal(table.length, 8, 'a part that draws nothing in these frames has no line');
  assert.equal(table[table.length - 4], '(0 more part(s) the world names draw nothing in these frames)');
  assert.match(partTable([{ title: 'peak', frame: frame(40, 'opening', 9, { snow: 4, rain: 0, rod: 0 }) }]).join('|'), /\|snow\s+4\|\(2 more part\(s\) the world names draw nothing in these frames\)\|/);
  assert.match(table[table.length - 3], /^\(sum of the parts\)\s+83\s+79\s+77$/);
  assert.match(table[table.length - 2], /^\(the frame, all draws\)\s+146\s+142\s+140$/);
  assert.match(table[table.length - 1], /^\(in no part\)\s+63\s+63\s+63$/);
  assert.equal(partTable([{ title: 'peak', frame: null }, { title: 'rest last', frame: rest.last }])[0].includes('peak'), false, 'a phase with no frame has no column');
  assert.match(countLine(verdict(frames, 140), 'desktop low, x'), /^draws: OVER THE LINE: 2 of 4 frames read are over 140 draws, desktop low, x; the most 146 at 90 ms \(opening\), 6 over$/);
  assert.match(countLine(verdict(frames, 150), 'desktop low, x'), /^draws: within the line: 0 of 4 frames read are over 150 draws, desktop low, x; the most 146 at 90 ms \(opening\)$/);
  assert.match(countLine(verdict([...frames, frame(840, 'rest', null)], 150), 'x'), /^draws: NOT ALL READ: 0 of 4 frames read are over 150 draws, x; .*; 1 frame\(s\) NOT READ/);
  assert.match(countLine(verdict(frames, null), '704x396 low'), /^draws: NOT READ: the table holds no line for 704x396 low$/);
  assert.match(countLine(verdict([], 140), 'x'), /^draws: NOT READ: no frame of x gave a count$/);
});

test('tools/draws.mjs: a live page at the level named, nothing retried, and its script row', () => {
  const text = readFileSync(join(ROOT, 'tools', 'draws.mjs'), 'utf8');
  assert.ok(!/mode=capture/.test(text), 'the page carries no capture word');
  assert.match(text, /`level=\$\{level\}`, 'gate=off'/);
  assert.match(text, /process\.exit\(found\.exit === 1 \? 1 : faults\.length > 0 \? 2 : found\.exit\)/, 'over the line is exit 1 before any other word');
  assert.ok(!/retry|again\(/i.test(text.replace(/Nothing is drawn twice and nothing is retried[^\n]*/, '')), 'no retry by the tool');
  assert.match(text, /mustBeWhole\(build\)/);
  assert.equal(readJson('package.json').scripts.draws, 'node tools/draws.mjs');
});
