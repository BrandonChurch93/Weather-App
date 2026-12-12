// The far sea's broad patches (WATER.farPatch; the lead, Dec 6, 6:01 AM MT: one gain for the three sizes, a drift
// that closes over the loop). In numbers and in the shader's text.
import { describe, expect, it } from 'vitest';
import { backgroundFrag } from '../src/world/water/shaders';
import { WATER } from '../src/world/water/settings';
import { farPatchAxes, farPatchDrift, farPatchScale } from '../src/world/water/farPatch';

const RAD = Math.PI / 180;
const WIND_DEG = [0, 30, 90, 135, 180, 250, 359];
// The gain is a broad soft relief, never a second picture over the sea: its bound.
const GAIN_MOST = 0.25;
// The patches end before the plates: the widest stand of plates begins nearer than this, m before the eye.
const FROM_LEAST_M = 0.5;
const STEPS = 64;
const NEAR = 12; // digits

describe('the far sea\'s broad patches (WATER.farPatch)', () => {
  it('the axes: one along the wind and one across it, each over its tile\'s length', () => {
    const [alongM, acrossM] = WATER.farPatch.tileM;
    for (const deg of WIND_DEG) {
      const [ax, az, cx, cz] = farPatchAxes(deg * RAD);
      expect(Math.hypot(ax, az)).toBeCloseTo(1 / alongM, NEAR);
      expect(Math.hypot(cx, cz)).toBeCloseTo(1 / acrossM, NEAR);
      expect(ax * cx + az * cz).toBeCloseTo(0, NEAR);
      // A step of one tile along the wind counts one tile along and none across.
      const wx = Math.sin(deg * RAD), wz = -Math.cos(deg * RAD);
      expect(wx * alongM * ax + wz * alongM * az).toBeCloseTo(1, NEAR);
      expect(wx * alongM * cx + wz * alongM * cz).toBeCloseTo(0, NEAR);
    }
    // With the wind away from the eye the patches' long axis is the view's depth (z falls away from the eye).
    expect(farPatchAxes(0)[0]).toBeCloseTo(0, NEAR);
    expect(farPatchAxes(0)[1]).toBeCloseTo(-1 / alongM, NEAR);
  });
  it('the drift closes over the loop: a whole number of tiles, and it moves', () => {
    expect(Number.isInteger(WATER.farPatch.turns)).toBe(true);
    expect(WATER.farPatch.turns).toBeGreaterThanOrEqual(1);
    expect(farPatchDrift(0)).toBe(0);
    expect(Number.isInteger(farPatchDrift(1))).toBe(true);
    for (let i = 1; i <= STEPS; i += 1) expect(farPatchDrift(i / STEPS)).toBeGreaterThan(farPatchDrift((i - 1) / STEPS));
  });
  it('the scale: one gain, even about 1, whole at the ends of the soft span', () => {
    const { gain, centre, soft } = WATER.farPatch;
    expect(gain).toBeGreaterThan(0); expect(gain).toBeLessThanOrEqual(GAIN_MOST);
    expect(farPatchScale(centre)).toBeCloseTo(1, NEAR);
    expect(farPatchScale(0)).toBeCloseTo(1 - gain, NEAR); expect(farPatchScale(centre - soft)).toBeCloseTo(1 - gain, NEAR);
    expect(farPatchScale(1)).toBeCloseTo(1 + gain, NEAR); expect(farPatchScale(centre + soft)).toBeCloseTo(1 + gain, NEAR);
    let last = farPatchScale(0);
    for (let i = 1; i <= STEPS; i += 1) { const now = farPatchScale(i / STEPS); expect(now).toBeGreaterThanOrEqual(last); last = now; }
    expect(centre - soft).toBeGreaterThanOrEqual(0); expect(centre + soft).toBeLessThanOrEqual(1);
  });
  it('the window: from before the eye, so the plates\' water is the old one', () => {
    const [none, whole] = WATER.farPatch.fromM;
    expect(none).toBeGreaterThanOrEqual(FROM_LEAST_M);
    expect(whole).toBeGreaterThan(none);
    expect(WATER.farPatch.slice).toBeGreaterThanOrEqual(0); expect(WATER.farPatch.slice).toBeLessThan(1);
  });
  it('the shader: one read of the noise, only inside the window, moved by the loop times the whole turns', () => {
    const src = backgroundFrag(5, [1, 1]);
    expect(src).toContain('uniform vec4 uFarPatch;');
    expect(src).toContain('if(patchWin > 0.0){');
    expect(src).toContain(`dot(p.xz, uFarPatch.xy) - ${WATER.farPatch.turns.toFixed(1)} * uLoop`);
    expect(src).toContain(`sky *= 1.0 + ${WATER.farPatch.gain.toFixed(4)} * `);
    // Restated Dec 12 (was 1): the patches' own read, and the sea seen from high up reads the same axes once for its
    // turns (WATER.high, tests/water-high.test.ts). The patches' own read is still one: its line stands once.
    expect(src.split('uFarPatch.xy').length - 1).toBe(2);
    expect(src.split(`dot(p.xz, uFarPatch.xy) - ${WATER.farPatch.turns.toFixed(1)} * uLoop`).length - 1).toBe(1);
    // After the sky is read and before the mirror's blend.
    expect(src.indexOf('vec3 sky = skySpan(rSky, uSkySpan)')).toBeLessThan(src.indexOf('if(patchWin > 0.0){'));
    expect(src.indexOf('if(patchWin > 0.0){')).toBeLessThan(src.indexOf('float share = standShare(tz);'));
  });
});
