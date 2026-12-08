// The night's dark band under the line (WATER.farLift; the lead, Dec 6: the band is the water's, under the line
// only, scaled by the sky's own night share, nothing by day). In numbers and in the shader's text.
import { describe, expect, it } from 'vitest';
import { backgroundFrag } from '../src/world/water/shaders';
import { WATER } from '../src/world/water/settings';
import { farLiftRise, farLiftShare } from '../src/world/water/farLift';
import { nightShare } from '../src/world/sky/air';

// Sun heights, degrees: the end of civil twilight and the end of astronomical twilight (the sky's night share
// runs between them), and the sun of the day.
const CIVIL_END_DEG = -6, ASTRO_END_DEG = -18, NOON_DEG = 40, SET_DEG = 0;
// The join under the horizon ends above the band's foot, and the band ends far above the plates: bounds on the
// named shares of the frame's height.
const NONE_BY_MOST = 0.05;
const RISE_MOST = 0.5;
const STEPS = 48;
const EPS = 1e-9;
const NEAR = 3; // digits

describe('the night\'s dark band under the line (WATER.farLift)', () => {
  it('is nothing by day, to the bit, and whole by night', () => {
    expect(farLiftRise(NOON_DEG)).toBe(0);
    expect(farLiftRise(SET_DEG)).toBe(0);
    expect(farLiftRise(CIVIL_END_DEG)).toBeCloseTo(0, NEAR);
    expect(farLiftRise(ASTRO_END_DEG)).toBeCloseTo(WATER.farLift.rise, NEAR);
    expect(farLiftRise(-90)).toBe(WATER.farLift.rise);
  });

  it('comes in with the sky\'s own night share, with no step', () => {
    let last = farLiftRise(CIVIL_END_DEG), most = 0;
    for (let i = 1; i <= STEPS; i++) {
      const deg = CIVIL_END_DEG + (ASTRO_END_DEG - CIVIL_END_DEG) * (i / STEPS);
      const now = farLiftRise(deg);
      expect(now).toBeCloseTo(WATER.farLift.rise * nightShare(deg), 12);
      expect(now).toBeGreaterThanOrEqual(last - EPS);
      most = Math.max(most, now - last); last = now;
    }
    // no step of the 48 carries more than a tenth of the whole rise
    expect(most).toBeLessThan(WATER.farLift.rise / 10);
  });

  it('is whole near the line and gone a little under it', () => {
    const { rise, wholeTo, noneBy } = WATER.farLift;
    expect(rise).toBeGreaterThan(0); expect(rise).toBeLessThanOrEqual(RISE_MOST);
    expect(wholeTo).toBeGreaterThan(0); expect(noneBy).toBeGreaterThan(wholeTo); expect(noneBy).toBeLessThanOrEqual(NONE_BY_MOST);
    expect(farLiftShare(0)).toBe(1); expect(farLiftShare(wholeTo)).toBe(1);
    expect(farLiftShare((wholeTo + noneBy) / 2)).toBeCloseTo(0.5, 12);
    expect(farLiftShare(noneBy)).toBe(0); expect(farLiftShare(1)).toBe(0);
  });

  it('stands in the shader as one guarded read, off when the rise is nothing', () => {
    const src = backgroundFrag(WATER.trains);
    expect(src).toContain('uniform vec3 uFarLift;');
    expect(src).toContain('if(uFarLift.x > 0.0){');
    expect(src).toContain('rSky = safeNormalize(vec3(rSky.x, rSky.y + uFarLift.x * (1.0 - smoothstep(uFarLift.y, uFarLift.z, underLine)), rSky.z));');
    // it changes the read of the sky alone, before the sky is read
    expect(src.indexOf('if(uFarLift.x > 0.0){')).toBeLessThan(src.indexOf('vec3 sky = skySpan(rSky, uSkySpan)'));
    expect(src.indexOf('vec3 rSky = ')).toBeLessThan(src.indexOf('if(uFarLift.x > 0.0){'));
  });
});
