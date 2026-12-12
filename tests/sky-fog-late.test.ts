// Fog as the sun falls (src/world/sky/constants.ts AIR.fogLate; found by the vapour's builder, Dec 11, 2026: Fog at dusk
// showed no fog. MEASURED on main 40d14587, Desktop Now, sky rows 8 to 45 %: 172, 169, 165 at 1:00 PM, 93, 83, 73 at
// 6:40 PM, 39, 27, 24 at 7:40 PM with the sun 8 degrees up, 0, 2, 17 at 8:40 PM). A first form: the drops keep the
// light they had at the row's hold, as the frame shows it, and it goes out evenly to the row's end, where the night's
// own fog has come in. No browser: the same calls setSky makes.
import { describe, expect, it } from 'vitest';
import { airMass, depths, exposureOf, farVisibilityKm, fills, fineLateLight, fogLateLight, hazeLight, hazeOwnLight, nightShare, ownLightTinted, twilight } from '../src/world/sky/air';
import { AIR, FAR_AIR } from '../src/world/sky/constants';
import { setSky, skyUniforms } from '../src/world/sky';
import { SHOWCASE_PLACE } from '../src/world/light/settings';

const RAD = Math.PI / 180, H = SHOWCASE_PLACE.heightM, ROW = AIR.fogLate;
// The sun's height at the picture's hour (1:00 PM at the showcase's place on June 18): 73.7 degrees, STATED by the set.
const PICTURE_DEG = 73.7;
const FOG = farVisibilityKm('fog', null);
const luma = (v: readonly number[]) => 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!;
const sky = (kind: string, deg: number) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind, visibilityMiles: null });
  return u;
};
/** The own light as the frame shows it: under the exposure, the twilight's fall and the ozone on the sun's way, as the sky lays them on it. */
const shown = (deg: number, vis: number = FOG): number[] => {
  const y = Math.sin(deg * RAD), d = depths(H, vis);
  return hazeLight(y, H, vis, 1).map((v, i) => v * exposureOf(deg) * twilight(y) * Math.exp(-d.ozone[i]! * airMass(y)));
};

