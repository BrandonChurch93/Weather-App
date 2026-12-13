// The Moon in Haze's and Smoke's place by night (the lead's rulings D687 and D724, Dec 12, 2026): the stage's rule
// (src/scenes/kind-moon.ts) and the heights it shares with the family's sun by night.
import { describe, expect, it } from 'vitest';
import { KIND_MOON, kindMoon, kindMoonShow } from '../src/scenes/kind-moon';
import { KIND_SUN_NIGHT, kindSunBody } from '../src/world/family/settings';
import { moonState, sunPosition } from '../src/data/astro';
import { readFileSync } from 'node:fs';
import { VEIL, VEIL_FRAG, veilAir, veilKeeps } from '../src/world/haze/veil';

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
  it('takes light across the ball and gives back there a share of the sky behind it, never more than it took: no halo of the veil\'s own (D819), the unlit side under the sky by measure (D790)', () => {
    const veil = readFileSync(new URL('../src/world/haze/veil.ts', import.meta.url), 'utf8');
    // The veil's own two draws of one card: the frame times what the air lets through, then the sky behind the ball times what the air took times the air's share
    // (inside the body, where nothing of the sky comes through, the air's share of all of it: the lead's D959, the next test).
    expect(veil).toContain('blendSrc: ZeroFactor, blendDst: SrcColorFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor');
    expect(veil).toContain('material.blendSrc = give ? OneFactor : ZeroFactor; material.blendDst = give ? OneFactor : SrcColorFactor;');
    expect(VEIL_FRAG).toContain('vec3 keep = mix(uVeil.rgb, vec3(1.0), past);');
    expect(VEIL_FRAG).toContain('texture2D(uBehind, gl_FragCoord.xy * uGive.xy).rgb * took * uVeil.a');
    expect(VEIL_FRAG).toContain('vec3 took = mix(1.0 - keep, vec3(1.0), 1.0 - smoothstep(');
    // The air gives back no more than it took: so it is no lamp. With no Moon here it gives back all, so no disc stands in the sky; from `airBy` of the Moon on, the kind's own share.
    for (const look of Object.values(VEIL.kinds)) {
      expect(look.air).toBeGreaterThan(0.5); expect(look.air).toBeLessThanOrEqual(1);
      expect(veilAir(look.air, 0)).toBe(1); expect(veilAir(look.air, VEIL.airBy)).toBeCloseTo(look.air, 12); expect(veilAir(look.air, 1)).toBeCloseTo(look.air, 12);
      expect(veilAir(look.air, VEIL.airBy / 2)).toBeCloseTo((1 + look.air) / 2, 12);
    }
    // The Moon is 0.37 here at dusk (the sun 4.1 degrees down): the air's share is whole by then.
    expect(VEIL.airBy).toBeGreaterThan(0); expect(VEIL.airBy).toBeLessThan(0.37);
    for (const look of Object.values(VEIL.kinds)) for (const share of look.through) for (const r of [0, 0.5, 1, 1.05, 1.2]) {
      expect(veilKeeps(share, r)).toBeLessThanOrEqual(1); expect(veilKeeps(share, r)).toBeGreaterThan(0);
    }
  });

  it('hides what the glass gathered behind the unlit Moon (the lead\'s D959: the lit bank stood in the ball as a small lumpy band): inside the body the frame loses the brightest of the picture round the ball before the veil takes its share, and the rim of the glass is left', () => {
    const veil = readFileSync(new URL('../src/world/haze/veil.ts', import.meta.url), 'utf8');
    // Four draws, in this order: the frame less the brightest behind; never under nothing; then the veil's own two.
    expect(veil).toContain('for (const give of [2, 3, 0, 1]) {');
    expect(veil).toContain('material.blendEquation = give === 2 ? ReverseSubtractEquation : give === 3 ? MaxEquation : AddEquation;');
    expect(veil).toContain('blendEquationAlpha: AddEquation');
    // The brightest of `taps` places on a ring past the ball's edge and the card's: sky, not the ball.
    expect(VEIL_FRAG).toContain('most = max(most, texture2D(uBehind, uBall.xy + ');
    expect(VEIL_FRAG).toContain(`for (int i = 0; i < ${VEIL.taps}; i++) {`);
    expect(VEIL.taps).toBeGreaterThanOrEqual(4); expect(VEIL.taps).toBeLessThanOrEqual(12);
    expect(VEIL.ring).toBeGreaterThan(VEIL.reach); expect(VEIL.ring).toBeLessThanOrEqual(2);
    // It takes no more than the sky round it holds (D790 the other way: the unlit side stays just under the sky, not a hole), and all of that.
    expect(VEIL.under).toBe(1);
    // Whole inside the body, none at the rim: the glass's ring stays crisp (D819).
    expect(VEIL.body[0]).toBeGreaterThan(0.8); expect(VEIL.body[1]).toBeGreaterThan(VEIL.body[0]); expect(VEIL.body[1]).toBeLessThan(VEIL.edge[0]);
    // The unlit side by sum: what is left of a place no brighter than the sky round it is nothing, so it stands at the air's share of the sky behind, under it.
    for (const look of Object.values(VEIL.kinds)) for (const sky of [0.03, 0.1, 0.4]) for (const gathered of [0, 0.5 * sky, sky]) {
      const side = Math.max(...look.through) * Math.max(0, gathered - VEIL.under * sky) + look.air * sky;
      expect(side).toBeLessThan(sky); expect(side).toBeGreaterThan(0.9 * sky);
    }
  });

  it('lets the Moon through by colour: amber under Smoke (red most, blue least), pale and dimmer under Haze (blue most, every colour under a half)', () => {
    const { haze, smoke } = VEIL.kinds;
    expect(smoke.through[0]).toBeGreaterThan(2 * smoke.through[1]); expect(smoke.through[1]).toBeGreaterThan(2 * smoke.through[2]);
    expect(haze.through[2]).toBeGreaterThan(haze.through[1]); expect(haze.through[1]).toBeGreaterThan(haze.through[0]);
    for (const share of haze.through) expect(share).toBeLessThan(0.5);
    for (const look of [haze, smoke]) for (const share of look.through) { expect(share).toBeGreaterThan(0); expect(share).toBeLessThan(1); }
  });

  it('is whole across the ball and none in the sky beside it, with no edge of the card seen, and as thick at dusk as by night', () => {
    expect(VEIL.edge[0]).toBeGreaterThan(0.9); expect(VEIL.edge[1]).toBeGreaterThan(VEIL.edge[0]); expect(VEIL.edge[1]).toBeLessThan(1.05);
    // The card's half width is `reach` ball radii: it ends past where the veil takes nothing.
    expect(VEIL.reach).toBeGreaterThan(VEIL.edge[1]);
    expect(veilKeeps(0.3, 0)).toBeCloseTo(0.3, 12); expect(veilKeeps(0.3, VEIL.edge[0])).toBeCloseTo(0.3, 12);
    expect(veilKeeps(0.3, VEIL.edge[1])).toBe(1); expect(veilKeeps(0.3, VEIL.reach)).toBe(1);
    // The share does not go by how much of the Moon is here (the lead's D848: eased by it, the crescent stood cream at dusk and orange by night).
    expect(veilKeeps.length).toBe(2);
    expect(readFileSync(new URL('../src/world/haze/veil.ts', import.meta.url), 'utf8')).toContain('material.uniforms.uVeil!.value = [...look.through, veilAir(look.air, show)];');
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
