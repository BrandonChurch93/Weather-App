// Dust and Smoke as the sun falls (src/world/sky/constants.ts FAR_AIR.swallow; found by the water's and the kinds'
// builders, Dec 11, 2026: under Dust the sky stood near black from 5:00 PM with the sun 38 degrees up, MEASURED 61, 39,
// 21 at 4:00 PM, 11, 4, 6 at 6:40 PM, a navy 2, 17, 48 at 8:10 PM). A first form of the swallowing air's own light:
// a share by channel of the many-times light in the sky's air, in the fills and in the far wall itself, the wall
// dimming by dusk, and less of the twilight's blue kept with the sun low. By the pictures' hour nothing of it stands.
// No browser: the same calls setSky makes.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { exposureOf, farVisibilityKm, fills, swallowOf, wallOwnLight } from '../src/world/sky/air';
import { DECK_WALL, FAR_AIR } from '../src/world/sky/constants';
import { SKY, setSky, skyUniforms } from '../src/world/sky';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180, H = SHOWCASE_PLACE.heightM;
// The sun's height at the two pictures' hour (1:00 PM at the showcase's place on June 18): 73.7 degrees, STATED by the sets.
const PICTURE_DEG = 73.7;
const three = (v: unknown) => v as number[];
const sky = (kind: string, deg: number, miles: number | null = 3) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind, visibilityMiles: miles });
  return u;
};

