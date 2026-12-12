// Haze as the sun falls (src/world/sky/constants.ts AIR.fineLate; found on a survey of every kind at 8:10 PM, Dec 12,
// 2026. MEASURED on e7fa7ced, Desktop Now with the page off, sky rows 8 to 45 %: 110, 112, 111 at 1:00 PM, 32, 36, 43
// at 5:00 PM with the sun 38 degrees up, 13, 20, 43 at 7:40 PM, 8, 27, 76 at 8:10 PM, 6, 5, 4 at 9:10 PM). A first
// form: under the row's hold the fine haze takes a grey light that stays whole into the late afternoon, warms as the
// sun nears the horizon, cools after sunset and goes out evenly to the row's end. No browser: the calls setSky makes.
import { describe, expect, it } from 'vitest';
import { airMass, depths, exposureOf, farVisibilityKm, fills, fineLateLight, fogLateLight, hazeLight, hazeOwnLight, nightShare, ownLightOf, swallowOf, twilight } from '../src/world/sky/air';
import { AIR, DECK, FAR_AIR } from '../src/world/sky/constants';
import { setSky, skyUniforms } from '../src/world/sky';
import { SHOWCASE_PLACE } from '../src/world/light/settings';

const RAD = Math.PI / 180, H = SHOWCASE_PLACE.heightM, ROW = AIR.fineLate;
// The sun's height at the picture's hour (1:00 PM at the showcase's place on June 18): 73.7 degrees, STATED by the set.
const PICTURE_DEG = 73.7;
const HAZE = farVisibilityKm('haze', null), FOG = farVisibilityKm('fog', null);
const luma = (v: readonly number[]) => 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!;
/** The same three numbers but for the last bits (the sun's height goes in as a sine and comes back as degrees). */
const same = (got: readonly number[], want: readonly number[], what = ''): void => {
  expect(got.length, what).toBe(3);
  for (let i = 0; i < 3; i++) expect(Math.abs(got[i]! - want[i]!), what + ' ' + i).toBeLessThanOrEqual(1e-9 * Math.max(Math.abs(want[i]!), 1e-30));
};
const sky = (kind: string, deg: number) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind, visibilityMiles: null });
  return u;
};
/** The late light as the frame shows it straight overhead: under the exposure, the twilight's fall, the ozone on the sun's way and the haze's share on the sight line. */
const shown = (deg: number, vis: number = HAZE): number[] => {
  const y = Math.sin(deg * RAD), d = depths(H, vis);
  return fineLateLight(deg, H, vis, 1).map((v, i) => v * exposureOf(deg) * twilight(y) * Math.exp(-d.ozone[i]! * airMass(y)) * (1 - Math.exp(-d.haze[i]!)));
};

