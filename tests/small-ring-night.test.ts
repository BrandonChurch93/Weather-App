// The hour ring by night (src/world/small/index.ts ringStarHeart, ringMoonGlowShare; settings: RING_NIGHT): before, with the sun under the horizon the ring's
// moon stood a dark navy crescent and its stars dark slate bodies round a small heart (the list's fault of rows 415 and 441, on the ring). On numbers: by day
// nothing changes, by night the stars' hearts and the moon carry a light of their own, the way from day to night has no step, the lights are held to the hour.
import { describe, expect, it } from 'vitest';
import { listNightGlows, piecesOf, ringMoonGlowShare, ringStarHeart, type Moment } from '../src/world/small';
import { starSwell } from '../src/world/small/motion';
import { byNight, ownShareOf } from '../src/world/small/ownlight';
import { GLEAM, MOON, NIGHT_HOUR, NIGHT_LINE, RING_NIGHT, RING_STAR_SMALL_LOOK, STARS } from '../src/world/small/settings';

const SPAN = 0.02;
const at = (sunDeg: number | undefined, loop = 0.3, px = 96): Moment => ({ loop, px, windMph: 9, ...(sunDeg === undefined ? {} : { sunDeg, ownShare: ownShareOf(sunDeg) }) }) as Moment;
const SIZES = [['medium', 96], ['small', 60]] as const;

