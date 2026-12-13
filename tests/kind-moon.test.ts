// The Moon in Haze's and Smoke's place by night (the lead's rulings D687 and D724, Dec 12, 2026): the stage's rule
// (src/scenes/kind-moon.ts) and the heights it shares with the family's sun by night.
import { describe, expect, it } from 'vitest';
import { KIND_MOON, kindMoon, kindMoonShow } from '../src/scenes/kind-moon';
import { KIND_SUN_NIGHT, kindSunBody } from '../src/world/family/settings';
import { moonState, sunPosition } from '../src/data/astro';
import { readFileSync } from 'node:fs';
import { VEIL, VEIL_FRAG, veilByLit, veilToLit } from '../src/world/haze/veil';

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

describe('the veil before the Moon (D687, D790)', () => {
  /** The veil's light at a place (ball radii from the ball's middle, x to the frame's right), a share of its most, for a moon that grows. */
  const light = (x: number, y: number): number => {
    const r = Math.hypot(x, y), t = Math.min(1, Math.max(0, (r - VEIL.holdEdge[0]) / (VEIL.holdEdge[1] - VEIL.holdEdge[0])));
    const held = 1 - VEIL.hold * (1 - t * t * (3 - 2 * t)), px = (x - veilToLit(true)) / VEIL.wide;
    const e = Math.min(1, Math.max(0, (1 - r / VEIL.reach) / VEIL.edge)), rim = e * e * (3 - 2 * e); // the card's half width is `reach` ball radii
    return 2 ** (-VEIL.fall * (px * px + y * y)) * held * rim;
  };
  const hidden = (r: number): number => 2 ** (-VEIL.hide * r ** 4);

  it('never lights the unlit side more than the sky beside it (D790): across the dark side the light is under the light just outside the rim and a ball radius farther out', () => {
    for (const y of [-0.3, 0, 0.3]) for (const x of [-0.8, -0.6, -0.4, -0.2]) {
      expect(light(x, y)).toBeLessThan(light(-1.25, y));
      expect(light(x, y)).toBeLessThan(light(-1.6, y));
    }
    expect(VEIL.hold).toBeGreaterThan(0); expect(VEIL.hold).toBeLessThan(1);
    expect(VEIL.holdEdge[0]).toBeLessThan(1); expect(VEIL.holdEdge[1]).toBeGreaterThan(1);
  });

  it('glows about the lit side: its middle stands toward the crescent, right for a moon that grows and left for one that wanes, inside the ball', () => {
    expect(veilToLit(true)).toBe(VEIL.toLit); expect(veilToLit(null)).toBe(VEIL.toLit); expect(veilToLit(false)).toBe(-VEIL.toLit);
    expect(VEIL.toLit).toBeGreaterThan(0); expect(VEIL.toLit).toBeLessThan(1);
    expect(light(1.3, 0)).toBeGreaterThan(light(-1.3, 0));
    expect(veilByLit(0)).toBe(VEIL.byLit[0]); expect(veilByLit(1)).toBe(VEIL.byLit[1]);
  });

  it('hides the ball evenly and nothing far from it, and its light is gone before the card ends', () => {
    expect(hidden(0)).toBe(1);
    expect(hidden(1)).toBeGreaterThan(0.8);
    expect(hidden(2.2)).toBeLessThan(0.05);
    // No edge of the card is seen: over its last tenth the light is under a fiftieth of its most, on both sides.
    for (const side of [-1, 1]) expect(light(side * 0.9 * VEIL.reach, 0)).toBeLessThan(0.02);
    expect(light(0, 0.9 * VEIL.reach)).toBeLessThan(0.02);
    for (const look of Object.values(VEIL.kinds)) { expect(look.cover).toBeGreaterThan(0); expect(look.cover).toBeLessThan(1); }
    expect(VEIL_FRAG).toContain('uVeilAt');
  });

  it("is drawn by a kind's drawer only in a frame with that kind's own row: Haze's veil never lies over Smoke's Moon or the Moon screen's ball", () => {
    const haze = readFileSync(new URL('../src/world/haze/index.ts', import.meta.url), 'utf8');
    expect(haze).toContain('if (pass.name === VEIL.pass) { if (pass.objects.length > 0) last.draws += veil.draw(pass, VEIL.kinds.haze); return; }');
    expect(readFileSync(new URL('../src/world/haze/veil.ts', import.meta.url), 'utf8')).toContain("if (typeof object.values.show !== 'number') continue;");
    const smoke = readFileSync(new URL('../src/world/smoke/index.ts', import.meta.url), 'utf8');
    expect(smoke.indexOf('if (pass.objects.length === 0 || !lit()) return;')).toBeGreaterThan(-1);
    expect(smoke.indexOf('if (pass.objects.length === 0 || !lit()) return;')).toBeLessThan(smoke.indexOf('veil.draw(pass, VEIL.kinds.smoke)'));
  });
});
