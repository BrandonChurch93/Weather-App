// The Moon in Haze's and Smoke's place by night (the lead's rulings D687 and D724, Dec 12, 2026): the stage's rule
// (src/scenes/kind-moon.ts) and the heights it shares with the family's sun by night.
import { describe, expect, it } from 'vitest';
import { KIND_MOON, kindMoon, kindMoonShow } from '../src/scenes/kind-moon';
import { KIND_SUN_NIGHT, MOON_BALL, kindSunBody } from '../src/world/family/settings';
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
    // Two draws of one card: the frame times what the air lets through, then the sky behind the ball times what the air took times the air's share.
    expect(veil).toContain('blendSrc: ZeroFactor, blendDst: SrcColorFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor');
    expect(veil).toContain('material.blendSrc = give ? OneFactor : ZeroFactor; material.blendDst = give ? OneFactor : SrcColorFactor;');
    expect(VEIL_FRAG).toContain('vec3 keep = mix(uVeil.rgb, vec3(1.0), past);');
    // Restated for row 509 (Dec 14, 2026): the sky behind the ball is read once, into `sky`, since the lid reads it too. Before: 'texture2D(uBehind, gl_FragCoord.xy * uGive.xy).rgb * (1.0 - keep) * uVeil.a'.
    expect(VEIL_FRAG).toContain('vec3 sky = texture2D(uBehind, gl_FragCoord.xy * uGive.xy).rgb');
    expect(VEIL_FRAG).toContain('mix(keep, sky * (1.0 - keep) * uVeil.a, uGive.z)');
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
    // Restated for row 509 (Dec 14, 2026): Haze's veil is handed the night's share, for the lid. Before: '... last.draws += veil.draw(pass, VEIL.kinds.haze); return; }'.
    // Restated (lab, D1675): the pass's own line now goes on to the band across the disc, so the line pinned is the veil's alone.
    expect(haze).toContain('if (front && pass.objects.length > 0) last.draws += veil.draw(pass, VEIL.kinds.haze, night);');
    expect(readFileSync(new URL('../src/world/haze/veil.ts', import.meta.url), 'utf8')).toContain("if (typeof object.values.show !== 'number') continue;");
    const smoke = readFileSync(new URL('../src/world/smoke/index.ts', import.meta.url), 'utf8');
    expect(smoke.indexOf('if (pass.objects.length === 0 || !lit()) return;')).toBeGreaterThan(-1);
    expect(smoke.indexOf('if (pass.objects.length === 0 || !lit()) return;')).toBeLessThan(smoke.indexOf('veil.draw(pass, VEIL.kinds.smoke)'));
  });

  it("holds the ball's unlit glass by night at or under its own share of the sky behind it and nowhere else: inside the rim's line, behind the lit part, no light added (row 509, D790)", () => {
    const veil = readFileSync(new URL('../src/world/haze/veil.ts', import.meta.url), 'utf8');
    // The frame keeps the lesser of itself and the lid: nothing is lit. The lid is the glass's own share of the sky straight behind, under the whole of it (D790).
    expect(veil).toContain('material.blendEquation = give > 1 ? MinEquation : AddEquation;');
    expect(VEIL_FRAG).toContain(`vec4(sky * ${VEIL.back} / max(uLid * (1.0 - smoothstep(${VEIL.lidEdge[0]}, ${VEIL.lidEdge[1]}, r)), ${VEIL.lidLeast}), 1.0)`);
    expect(VEIL.back).toBeGreaterThan(0.5); expect(VEIL.back).toBeLessThan(1);
    expect(VEIL.lidLeast).toBeGreaterThan(0); expect(VEIL.lidLeast).toBeLessThan(0.01);
    // Inside the rim's lit line, which stands from 0.96 of the radius out, and the sky beside the ball: both keep all they had.
    expect(VEIL.lidEdge[0]).toBeGreaterThan(0.85); expect(VEIL.lidEdge[1]).toBeGreaterThan(VEIL.lidEdge[0]); expect(VEIL.lidEdge[1]).toBeLessThanOrEqual(0.96); expect(VEIL.lidEdge[1]).toBeLessThan(VEIL.edge[0]);
    // Behind the lit part: the family draws it nearer the eye by its `nearerFlat` of a ball radius at the least, and the lid is drawn with the test of depth, the veil's own two with none.
    expect(VEIL.lidNear).toBeGreaterThan(0); expect(VEIL.lidNear).toBeLessThan(MOON_BALL.screen.nearerFlat);
    expect(veil).toContain('material.depthTest = give > 1;');
    expect(veil).toContain('for (const give of held > 0 ? [2, 0, 1] : [0, 1]) {');
    // It rides the ball's hover, the family's own, and comes with the night and with the Moon, as the air's share does.
    expect(veil).toContain('at.y += hoverLift(0, pass.frame.motionBars / MOTION.loopBars, wide, false, pass.frame.reducedMotion);');
    expect(veil).toContain('const held = Math.min(1, Math.max(0, lid)) * Math.min(1, show / VEIL.airBy);');
    // Smoke hands its veil no lid: its two draws stand as they stood.
    expect(readFileSync(new URL('../src/world/smoke/index.ts', import.meta.url), 'utf8')).toContain('veil.draw(pass, VEIL.kinds.smoke)');
  });
});
