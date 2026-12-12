// The hole in civil twilight (src/world/sky/constants.ts DUSK.riseDeg and holdDeg; found by the map's seat and the
// small icons' seat, Dec 12, 2026: with the sun between about 2 and 6 degrees under the whole frame went near black,
// darker than with the sun 8 under, and the film's phone pane went black for a quarter second as the hour ran back
// through it). The dusk's own ground now comes in from just under the Snow's and the Ice's own hour and is shown,
// over its hold, as the frame shows it at the hold. No browser: the same calls setSky makes.
import { describe, expect, it } from 'vitest';
import { duskShare, exposureOf, nightShare } from '../src/world/sky/air';
import { DUSK } from '../src/world/sky/constants';
import { SKY } from '../src/world/sky/shaders';
import { setSky, skyUniforms } from '../src/world/sky';
import { sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
/** The ground's share as the frame shows it: the greater of the night's and the dusk's, times the exposure. */
const shown = (deg: number): number => Math.max(nightShare(deg), duskShare(deg)) * exposureOf(deg);

describe('the dusk\'s ground in civil twilight', () => {
  it('is a row of sound heights: in under the horizon, whole before the hold, the hold over the fall', () => {
    expect(DUSK.riseDeg[0]).toBeLessThan(0);
    expect(DUSK.riseDeg[1]).toBeLessThan(DUSK.riseDeg[0]);
    expect(DUSK.holdDeg).toBeLessThanOrEqual(DUSK.riseDeg[1]);
    expect(DUSK.fallDeg[0]).toBeLessThanOrEqual(DUSK.holdDeg);
  });

  it('moves no kind at its own hour: every showcase hour stands over the upper height or at the hold and under', () => {
    for (const [kind, row] of Object.entries(showcase.kinds)) {
      const deg = sunInStage(Date.parse((row as { testTime: string }).testTime), SHOWCASE_PLACE, 0).altitudeDeg;
      expect(deg > DUSK.riseDeg[0] || deg <= DUSK.holdDeg, `${kind} at ${deg}`).toBe(true);
      if (deg > DUSK.riseDeg[0]) expect(duskShare(deg), kind).toBe(0);
    }
  });

  it('is as it was from the hold down: whole to the fall, then out', () => {
    for (const deg of [DUSK.holdDeg, -9.24, DUSK.fallDeg[0]]) expect(duskShare(deg)).toBe(DUSK.most);
    for (const deg of [DUSK.fallDeg[1], -13.46, -18, -90]) expect(duskShare(deg)).toBe(0);
  });

  it('is shown over the hold as at the hold: whole from the lower rise height, with no hole on the way down', () => {
    const atHold = shown(DUSK.holdDeg);
    for (let deg = DUSK.riseDeg[1]; deg >= DUSK.holdDeg; deg -= 0.25) expect(Math.abs(shown(deg) - atHold), String(deg)).toBeLessThanOrEqual(1e-12 * atHold);
    // It only rises from its upper height to the lower one.
    let before = 0;
    for (let deg = DUSK.riseDeg[0]; deg >= DUSK.riseDeg[1]; deg -= 0.1) { const now = shown(deg); expect(now, String(deg)).toBeGreaterThanOrEqual(before); before = now; }
    // The hole that was: at 4 and at 5.23 degrees under the ground was not seen at all; now over half and all of the hold's.
    expect(shown(-4)).toBeGreaterThan(0.5 * atHold);
    expect(Math.abs(shown(-5.23) - atHold)).toBeLessThanOrEqual(1e-12 * atHold);
  });

  it('reaches the sky as the one number, and the tint takes no more than its whole share', () => {
    const u = skyUniforms();
    for (const deg of [-3, -4, -5.23, -7]) {
      setSky(u, { sunDirection: [0.3, Math.sin(deg * RAD), -0.93], sunAltitudeDeg: deg, loop01: 0, visibilityMiles: 9, kind: null });
      expect(u.uDusk.value).toBe(duskShare(deg));
      expect(u.uDusk.value).toBeGreaterThan(0);
    }
    // Over the hold the share stands over 1 (the exposure's rise); the blue hour's tint is mixed by 1 at most.
    expect(duskShare(-5.23)).toBeGreaterThan(1);
    expect(SKY).toMatch(/night \*= mix\(vec3\(1\.0\), vec3\([-0-9., ]+\), min\(uDusk \* [-0-9.]+, 1\.0\)\)/);
  });
});
