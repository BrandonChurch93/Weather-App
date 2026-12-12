// Dust by night (src/world/sky/constants.ts FAR_AIR.swallow, night; air.ts wallOwnLight). Found Dec 12, 2026 on the
// Desktop Now page: Dust at 10 PM was a black page, the sky 17, 14, 19 and its top 4, 5, 14, with no dust in it, because
// the far wall's own light went out whole at the end of its dusk. A first form: the fall ends on the row's night share
// of the hold's light, as the frame shows it, and the wall stands at that until the morning. Smoke's row names 0 and is
// the one it was. No browser: the same calls setSky makes.
import { describe, expect, it } from 'vitest';
import { exposureOf, farVisibilityKm, hazeOwnLight, swallowOf, wallOwnLight } from '../src/world/sky/air';
import { AIR, FAR_AIR } from '../src/world/sky/constants';
import { setSky, skyUniforms } from '../src/world/sky';
import { SHOWCASE_PLACE } from '../src/world/light/settings';

const RAD = Math.PI / 180, H = SHOWCASE_PLACE.heightM;
// The sun's height at the two pictures' hour (1:00 PM at the showcase's place on June 18): 73.7 degrees, STATED by the sets.
const PICTURE_DEG = 73.7;
const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(1e-9 * Math.max(Math.abs(a), Math.abs(b), 1e-30));

describe('dust keeps a sky by night', () => {
  it('names a night share for dust, a small part of one, and none for smoke', () => {
    expect(FAR_AIR.swallow.dust!.night).toBeGreaterThan(0);
    expect(FAR_AIR.swallow.dust!.night).toBeLessThan(0.25);
    expect(FAR_AIR.swallow.smoke!.night).toBe(0);
  });

  it('from the end of its dusk the wall stands at the night share of the hold\'s light, as the frame shows it, the same all night', () => {
    const row = FAR_AIR.swallow.dust!, vis = farVisibilityKm('dust', 3);
    const held = hazeOwnLight(Math.sin(row.hold * RAD), H, vis, swallowOf('dust', row.hold).own).map((v) => v * AIR.sunAboveAir * row.wall);
    held.forEach((v) => expect(v).toBeGreaterThan(0));
    for (const deg of [row.dusk[0], -13.46, -18, -26.38, -40, -55.78]) {
      const light = wallOwnLight('dust', deg, H, vis);
      light.forEach((v, i) => near(v * exposureOf(deg), held[i]! * row.night * exposureOf(row.hold)));
    }
  });

  it('never rises as the sun goes down from the hold through the dusk into the night, after the exposure, and keeps the hold\'s colour', () => {
    const row = FAR_AIR.swallow.dust!, vis = farVisibilityKm('dust', 3), at = wallOwnLight('dust', row.hold, H, vis);
    let last = Infinity;
    for (let deg = row.hold; deg >= -40; deg -= 0.5) {
      const light = wallOwnLight('dust', deg, H, vis), seen = light[0]! * exposureOf(deg);
      expect(seen).toBeLessThanOrEqual(last + 1e-12);
      expect(light[0]! / light[2]!).toBeCloseTo(at[0]! / at[2]!, 9);
      last = seen;
    }
  });

  it('by the pictures\' hour and with the sun at the row\'s upper height nothing of it stands, and smoke by night is out', () => {
    for (const deg of [PICTURE_DEG, FAR_AIR.swallow.dust!.sunDeg[1], 80]) expect(wallOwnLight('dust', deg, H, farVisibilityKm('dust', 3))).toEqual([0, 0, 0]);
    for (const deg of [FAR_AIR.swallow.smoke!.dusk[0], -18, -40]) expect(wallOwnLight('smoke', deg, H, farVisibilityKm('smoke', 3))).toEqual([0, 0, 0]);
  });

  it('setSky hands the wall that light by night under dust, and none under smoke or a kind with no row', () => {
    const own = (kind: string, deg: number) => {
      const u = skyUniforms();
      setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind, visibilityMiles: 3 });
      return u.uWallOwn.value as unknown as number[];
    };
    const keep = swallowOf('dust', -20).keep, law = wallOwnLight('dust', -20, H, farVisibilityKm('dust', 3));
    [...own('dust', -20)].slice(0, 3).forEach((v, i) => near(v, law[i]! / keep[i]!));
    expect([...own('smoke', -20)].slice(0, 3)).toEqual([0, 0, 0]);
    expect([...own('sunny', -20)].slice(0, 3)).toEqual([0, 0, 0]);
  });
});