describe('dust and smoke keep a sky as the sun falls', () => {
  it('names dust and smoke alone, both kinds of the air with a far wall and no light of their own by the first law', () => {
    expect(Object.keys(FAR_AIR.swallow).sort()).toEqual(['dust', 'smoke']);
    for (const kind of Object.keys(FAR_AIR.swallow)) {
      expect(FAR_AIR.airKinds).toContain(kind);
      expect(FAR_AIR.ownLightKinds).not.toContain(kind);
      expect(DECK_WALL.byKind).toHaveProperty(kind);
      expect(showcase.kinds).toHaveProperty(kind);
      const row = FAR_AIR.swallow[kind]!;
      // Shares of a light: none over 1, the blue the least; what is kept: the red whole, the blue the least.
      for (const v of row.share) { expect(v).toBeGreaterThan(0); expect(v).toBeLessThanOrEqual(1); }
      expect(row.share[2]).toBeLessThan(row.share[0]);
      expect(row.keep[0]).toBe(1); expect(row.keep[2]).toBeLessThan(row.keep[1]); expect(row.keep[1]).toBeLessThan(1);
      expect(row.sunDeg[1]).toBeLessThan(PICTURE_DEG); expect(row.sunDeg[0]).toBeLessThan(row.sunDeg[1]);
      expect(row.keepDeg[1]).toBeLessThan(PICTURE_DEG); expect(row.dusk[0]).toBeLessThan(0); expect(row.hold).toBeGreaterThan(0);
    }
  });

  it('by the pictures hour nothing of it stands: the sky, the wall and the fills are the ones they were', () => {
    for (const kind of Object.keys(FAR_AIR.swallow)) for (const deg of [PICTURE_DEG, FAR_AIR.swallow[kind]!.sunDeg[1], 80]) {
      expect(swallowOf(kind, deg)).toEqual({ own: 0, keep: [1, 1, 1] });
      expect(wallOwnLight(kind, deg, H, farVisibilityKm(kind, 3))).toEqual([0, 0, 0]);
      const u = sky(kind, deg), row = DECK_WALL.byKind[kind]!, fill = fills(deg, H, undefined, farVisibilityKm(kind, 3));
      expect(three(u.uWallOwn.value)).toEqual([0, 0, 0]);
      expect(three(u.uHazeOwn.value)).toEqual([0, 0, 0]);
      expect(three(u.uWallDark.value)).toEqual([...row.dark]); expect(three(u.uWallMid.value)).toEqual([...row.mid]); expect(three(u.uWallLight.value)).toEqual([...row.light]);
      expect(three(u.uZenithLight.value)).toEqual(fill.zenith); expect(three(u.uSeaUp.value)).toEqual(fill.seaUp);
    }
  });

  it('a kind with no row has none of it at any hour, a far wall or not', () => {
    for (const kind of Object.keys(showcase.kinds)) {
      if (kind in FAR_AIR.swallow) continue;
      for (const deg of [60, 30, 8, 0, -4, -20]) {
        expect(swallowOf(kind, deg), kind).toEqual({ own: 0, keep: [1, 1, 1] });
        expect(three(sky(kind, deg).uWallOwn.value), kind).toEqual([0, 0, 0]);
      }
    }
    expect(swallowOf(null, 10)).toEqual({ own: 0, keep: [1, 1, 1] });
  });

  it('as the sun falls the air and the wall get their light: more red than blue, and the wall has light while the sun is up', () => {
    for (const kind of Object.keys(FAR_AIR.swallow)) {
      const row = FAR_AIR.swallow[kind]!, low = row.sunDeg[0];
      const own = swallowOf(kind, low).own as number[];
      expect(own).toEqual([...row.share]);
      for (const deg of [low, 19, 8, 3]) {
        const u = sky(kind, deg), wall = three(u.uWallOwn.value), air = three(u.uHazeOwn.value);
        for (const v of wall) expect(v).toBeGreaterThan(0);
        for (const v of air) expect(v).toBeGreaterThanOrEqual(0);
        expect(air[0]).toBeGreaterThan(0);
        // What the wall's gains keep less of is given back to the wall's own light: the two together are the law's light.
        const keep = swallowOf(kind, deg).keep, law = wallOwnLight(kind, deg, H, farVisibilityKm(kind, 3));
        wall.forEach((v, i) => expect(v * keep[i]!).toBeCloseTo(law[i]!, 9));
      }
    }
  });

  it('the wall dims evenly into the night: after the exposure its light never rises as the sun goes from its hold (and its whole share) to the end of its dusk, and stands at the row\'s night share there (out where the row has none)', () => {
    for (const kind of Object.keys(FAR_AIR.swallow)) {
      const row = FAR_AIR.swallow[kind]!, vis = farVisibilityKm(kind, 3);
      let last = Infinity;
      // From where the whole share stands (a row may still be entering its light under its hold).
      for (let deg = Math.min(row.hold, row.sunDeg[0]); deg >= row.dusk[0]; deg -= 0.5) {
        const seen = wallOwnLight(kind, deg, H, vis)[0]! * exposureOf(deg);
        expect(Number.isFinite(seen)).toBe(true);
        expect(seen).toBeLessThanOrEqual(last + 1e-12);
        last = seen;
      }
      // At the dusk's end and all night: the row's night share of the hold's light (tests/sky-dust-night.test.ts), nothing where the row names 0.
      for (const deg of [row.dusk[0], -30]) {
        const end = wallOwnLight(kind, deg, H, vis);
        if (row.night > 0) end.forEach((v) => expect(v).toBeGreaterThan(0)); else expect(end).toEqual([0, 0, 0]);
      }
      // Under the hold the colour is the hold's own: one ratio of red to blue down to the dusk's end.
      const at = wallOwnLight(kind, row.hold, H, vis), lower = wallOwnLight(kind, 2, H, vis);
      expect(lower[0]! / lower[2]!).toBeCloseTo(at[0]! / at[2]!, 9);
    }
  });

  it('with the sun low the wall and the fills keep less of the blue, and by night the same', () => {
    for (const kind of Object.keys(FAR_AIR.swallow)) {
      const row = FAR_AIR.swallow[kind]!, wall = DECK_WALL.byKind[kind]!, vis = farVisibilityKm(kind, 3);
      for (const deg of [row.keepDeg[0], 0, -6, -30]) {
        expect(swallowOf(kind, deg).keep).toEqual([...row.keep]);
        const u = sky(kind, deg);
        three(u.uWallLight.value).forEach((v, i) => expect(v).toBeCloseTo(wall.light[i]! * row.keep[i]!, 12));
        // Restated Dec 15, 2026 (NIGHT_KEPT): the fills were read with no kind, fills(deg, H, undefined, vis, own); at 30 under the kind's night floor is now shown as at the night pictures' hour.
        const own = swallowOf(kind, deg).own, fill = fills(deg, H, undefined, vis, own, 0, [0, 0, 0], kind);
        three(u.uSeaUp.value).forEach((v, i) => expect(v).toBeCloseTo(fill.seaUp[i]! * row.keep[i]!, 12));
      }
      const mid = swallowOf(kind, (row.keepDeg[0] + row.keepDeg[1]) / 2).keep;
      expect(mid[2]).toBeGreaterThan(row.keep[2]); expect(mid[2]).toBeLessThan(1);
    }
  });

  it('is one line of the wall in the sky program, before its gains, and the panorama carries its holder', () => {
    expect(SKY).toContain('uniform vec3 uWallOwn;');
    expect(SKY.split('uWallOwn').length - 1).toBe(2);
    expect(SKY).toContain('sky += uWallOwn;\n    sky *= mix(mix(uWallDark, uWallMid, min(2.0 * t, 1.0)), uWallLight, max(2.0 * t - 1.0, 0.0));');
    expect(readFileSync('src/world/sky/panorama.ts', 'utf8')).toContain("'uWallOwn'");
  });
});
