// The long forms of the Phase 2 gate (tools/lib/long-forms.mjs; `npm run gate -- --phase 2 --long`). Until Dec 9, 2026
// a gate run without --long said BY HAND, not run, for the pixel proof of a move, and said NOTHING of the other long
// form, every address over the world: a reader of the gate's lines could not tell it had not run. Both are said now,
// in one form; a BY HAND line is never counted as a pass and the gate's exit code is as it was.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../tools/lib/facts.mjs';
import { LONG_FORMS, notLongLine } from '../tools/lib/long-forms.mjs';

test('the pixel proof of a move is said not run, word for word as the gate said it before', () => {
  assert.deepEqual(notLongLine('move'), ['BY HAND', 'the pixel proof of a move', 'not run: `node tests/motion-move.mjs --part 1` and `--part 2` are the long form, run by `--long`']);
});

test('every address over the world is said not run, in the same form', () => {
  assert.deepEqual(notLongLine('world'), ['BY HAND', 'every address opens over the world, one frame each', 'not run: `node tests/every-address.mjs --world` is the long form, run by `--long`']);
  assert.deepEqual(Object.keys(LONG_FORMS), ['world', 'move']);
  for (const name of Object.keys(LONG_FORMS)) {
    const [word, what, why] = notLongLine(name);
    assert.equal(word, 'BY HAND');
    assert.ok(what.length > 0);
    assert.match(why, /^not run: `node tests\/[a-z-]+\.mjs .*the long form, run by `--long`$/);
  }
  assert.throws(() => notLongLine('other'), /other/);
});

test('the gate says each long form it did not run: the world\'s where its line would stand, the move\'s where it stood', () => {
  const text = readFileSync(join(ROOT, 'tools', 'gate.mjs'), 'utf8');
  // The world's long form runs under `if (long)`; without it the line is said.
  assert.match(text, /if \(long\) \{\n\s+const world = [^\n]+'--world'[^\n]+\n\s+say\([^\n]+\n\s+\} else say\(\.\.\.notLongLine\('world'\)\);/);
  assert.match(text, /if \(!long\) say\(\.\.\.notLongLine\('move'\)\);/);
  // Each long form the gate runs is one of the two named, and each is said exactly once when it is not run.
  assert.equal((text.match(/notLongLine\('world'\)/g) ?? []).length, 1);
  assert.equal((text.match(/notLongLine\('move'\)/g) ?? []).length, 1);
  assert.equal((text.match(/if \(!?long\)/g) ?? []).length, 2);
});
