// A deck kind fitted at a low sun under a high one (DECK_SHEET.highByKind; the named fault of D701 and D766: the
// rain-with-rainbow day stood one flat dark navy at 1:00 and 3:00 PM). At its own hour the kind is as it was, to the
// bit; as the sun climbs between the row's two heights its sheet goes over to the sheet of the kind the row names.
import { describe, expect, it } from 'vitest';
import { DECK_RELIEF, DECK_SHEET, LOW_GLOW } from '../src/world/sky/constants';
import { SKY, setSky, skyUniforms } from '../src/world/sky';
import { deckHigh, deckSeen, deckThrough } from '../src/world/sky/air';
import { sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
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
      return { relief: Array.from(u.uDeckRelief.value as number[]), band: Array.from(u.uDeckBand.value as number[]), lit: u.uDeckLit.value as number, lean: u.uDeckLean.value as number };
    };
    for (const [kind, row] of Object.entries(DECK_SHEET.highByKind)) {
      const to = DECK_RELIEF.byKind[row.as]!;
      for (const deg of [row.sunDeg[1], 45, 73.7]) {
        const got = at(kind, deg), named = at(row.as, deg);
        // The band's fall is the row's own where it names one (bandUp), else the named kind's.
        expect(got.relief).toEqual([named.relief[0], named.relief[1], row.bandUp ?? named.relief[2]]);
        // The row's own band where it names one (the made day's cool band, Dec 13, 2026), else the named kind's.
        expect(got.band).toEqual(row.band ? [...row.band] : named.band);
        expect(got.lean).toBe(row.lean ?? named.lean);
        // The lit masses keep off the type only in a frame with a shade (look.shade.kinds), which these kinds' frames are not.
        expect(named.lit).toBeGreaterThan(1);
        expect(got.lit).toBe(1);
      }
      const half = at(kind, (row.sunDeg[0] + row.sunDeg[1]) / 2);
      expect(half.relief[0]).toBeCloseTo(1 + (to.dark - 1) * 0.5, 6);
      expect(half.relief[1]).toBeCloseTo(1 + (to.light - 1) * 0.5, 6);
      expect(half.relief[2]).toBeCloseTo(row.bandUp ?? to.up, 6);
      half.band.forEach((v, i) => expect(v).toBeCloseTo((row.band ?? to.band)[i]! * 0.5, 6));
      expect(half.lit).toBe(1);
      expect(at(kind, row.sunDeg[0])).toMatchObject({ relief: [0, 0, 0], band: [0, 0, 0], lit: 1 });
    }
  });

  it('is the named kind\'s sheet over the second height: its depth and its seen colour', () => {
    for (const [kind, row] of Object.entries(DECK_SHEET.highByKind)) for (const deg of [row.sunDeg[1], 45, 73.7]) {
      expect(deckHigh(kind, deg)).toBe(1);
      expect(deckThrough(kind, Math.sin(deg * RAD))).toBeCloseTo(deckThrough(row.as, Math.sin(deg * RAD)), 12);
      // The row's own seen colour where it names one, else the named kind's.
      expect(deckSeen(kind, deg)).toEqual(row.seen ? [...row.seen] : deckSeen(row.as));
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

  it('lets the bank\'s far feet go out past the field\'s open edge by the share of the high sheet, and not at all at the own hour', () => {
    const whole = (kind: string, deg: number, direction: readonly [number, number, number] = [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)]) => {
      const u = skyUniforms();
      setSky(u, { sunDirection: direction, sunAltitudeDeg: deg, loop01: 0, kind, layout: 'desktop' });
      return u.uDeckWhole.value as number;
    };
    for (const [kind, row] of Object.entries(DECK_SHEET.highByKind)) {
      const sun = own(kind);
      expect(whole(kind, sun.altitudeDeg, sun.direction)).toBe(0);
      expect(whole(kind, row.sunDeg[0])).toBe(0);
      expect(whole(kind, (row.sunDeg[0] + row.sunDeg[1]) / 2)).toBeCloseTo(0.5, 12);
      for (const deg of [row.sunDeg[1], 45, 73.7]) expect(whole(kind, deg)).toBe(1);
    }
    for (const kind of ['rain', 'cloudy', 'thunderstorm', 'snow', 'sunny', 'partly_cloudy']) for (const deg of [-10, 7.5, 60]) expect(whole(kind, deg), kind).toBe(0);
    // Its declaration, the note over its use and the one use: the bank's weight past the field's edge, nothing else of the sky.
    expect(SKY.split('uDeckWhole').length - 1).toBe(3);
    expect(SKY).toContain('uniform float uDeckWhole;');
    expect(SKY).toContain('rim), 1.0, w * (1.0 - uDeckWhole));');
  });

  it('is nothing in a kind not named, and the rainbow\'s heights are the low glow\'s own', () => {
    for (const kind of ['rain', 'cloudy', 'thunderstorm', 'snow', 'sunny', 'no such kind']) expect(deckHigh(kind, 60)).toBe(0);
    expect(deckHigh(null, 60)).toBe(0);
    expect(deckSeen('thunderstorm', 60)).toEqual([1, 1, 1]);
    expect(DECK_SHEET.highByKind.rainbow!.sunDeg).toEqual(LOW_GLOW.sunDeg);
  });
});
