// node --test tests/tools-step-guard.test.mjs
// The guard against a hang, step by step (tools/lib/step-guard.mjs; the lead's ruling of 8:11 PM MT, Dec 10, 2026):
// many honest steps never add up to a red; one step that outruns its own limit ends the run with its name; and
// tests/motion-again.mjs uses it without a word of its hashes' equality changed. No browser opens here.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT } from '../tools/lib/facts.mjs';
import { stepGuard } from '../tools/lib/step-guard.mjs';

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

test('many steps, each under its limit, are never over, however long they are together', async () => {
  const over = [];
  const guard = stepGuard({ seconds: 0.2, over: (line) => over.push(line) });
  for (let n = 1; n <= 6; n += 1) { guard.step(`draw ${n}`); await wait(80); }
  guard.end();
  await wait(300);
  assert.deepEqual(over, []);
  const ended = guard.ended();
  assert.equal(ended.length, 6);
  // Together they ran over twice the limit of one.
  assert.ok(ended.reduce((sum, one) => sum + one.seconds, 0) > 0.4);
  for (const one of ended) assert.ok(one.seconds < 0.2, `${one.label}: ${one.seconds}`);
  assert.match(guard.line(), /^6 steps, each under its limit \(0\.2 s a step, a guard against a hang\); the longest \d+\.\d s, "draw \d"$/);
});

test('one step over its limit ends the run once, with the step\'s number, name and limit', async () => {
  const over = [];
  const guard = stepGuard({ seconds: 0.1, over: (line) => over.push(line) });
  guard.step('draw 1'); await wait(20);
  guard.step('draw 2'); await wait(250);
  assert.deepEqual(over, ['OVER THE LIMIT: step 2, "draw 2", ran over its 0.1 s (the limit is a step\'s, a guard against a hang; 1 steps ended before it)']);
  guard.end();
  await wait(150);
  assert.equal(over.length, 1);
});

test('a step may name its own limit, the count line says each limit used, and no clock is left after the end', async () => {
  const over = [];
  let clock = 0;
  const guard = stepGuard({ seconds: 90, over: (line) => over.push(line), now: () => clock });
  guard.step('the browser and the page open', 180); clock += 39_300;
  guard.step('draw 1, loop frame 0'); clock += 21_600;
  guard.step('draw 2, loop frame 239'); clock += 26_400;
  guard.end();
  assert.equal(guard.line(), '3 steps, each under its limit (90 s and 180 s a step, a guard against a hang); the longest 39.3 s, "the browser and the page open"');
  assert.deepEqual(guard.ended().map((one) => [one.label, one.seconds, one.limit]), [['the browser and the page open', 39.3, 180], ['draw 1, loop frame 0', 21.6, 90], ['draw 2, loop frame 239', 26.4, 90]]);
  assert.deepEqual(over, []);
  assert.throws(() => stepGuard({ seconds: 0, over: () => {} }), /a limit in seconds/);
  assert.throws(() => guard.step('no limit', 0), /a limit in seconds/);
  guard.end();
  // An empty guard says its limit all the same.
  assert.equal(stepGuard({ seconds: 90, over: () => {} }).line(), '0 steps, each under its limit (90 s a step, a guard against a hang)');
});

test('tests/motion-again.mjs: the limit is a draw\'s, the count line is printed, and the hashes\' equality stands as written', () => {
  const text = readFileSync(join(ROOT, 'tests', 'motion-again.mjs'), 'utf8');
  assert.ok(!text.includes('LIMIT_MINUTES'), 'the limit over the whole run is gone');
  assert.ok(text.includes('const DRAW_LIMIT_SECONDS = 90;'));
  assert.ok(text.includes('const read = (n) => { draws += 1; guard.step(`draw ${draws}, loop frame ${n}`); return draw(n); };'));
  assert.ok(text.includes('console.log(`motion-again: ${checks} check lines, ${failed} failed, in ${((Date.now() - began) / 1000).toFixed(1)} s; ${guard.line()}`);'));
  // A hang still ends the run with exit 3, apart from two pictures (1).
  assert.ok(text.includes('process.exit(3); } });'));
  // The four lines that judge, letter for letter as they stood before the mend (commit 5f59b76a).
  for (const line of [
    "  check(new Set(afterLast.map((one) => one.hash)).size === 1 && new Set(afterStart.map((one) => one.hash)).size === 1, 'drawn after the same frame, the frame is the same picture three times out of three');",
    '  check(afterLast[0].hash === afterStart[0].hash, `loop frame ${n} is one picture whatever was drawn before it (Q39)`);',
    "  check(words.length === 0, 'and no word of the frame, the objects, the events, the move or the world differs between the two draws');",
    '  check(app.errors.length === 0, `the page threw nothing (${app.errors.join(\'; \')})`);',
    "console.log(failed === 0 ? 'PASSED' : `${failed} failed`);",
    'process.exit(failed === 0 ? 0 : 1);',
  ]) assert.ok(text.includes(line), line);
});
