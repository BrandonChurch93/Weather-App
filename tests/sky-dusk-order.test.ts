// `dusk-order` (kit/03-METHOD.md, part 4): the horizon is brighter than the zenith at sunset, and both fall as the sun
// goes from 0 to 18 degrees below. Asked of the air's own model (src/world/sky/air.ts), which the shader repeats.
import { describe, expect, it } from 'vitest';
import { exposureOf, fills, skyAir } from '../src/world/sky/air';

const RAD = Math.PI / 180;
const lum = (c: readonly number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const sunAt = (altDeg: number): [number, number, number] => [0, Math.sin(altDeg * RAD), -Math.cos(altDeg * RAD)];
const HEIGHT_M = 1609;

describe('dusk-order', () => {
  it('at sunset the horizon is brighter than the zenith, toward the sun and away from it', () => {
    const sun = sunAt(0);
    const zenith = lum(skyAir([0, 1, 0], sun, HEIGHT_M));
    for (const bearingDeg of [0, 90, 180]) {
      const b = bearingDeg * RAD, e = 2 * RAD;
      const low = lum(skyAir([Math.sin(b) * Math.cos(e), Math.sin(e), -Math.cos(b) * Math.cos(e)], sun, HEIGHT_M));
      expect(low).toBeGreaterThan(zenith);
    }
    const fill = fills(0, HEIGHT_M, 0);
    expect(lum(fill.horizon)).toBeGreaterThan(lum(fill.zenith));
  });

  it('the zenith and the horizon both fall, step by step, as the sun goes from 0 to 18 degrees below', () => {
    let lastZenith = Infinity, lastHorizon = Infinity;
    for (let below = 0; below <= 18; below += 3) {
      const sun = sunAt(-below);
      const zenith = lum(skyAir([0, 1, 0], sun, HEIGHT_M));
      const horizon = lum(skyAir([0, Math.sin(2 * RAD), -Math.cos(2 * RAD)], sun, HEIGHT_M));
      expect(zenith).toBeLessThan(lastZenith);
      expect(horizon).toBeLessThan(lastHorizon);
      lastZenith = zenith; lastHorizon = horizon;
    }
  });

  it('the fills fall with the sun and the exposure opens as they do', () => {
    expect(lum(fills(-12, HEIGHT_M).zenith)).toBeLessThan(lum(fills(0, HEIGHT_M).zenith));
    expect(lum(fills(-12, HEIGHT_M).horizon)).toBeLessThan(lum(fills(0, HEIGHT_M).horizon));
    expect(exposureOf(-12)).toBeGreaterThan(exposureOf(0));
    expect(exposureOf(0)).toBeGreaterThan(exposureOf(30));
  });
});
