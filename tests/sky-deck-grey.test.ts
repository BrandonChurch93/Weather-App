// A thick sheet at sunset loses its blue (src/world/sky/constants.ts DECK_SHEET.grey; MEASURED on 4d7de691, Desktop Now
// with the page off, sky rows 8 to 45 %: Thunderstorm 9, 32, 87 at 8:10 PM, Tornado 2, 6, 43 at 8:40 PM, Heavy rain
// 5, 13, 38 at 8:40 PM, an electric blue box under a storm). A first form: between the row's sun heights the sheet's
// colour and the light from overhead are drawn toward their own luminance by the kind's share. No browser: the calls
// setSky makes.
import { describe, expect, it } from 'vitest';
import { deckDusk, deckGrey, deckLateLight, deckShare, deckThrough, exposureOf, farVisibilityKm, fills, fillsWithLate, greyed, ownLightOf } from '../src/world/sky/air';
import { DECK, DECK_SHEET, NIGHT } from '../src/world/sky/constants';
import { SKY, setSky, skyUniforms } from '../src/world/sky';
import { SHOWCASE_PLACE } from '../src/world/light/settings';

const RAD = Math.PI / 180, H = SHOWCASE_PLACE.heightM, ROW = DECK_SHEET.grey;
const KINDS = Object.keys(ROW.byKind);
// The sun's height at the pictures' hours: 1:00 PM, Tornado's 5:00 PM and Thunderstorm's 10:00 PM, STATED by the set.
const PICTURE_DEG = 73.7, TORNADO_DEG = 38, THUNDERSTORM_DEG = -13.6;
const luma = (v: readonly number[]) => 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!;
const sky = (kind: string, deg: number) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind, visibilityMiles: null });
  return u;
};
/** The fills as setSky has them before the grey: the day's with the sheet's late light. */
const lit = (kind: string, deg: number) => {
  const cover = DECK.cover * deckShare(kind), vis = farVisibilityKm(kind, null);
  const day = fills(deg, H, cover, vis, ownLightOf(kind), deckThrough(kind, Math.sin(deg * RAD)), deckDusk(kind, deg));
  return fillsWithLate(day, deckLateLight(kind, deg, H, vis, day.zenith), cover);
};

