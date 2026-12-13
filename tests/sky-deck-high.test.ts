// A deck kind fitted at a low sun under a high one (DECK_SHEET.highByKind; the named fault of D701 and D766: the
// rain-with-rainbow day stood one flat dark navy at 1:00 and 3:00 PM). At its own hour the kind is as it was, to the
// bit; as the sun climbs between the row's two heights its sheet goes over to the sheet of the kind the row names.
import { describe, expect, it } from 'vitest';
import { DECK_RELIEF, DECK_SHEET, LOW_GLOW } from '../src/world/sky/constants';
import { setSky, skyUniforms } from '../src/world/sky';
import { deckHigh, deckLateLight, deckSeen, deckThrough } from '../src/world/sky/air';
import { sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
/** A row's level at a height, worked here on its own: straight between the rows, held past the ends, 1 with no rows. */
const levelAt = (rows: readonly (readonly [number, number])[] | undefined, deg: number): number => {
  if (!rows || rows.length === 0) return 1;
  if (deg <= rows[0]![0]) return rows[0]![1];
  for (let i = 0; i + 1 < rows.length; i += 1) {
    const lo = rows[i]!, hi = rows[i + 1]!;
    if (deg <= hi[0]) return lo[1] + ((hi[1] - lo[1]) * (deg - lo[0])) / (hi[0] - lo[0]);
  }
  return rows[rows.length - 1]![1];
};
const kinds = showcase.kinds as Record<string, { testTime: string; headingDeg: number }>;
const own = (kind: string) => sunInStage(Date.parse(kinds[kind]!.testTime), SHOWCASE_PLACE, kinds[kind]!.headingDeg);

describe('a low sun\'s deck under a high sun', () => {
  it('names kinds of the showcase that have no depth and no seen colour of their own, and a kind that has both', () => {
    for (const [kind, row] of Object.entries(DECK_SHEET.highByKind)) {
      expect(kinds, kind).toHaveProperty(kind);
      expect(Object.keys(DECK_SHEET.depthByKind)).not.toContain(kind);
      expect(Object.keys(DECK_SHEET.seenByKind)).not.toContain(kind);
      expect(DECK_SHEET.depthByKind[row.as], row.as).toBeGreaterThan(0);
      expect(row.seen ?? DECK_SHEET.seenByKind[row.as], row.as).toBeDefined();
      expect(row.sunDeg[1]).toBeGreaterThan(row.sunDeg[0]);
      expect((showcase.look.shade.kinds as string[]), kind).not.toContain(kind);
    }
  });

  it('leaves the kind at its own hour as it was, to the bit', () => {
    for (const kind of Object.keys(DECK_SHEET.highByKind)) {
      const sun = own(kind);
      expect(sun.altitudeDeg).toBeLessThan(DECK_SHEET.highByKind[kind]!.sunDeg[0]);
      expect(deckHigh(kind, sun.altitudeDeg)).toBe(0);
      expect(deckThrough(kind, Math.sin(sun.altitudeDeg * RAD))).toBe(0);
      expect(deckSeen(kind, sun.altitudeDeg)).toEqual([1, 1, 1]);
      const u = skyUniforms();
      setSky(u, { sunDirection: sun.direction, sunAltitudeDeg: sun.altitudeDeg, loop01: 0, kind, layout: 'desktop' });
      expect(u.uDeckThrough.value).toBe(0);
      expect(Array.from(u.uDeckSeen.value as number[])).toEqual([1, 1, 1]);
      expect(Array.from(u.uDeckRelief.value as number[])).toEqual([0, 0, 0]);
      expect(Array.from(u.uDeckBand.value as number[])).toEqual([0, 0, 0]);
      expect(u.uDeckLit.value).toBe(1);
    }
  });

  it('has the named kind\'s relief and band over the second height, a share of them between the two, and no lit masses', () => {
    const at = (kind: string, deg: number) => {
      const u = skyUniforms();
      setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind, layout: 'desktop' });
      return { relief: Array.from(u.uDeckRelief.value as number[]), band: Array.from(u.uDeckBand.value as number[]), lit: u.uDeckLit.value as number };
    };
    for (const [kind, row] of Object.entries(DECK_SHEET.highByKind)) {
      const to = DECK_RELIEF.byKind[row.as]!;
      for (const deg of [row.sunDeg[1], 45, 73.7]) {
        const got = at(kind, deg), named = at(row.as, deg);
        expect(got.relief).toEqual(named.relief);
        expect(got.band).toEqual(named.band);
        // The lit masses keep off the type only in a frame with a shade (look.shade.kinds), which these kinds' frames are not.
        expect(named.lit).toBeGreaterThan(1);
        expect(got.lit).toBe(1);
      }
      const half = at(kind, (row.sunDeg[0] + row.sunDeg[1]) / 2);
      expect(half.relief[0]).toBeCloseTo(1 + (to.dark - 1) * 0.5, 6);
      expect(half.relief[1]).toBeCloseTo(1 + (to.light - 1) * 0.5, 6);
      expect(half.relief[2]).toBeCloseTo(to.up, 6);
      half.band.forEach((v, i) => expect(v).toBeCloseTo(to.band[i]! * 0.5, 6));
      expect(half.lit).toBe(1);
      expect(at(kind, row.sunDeg[0])).toEqual({ relief: [0, 0, 0], band: [0, 0, 0], lit: 1 });
    }
  });

  it('is the named kind\'s sheet over the second height: its depth and its seen colour', () => {
    for (const [kind, row] of Object.entries(DECK_SHEET.highByKind)) for (const deg of [row.sunDeg[1], 45, 73.7]) {
      expect(deckHigh(kind, deg)).toBe(1);
      expect(deckThrough(kind, Math.sin(deg * RAD))).toBeCloseTo(deckThrough(row.as, Math.sin(deg * RAD)), 12);
      // The row's own seen colour where it names one, else the named kind's, times the row's level at that height (1 with none).
      const to = row.seen ? [...row.seen] : deckSeen(row.as), gain = levelAt(row.level, deg);
      deckSeen(kind, deg).forEach((v, i) => expect(v).toBeCloseTo(to[i]! * gain, 12));
    }
  });

  it('comes in by one smooth rise between the two heights, never falling as the sun climbs', () => {
    for (const [kind, row] of Object.entries(DECK_SHEET.highByKind)) {
      let last = 0, lastSeen = [0, 0, 0];
      for (let deg = 0; deg <= 30; deg += 0.25) {
        const share = deckHigh(kind, deg), through = deckThrough(kind, Math.sin(deg * RAD));
        expect(share).toBeGreaterThanOrEqual(last); last = share;
        expect(through > 0).toBe(deg > row.sunDeg[0]);
        // Each channel of the seen colour goes one way from 1 to the sheet's own, never back.
        const away = deckSeen(kind, deg).map((v) => Math.abs(v - 1));
        away.forEach((v, i) => expect(v).toBeGreaterThanOrEqual(lastSeen[i]!)); lastSeen = away;
      }
      expect(deckHigh(kind, (row.sunDeg[0] + row.sunDeg[1]) / 2)).toBeCloseTo(0.5, 12);
    }
  });

  it('holds the sheet\'s seen light near one level through the afternoon: a gain by the sun\'s height, 1 at the high sun, none at the own hour', () => {
    for (const [kind, row] of Object.entries(DECK_SHEET.highByKind)) {
      if (!row.level) continue;
      const to = row.seen ?? DECK_SHEET.seenByKind[row.as]!;
      // The rows climb in height, their gains are 1 or more and fall as the sun climbs; the last row's is 1, so the high sun's fit stands.
      row.level.forEach((one, i) => {
        expect(one[1]).toBeGreaterThanOrEqual(1);
        if (i > 0) { expect(one[0]).toBeGreaterThan(row.level![i - 1]![0]); expect(one[1]).toBeLessThanOrEqual(row.level![i - 1]![1]); }
      });
      expect(row.level[row.level.length - 1]![1]).toBe(1);
      // Every row stands over the second height, so the gain is whole before the sheet starts to leave.
      expect(row.level[0]![0]).toBeGreaterThan(row.sunDeg[1]);
      for (const one of row.level) deckSeen(kind, one[0]).forEach((v, i) => expect(v).toBeCloseTo(to[i]! * one[1], 12));
      // Past the last row and at the pictures' high sun: the row's own colour, to the bit.
      expect(deckSeen(kind, 73.7)).toEqual([...to]);
      expect(deckSeen(kind, 90)).toEqual([...to]);
      // No step anywhere: a quarter of a degree never moves a channel by more than a fiftieth of itself over the second height.
      for (let deg = row.sunDeg[1]; deg < 90; deg += 0.25) {
        const here = deckSeen(kind, deg), next = deckSeen(kind, deg + 0.25);
        here.forEach((v, i) => expect(Math.abs(next[i]! - v)).toBeLessThan(v / 50));
      }
      // At the own hour nothing of it.
      expect(deckSeen(kind, own(kind).altitudeDeg)).toEqual([1, 1, 1]);
    }
  });

  it('has the high sun\'s flat sheet, not the low sun\'s bodies and streaks, and the named kind\'s late light by the same share', () => {
    const shape = (kind: string, deg: number) => {
      const u = skyUniforms();
      setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind, layout: 'desktop' });
      return Array.from(u.uBreakShape.value as number[]);
    };
    for (const [kind, row] of Object.entries(DECK_SHEET.highByKind)) {
      const low = shape(kind, row.sunDeg[0]), half = shape(kind, (row.sunDeg[0] + row.sunDeg[1]) / 2);
      expect(low[2]).toBeGreaterThan(0);
      for (const deg of [row.sunDeg[1], 38, 73.7]) {
        const high = shape(kind, deg);
        expect(high[2]).toBe(0);
        expect(high.slice(0, 2)).toEqual(low.slice(0, 2));
      }
      expect(half[2]).toBeCloseTo(low[2]! * 0.5, 6);
      // The late light: the kind has it where the named kind has it (DECK_SHEET.late.byKind), over the second height whole and
      // between the two by the share; none at the first and under (the own hour as it was, to the bit).
      const H = SHOWCASE_PLACE.heightM;
      expect(DECK_SHEET.late.byKind[row.as], row.as).toBeGreaterThan(0);
      expect(Object.keys(DECK_SHEET.late.byKind)).not.toContain(kind);
      for (const deg of [row.sunDeg[1], 27, 38]) expect(deckLateLight(kind, deg, H, 12, [0, 0, 0]).every((v) => v > 0), kind + ' ' + deg).toBe(true);
      const mid = (row.sunDeg[0] + row.sunDeg[1]) / 2, part = deckLateLight(kind, mid, H, 12, [0, 0, 0]);
      expect(part.every((v) => v > 0)).toBe(true);
      for (const deg of [row.sunDeg[0], own(kind).altitudeDeg, -4]) expect(deckLateLight(kind, deg, H, 12, [0, 0, 0])).toEqual([0, 0, 0]);
    }
  });

  it('is nothing in a kind not named, and the rainbow\'s heights are the low glow\'s own', () => {
    for (const kind of ['rain', 'cloudy', 'thunderstorm', 'snow', 'sunny', 'no such kind']) expect(deckHigh(kind, 60)).toBe(0);
    expect(deckHigh(null, 60)).toBe(0);
    expect(deckSeen('thunderstorm', 60)).toEqual([1, 1, 1]);
    expect(DECK_SHEET.highByKind.rainbow!.sunDeg).toEqual(LOW_GLOW.sunDeg);
  });
});