describe('fog keeps a sky as the sun falls', () => {
  it('is a row of sound numbers: a hold under the picture\'s hour, an end in the night, a tint that cools', () => {
    expect(ROW.holdDeg).toBeLessThan(PICTURE_DEG); expect(ROW.holdDeg).toBeGreaterThan(0);
    // The end stands where the night's own fog has come in for more than half.
    expect(ROW.outDeg).toBeLessThan(0); expect(nightShare(ROW.outDeg)).toBeGreaterThan(0.5);
    expect(ROW.tint[0]).toBeLessThan(ROW.tint[1]); expect(ROW.tint[1]).toBeLessThan(ROW.tint[2]);
    expect(ROW.tintDeg[0]).toBeLessThan(ROW.tintDeg[1]); expect(ROW.tintDeg[1]).toBeLessThan(ROW.holdDeg);
  });

  // Restated with the night share (AIR.fogLate.night, tests/sky-fog-night.test.ts): the fall no longer ends on
  // nothing, so the end and the heights under it are held there and no longer here.
  it('adds nothing at the hold and higher, so the picture\'s hour stands to the bit', () => {
    for (const deg of [ROW.holdDeg, 60, PICTURE_DEG, 90]) {
      expect(fogLateLight(deg, H, FOG, 1)).toEqual([0, 0, 0]);
      expect(hazeLight(Math.sin(deg * RAD), H, FOG, 1)).toEqual(hazeOwnLight(Math.sin(deg * RAD), H, FOG, 1));
    }
    const u = sky('fog', PICTURE_DEG);
    expect(Array.from(u.uHazeOwn.value as number[])).toEqual(hazeOwnLight(Math.sin(PICTURE_DEG * RAD), H, FOG, ownLightTinted('fog', FOG)));
  });

  it('is the drops\' alone: none in a haze of 2 km and more, none where the own light is off', () => {
    for (const deg of [30, 8, 0, -4, -10]) {
      for (const vis of [AIR.fogKm[1], farVisibilityKm('haze', null), farVisibilityKm('dust', null), farVisibilityKm('smoke', null), AIR.visibilityKm]) expect(fogLateLight(deg, H, vis, 1)).toEqual([0, 0, 0]);
      expect(fogLateLight(deg, H, FOG, 0)).toEqual([0, 0, 0]);
      // So every other kind's sky takes none of fog's: its own light is the sum without it (the fine haze's late light, AIR.fineLate, is held in tests/sky-haze-late.test.ts).
      for (const kind of ['haze', 'dust', 'smoke', 'rainbow', 'rain']) {
        const vis = farVisibilityKm(kind, null), y = Math.sin(deg * RAD), beam = hazeOwnLight(y, H, vis, 1), fine = fineLateLight(deg, H, vis, 1);
        // To the last bits but one: the sun's height goes in as a sine and comes back as degrees.
        hazeLight(y, H, vis, 1).forEach((v, i) => expect(Math.abs(v - (beam[i]! + fine[i]!)), kind).toBeLessThanOrEqual(1e-9 * (beam[i]! + fine[i]!)));
      }
    }
    expect(FAR_AIR.ownLightKinds).toContain('fog');
  });

  it('holds the fog\'s light as the frame shows it: it only falls from the hold to the end, with no hole and no step', () => {
    let before = luma(shown(ROW.holdDeg));
    const top = before;
    for (let deg = ROW.holdDeg - 0.5; deg >= ROW.outDeg; deg -= 0.5) {
      const now = luma(shown(deg));
      expect(now, `at ${deg} degrees`).toBeLessThanOrEqual(before * 1.0001);
      // No step: half a degree never takes more than a tenth of the hold's light.
      expect(before - now, `at ${deg} degrees`).toBeLessThan(top * 0.1);
      before = now;
    }
    // The evening that was the black box: over a quarter of the hold's light with the sun 8 degrees up, over a twentieth at sunset's end.
    expect(luma(shown(8)) / top).toBeGreaterThan(0.25);
    expect(luma(shown(-2)) / top).toBeGreaterThan(0.05);
    // And never under the beam's own light.
    for (const deg of [44, 30, 19, 8, 3]) {
      const y = Math.sin(deg * RAD), all = hazeLight(y, H, FOG, 1), beam = hazeOwnLight(y, H, FOG, 1);
      for (let i = 0; i < 3; i++) expect(all[i]!).toBeGreaterThanOrEqual(beam[i]!);
    }
  });

  it('cools as the sun sets: the blue over the red under the tint\'s lower height, grey over its upper one', () => {
    const day = shown(ROW.tintDeg[1] + 4), dusk = shown(ROW.tintDeg[0] - 1);
    expect(dusk[2]! / dusk[0]!).toBeGreaterThan(day[2]! / day[0]!);
    expect(dusk[2]!).toBeGreaterThan(dusk[0]!);
  });

  it('enters fog\'s own light by channel (FAR_AIR.ownLightTint): cooler, green held, and only where the haze is all drops', () => {
    expect(Object.keys(FAR_AIR.ownLightTint)).toEqual(['fog']);
    const tint = FAR_AIR.ownLightTint.fog!;
    expect(tint[1]).toBe(1);
    expect(tint[0]).toBeLessThan(1);
    expect(tint[2]).toBeGreaterThan(1);
    expect(ownLightTinted('fog', FOG)).toEqual([tint[0], tint[1], tint[2]]);
    // A mist between fog and haze, a haze and a kind with no own light keep the whole number.
    expect(ownLightTinted('fog', 0.5 * (AIR.fogKm[0] + AIR.fogKm[1]))).toBe(1);
    expect(ownLightTinted('haze', farVisibilityKm('haze', null))).toBe(1);
    expect(ownLightTinted('sunny')).toBe(0);
    const y = Math.sin(PICTURE_DEG * RAD), plain = hazeOwnLight(y, H, FOG, 1), cooled = hazeOwnLight(y, H, FOG, ownLightTinted('fog', FOG));
    cooled.forEach((v, i) => expect(Math.abs(v - plain[i]! * tint[i]!)).toBeLessThanOrEqual(1e-12));
  });

  it('reaches the sky and the fills by the one number: uHazeOwn is hazeLight, and the light from overhead holds too', () => {
    for (const deg of [30, 8, -3]) {
      const u = sky('fog', deg), y = Math.sin(deg * RAD);
      const want = hazeLight(y, H, FOG, ownLightTinted('fog', FOG)), got = Array.from(u.uHazeOwn.value as number[]);
      for (let i = 0; i < 3; i++) expect(got[i]!).toBeCloseTo(want[i]!, 6);
      for (const x of got) expect(Number.isFinite(x) && x >= 0).toBe(true);
    }
    const noon = luma(fills(ROW.holdDeg, H, undefined, FOG, 1).zenith) * exposureOf(ROW.holdDeg);
    expect((luma(fills(8, H, undefined, FOG, 1).zenith) * exposureOf(8)) / noon).toBeGreaterThan(0.25);
  });
});
