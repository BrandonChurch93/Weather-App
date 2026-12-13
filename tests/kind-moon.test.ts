// The Moon in Haze's and Smoke's place by night (the lead's rulings D687 and D724, Dec 12, 2026): the stage's rule
// (src/scenes/kind-moon.ts) and the heights it shares with the family's sun by night.
import { describe, expect, it } from 'vitest';
import { KIND_MOON, kindMoon, kindMoonShow } from '../src/scenes/kind-moon';
import { KIND_SUN_NIGHT, kindSunBody } from '../src/world/family/settings';
import { moonState, sunPosition } from '../src/data/astro';
import { readFileSync } from 'node:fs';
import { VEIL, VEIL_FRAG, veilKeeps } from '../src/world/haze/veil';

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

describe('the veil before the Moon (D687, D790, D819)', () => {
  it('takes light across the ball and gives back only a small level of its own colour there: no halo of the veil\'s own (D819), the unlit side under the sky by measure (D790)', () => {
    const veil = readFileSync(new URL('../src/world/haze/veil.ts', import.meta.url), 'utf8');
    expect(veil).toContain('blendSrc: SrcAlphaFactor, blendDst: SrcColorFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor');
    expect(VEIL_FRAG).toContain('vec4(mix(uVeil.rgb, vec3(1.0), past), uVeil.a * (1.0 - past))');
    // The air's level is a small share of what comes through: under a hundredth, so it is no lamp.
    for (const look of Object.values(VEIL.kinds)) { expect(look.air).toBeGreaterThanOrEqual(0); expect(look.air).toBeLessThan(0.01); }
    for (const look of Object.values(VEIL.kinds)) for (const share of look.through) for (const r of [0, 0.5, 1, 1.05, 1.2]) {
      expect(veilKeeps(share, r)).toBeLessThanOrEqual(1); expect(veilKeeps(share, r)).toBeGreaterThan(0);
    }
  });

  it('lets the Moon through by colour: amber under Smoke (red most, blue least), pale and dimmer under Haze (blue most, every colour under a half)', () => {
    const { haze, smoke } = VEIL.kinds;
    expect(smoke.through[0]).toBeGreaterThan(2 * smoke.through[1]); expect(smoke.through[1]).toBeGreaterThan(2 * smoke.through[2]);
    expect(haze.through[2]).toBeGreaterThan(haze.through[1]); expect(haze.through[1]).toBeGreaterThan(haze.through[0]);
    for (const share of haze.through) expect(share).toBeLessThan(0.5);
    for (const look of [haze, smoke]) for (const share of look.through) { expect(share).toBeGreaterThan(0); expect(share).toBeLessThan(1); }
  });

  it('is whole across the ball and none in the sky beside it, with no edge of the card seen, and comes with the Moon', () => {
    expect(VEIL.edge[0]).toBeGreaterThan(0.9); expect(VEIL.edge[1]).toBeGreaterThan(VEIL.edge[0]); expect(VEIL.edge[1]).toBeLessThan(1.05);
    // The card's half width is `reach` ball radii: it ends past where the veil takes nothing.
    expect(VEIL.reach).toBeGreaterThan(VEIL.edge[1]);
    expect(veilKeeps(0.3, 0)).toBeCloseTo(0.3, 12); expect(veilKeeps(0.3, VEIL.edge[0])).toBeCloseTo(0.3, 12);
    expect(veilKeeps(0.3, VEIL.edge[1])).toBe(1); expect(veilKeeps(0.3, VEIL.reach)).toBe(1);
    // The air thickens evenly as the Moon comes: a Moon half come keeps the root of the share, so the colours part early (the crescent is far brighter than white); one that is not there is not veiled.
    expect(veilKeeps(0.3, 0, 0.5)).toBeCloseTo(Math.sqrt(0.3), 12); expect(veilKeeps(0.3, 0, 0)).toBe(1);
    const { smoke } = VEIL.kinds;
    expect(veilKeeps(smoke.through[2], 0, 0.37) / veilKeeps(smoke.through[0], 0, 0.37)).toBeLessThan(0.5);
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
