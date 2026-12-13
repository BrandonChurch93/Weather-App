// THE SUN'S ARCH HAS A BODY (the lead's D753 of Dec 12, 2026, a first form). READ in code and MEASURED on stills of 5d8319bb: the tube's
// thickness is approved 07's, yet it read as two thin pale lines, for its dress was the rod's with `clear` and no body: between its
// two edges a clear solid shows the sky behind it unchanged. Held here (`archDress`, src/world/stage/index.ts; `ARCH.body`,
// src/world/stage/settings.ts): the tube stays clear (D413: never darker than what stands behind it), stays cut at the water, keeps
// its foot lights' colour, and has a body: a share of soft light in it. Its bright lines stay as they were.
// RESTATED Dec 13, 2026 (the lead's D951, row 490): that body read as pale flat slabs at the feet, and the tube is dark clear glass now,
// not held clear (tests/stage-arch-glass.test.ts holds the new body). What stays true of the first form is held here.
import { describe, expect, it } from 'vitest';
import { ARCH_LIGHTS } from '../src/world/small/settings';
import { archDress, rodDress } from '../src/world/stage';
import { ARCH } from '../src/world/stage/settings';

describe('the Sun\'s arch: a tube with a body', () => {
  const radius = 0.04385, dress = archDress(radius);

  it('is the rod\'s dress, cut at the water, with the lights\' own colour inside, as before; no longer held clear', () => {
    expect(dress).toMatchObject(rodDress(radius));
    expect(dress.clear).toBeUndefined();
    expect(dress.waterCut).toEqual(ARCH.waterCut);
    expect(dress.inner).toEqual({ own: ARCH_LIGHTS.rgb });
  });

  it('has a body: the settings\' share of soft light and amount of bright lines, with the body\'s other words and nothing more', () => {
    expect(dress.blur).toBe(ARCH.body.blur);
    expect(dress.rim).toBe(ARCH.body.rim);
    expect(Object.keys(dress).sort()).toEqual([...Object.keys(rodDress(radius)), 'waterCut', ...Object.keys(ARCH.body), 'inner'].sort());
  });

  it('the soft light is less than the frosted lab\'s, and the bright lines under the amount that cost the feet\'s times their ground', () => {
    // LAB 2 of Dec 12, 7:46 PM MT read as frosted glass at blur 0.5; held clear, 0.35 read as a pale slab at the feet (D951).
    expect(ARCH.body.blur).toBeGreaterThan(0);
    expect(ARCH.body.blur).toBeLessThan(0.35);
    // At rim 2 the feet's times lost their ground on the tube's image in the water, with the clear body and with the dark one (0.258 of a limit of 0.141).
    expect(ARCH.body.rim).toBeGreaterThanOrEqual(1);
    expect(ARCH.body.rim).toBeLessThan(2);
  });
});
