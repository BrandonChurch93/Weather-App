// Fog by night (src/world/sky/constants.ts AIR.fogLate.night; found by the world's seat, Dec 12, 2026: Fog at 10:00 PM
// was a black page with a black body, sky 1, 2, 7 from top to horizon). The fall of fog's late light ends on a share
// of the held light and keeps it all night, as the frame shows it.
import { describe, expect, it } from 'vitest';
import { AIR } from '../src/world/sky/constants';
import { airMass, depths, exposureOf, farVisibilityKm, fogLateLight, hazeLight, hazeOwnLight, ownLightTinted, twilight } from '../src/world/sky/air';
import { setSky, skyUniforms } from '../src/world/sky';
import { SHOWCASE_PLACE } from '../src/world/light/settings';

const RAD = Math.PI / 180, H = SHOWCASE_PLACE.heightM, ROW = AIR.fogLate, FOG = farVisibilityKm('fog', null);
/** The own light as the frame shows it: under the exposure, the twilight's fall and the ozone on the sun's way. */
const shown = (deg: number, vis: number = FOG): number[] => {
  const y = Math.sin(deg * RAD), d = depths(H, vis);
  return hazeLight(y, H, vis, 1).map((v, i) => v * exposureOf(deg) * twilight(y) * Math.exp(-d.ozone[i]! * airMass(y)));
};

describe('fog keeps a sky by night', () => {
  it('is a share of sound size: more than nothing, far under the day', () => {
    expect(ROW.night).toBeGreaterThan(0); expect(ROW.night).toBeLessThan(0.2);
  });

  it('stands at the night share of the held light, cooled by the whole tint, at the end and all night under it', () => {
    const held = shown(ROW.holdDeg);
    for (const deg of [ROW.outDeg, -18, -40, -70, -90]) {
      const now = shown(deg);
      for (let i = 0; i < 3; i++) {
        const want = held[i]! * ROW.night * ROW.tint[i]!;
        expect(Math.abs(now[i]! - want), `at ${deg} degrees`).toBeLessThanOrEqual(1e-9 * want);
        expect(Number.isFinite(fogLateLight(deg, H, FOG, 1)[i]!)).toBe(true);
      }
    }
  });

  it('never rises on the way down: from the hold to the deep night the shown light only falls', () => {
    const luma = (v: readonly number[]) => 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!;
    let before = luma(shown(ROW.holdDeg));
    for (let deg = ROW.holdDeg - 0.5; deg >= -30; deg -= 0.5) {
      const now = luma(shown(deg));
      expect(now, `at ${deg} degrees`).toBeLessThanOrEqual(before * 1.0001);
      before = now;
    }
  });

  it('is the drops\' alone and only under the hold', () => {
    for (const deg of [-14, -18, -40]) {
      for (const vis of [AIR.fogKm[1], farVisibilityKm('haze', null), AIR.visibilityKm]) expect(fogLateLight(deg, H, vis, 1)).toEqual([0, 0, 0]);
      expect(fogLateLight(deg, H, FOG, 0)).toEqual([0, 0, 0]);
    }
    for (const deg of [ROW.holdDeg, 73.7, 90]) expect(hazeLight(Math.sin(deg * RAD), H, FOG, 1)).toEqual(hazeOwnLight(Math.sin(deg * RAD), H, FOG, 1));
  });

  it('reaches the sky by the one number: uHazeOwn is hazeLight by night, finite and not under 0', () => {
    for (const deg of [-13.6, -18, -40]) {
      const u = skyUniforms();
      setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind: 'fog', visibilityMiles: null });
      const want = hazeLight(Math.sin(deg * RAD), H, FOG, ownLightTinted('fog', FOG)), got = Array.from(u.uHazeOwn.value as number[]);
      for (let i = 0; i < 3; i++) {
        expect(Number.isFinite(got[i]!) && got[i]! > 0).toBe(true);
        expect(Math.abs(got[i]! - want[i]!)).toBeLessThanOrEqual(1e-6 * want[i]!);
      }
    }
  });
});
