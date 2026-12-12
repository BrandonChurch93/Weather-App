// The overcast kinds as the sun falls (src/world/sky/constants.ts DECK_SHEET.late; found on a survey of every kind at
// 8:10 PM, Dec 12, 2026. MEASURED on 1c35179a, Desktop Now with the page off, sky rows 8 to 45 %: Cloudy 122, 140, 165
// at 1:00 PM, 36, 51, 79 at 6:40 PM, 13, 27, 67 at 7:40 PM, 7, 13, 70 at 8:40 PM, 1, 2, 6 at 9:10 PM). A first form:
// under the row's hold the sheet's light from overhead never stands under what it was at the hold, as the frame shows
// it, going out evenly to the row's end. No browser: the calls setSky makes.
import { describe, expect, it } from 'vitest';
import { deckDusk, deckLateLight, deckShare, deckThrough, exposureOf, farVisibilityKm, fills, fillsWithLate, nightShare, ownLightOf } from '../src/world/sky/air';
import { DECK, DECK_SHEET, FILL } from '../src/world/sky/constants';
import { SKY, setSky, skyUniforms } from '../src/world/sky';
import { SHOWCASE_PLACE } from '../src/world/light/settings';

const RAD = Math.PI / 180, H = SHOWCASE_PLACE.heightM, ROW = DECK_SHEET.late;
// The sun's height at the picture's hour (1:00 PM at the showcase's place on June 18): 73.7 degrees, STATED by the set.
const PICTURE_DEG = 73.7;
const KINDS = Object.keys(ROW.byKind);
// A kind's own hold and end where the row gives them (ROW.own), else the row's.
const holdOf = (kind: string) => ROW.own[kind]?.holdDeg ?? ROW.holdDeg, outOf = (kind: string) => ROW.own[kind]?.outDeg ?? ROW.outDeg;
// The sun's height at Tornado's own hour (5:00 PM) and at Thunderstorm's (10:00 PM), STATED by the set.
const TORNADO_DEG = 38, THUNDERSTORM_DEG = -13.6;
const luma = (v: readonly number[]) => 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!;
const day = (kind: string, deg: number) => fills(deg, H, DECK.cover * deckShare(kind), farVisibilityKm(kind, null), ownLightOf(kind), deckThrough(kind, Math.sin(deg * RAD)), deckDusk(kind, deg));
const late = (kind: string, deg: number) => deckLateLight(kind, deg, H, farVisibilityKm(kind, null), day(kind, deg).zenith);
/** The fill from overhead with the late light in it, as the frame shows it. */
const shown = (kind: string, deg: number) => luma(fillsWithLate(day(kind, deg), late(kind, deg), DECK.cover * deckShare(kind)).zenith) * exposureOf(deg);
const sky = (kind: string, deg: number) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind, visibilityMiles: null });
  return u;
};

