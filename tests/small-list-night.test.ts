// The hours list by night (src/world/small/index.ts listStarHeart, listNightGlows; settings: LIST_NIGHT; fault rows 415 and 441: by night the list's
// moon stood a dark grey shape and its stars dim slate specks). On numbers: by day nothing changes, by night the stars' hearts and the moon's glows
// carry their own light, the way from day to night has no step, and the lights are held to the hour.
import { describe, expect, it } from 'vitest';
import { BEHIND_BAND_AT, listNightGlows, listStarHeart, piecesOf, type Moment } from '../src/world/small';
import { starSwell } from '../src/world/small/motion';
import { byNight, ownShareOf } from '../src/world/small/ownlight';
import { GLEAM, LIST_NIGHT, NIGHT_HOUR, NIGHT_LINE, STARS } from '../src/world/small/settings';

const SPAN = 0.02, PX = 30;
const at = (sunDeg: number | undefined, loop = 0.3): Moment => ({ loop, px: PX, windMph: 9, ...(sunDeg === undefined ? {} : { sunDeg, ownShare: ownShareOf(sunDeg) }) }) as Moment;
const stars = (moment: Moment) => piecesOf('I07', SPAN, 'small', PX, 'box')![0]!.lights!(moment);
const moon = (moment: Moment) => piecesOf('I06', SPAN, 'small', PX, 'box')![0]!.lights!(moment);

