// The point of light that climbs the Storm's rod (src/world/small/rodlight.ts; kit/spec/MOTION.md 8.3, Ambient).
import { describe, expect, it } from 'vitest';
import { rodClimb, rodClimbShare, rodLights } from '../src/world/small/rodlight';
import { ROD_LIGHT } from '../src/world/small/settings';

const BOX = [0.01, 0.2, 0.01], MARKS = [0.2, 0.4, 0.6, 0.8, 1];

describe('the point of light on the Storm rod', () => {
  it('climbs from the lowest mark to the highest, evenly, once a loop', () => {
    expect(rodClimb(MARKS, 0)).toBeCloseTo(0.2, 9);
    expect(rodClimb(MARKS, 0.5)).toBeCloseTo(0.6, 9);
    expect(rodClimb(MARKS, 0.999999)).toBeCloseTo(1, 4);
    expect(rodClimb(MARKS, 3.25)).toBeCloseTo(rodClimb(MARKS, 0.25)!, 9);
    for (let k = 1; k < 48; k += 1) expect(rodClimb(MARKS, k / 48)!).toBeGreaterThan(rodClimb(MARKS, (k - 1) / 48)!);
  });

  it('closes the loop on no light: it comes at the foot and goes at the top', () => {
    expect(rodClimbShare(0)).toBe(0);
    expect(rodClimbShare(1)).toBe(0);
    expect(rodClimbShare(0.5)).toBe(1);
    expect(rodClimbShare(ROD_LIGHT.ends / 2)).toBeCloseTo(0.5, 9);
    expect(rodClimbShare(1 - ROD_LIGHT.ends / 2)).toBeCloseTo(0.5, 9);
  });

  it('keeps the top mark lit through the whole loop, at one place and one amount', () => {
    for (const loop of [0, 0.13, 0.5, 0.77, 0.999]) {
      const top = rodLights(BOX, MARKS, loop)[0];
      expect(top.at).toEqual([0, 0.1, 0]);
      expect(top.amount).toBeCloseTo(ROD_LIGHT.top, 9);
    }
  });

  it('stands on the rod at the height of its way, inside the glass, never more than the glass holds', () => {
    const lights = rodLights(BOX, MARKS, 0.5);
    expect(lights).toHaveLength(2);
    expect(lights[1].at[0]).toBe(0);
    expect(lights[1].at[1]).toBeCloseTo((0.6 - 0.5) * 0.2, 9);
    expect(lights[1].amount).toBeCloseTo(ROD_LIGHT.amount, 9);
    expect(rodLights(BOX, MARKS, 0)).toHaveLength(1); // at the loop's seam the climbing point is out
  });

  it('gives no light to a rod with no mark, and less by night', () => {
    expect(rodLights(BOX, [], 0.5)).toEqual([]);
    const day = rodLights(BOX, MARKS, 0.5, 20)[1].amount, night = rodLights(BOX, MARKS, 0.5, -30)[1].amount;
    expect(night).toBeLessThan(day);
    expect(night).toBeGreaterThan(0);
  });
});
