// The sheet at twilight (src/world/sky/constants.ts DECK_SHEET.duskByKind): snow and ice at their own hour, the sun
// 1.8 degrees under the horizon, where the sheet is lit by the sky over it. A stand-in, named as one in the setting.
import { describe, expect, it } from 'vitest';
import { deckDusk, deckSeen, fills, twilightLinger, twilightWas } from '../src/world/sky/air';
import { DECK, DECK_SHEET } from '../src/world/sky/constants';
import { SKY, setSky, skyUniforms } from '../src/world/sky';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
const sky = (kind: string, deg: number) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind });
  return u;
};

describe('the sheet at twilight', () => {
  it('stands in the kinds named and in no other, at any hour', () => {
    expect(Object.keys(DECK_SHEET.duskByKind).sort()).toEqual(['ice', 'snow']);
    for (const kind of Object.keys(DECK_SHEET.underByKind)) expect(Object.keys(DECK_SHEET.duskByKind)).toContain(kind);
    for (const kind of Object.keys(showcase.kinds)) {
      for (const deg of [-13, -1.8, 3, 40]) {
        const v = sky(kind, deg).uDeckDusk.value as number[];
        if (!(kind in DECK_SHEET.duskByKind)) expect(v, `${kind} ${deg}`).toEqual([0, 0, 0]);
      }
    }
  });

  it('is the dawn set with the sun on or under the horizon and the day set from the turn\'s end up (fault 349)', () => {
    for (const [kind, shares] of Object.entries(DECK_SHEET.duskByKind)) {
      // A kind with a set for the sun under the horizon (DECK_SHEET.underByKind: ice) has it from underDeg[1] down; the dawn set on the horizon.
      const under = DECK_SHEET.underByKind[kind] ?? shares;
      expect(DECK_SHEET.underDeg[0]).toBeLessThanOrEqual(0);
      expect(DECK_SHEET.underDeg[1]).toBeLessThan(DECK_SHEET.underDeg[0]);
      expect(DECK_SHEET.underDeg[1]).toBeGreaterThan(-1.8);
      expect(deckDusk(kind, DECK_SHEET.underDeg[0])).toEqual([...shares]);
      expect(deckDusk(kind, -1.8)).toEqual([...under]);
      expect(deckDusk(kind, 0)).toEqual([...shares]);
      expect(deckDusk(kind, -14)).toEqual([...under]);
      // Restated with the head of the dusk law (D1494 term 4): at 12 under the set was the kind's own, whole; where the
      // twilight's slower law lifts the air's light the sheet now gives back a part of it (DECK_SHEET.underGive).
      // Restated with (A) of the lead's D1530: the give is counted on the law's lift OVER the first form's (twilightWas),
      // and its power is 0.9 where it was 0.3: at 12 under (the first form 1, the law 14.70) the set stood on 0.447 of
      // the kind's own and now stands on 0.089; where the law is the first form's (2 under) the set is the kind's own, whole.
      const lift = twilightLinger(Math.sin(-12 * (Math.PI / 180))) / twilightWas(Math.sin(-12 * (Math.PI / 180)));
      expect(lift).toBeGreaterThan(1);
      deckDusk(kind, -12).forEach((v, i) => expect(v).toBeCloseTo(under[i]! * Math.pow(lift, -DECK_SHEET.underGive), 12));
      expect(deckDusk(kind, -2)).toEqual([...under]);
      expect(DECK_SHEET.underGive).toBeGreaterThan(0);
      expect(DECK_SHEET.underGive).toBeLessThan(1);
      const half = deckDusk(kind, (DECK_SHEET.underDeg[0] + DECK_SHEET.underDeg[1]) / 2);
      for (let i = 0; i < 3; i++) expect(half[i]).toBeCloseTo((shares[i]! + under[i]!) / 2, 9);
      const day = DECK_SHEET.dayByKind[kind]!;
      for (const deg of [DECK_SHEET.dayByDeg, 40]) deckDusk(kind, deg).forEach((v, i) => expect(v).toBeCloseTo(day[i]!, 9));
      const mid = deckDusk(kind, DECK_SHEET.dayByDeg / 2);
      for (let i = 0; i < 3; i++) expect(mid[i]).toBeCloseTo((shares[i]! + day[i]!) / 2, 9);
    }
    expect(deckDusk('showers', -1.8)).toEqual([0, 0, 0]);
    expect(deckDusk(undefined, -1.8)).toEqual([0, 0, 0]);
  });

  it('lights the frame from overhead as it lights the sheet: the fill from overhead rises with it', () => {
    const plain = fills(-1.8, 1609, DECK.cover), lit = fills(-1.8, 1609, DECK.cover, undefined, 0, 0, deckDusk('snow', -1.8));
    for (let i = 0; i < 3; i++) expect(lit.zenith[i]).toBeGreaterThan(plain.zenith[i]!);
    for (let i = 0; i < 3; i++) expect(lit.seaUp[i]).toBeGreaterThan(plain.seaUp[i]!);
    expect(lit.horizon).toEqual(plain.horizon);
  });

  it('the program takes it once, as the clear zenith\'s light on every under side alike and in the air under the sheet', () => {
    expect(SKY.split('uDeckDusk').length - 1).toBe(2);
    expect(SKY).toContain('uniform vec3 uDeckDusk;');
    expect(SKY).toContain('vec3 dusk = zen * uDeckDusk;');
    expect(SKY).toContain('col += dusk;');
    expect(SKY).toMatch(/vec3 veil = \(under \+ dusk\) \* [0-9.]+ \+ ringDay/);
  });
  it('the sheet as it is seen: 1, 1, 1 but in the kinds named, and the program takes it on the cloud and on the air under it', () => {
    expect(Object.keys(DECK_SHEET.seenByKind).sort()).toEqual(['blizzard', 'cloudy', 'haze', 'heavy_rain', 'rain', 'tornado']);
    for (const kind of Object.keys(showcase.kinds)) {
      const u = sky(kind, 40), v = u.uDeckSeen.value as number[];
      // A kind fitted at a low sun (DECK_SHEET.highByKind) has its high sun's seen colour over the row's second height.
      const high = DECK_SHEET.highByKind[kind];
      expect(v, kind).toEqual(kind in DECK_SHEET.seenByKind ? deckSeen(kind) : high ? [...(high.seen ?? DECK_SHEET.seenByKind[high.as]!)] : [1, 1, 1]);
    }
    expect(SKY.split('uDeckSeen').length - 1).toBe(3);
    expect(SKY).toContain('uniform vec3 uDeckSeen;');
    expect(SKY).toContain('under = veil * uDeckSeen;');
    expect(SKY).toContain('return vec4(col * uDeckSeen, hide);');
  });
});