describe('haze keeps a sky as the sun falls', () => {
  it('is a row of sound numbers: a hold under the picture\'s hour, an end in the night, warm low and cool at dusk', () => {
    expect(ROW.holdDeg).toBeLessThan(PICTURE_DEG); expect(ROW.fullDeg).toBeLessThan(ROW.holdDeg - ROW.riseDeg + 1e-9); expect(ROW.fullDeg).toBeGreaterThan(0);
    expect(ROW.outDeg).toBeLessThan(0); expect(nightShare(ROW.outDeg)).toBeGreaterThan(0.5);
    expect(ROW.fall).toBeGreaterThan(0); expect(ROW.fall).toBeLessThanOrEqual(1); expect(ROW.gain).toBeGreaterThan(0); expect(ROW.riseDeg).toBeGreaterThan(0);
    expect(ROW.low[0]).toBeGreaterThan(ROW.low[1]); expect(ROW.low[1]).toBeGreaterThan(ROW.low[2]);
    expect(ROW.dusk[0]).toBeLessThan(ROW.dusk[1]); expect(ROW.dusk[1]).toBeLessThan(ROW.dusk[2]);
    expect(ROW.lowDeg[0]).toBeLessThan(ROW.lowDeg[1]); expect(ROW.duskDeg[0]).toBeLessThan(ROW.duskDeg[1]); expect(ROW.duskDeg[1]).toBeLessThanOrEqual(ROW.lowDeg[0]);
    expect(FAR_AIR.ownLightKinds).toContain('haze');
  });

  it('adds nothing at the hold and higher, so the picture\'s hour stands to the bit, and nothing at the end and lower', () => {
    for (const deg of [ROW.holdDeg, PICTURE_DEG, 90, ROW.outDeg, -18, -40]) {
      expect(fineLateLight(deg, H, HAZE, 1)).toEqual([0, 0, 0]);
      expect(hazeLight(Math.sin(deg * RAD), H, HAZE, 1)).toEqual(hazeOwnLight(Math.sin(deg * RAD), H, HAZE, 1));
    }
    const u = sky('haze', PICTURE_DEG);
    expect(Array.from(u.uHazeOwn.value as number[])).toEqual(hazeOwnLight(Math.sin(PICTURE_DEG * RAD), H, HAZE, 1));
  });

  it('is the fine haze\'s alone, and only where the own light is entered whole: none in fog, in dust, in smoke or in a kind without it', () => {
    for (const deg of [60, 30, 8, 0, -4, -10]) {
      expect(fineLateLight(deg, H, FOG, 1)).toEqual([0, 0, 0]);
      expect(fineLateLight(deg, H, HAZE, 0)).toEqual([0, 0, 0]);
      // A swallowing air hands its shares by channel (swallowOf) or the number 0: its sky is the one it was.
      for (const kind of ['dust', 'smoke']) {
        const vis = farVisibilityKm(kind, null), own = swallowOf(kind, deg).own, y = Math.sin(deg * RAD);
        expect(own === 0 || typeof own !== 'number', kind).toBe(true);
        expect(fineLateLight(deg, H, vis, own), kind).toEqual([0, 0, 0]);
        same(hazeLight(y, H, vis, own), hazeOwnLight(y, H, vis, own), kind);
      }
      for (const kind of ['rain', 'rainbow', 'sunny', 'cloudy']) {
        expect(ownLightOf(kind), kind).toBe(0);
        expect(hazeLight(Math.sin(deg * RAD), H, AIR.visibilityKm, ownLightOf(kind)), kind).toEqual([0, 0, 0]);
      }
      // Fog's sum is fog's late light alone, as it was.
      const y = Math.sin(deg * RAD), beam = hazeOwnLight(y, H, FOG, 1), late = fogLateLight(deg, H, FOG, 1);
      same(hazeLight(y, H, FOG, 1), [beam[0] + late[0], beam[1] + late[1], beam[2] + late[2]], 'fog');
    }
  });

  it('comes in from nothing under the hold, stands whole to the full height and only falls from there to the end: no hole and no step', () => {
    expect(luma(shown(ROW.holdDeg - 0.01))).toBeLessThan(0.002 * luma(shown(ROW.holdDeg - ROW.riseDeg)));
    // Whole between the rise's end and the full height: the frame shows one light there.
    const whole = luma(shown(ROW.holdDeg - ROW.riseDeg));
    for (let deg = ROW.holdDeg - ROW.riseDeg; deg >= ROW.fullDeg; deg -= 1) expect(luma(shown(deg)) / whole, String(deg)).toBeGreaterThan(0.97);
    let before = luma(shown(ROW.fullDeg));
    for (let deg = ROW.fullDeg - 0.5; deg > ROW.outDeg; deg -= 0.5) {
      const now = luma(shown(deg));
      expect(now, String(deg)).toBeGreaterThan(0);
      expect(now, String(deg)).toBeLessThanOrEqual(before * 1.02);
      // No step: half a degree never takes more than a fifth of it away, down to the last four degrees.
      if (deg > ROW.outDeg + 4) expect(now / before, String(deg)).toBeGreaterThan(0.8);
      before = now;
    }
    expect(luma(shown(ROW.outDeg + 0.5))).toBeLessThan(0.05 * whole);
  });

  it('reads grey overhead by day, warm with the sun low and cool after sunset', () => {
    const day = shown(50), low = shown(ROW.lowDeg[0] + 1), dusk = shown(ROW.duskDeg[0] - 1);
    expect(Math.max(...day) / Math.min(...day)).toBeLessThan(1.05);
    expect(low[0]! / low[2]!).toBeGreaterThan(1.5);
    expect(dusk[2]! / dusk[0]!).toBeGreaterThan(1.2);
  });

  it('is the layer\'s own light\'s measure: a thin haze takes little of it', () => {
    const thick = luma(shown(30, HAZE)), thin = luma(shown(30, AIR.visibilityKm));
    expect(AIR.visibilityKm).toBeGreaterThan(HAZE);
    expect(thin).toBeLessThan(0.05 * thick);
  });

  it('reaches the sky and the fills by the one number: uHazeOwn is hazeLight, and the light from overhead holds through the afternoon', () => {
    for (const deg of [60, 38, 19, 8, 3, -2, -8]) {
      const y = Math.sin(deg * RAD), u = sky('haze', deg);
      same(Array.from(u.uHazeOwn.value as number[]), hazeLight(y, H, HAZE, 1), String(deg));
    }
    // The fill from overhead as the frame shows it (under the exposure): at 5:00 PM (38 degrees) it stood at a fifth
    // of the picture's hour's; it now keeps more than half, and still a fifth with the sun 8 degrees up.
    const fill = (deg: number) => luma(fills(deg, H, DECK.cover, HAZE, 1).zenith) * exposureOf(deg);
    const noon = fill(PICTURE_DEG);
    expect(fill(38) / noon).toBeGreaterThan(0.5); expect(fill(38) / noon).toBeLessThan(1);
    expect(fill(8) / noon).toBeGreaterThan(0.2); expect(fill(8)).toBeLessThan(fill(38));
    expect(fill(60) / noon).toBeLessThan(1.15);
  });
});
