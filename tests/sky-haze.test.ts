// The haze and the slant way (kit/03-METHOD.md part 4: the sun's colour is what the air leaves of it). The haze comes
// from the visibility by Koschmieder's rule, falls with wavelength, thins with height; the sun is redder the hazier
// the air and the lower it stands, and less red where it meets the sky's cloud than at the eye.
import { describe, expect, it } from 'vitest';
import { AIR, DECK, NEAR_SUN } from '../src/world/sky/constants';
import { SKY } from '../src/world/sky/shaders';
import { airMass, depths, hazeDepth, hazeMass, sunAfterAir, sunDirect, sunHazeDepth, visibilityKmOf } from '../src/world/sky/air';
import { setSky, skyUniforms } from '../src/world/sky';

const HEIGHT_M = 1609;

describe('sky-haze', () => {
  it('the haze overhead is Koschmieder\'s extinction less the air\'s own, over the layer, falling with wavelength', () => {
    const [red, green, blue] = hazeDepth(14.484);
    expect(green).toBeCloseTo((3.912 / 14.484 - AIR.rayleighDepthSeaLevel[1] / 8.5) * AIR.hazeLayerKm, 6);
    expect(red / green).toBeCloseTo(Math.pow(680 / 550, -AIR.hazeAngstrom), 6);
    expect(blue / green).toBeCloseTo(Math.pow(440 / 550, -AIR.hazeAngstrom), 6);
    expect(hazeDepth(14.484, AIR.hazeLayerKm)[1]).toBeCloseTo(green / Math.E, 6);
    expect(hazeDepth(1e9).every((v) => v === 0)).toBe(true);
  });

  it('the visibility is the set\'s where it carries one, and only a floor at the cap', () => {
    expect(visibilityKmOf(undefined)).toBe(AIR.visibilityKm);
    expect(visibilityKmOf(null)).toBe(AIR.visibilityKm);
    expect(visibilityKmOf(9)).toBeCloseTo(14.484, 3);
    expect(visibilityKmOf(10)).toBe(AIR.visibilityAtCapKm);
  });

  it('the sun is redder in hazier air and when lower, and less red at the cloud than at the eye', () => {
    const redness = (c: readonly number[]) => c[0] / c[2];
    expect(redness(sunAfterAir(7.5, HEIGHT_M, 20))).toBeGreaterThan(redness(sunAfterAir(7.5, HEIGHT_M, 80)));
    expect(redness(sunAfterAir(3, HEIGHT_M, 80))).toBeGreaterThan(redness(sunAfterAir(7.5, HEIGHT_M, 80)));
    const eye = sunAfterAir(7.5, HEIGHT_M, 40), band = sunAfterAir(7.5, HEIGHT_M, 40, DECK.baseKm);
    expect(redness(eye)).toBeGreaterThan(redness(band));
    for (let i = 0; i < 3; i++) expect(band[i]).toBeGreaterThan(eye[i]);
  });

  it('setSky hands the same sun to the light and to the sky\'s cloud, and the haze the air is drawn with', () => {
    const u = skyUniforms();
    // D78: in an air kind the reading is the far air; in the others the kind's clear-air number moved by the reading.
    setSky(u, { sunDirection: [0, 0.13, -0.99], sunAltitudeDeg: 7.5, loop01: 0, visibilityMiles: 9, kind: 'haze' });
    const km = visibilityKmOf(9);
    expect(u.uSunCol.value).toEqual((NEAR_SUN.afterAir ? sunAfterAir : sunDirect)(7.5, HEIGHT_M, km)); // D212: which sun the bodies take
    expect(u.uSunBand.value).toEqual(sunDirect(7.5, HEIGHT_M, km, DECK.baseKm));
    expect(u.uHaze.value).toEqual(hazeDepth(km));
  });

  // D158: the haze over the scene lies in a shallow layer; the sun's own way keeps the haze it had.
  describe('the shallow layer and the held sun (D158)', () => {
    const RAD = Math.PI / 180;
    const perKm = (km: number) => AIR.koschmieder / km - AIR.rayleighDepthSeaLevel[1] / (AIR.scaleHeightM / 1000);

    it('holds the direct sun of light() on a haze 1.5 km deep at every sun height, the depth the bodies were fitted on', () => {
      expect(AIR.hazeLayerKm + AIR.sunFarHazeKm).toBeCloseTo(1.5, 9);
      expect(sunHazeDepth(85)[1]).toBeCloseTo(perKm(85) * 1.5, 9);
      expect(sunHazeDepth(85, 1.5)[1]).toBeCloseTo((perKm(85) * 1.5) / Math.E, 9);
      for (const altitude of [2, 7.54, 20, 45, 60]) {
        const m = airMass(Math.sin(altitude * RAD));
        const d = depths(1000, 85), h = sunHazeDepth(85);
        const want = [0, 1, 2].map((i) => AIR.sunAboveAir * Math.exp(-(d.rayleigh[i] + h[i] + d.ozone[i]) * m));
        const got = sunAfterAir(altitude, 1000, 85);
        for (let i = 0; i < 3; i++) expect(got[i] / want[i]).toBeCloseTo(1, 9);
      }
    });

    it('lays less haze over the scene than on the way of the sun, by the share of the two depths', () => {
      const over = hazeDepth(85), sunWay = sunHazeDepth(85);
      for (let i = 0; i < 3; i++) expect(sunWay[i] / over[i]).toBeCloseTo((AIR.hazeLayerKm + AIR.sunFarHazeKm) / AIR.hazeLayerKm, 9);
    });

    it('crosses the shallow haze once overhead and many more times at the horizon than the deep air', () => {
      expect(hazeMass(1)).toBeCloseTo(1, 6);
      expect(hazeMass(0)).toBeGreaterThan(airMass(0) * 2);
      let last = hazeMass(0);
      for (const y of [0.01, 0.05, 0.2, 0.6, 1]) { const m = hazeMass(y); expect(m).toBeLessThan(last); last = m; }
    });

    it('is one formula: the shader crosses the haze by its own layer and lights it with the held sun', () => {
      expect(SKY).toContain('float skyHazeMass(float y)');
      expect(SKY).toContain('vec3 slab = exp(-(SKY_RAYLEIGH + uHaze * SKY_SUN_HAZE) * ms)');
      expect(SKY).toContain('return exp(-(SKY_RAYLEIGH + uHaze * SKY_SUN_HAZE) * skyAirMass(uSunDir.y)');
    });
  });
});
