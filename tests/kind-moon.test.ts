// The Moon in Haze's and Smoke's place by night (the lead's rulings D687 and D724, Dec 12, 2026): the stage's rule
// (src/scenes/kind-moon.ts) and the heights it shares with the family's sun by night.
import { describe, expect, it } from 'vitest';
import { KIND_MOON, kindMoon, kindMoonShow } from '../src/scenes/kind-moon';
import { KIND_SUN_NIGHT, kindSunBody } from '../src/world/family/settings';
import { moonState, sunPosition } from '../src/data/astro';

const DENVER = { latDeg: 39.7392, lonDeg: -104.9903 };
/** June 18, 2026 in Denver (UTC-6): the instant of a local hour. */
const at = (hour: number, minute = 0): number => Date.UTC(2026, 5, 18, hour + 6, minute);
const input = (worldMs: number, values: Map<string, { raw: unknown }> | null = null) => ({ worldMs, place: DENVER, values }) as unknown as Parameters<typeof kindMoon>[0];

describe('the Moon in a kind\'s place by night', () => {
  it('comes over -3 to -6 degrees of the sun, after the sun\'s body has left over 0 to -3 (D724): never two bodies in one seat', () => {
    expect(KIND_MOON.wholeDeg).toBe(-3);
    expect(KIND_MOON.goneDeg).toBe(-6);
    expect(KIND_SUN_NIGHT.bodyGoneDeg.haze).toBe(-3);
    expect(KIND_SUN_NIGHT.bodyGoneDeg.smoke).toBe(-3);
    expect(KIND_MOON.goneDeg).toBe(KIND_SUN_NIGHT.goneDeg);
    for (const kind of ['haze', 'smoke']) {
      expect(KIND_MOON.wholeDeg).toBe(KIND_SUN_NIGHT.bodyGoneDeg[kind]);
      expect(kindSunBody(kind, 5)).toBe(1);
      expect(kindSunBody(kind, 0)).toBe(1);
      expect(kindSunBody(kind, -1.5)).toBeCloseTo(0.5, 6);
      expect(kindSunBody(kind, -3)).toBe(0);
      expect(kindSunBody(kind, -20)).toBe(0);
      // At every height one of the two is none.
      for (let deg = 2; deg >= -8; deg -= 0.25) expect(Math.min(kindSunBody(kind, deg), kindMoonShow(deg))).toBe(0);
    }
    expect(kindMoonShow(0)).toBe(0);
    expect(kindMoonShow(-3)).toBe(0);
    expect(kindMoonShow(-4.5)).toBeCloseTo(0.5, 6);
    expect(kindMoonShow(-6)).toBe(1);
    expect(kindMoonShow(-30)).toBe(1);
    // A kind whose sun stays (Sunny) and the kind whose sun leaves behind its cloud are as they were.
    expect(kindSunBody('sunny', -20)).toBe(1);
    expect(kindSunBody('showers', -20)).toBe(0);
  });

  it('stands only by night and only with the place\'s moon up, with the place\'s own phase', () => {
    // 1 PM: day. 10 PM: the sun far under, the moon up (a crescent that grows). 2 AM: the moon down.
    expect(sunPosition(at(13), DENVER).altitudeDeg).toBeGreaterThan(0);
    expect(kindMoon(input(at(13)))).toBeNull();
    expect(sunPosition(at(22), DENVER).altitudeDeg).toBeLessThan(KIND_MOON.goneDeg);
    expect(moonState(at(22), DENVER).altitudeDeg).toBeGreaterThan(KIND_MOON.upDeg);
    const night = kindMoon(input(at(22)));
    expect(night).not.toBeNull();
    expect(night!.show).toBe(1);
    // No value on hand: the sky's own lit share, the growing untold.
    expect(night!.lit).toBeCloseTo(moonState(at(22), DENVER).litFraction, 9);
    expect(night!.waxing).toBeNull();
    // The place's values: a percent and the growing.
    const told = kindMoon(input(at(22), new Map<string, { raw: unknown }>([['moon.lit', { raw: 22 }], ['moon.phase', { raw: true }]])));
    expect(told).toEqual({ show: 1, lit: 0.22, waxing: true });
    expect(moonState(at(26), DENVER).altitudeDeg).toBeLessThan(KIND_MOON.upDeg);
    expect(kindMoon(input(at(26)))).toBeNull();
  });
});
