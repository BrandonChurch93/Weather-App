// THE MORNING'S LIFT (src/world/land/night.ts, heldLift; settings.ts NIGHT.heldEast): the held light of the whole land
// (tests/land-held.test.ts) is set by the sun's height alone, and with the sun in the east the Map's land fell dark
// through the morning before it rose to noon. While the sun is in the east the held light stands higher by the frame's
// own sun's height; with the sun in the west, and under the first stop and from the last, nothing is lifted, so the
// approved Map's frame (an evening, the sun in the west) and every afternoon are as they were.
import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/core/config';
import { subsolarPoint, sunAltitudeFromSubsolar } from '../src/data/astro';
import { heldLift, heldLight } from '../src/world/land/night';
import { NIGHT } from '../src/world/land/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const MOMENT = Date.parse(config.showcase.moment);
const DENVER = [39.7392, -104.9903] as const;
const EAST = 1, WEST = -1;

describe('the morning\'s lift of the held light', () => {
  it('each stop\'s own number at its height, 1 at the first stop and under it, 1 at the last and over it', () => {
    const stops = NIGHT.heldEast;
    expect(stops.length).toBeGreaterThan(1);
    expect(stops[0]![1]).toBe(1);
    expect(stops[stops.length - 1]![1]).toBe(1);
    for (let i = 1; i < stops.length; i++) expect(stops[i]![0]).toBeGreaterThan(stops[i - 1]![0]);
    for (const stop of stops) expect(heldLift(stop[0], EAST)).toBeCloseTo(stop[1], 9);
    expect(heldLift(-30, EAST)).toBe(1);
    expect(heldLift(stops[0]![0], EAST)).toBe(1);
    expect(heldLift(stops[stops.length - 1]![0], EAST)).toBe(1);
    expect(heldLift(90, EAST)).toBe(1);
  });

  it('smooth between two stops: never outside the two, no step from one height to the next', () => {
    const stops = NIGHT.heldEast;
    let before = heldLift(0, EAST), most = 0;
    for (let deg = 0; deg <= 90; deg += 0.05) {
      const now = heldLift(deg, EAST);
      const at = stops.findIndex((stop) => deg <= stop[0]);
      if (at > 0) {
        const low = stops[at - 1]![1], high = stops[at]![1];
        expect(now).toBeGreaterThanOrEqual(Math.min(low, high) - 1e-12);
        expect(now).toBeLessThanOrEqual(Math.max(low, high) + 1e-12);
      } else expect(now).toBe(1);
      most = Math.max(most, Math.abs(now - before));
      before = now;
    }
    // The steepest run of the stops (0.38 over 6 degrees) turns by under 0.006 in a twentieth of a degree.
    expect(most).toBeLessThan(0.006);
    expect(most).toBeGreaterThan(0);
  });

  it('east only: with the sun in the west or due south nothing is lifted, at any height', () => {
    for (let deg = -10; deg <= 90; deg += 0.5) {
      expect(heldLift(deg, WEST)).toBe(1);
      expect(heldLift(deg, 0)).toBe(1);
      expect(heldLift(deg, -1e-6)).toBe(1);
    }
    expect(heldLift(31.4, 1e-6)).toBeCloseTo(1.61, 9);
  });

  it('at the authored moment nothing is lifted: the sun is under the first stop', () => {
    const sunDeg = sunAltitudeFromSubsolar(subsolarPoint(MOMENT), DENVER[0], DENVER[1]);
    expect(sunDeg).toBeLessThan(NIGHT.heldEast[0]![0]);
    expect(heldLift(sunDeg, EAST)).toBe(1);
    expect(heldLift(sunDeg, WEST)).toBe(1);
  });

  it('the lifted light stays a held one: over the whole light by under 4 in 100 and only below 20 degrees, under nine tenths of it from 26', () => {
    let most = 0;
    for (let deg = 0; deg <= 90; deg += 0.1) {
      const lift = heldLift(deg, EAST);
      for (const share of heldLight(deg)) {
        most = Math.max(most, share * lift);
        expect(share * lift).toBeLessThan(1.04);
        if (deg >= 20) expect(share * lift).toBeLessThan(1);
        if (deg >= 26) expect(share * lift).toBeLessThan(0.9);
      }
    }
    // The first run of the lift rises faster than the held share falls: red stands at 1.032 of the whole near 16 degrees.
    expect(most).toBeGreaterThan(1.02);
  });

  it('no stops: nothing is lifted', () => {
    expect(heldLift(30, EAST, [])).toBe(1);
  });
});