describe('an overcast keeps a sky as the sun falls', () => {
  it('is a row of sound numbers: a hold under the picture\'s hour, an end in the night, the overcast kinds named', () => {
    expect(ROW.holdDeg).toBeLessThan(PICTURE_DEG); expect(ROW.fullDeg).toBeLessThanOrEqual(ROW.holdDeg); expect(ROW.fullDeg).toBeGreaterThan(0);
    expect(ROW.outDeg).toBeLessThan(0); expect(nightShare(ROW.outDeg)).toBeGreaterThan(0.5);
    expect(ROW.fall).toBeGreaterThan(0); expect(ROW.fall).toBeLessThanOrEqual(1); expect(ROW.gain).toBeGreaterThan(0);
    expect(KINDS).toContain('cloudy'); expect(KINDS).toContain('rain');
    for (const kind of KINDS) { expect(ROW.byKind[kind]).toBeGreaterThan(0); expect(deckShare(kind), kind).toBeGreaterThan(0); }
    // A kind's own numbers stand inside the row's, and no picture's hour is inside them.
    for (const kind of Object.keys(ROW.own)) {
      expect(KINDS).toContain(kind); expect(holdOf(kind)).toBeLessThanOrEqual(ROW.holdDeg); expect(outOf(kind)).toBeGreaterThanOrEqual(ROW.outDeg);
      const fall = ROW.own[kind]!.fall; if (fall !== undefined) { expect(fall).toBeGreaterThan(0); expect(fall).toBeLessThanOrEqual(1); }
    }
    expect(holdOf('tornado')).toBeLessThanOrEqual(TORNADO_DEG); expect(outOf('thunderstorm')).toBeGreaterThanOrEqual(THUNDERSTORM_DEG);
    // Blizzard's own hour stands 28.15 degrees up (STATED by the set): its hold is under it, so its picture is as it was.
    expect(KINDS).toContain('blizzard'); expect(holdOf('blizzard')).toBeLessThanOrEqual(28.15); expect(late('blizzard', 28.15)).toEqual([0, 0, 0]);
  });

  it('adds nothing at the hold and higher, so the picture\'s hour stands to the bit, and nothing at the end and lower', () => {
    for (const kind of KINDS) for (const deg of [holdOf(kind), ROW.holdDeg, PICTURE_DEG, 90, outOf(kind), ROW.outDeg, -18, -40, ...(kind === 'tornado' ? [TORNADO_DEG] : []), ...(kind === 'thunderstorm' ? [THUNDERSTORM_DEG] : [])]) {
      expect(late(kind, deg), kind + ' ' + deg).toEqual([0, 0, 0]);
      const whole = day(kind, deg);
      expect(fillsWithLate(whole, [0, 0, 0], DECK.cover * deckShare(kind))).toBe(whole);
      expect(Array.from(sky(kind, deg).uDeckLate.value as number[]), kind + ' ' + deg).toEqual([0, 0, 0]);
    }
  });

  it('is the named kinds\' alone: none in a clear kind, in fog, haze, snow or a kind unknown', () => {
    for (const kind of ['sunny', 'clear_night', 'fog', 'haze', 'snow', 'partly_cloudy', 'nothing-known']) for (const deg of [40, 20, 5, 0, -6]) {
      expect(deckLateLight(kind, deg, H, farVisibilityKm(kind, null), [0, 0, 0]), kind).toEqual([0, 0, 0]);
      expect(Array.from(sky(kind, deg).uDeckLate.value as number[]), kind + ' ' + deg).toEqual([0, 0, 0]);
    }
    expect(deckLateLight(null, 10, H, 20, [0, 0, 0])).toEqual([0, 0, 0]);
  });

  it('never takes light away, and gives a channel only what it lacks of the hold\'s', () => {
    for (const kind of KINDS) {
      const held = day(kind, holdOf(kind)).zenith;
      for (let deg = holdOf(kind) - 0.5; deg > outOf(kind); deg -= 0.5) {
        const add = late(kind, deg), had = day(kind, deg).zenith;
        for (let i = 0; i < 3; i++) { expect(add[i]).toBeGreaterThanOrEqual(0); expect(Number.isFinite(add[i])).toBe(true); }
        // Every channel that is given light comes to the one share of what it was at the hold; no other stands under that share.
        const given = [0, 1, 2].filter((i) => add[i]! > 0).map((i) => (had[i]! + add[i]!) / held[i]!);
        for (const g of given) expect(Math.abs(g - given[0]!), kind + ' ' + deg).toBeLessThanOrEqual(1e-9 * given[0]!);
        if (given.length) for (let i = 0; i < 3; i++) expect(had[i]! + add[i]!, kind + ' ' + deg).toBeGreaterThanOrEqual(given[0]! * held[i]! * (1 - 1e-9));
      }
    }
  });

  it('holds the sheet from going dark hours early: as shown it never stands under the sheet without it', () => {
    for (const kind of KINDS) for (let deg = ROW.holdDeg; deg >= ROW.outDeg; deg -= 0.5) {
      expect(shown(kind, deg), kind + ' ' + deg).toBeGreaterThanOrEqual(luma(day(kind, deg).zenith) * exposureOf(deg));
    }
  });

  it('falls evenly from the hold to the night under Cloudy and Rain, with no step and no rise', () => {
    // Thunderstorm and Heavy rain keep a step of their own at sunset (their sheet's light at dusk falls at once after
    // it): not mended by this first form, so they are not in this proof.
    for (const kind of ['cloudy', 'rain']) {
      const at = (deg: number) => shown(kind, deg), hold = at(ROW.holdDeg);
      // Before: under a seventh of the hold's light with the sun 8 degrees up. Now: over three tenths, a fifth at
      // sunset and a twelfth with the sun 8 degrees under (the light is given by the sheet's cover, so short of whole).
      expect(luma(day(kind, 8).zenith) * exposureOf(8) / hold, kind).toBeLessThan(1 / 7);
      expect(at(8) / hold, kind).toBeGreaterThan(0.3);
      expect(at(0) / hold, kind).toBeGreaterThan(0.2);
      expect(at(-8) / hold, kind).toBeGreaterThan(1 / 12);
      let before = hold;
      for (let deg = ROW.holdDeg - 0.5; deg >= ROW.outDeg; deg -= 0.5) {
        const now = at(deg);
        // No rise over a hundredth of the hold's light and no fall of more than a twentieth of it in half a degree.
        expect(now - before, kind + ' ' + deg).toBeLessThan(0.01 * hold);
        expect(before - now, kind + ' ' + deg).toBeLessThan(0.05 * hold);
        before = now;
      }
    }
  });

  it('reaches the frame by the one light: the sheet\'s own colour takes it once, the fills take it by the cover and the sea throws its share back', () => {
    const glsl = SKY;
    expect(glsl.split('uniform vec3 uDeckLate;').length - 1).toBe(1);
    expect(glsl.split('dusk += uDeckLate;').length - 1).toBe(1);
    for (const kind of KINDS) {
      const deg = 8, add = late(kind, deg), whole = day(kind, deg), cover = DECK.cover * deckShare(kind), got = fillsWithLate(whole, add, cover);
      expect(luma(add), kind).toBeGreaterThan(0);
      expect(Array.from(sky(kind, deg).uDeckLate.value as number[])).toEqual(add);
      expect(got.horizon).toBe(whole.horizon);
      for (let i = 0; i < 3; i++) {
        expect(got.zenith[i]! - whole.zenith[i]!).toBeCloseTo(add[i]! * cover, 12);
        expect(got.seaUp[i]! - whole.seaUp[i]!).toBeCloseTo(FILL.seaAlbedo * 0.75 * add[i]! * cover, 12);
      }
    }
  });
});
