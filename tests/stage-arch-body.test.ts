// THE SUN'S ARCH HAS A BODY (the lead's D753 of Dec 12, 2026, a first form). READ in code and MEASURED on stills of 5d8319bb: the tube's
// thickness is approved 07's, yet it read as two thin pale lines, for its dress was the rod's with `clear` and no body: between its
// two edges a clear solid shows the sky behind it unchanged. Held here (`archDress`, src/world/stage/index.ts; `ARCH.body`,
// src/world/stage/settings.ts): the tube stays clear (D413: never darker than what stands behind it), stays cut at the water, keeps
// its foot lights' colour, and has a body: a share of soft light in it. Its bright lines stay as they were.
import { describe, expect, it } from 'vitest';
import { ARCH_LIGHTS } from '../src/world/small/settings';
import { archDress, rodDress } from '../src/world/stage';
import { ARCH } from '../src/world/stage/settings';

describe('the Sun\'s arch: a clear tube with a body', () => {
  const radius = 0.04385, dress = archDress(radius);

  it('is the rod\'s dress, clear, cut at the water, with the lights\' own colour inside, as before', () => {
    expect(dress).toMatchObject(rodDress(radius));
    expect(dress.clear).toBe(true);
    expect(dress.waterCut).toEqual(ARCH.waterCut);
    expect(dress.inner).toEqual({ own: ARCH_LIGHTS.rgb });
  });

  it('has a body: the settings\' share of soft light and amount of bright lines, and nothing more', () => {
    expect(dress.blur).toBe(ARCH.body.blur);
    expect(dress.rim).toBe(ARCH.body.rim);
    expect(Object.keys(dress).sort()).toEqual([...Object.keys(rodDress(radius)), 'waterCut', 'clear', 'blur', 'rim', 'inner'].sort());
  });

  it('the body is soft light alone: less of it than the frosted lab, and the bright lines as they were', () => {
    // LAB 2 of 7:46 PM MT read as frosted glass at blur 0.5; 0.2 gave the crown 2 to 3 levels of 255 and no body by eye.
    expect(ARCH.body.blur).toBeGreaterThan(0.2);
    expect(ARCH.body.blur).toBeLessThan(0.5);
    // At rim 2 the feet's times lost their ground on the tube's image in the water: two words new under 3 to 1 (the type judge).
    expect(ARCH.body.rim).toBe(1);
  });
});
