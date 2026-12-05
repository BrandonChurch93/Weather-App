import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rimOfTouch } from '../src/world/family/index';

// kit/spec/MOTION.md 9.6: hover brightens a plate's rim 15%; the state comes from the frame's object, never from the browser.
describe('the family reads the touch on a plate', () => {
  it('takes the rim brightness the object carries, 1 with none', () => {
    expect(rimOfTouch({ touch: { rise: 0.03, rimBrightness: 1.15, ringOfLight: null, atPx: null } })).toBe(1.15);
    expect(rimOfTouch({ touch: null })).toBe(1);
    expect(rimOfTouch({})).toBe(1);
  });
  it('never makes a touched rim darker', () => {
    expect(rimOfTouch({ touch: { rimBrightness: 0.9 } })).toBe(1);
    expect(rimOfTouch({ touch: { rimBrightness: Number.NaN } })).toBe(1);
  });
  it('draws it: the plates drawer sets the amount for its draw and puts it back, and the glass brightens all of a slab but its flat top', () => {
    const drawer = readFileSync('src/world/family/index.ts', 'utf8');
    expect(drawer).toMatch(/one\.dress\.rimTimes\(rimOfTouch\(plate\)\);\s+one\.dress\.draw\(pass, model\);\s+one\.dress\.rimTimes\(1\);/);
    const glass = readFileSync('src/world/glass/shaders.ts', 'utf8');
    expect(glass).toContain('if(!isSlab){ trans *= uSlabFill.w; refl *= uSlabFill.w; }');
    const dress = readFileSync('src/world/glass/dress.ts', 'utf8');
    expect(dress).toContain('const t = Math.max(1, times);');
  });
});
