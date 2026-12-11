// The verdict of the type's judge (tools/lib/type-verdict.mjs, read by tests/standin-type.mjs): a judge that names
// a word under the floor does not print `ok`, does not say PASSED and does not exit 0. The lead's ruling D433 of
// Dec 10, 2026, 8:52 PM MT, after the sky's rc1 on iPad named "80%" at 2.07 and at 2.94 to 1 and passed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT } from '../tools/lib/facts.mjs';
import { caseLine, caseVerdict, lastLine, tally } from '../tools/lib/type-verdict.mjs';

const word = (text, low) => ({ text, low });
const line = (words) => caseLine({ size: 'ipad', kind: 'rain', when: 'night', runs: 41, unread: [], pageErrors: 0, since: '12.0 s', floor: 3, ...words });

test('the case that passed: a word under 3 to 1 that is not on a stand-in fails its case, and the line begins FAIL', () => {
  const others = [word('80%', 2.07)];
  assert.deepEqual(caseVerdict({ others }), { failed: true, onStandIn: false, notOn: true });
  assert.equal(line({ others }), 'FAIL ipad rain night: 41 runs of type, 0 lost on a stand-in; 1 under 3 to 1 not on a stand-in: "80%" 2.07; page errors 0 [12.0 s]');
  const end = lastLine(tally([caseVerdict({ others }), caseVerdict({ others: [word('80%', 2.94)] }), caseVerdict({})]), 3, '30.0 s');
  assert.deepEqual(end, { line: '2 cases with a word under 3 to 1 (0 lost on a stand-in, 2 not on a stand-in), in 30.0 s', exit: 1 });
});

test('a word lost on a stand-in fails as it did, and the two kinds stay named apart on one line', () => {
  const lost = [word('NOW', 1.4)];
  const others = [word('8 PM', 2.32), word('9 PM', 2.5)];
  assert.equal(line({ lost, others }), 'FAIL ipad rain night: 41 runs of type, 1 lost on a stand-in: "NOW" 1.4; 2 under 3 to 1 not on a stand-in: "8 PM" 2.32; "9 PM" 2.5; page errors 0 [12.0 s]');
  // A case with words of both kinds is one case, counted once in each kind.
  assert.deepEqual(tally([caseVerdict({ lost, others }), caseVerdict({ lost })]), { cases: 2, onStandIn: 2, notOn: 1 });
  assert.equal(lastLine({ cases: 2, onStandIn: 2, notOn: 1 }, 3, '9.0 s').line, '2 cases with a word under 3 to 1 (2 lost on a stand-in, 1 not on a stand-in), in 9.0 s');
});

test('a word left on a kind\'s own sculpture is a named word too: its case fails', () => {
  assert.deepEqual(caseVerdict({ left: [word('NOW', 2.1)] }), { failed: true, onStandIn: true, notOn: false });
  assert.match(line({ left: [word('NOW', 2.1)] }), /^FAIL /);
});

test('PASSED and exit 0 only where no word is named, and then the line begins ok as it always did', () => {
  assert.deepEqual(caseVerdict({ lost: [], left: [], others: [] }), { failed: false, onStandIn: false, notOn: false });
  assert.equal(line({}), 'ok   ipad rain night: 41 runs of type, 0 lost on a stand-in; 0 under 3 to 1 not on a stand-in; page errors 0 [12.0 s]');
  assert.equal(caseLine({ size: 'iphone', kind: 'fog', when: 'day', runs: 30, unread: ['a', 'b'], pageErrors: 1, since: '1.0 s', floor: 3 }), 'ok   iphone fog day: 30 runs of type, 0 lost on a stand-in; 0 under 3 to 1 not on a stand-in; colour not read: a, b; page errors 1 [1.0 s]');
  assert.deepEqual(lastLine(tally([caseVerdict({}), caseVerdict({})]), 3, '5.0 s'), { line: 'PASSED in 5.0 s', exit: 0 });
  assert.deepEqual(lastLine(tally([]), 3, '0.0 s'), { line: 'PASSED in 0.0 s', exit: 0 });
});

test('the judge itself ends by this verdict and no other, and what it measures is letter for letter as it was', () => {
  const text = readFileSync(join(ROOT, 'tests', 'standin-type.mjs'), 'utf8');
  // The verdict: every case's three lists go to caseVerdict, the line is caseLine's, the end is lastLine's.
  assert.ok(text.includes('verdicts.push(caseVerdict({ lost, left, others }));'));
  assert.ok(text.includes('const end = lastLine(tally(verdicts), READ_FLOOR, since());\nconsole.log(end.line);\nprocess.exit(end.exit);'));
  assert.equal((text.match(/process\.exit\(/g) ?? []).length, 2, 'two ways out: over the limit (3), and the verdict\'s');
  assert.ok(!/PASSED/.test(text.replace(/^\s*(\/\/|\*).*$/gm, '')), 'the judge writes PASSED nowhere itself');
  assert.ok(!text.includes('failed === 0'));
  // The measure: the floor, the share, and the split of the words under the floor.
  for (const kept of [
    'const READ_FLOOR = 3;',
    'const LOW_SHARE = 0.25;',
    'const FLAG_STEP = 8;',
    'const onOne = read.words.filter((one) => !one.reads && one.standIn > LOW_SHARE);',
    'const left = onOne.filter((one) => (LEFT[`${size} ${kind} ${when}`] ?? []).includes(one.text));',
    'const lost = onOne.filter((one) => !left.includes(one));',
    'const others = read.words.filter((one) => !one.reads && !(one.standIn > LOW_SHARE));',
    'reads: low >= floor',
  ]) assert.ok(text.includes(kept), kept);
});