describe('the hours list by night', () => {
  it('by day the stars\' hearts and the moon\'s glows stand as they stood', () => {
    expect(listStarHeart(0)).toEqual({ amount: GLEAM.star.amount, radius: GLEAM.star.radius });
    const glows = GLEAM.listMoonGlow.map((glow) => ({ amount: glow.amount }));
    expect(listNightGlows(glows, 0)).toEqual(glows);
    for (const sunDeg of [undefined, 40, 7.5, 0]) stars(at(sunDeg)).forEach((light, i) => expect(light.amount).toBeCloseTo(GLEAM.star.amount * starSwell(i, 0.3) * (sunDeg === undefined ? 1 : ownShareOf(sunDeg))));
  });

  it('by night each star is lit from its heart: stronger and wider, in a colour of its own, and it still rises and falls in its turn', () => {
    const night = listStarHeart(1);
    expect(night.amount).toBeCloseTo(GLEAM.star.amount * LIST_NIGHT.star.amount); expect(night.radius).toBeCloseTo(GLEAM.star.radius * LIST_NIGHT.star.radius);
    expect(LIST_NIGHT.star.amount).toBeGreaterThan(1); expect(LIST_NIGHT.star.radius).toBeGreaterThan(1);
    // The light stays inside its own star: its radius is under half a point of the star.
    expect(night.radius).toBeLessThan(STARS.list.long * 0.5);
    const piece = piecesOf('I07', SPAN, 'small', PX, 'box')![0]!;
    expect(piece.dress.inner).toEqual({ own: LIST_NIGHT.star.own });
    const day = stars(at(10)), dark = stars(at(-30));
    expect(dark.length).toBe(STARS.at.length);
    dark.forEach((light, i) => { expect(light.radiusM).toBeGreaterThan(day[i]!.radiusM); expect(light.amount).toBeCloseTo(night.amount * starSwell(i, 0.3) * ownShareOf(-30)); });
    const a = stars(at(-30, 0.1)).map((light) => light.amount), b = stars(at(-30, 0.6)).map((light) => light.amount);
    expect(a.some((amount, i) => Math.abs(amount - b[i]!) > 1e-6)).toBe(true);
  });

  it('by night the list\'s moon is lit glass: every glow stronger, the wide band along its middle most', () => {
    const glows = GLEAM.listMoonGlow.map((glow) => ({ amount: glow.amount })), night = listNightGlows(glows, 1);
    night.forEach((light, n) => expect(light.amount).toBeCloseTo(glows[n]!.amount * LIST_NIGHT.moon.glows * (n === LIST_NIGHT.moon.bandAt ? LIST_NIGHT.moon.band : 1)));
    // The band is the widest of the glows: the one that reaches the whole crescent.
    const band = GLEAM.listMoonGlow[LIST_NIGHT.moon.bandAt]!;
    GLEAM.listMoonGlow.forEach((glow) => expect(band.radius + band.half).toBeGreaterThanOrEqual(glow.radius + glow.half));
    const day = moon(at(10)), dark = moon(at(-30)), stills = GLEAM.listMoonGlow.length;
    expect(dark.length).toBeGreaterThanOrEqual(stills);
    for (let n = 0; n < stills; n += 1) expect(dark[n]!.amount / ownShareOf(-30)).toBeCloseTo((day[n]!.amount / ownShareOf(10)) * LIST_NIGHT.moon.glows * (n === LIST_NIGHT.moon.bandAt ? LIST_NIGHT.moon.band : 1));
  });

  it('by night the list\'s moon behind its cloud holds the same lift on the glows it keeps, and none by day', () => {
    const kept = GLEAM.listMoonGlow.filter((glow) => glow.along <= NIGHT_HOUR.glowUpTo);
    expect(BEHIND_BAND_AT).toBeGreaterThanOrEqual(0); expect(kept[BEHIND_BAND_AT]).toBe(GLEAM.listMoonGlow[LIST_NIGHT.moon.bandAt]);
    const behind = piecesOf(NIGHT_HOUR.code, SPAN, 'small', PX, 'box')!.find((piece) => piece.lights && piece.dress.inner?.own === GLEAM.listMoon.own)!;
    expect(behind).toBeDefined();
    behind.lights!(at(10)).forEach((light) => expect(light.amount).toBe(0));
    const dark = behind.lights!(at(-30)), plain = listNightGlows(dark, 0);
    expect(dark.length).toBe(kept.length);
    dark.forEach((light, n) => { expect(light.amount).toBeGreaterThan(0); expect(light.amount / kept[n]!.amount).toBeCloseTo((dark[0]!.amount / kept[0]!.amount) * (n === BEHIND_BAND_AT ? LIST_NIGHT.moon.band : 1)); });
    expect(dark[0]!.amount).toBeCloseTo(kept[0]!.amount * ownShareOf(-30) * NIGHT_HOUR.listGlow * LIST_NIGHT.moon.glows);
    expect(plain).toEqual(dark);
  });

  it('the way from day to night has no step: a 20th of a degree of the sun moves no light by a 50th of its night', () => {
    for (let deg = 2; deg > NIGHT_LINE.fullDeg - 2; deg -= 0.05) {
      const a = byNight(deg), b = byNight(deg - 0.05);
      expect(Math.abs(listStarHeart(a).amount - listStarHeart(b).amount)).toBeLessThan(listStarHeart(1).amount / 50);
      expect(Math.abs(listStarHeart(a).radius - listStarHeart(b).radius)).toBeLessThan(listStarHeart(1).radius / 50);
      const [x] = listNightGlows([{ amount: 1 }, { amount: 1 }, { amount: 1 }], a).slice(LIST_NIGHT.moon.bandAt), [y] = listNightGlows([{ amount: 1 }, { amount: 1 }, { amount: 1 }], b).slice(LIST_NIGHT.moon.bandAt);
      expect(Math.abs(x!.amount - y!.amount)).toBeLessThan((LIST_NIGHT.moon.glows * LIST_NIGHT.moon.band) / 50);
    }
    expect(byNight(0)).toBe(0); expect(byNight(NIGHT_LINE.fullDeg)).toBe(1);
  });

  // RESTATED Dec 12, 2026 (the ring by night, RING_NIGHT; before: 'the ring\'s stars and the ring\'s moon are left as they stood', by day and by night alike): the list's lift is not
  // the ring's; by day the ring stands as it stood, by night it is lit by its own numbers (tests/small-ring-night.test.ts).
  it('the list\'s lift does not reach the ring: by day the ring\'s stars and moon stand as they stood', () => {
    const ring = piecesOf('I07', SPAN, 'medium', 96, 'ring')![0]!;
    expect(ring.dress.inner).toEqual({ own: GLEAM.ringStar.own });
    for (const sunDeg of [10, 0]) ring.lights!(at(sunDeg)).forEach((light, i) => expect(light.amount).toBeCloseTo(GLEAM.ringStar.amount * starSwell(i, 0.3) * ownShareOf(sunDeg)));
    const ringMoon = piecesOf('I06', SPAN, 'medium', 96, 'ring')![0]!, day = ringMoon.lights!(at(10));
    expect(day[0]!.amount).toBeCloseTo(GLEAM.ringMoon.amount * ownShareOf(10)); day.slice(1).forEach((light) => expect(light.amount).toBe(0));
  });
});
