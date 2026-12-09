// The contrast the proofs print (tools/lib/contrast.mjs): an ink mixed with its ground as a browser mixes it, in sRGB.
// The kit's five limits (kit/spec/SCREENS.md section 8, the MEASURED line; src/ui/frame/ink.ts INK_LIMITS) are this
// arithmetic at 4.5 to 1, to three places; the mix of two luminances that tests/type-ground.mjs printed until Dec 8, 2026
// is not (the lead's ruling of 3:44 AM MT that day).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contrastOf, groundLimitOf } from '../tools/lib/contrast.mjs';

/** The kit's table: the ink, and the largest relative luminance of the ground under it for 4.5 to 1. */
const KIT_LIMITS = [[1, 0.183], [0.85, 0.141], [0.76, 0.115], [0.74, 0.109], ['#9ad6ff', 0.099]];

test('contrast: the kit\'s five limits, to three places, are the ground at which each ink stands at 4.5 to 1', () => {
  for (const [ink, limit] of KIT_LIMITS) assert.equal(groundLimitOf(ink).toFixed(3), limit.toFixed(3), `ink ${ink}`);
});

test('contrast: at its limit an ink stands at 4.5 to 1, and white on black at 21 to 1', () => {
  for (const [ink] of KIT_LIMITS) assert.ok(Math.abs(contrastOf(ink, groundLimitOf(ink)) - 4.5) < 1e-6, `ink ${ink}`);
  assert.equal(contrastOf(1, 0).toFixed(2), '21.00');
});

test('contrast: the mix of the two luminances is too kind to an ink under white and is not this one', () => {
  const linear = (share, ground) => (share + (1 - share) * ground + 0.05) / (ground + 0.05);
  // The Map's headline at noon on Desktop, Dec 8, 2026: ink 0.88 on a ground of 0.157, printed 4.59 to 1 by the old mix
  // (from the ground before it was rounded): over 4.5 by the old mix, under it by the browser's.
  assert.ok(linear(0.88, 0.157) > 4.5);
  assert.equal(contrastOf(0.88, 0.157).toFixed(2), '4.36');
  // White is the same by both: nothing of the ground shows through it.
  assert.equal(contrastOf(1, 0.187).toFixed(2), linear(1, 0.187).toFixed(2));
});

test('contrast: an ink shown at a share over its own is the product of the two, and a colour takes its own channels', () => {
  assert.equal(contrastOf(0.85, 0.141, 1).toFixed(4), contrastOf(1, 0.141, 0.85).toFixed(4));
  assert.ok(contrastOf('#9ad6ff', 0.099) < contrastOf(1, 0.099));
  assert.throws(() => contrastOf('sky blue', 0.1), /share of white or a colour/);
});
