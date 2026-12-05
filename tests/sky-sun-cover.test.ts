// The cover over the sun lives in light(), one place (kit/03-METHOD.md part 4, one light): the direct light every
// reader takes is the sun after the air times the share the sky's cloud lets through. So under a fully covered sun
// the bow, the glass's bright lines and the glints, which are all that light times something, are exactly zero.
import { describe, expect, it } from 'vitest';
import { BREAK, DECK } from '../src/world/sky/constants';
import { breakOf, breakOpen, sunShare } from '../src/world/sky/air';
import { setSky, skyUniforms } from '../src/world/sky';
import { ENV, ENV_PANO } from '../src/world/light/env';

const deg = Math.PI / 180;
// The Showcase sun: 7.54 degrees up.
const SUN: [number, number, number] = [-Math.cos(7.54 * deg) * 0.6, Math.sin(7.54 * deg), -Math.cos(7.54 * deg) * 0.8];

describe('sky-sun-cover', () => {
  it('light() hands the sun times the share, in both forms of the light', () => {
    for (const glsl of [ENV, ENV_PANO]) {
      expect(glsl).toContain('Light light(vec3 p, vec3 n){ return Light(uSunCol * uSunShare, uSunDir, uZenithLight, uHorizonLight, uSeaUp, uSunShare, lightNear(p, n), uSunSeen * uSunShare); }');
    }
  });

  it('a fully covered sun gives exactly zero: no break, full cover', () => {
    expect(sunShare(SUN, 1, 'rain')).toBe(0);
    const u = skyUniforms();
    setSky(u, { sunDirection: SUN, sunAltitudeDeg: 7.54, loop01: 0, kind: 'rain', cover: 1 });
    expect(u.uSunShare.value).toEqual([0, 0, 0]);
    // What a reader makes of it: the sun after the air times the share, exactly zero in each wavelength.
    const sun = (u.uSunCol.value as number[]).map((v, i) => v * (u.uSunShare.value as number[])[i]);
    expect(sun).toEqual([0, 0, 0]);
    expect((u.uSunCol.value as number[]).every((v) => v > 0)).toBe(true);
  });

  it('the rainbow kind has a break at the sun, so the share of the sun on the sculpture at the Showcase moment stays over 0.9', () => {
    expect(BREAK.rainbow).toBeDefined();
    const share = sunShare(SUN, DECK.cover, 'rainbow');
    expect(share).toBeGreaterThan(0.9);
    expect(share).toBeLessThanOrEqual(1);
    const u = skyUniforms();
    setSky(u, { sunDirection: SUN, sunAltitudeDeg: 7.54, loop01: 0 });
    expect(u.uSunShare.value).toEqual([share, share, share]);
  });

  it('the share is the bare part of the sun\'s place where no break is, and the break closes away from its centre', () => {
    expect(sunShare(SUN, 0.5, 'rain')).toBeCloseTo(1 - 0.5 * DECK.coverThick, 9);
    expect(sunShare(SUN, 0, 'rain')).toBe(1);
    const brk = breakOf('rainbow', SUN);
    expect(breakOpen(brk.dir, brk)).toBe(1);
    expect(breakOpen([-brk.dir[0], brk.dir[1], -brk.dir[2]], brk)).toBe(0);
    expect(breakOpen(SUN, breakOf('rain', SUN))).toBe(0);
  });
});