describe('a thick sheet at sunset loses its blue', () => {
  it('is a row of sound numbers: shares of one at most, in under Tornado\'s hour, out over Thunderstorm\'s', () => {
    for (const kind of KINDS) { expect(ROW.byKind[kind]).toBeGreaterThan(0); expect(ROW.byKind[kind]).toBeLessThanOrEqual(1); expect(NIGHT.clearKinds).not.toContain(kind); }
    for (const kind of ['thunderstorm', 'heavy_rain', 'tornado']) expect(KINDS).toContain(kind);
    expect(ROW.inDeg[0]).toBeGreaterThan(ROW.inDeg[1]); expect(ROW.inDeg[1]).toBeGreaterThan(0);
    expect(ROW.outDeg[1]).toBeLessThan(0); expect(ROW.outDeg[0]).toBeLessThan(ROW.outDeg[1]);
    expect(ROW.inDeg[0]).toBeLessThan(TORNADO_DEG); expect(ROW.outDeg[0]).toBeGreaterThan(THUNDERSTORM_DEG);
    // Blizzard's own hour stands 28.15 degrees up (STATED by the set): over the row's first height, so its picture is as it was.
    expect(KINDS).toContain('blizzard'); expect(ROW.inDeg[0]).toBeLessThan(28.15); expect(deckGrey('blizzard', 28.15)).toBe(0);
  });

  it('is nothing by the pictures\' hours, in a clear kind and in a kind not named: their sky is as it was', () => {
    for (const kind of KINDS) for (const deg of [ROW.inDeg[0], PICTURE_DEG, TORNADO_DEG, 90, ROW.outDeg[0], THUNDERSTORM_DEG, -40]) {
      expect(deckGrey(kind, deg), kind + ' ' + deg).toBe(0);
      expect(sky(kind, deg).uDeckGrey.value, kind + ' ' + deg).toBe(0);
    }
    for (const kind of ['sunny', 'clear_night', 'fog', 'haze', 'snow', 'partly_cloudy', 'nothing-known']) for (const deg of [10, 3, 0, -4]) {
      expect(deckGrey(kind, deg), kind).toBe(0);
      expect(sky(kind, deg).uDeckGrey.value, kind + ' ' + deg).toBe(0);
    }
    expect(deckGrey(null, 0)).toBe(0);
    const v: [number, number, number] = [0.1, 0.2, 0.3];
    expect(greyed(v, 0)).toBe(v);
  });

  it('is the kind\'s whole share from the sun low to after sunset, and comes in and goes out with no step', () => {
    for (const kind of KINDS) {
      for (const deg of [ROW.inDeg[1], 3, 0, -3, ROW.outDeg[1]]) expect(deckGrey(kind, deg), kind + ' ' + deg).toBeCloseTo(ROW.byKind[kind]!, 12);
      let before = 0;
      for (let deg = ROW.inDeg[0]; deg >= ROW.outDeg[0]; deg -= 0.25) {
        const now = deckGrey(kind, deg);
        expect(now).toBeGreaterThanOrEqual(0); expect(now).toBeLessThanOrEqual(ROW.byKind[kind]! + 1e-12);
        expect(Math.abs(now - before), kind + ' ' + deg).toBeLessThan(0.08);
        before = now;
      }
    }
  });

  it('keeps the light\'s luminance and takes the blue\'s lead down: overhead and from the sea, by the cover', () => {
    for (const kind of KINDS) for (const deg of [5, 0, -3]) {
      // LAB ONLY (Dec 16, 2026): a kind of ROW.fillsByKind takes that share of its grey, not the cover's (Blizzard).
      const u = sky(kind, deg), had = lit(kind, deg), by = deckGrey(kind, deg) * (ROW.fillsByKind[kind] ?? DECK.cover * deckShare(kind));
      expect(u.uDeckGrey.value).toBe(deckGrey(kind, deg));
      for (const [name, was] of [['uZenithLight', had.zenith], ['uSeaUp', had.seaUp]] as const) {
        const got = Array.from(u[name]!.value as number[]);
        expect(Math.abs(luma(got) - luma(was)), kind + ' ' + name).toBeLessThanOrEqual(1e-9 * luma(was));
        for (let i = 0; i < 3; i++) expect(Math.abs((got[i]! - luma(got)) - (was[i]! - luma(was)) * (1 - by)), kind + ' ' + name + ' ' + i).toBeLessThanOrEqual(1e-9 * luma(was));
      }
    }
    // Under a storm with the sun on the horizon the blue stood over five times the green overhead; now under four.
    const was = lit('thunderstorm', 0).zenith, got = Array.from(sky('thunderstorm', 0).uZenithLight.value as number[]);
    expect(was[2] / was[1]).toBeGreaterThan(5);
    expect(got[2]! / got[1]!).toBeLessThan(4);
  });

  it('LAB ONLY: Blizzard\'s ring is held and drawn to its luminance too; every other kind\'s ring is as it was', () => {
    expect(ROW.fillsByKind).toEqual({ blizzard: 1 });
    expect(DECK_SHEET.late.ringByKind).toEqual({ blizzard: 1 });
    expect(DECK_SHEET.late.ringFall).toBe(0.5);
    for (const kind of KINDS) for (const deg of [20, 5, 0, -3, -9, -14, -20]) {
      const cover = DECK.cover * deckShare(kind), vis = farVisibilityKm(kind, null);
      const day = fills(deg, H, cover, vis, ownLightOf(kind), deckThrough(kind, Math.sin(deg * RAD)), deckDusk(kind, deg));
      const got = Array.from(sky(kind, deg).uHorizonLight.value as number[]);
      // A kind neither row names: no share of the grey on its ring and nothing added to it, at any sun height.
      if (kind !== 'blizzard') { expect(ROW.fillsByKind[kind]).toBeUndefined(); expect(deckLateLight(kind, deg, H, vis, [0, 0, 0], true), kind + ' ' + deg).toEqual([0, 0, 0]); continue; }
      const more = deckLateLight(kind, deg, H, vis, day.horizon, true), held = day.horizon.map((v, i) => v + more[i]!);
      const want = greyed(held as [number, number, number], deckGrey(kind, deg) * ROW.fillsByKind[kind]!);
      for (let i = 0; i < 3; i++) expect(Math.abs(got[i]! - want[i]!), kind + ' ' + deg + ' ' + i).toBeLessThanOrEqual(1e-12);
    }
    // After sunset the ring no longer falls to a third in ten minutes: with the sun 2 degrees under it keeps over half
    // of what it had on the horizon, as the frame shows it; at its own hour and by night nothing is added.
    const y = (deg: number) => luma(Array.from(sky('blizzard', deg).uHorizonLight.value as number[])) * exposureOf(deg);
    expect(y(-2) / y(0)).toBeGreaterThan(0.5);
    const vis = farVisibilityKm('blizzard', null);
    for (const deg of [28, 25, -16, -30]) expect(deckLateLight('blizzard', deg, H, vis, [0, 0, 0], true), String(deg)).toEqual([0, 0, 0]);
  });

  it('reaches the frame on the sheet\'s colour and on its rain\'s, before the kind\'s seen colour', () => {
    expect(SKY.split('uDeckGrey').length - 1).toBe(3);
    expect(SKY).toContain('uniform float uDeckGrey;');
    // After the air under the sheet is in, before the kind's own seen colour: the sheet and the veil of its rain alike.
    expect(SKY).toContain('  col = mix(col, vec3(dot(col, vec3(0.2126, 0.7152, 0.0722))), uDeckGrey);\n  veil = mix(veil, vec3(dot(veil, vec3(0.2126, 0.7152, 0.0722))), uDeckGrey);\n');
    expect(SKY.indexOf('uDeckGrey);\n  veil = mix(')).toBeLessThan(SKY.indexOf('under = veil * uDeckSeen;'));
    expect(SKY.indexOf('col = col * tf + veil * (1.0 - tn)')).toBeLessThan(SKY.indexOf('  col = mix(col, vec3(dot(col'));
  });
});
