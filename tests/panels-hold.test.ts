// The glass holds a bright ground down (src/world/panels/settings.ts, HOLD): the arithmetic of the shader's line, and that the shader carries the same numbers.
import { describe, expect, it } from 'vitest';
import { HOLD, holdOf } from '../src/world/panels/settings';
import { PANEL_FRAG } from '../src/world/panels/shaders';

describe('the glass over a bright ground', () => {
  it('a ground under the bend is kept as it comes', () => {
    for (const x of [0, 0.004, 0.035, 0.06, 0.089, HOLD.from]) expect(holdOf(x)).toBe(x);
  });
  it('over the bend it rises ever more slowly and never passes the most', () => {
    let before: number = HOLD.from;
    for (const x of [0.1, 0.13, 0.171, 0.194, 0.327, 0.411]) {
      const held = holdOf(x);
      expect(held).toBeGreaterThan(before);
      expect(held).toBeLessThan(HOLD.most);
      expect(held).toBeLessThan(x);
      before = held;
    }
    // Far over it (a sun in the glass) the glass sits at the most, to the float's last place, and no higher.
    for (const x of [1, 8, 400]) expect(holdOf(x)).toBeLessThanOrEqual(HOLD.most);
    // No step at the bend: just over it the glass is all but what came.
    expect(holdOf(HOLD.from + 1e-4)).toBeCloseTo(HOLD.from + 1e-4, 6);
  });
  it('Fog\'s sky (0.41 as it comes, MEASURED on the raw view) is held under white type\'s row of the table', () => {
    // 0.171 of light in the glass reads 0.183 on the screen (MEASURED): the kept scene and the look's tint stay under it.
    expect(holdOf(0.411) + 0.017).toBeLessThan(0.171);
  });
  it('the shader carries the same two numbers', () => {
    expect(PANEL_FRAG).toContain(`if(held > ${HOLD.from.toFixed(3)})`);
    expect(PANEL_FRAG).toContain(`${(HOLD.most - HOLD.from).toFixed(3)} * (1.0 - exp((${HOLD.from.toFixed(3)} - held) / ${(HOLD.most - HOLD.from).toFixed(3)}))`);
  });
});