describe('the hour ring by night', () => {
  it('by day and at the horizon the ring stars\' hearts stand as they stood, on the iPad and on the iPhone', () => {
    expect(ringStarHeart(0, false)).toEqual({ amount: GLEAM.ringStar.amount, radius: GLEAM.ringStar.radius });
    expect(ringStarHeart(0, true)).toEqual({ amount: RING_STAR_SMALL_LOOK.gleam.amount, radius: RING_STAR_SMALL_LOOK.gleam.radius });
    for (const [scale, px] of SIZES) {
      const star = piecesOf('I07', SPAN, scale, px, 'ring')![0]!, base = ringStarHeart(0, scale === 'small');
      for (const sunDeg of [undefined, 40, 7.5, 0]) star.lights!(at(sunDeg, 0.3, px)).forEach((light, i) => expect(light.amount).toBeCloseTo(base.amount * starSwell(i, 0.3) * (sunDeg === undefined ? 1 : ownShareOf(sunDeg))));
    }
  });

  it('by night each ring star is lit from its heart: stronger and wider, in its own colour, and it still rises and falls in its turn', () => {
    for (const [scale, px] of SIZES) {
      const small = scale === 'small', lift = small ? RING_NIGHT.star.small : RING_NIGHT.star.medium, night = ringStarHeart(1, small), day = ringStarHeart(0, small);
      expect(lift.amount).toBeGreaterThan(1); expect(lift.radius).toBeGreaterThan(1);
      expect(night.amount).toBeCloseTo(day.amount * lift.amount); expect(night.radius).toBeCloseTo(day.radius * lift.radius);
      // The light stays inside its own star: its radius is under half a point of the star.
      expect(night.radius).toBeLessThan(STARS.ring.long * 0.5);
      const star = piecesOf('I07', SPAN, scale, px, 'ring')![0]!;
      expect(star.dress.inner).toEqual({ own: GLEAM.ringStar.own });
      const lit = star.lights!(at(10, 0.3, px)), dark = star.lights!(at(-30, 0.3, px));
      expect(dark.length).toBe(lit.length);
      dark.forEach((light, i) => { expect(light.radiusM).toBeGreaterThan(lit[i]!.radiusM); expect(light.amount).toBeCloseTo(night.amount * starSwell(i, 0.3) * ownShareOf(-30)); });
      const a = star.lights!(at(-30, 0.1, px)).map((light) => light.amount), b = star.lights!(at(-30, 0.6, px)).map((light) => light.amount);
      expect(a.some((amount, i) => Math.abs(amount - b[i]!) > 1e-6)).toBe(true);
    }
  });

  it('the ring\'s moon holds a light of its own: no glow by day or at dusk, the list moon\'s glows by night, held to the hour', () => {
    expect(ringMoonGlowShare(0)).toBe(0); expect(ringMoonGlowShare(1)).toBe(RING_NIGHT.moon.glows); expect(ringMoonGlowShare(1, 0.5)).toBeCloseTo(RING_NIGHT.moon.glows / 2);
    expect(RING_NIGHT.moon.glows).toBeGreaterThan(0);
    const stills = GLEAM.listMoonGlow.length;
    for (const [scale, px] of SIZES) {
      const moon = piecesOf('I06', SPAN, scale, px, 'ring')![0]!;
      expect(moon.dress.inner).toEqual({ own: GLEAM.listMoon.own });
      const medium = scale === 'medium', glowsOf = (moment: Moment) => { const lights = moon.lights!(moment); return medium ? lights.slice(1, 1 + stills) : lights.slice(0, stills); };
      for (const sunDeg of [40, 7.5, 0]) { const glows = glowsOf(at(sunDeg, 0.3, px)); expect(glows.length).toBe(stills); glows.forEach((light) => expect(light.amount).toBe(0)); }
      const dark = glowsOf(at(-30, 0.3, px)), share = ownShareOf(-30);
      expect(dark.length).toBe(stills);
      const plain = listNightGlows(GLEAM.listMoonGlow.map((glow) => ({ amount: glow.amount })), 1);
      dark.forEach((light, n) => { expect(light.amount).toBeGreaterThan(0); expect(light.amount / dark[0]!.amount).toBeCloseTo(plain[n]!.amount / plain[0]!.amount); });
      // Held to the hour: a deeper night's glows are no stronger on the screen than the share allows.
      const deep = glowsOf(at(-60, 0.3, px));
      deep.forEach((light, n) => expect(light.amount / ownShareOf(-60)).toBeCloseTo(dark[n]!.amount / share));
      // The iPad's still glint stands at its amount, held to the hour.
      if (medium) for (const sunDeg of [10, -30]) expect(moon.lights!(at(sunDeg, 0.3, px))[0]!.amount).toBeCloseTo(GLEAM.ringMoon.amount * ownShareOf(sunDeg));
    }
  });

  it('the ring\'s moon behind its cloud holds the same glows by night, all along the crescent, and none by day or at dusk', () => {
    for (const [scale, px] of SIZES) {
      const behind = piecesOf(NIGHT_HOUR.code, SPAN, scale, px, 'ring')!.find((piece) => piece.key === `moon${MOON.behindShare}`)!;
      expect(behind).toBeDefined(); expect(behind.dress.inner).toEqual({ own: GLEAM.listMoon.own });
      for (const sunDeg of [undefined, 40, 7.5, 0]) behind.lights!(at(sunDeg, 0.3, px)).forEach((light) => expect(light.amount).toBe(0));
      const dark = behind.lights!(at(-30, 0.3, px)), alone = piecesOf('I06', SPAN, scale, px, 'ring')![0]!.lights!(at(-30, 0.3, px)), from = scale === 'medium' ? 1 : 0;
      expect(dark.length).toBe(GLEAM.listMoonGlow.length);
      // Each glow as strong as the ring moon's own (the crescent is smaller, its lights are placed on it).
      dark.forEach((light, n) => { expect(light.amount).toBeGreaterThan(0); expect(light.amount).toBeCloseTo(alone[from + n]!.amount); });
      expect(behind.lights!(at(-30, 0.1, px))).toEqual(behind.lights!(at(-30, 0.6, px)));
    }
  });

  it('the way from day to night has no step: a 20th of a degree of the sun moves no light by a 50th of its night', () => {
    for (let deg = 2; deg > NIGHT_LINE.fullDeg - 2; deg -= 0.05) {
      const a = byNight(deg), b = byNight(deg - 0.05);
      for (const small of [false, true]) {
        expect(Math.abs(ringStarHeart(a, small).amount - ringStarHeart(b, small).amount)).toBeLessThan(ringStarHeart(1, small).amount / 50);
        expect(Math.abs(ringStarHeart(a, small).radius - ringStarHeart(b, small).radius)).toBeLessThan(ringStarHeart(1, small).radius / 50);
      }
      expect(Math.abs(ringMoonGlowShare(a) - ringMoonGlowShare(b))).toBeLessThan(RING_NIGHT.moon.glows / 50);
    }
  });
});
