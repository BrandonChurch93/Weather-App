// A twilight row's share at the sun's line (src/world/sky/constants.ts DECK_SHEET.lineByKind) and Ice's right side
// (DECK_RELIEF.byKind.ice: lean, massLean, bandByLayout). The stage's soft shade leaves as the sun reaches the line
// (config look.shade.wholeSunDeg), and there the sheets of snow and ice stood brighter than at any other hour with
// the page's words on them. AUTHORED and FITTED on the kit's judge of the type; the numbers are in the setting.
import { describe, expect, it } from 'vitest';
import { deckDusk, lineShare } from '../src/world/sky/air';
import { DECK_RELIEF, DECK_SHEET } from '../src/world/sky/constants';
import { SKY, setSky, skyUniforms } from '../src/world/sky';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
const sky = (kind: string, deg: number, layout?: 'desktop' | 'ipad' | 'iphone') => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind, layout });
  return u;
};

describe('a twilight row at the sun\'s line', () => {
  it('is named for the kinds with a twilight row and for no other', () => {
    expect(Object.keys(DECK_SHEET.lineByKind).sort()).toEqual(Object.keys(DECK_SHEET.duskByKind).sort());
    for (const kind of Object.keys(showcase.kinds)) if (!(kind in DECK_SHEET.lineByKind)) for (const deg of [-3, -0.5, 0, 0.5, 3, 40]) expect(lineShare(kind, deg), kind).toBe(1);
    expect(lineShare(undefined, 0)).toBe(1);
  });

  it('is whole at the kinds\' own hour and under it, and whole again by day; its least stands between the middle heights', () => {
    for (const [kind, row] of Object.entries(DECK_SHEET.lineByKind)) {
      const [from, low, high, to] = row.deg;
      expect(from).toBeLessThan(low); expect(low).toBeLessThan(0); expect(high).toBeGreaterThan(0); expect(high).toBeLessThan(to);
      // The pictures' hour (the sun 1.78 degrees under the horizon, Jan 15, 7:10 AM in Denver) is under the row's first height: nothing moves there.
      expect(from).toBeGreaterThanOrEqual(-1.75);
      // The day set (DECK_SHEET.dayByDeg) is whole before the row's end, so the day is as it was.
      expect(to).toBeLessThanOrEqual(DECK_SHEET.dayByDeg);
      expect(row.least).toBeGreaterThan(0.3); expect(row.least).toBeLessThan(1);
      for (const deg of [-18, -1.78, from, to, 20, 60]) expect(lineShare(kind, deg), `${kind} ${deg}`).toBe(1);
      for (const deg of [low, 0, 0.22, high]) expect(lineShare(kind, deg), `${kind} ${deg}`).toBeCloseTo(row.least, 12);
      // It falls and rises without a turn between.
      let last = 1;
      for (let deg = from; deg <= low + 1e-9; deg += (low - from) / 40) { const v = lineShare(kind, deg); expect(v).toBeLessThanOrEqual(last + 1e-12); last = v; }
      for (let deg = high; deg <= to + 1e-9; deg += (to - high) / 40) { const v = lineShare(kind, deg); expect(v).toBeGreaterThanOrEqual(last - 1e-12); last = v; }
    }
  });

  it('is a share of the sheet\'s whole twilight light: the row\'s sets times it, by channel', () => {
    for (const [kind, row] of Object.entries(DECK_SHEET.lineByKind)) {
      const shares = DECK_SHEET.duskByKind[kind]!;
      deckDusk(kind, 0).forEach((v, i) => expect(v).toBeCloseTo(shares[i]! * row.least, 12));
      expect(deckDusk(kind, -1.78)).toEqual([...(DECK_SHEET.underByKind[kind] ?? shares)]);
      expect(sky(kind, 0).uDeckDusk.value).toEqual(deckDusk(kind, 0));
    }
  });
});

describe('ice\'s right side', () => {
  it('keeps less of its band and none of its masses\' gain at the frame\'s right; no other row names it', () => {
    const ice = DECK_RELIEF.byKind.ice!;
    expect(ice.lean).toBeLessThan(DECK_RELIEF.lean);
    expect(ice.massLean).toBeLessThan(1);
    // At the right a mass keeps 1 + (light - 1) * massLean of the sheet: over the hollows' share, so the relief still reads.
    expect(1 + (ice.light - 1) * ice.massLean!).toBeGreaterThan(ice.dark);
    for (const [kind, row] of Object.entries(DECK_RELIEF.byKind)) if (kind !== 'ice') expect(row.massLean, kind).toBeUndefined();
    for (const kind of Object.keys(showcase.kinds)) for (const deg of [-1.78, 40]) expect(sky(kind, deg).uDeckMassLean.value, kind).toBe(kind === 'ice' ? ice.massLean : 1);
    expect(SKY).toContain('if(uDeckMassLean < 1.0) gain = 1.0 + (gain - 1.0) * mix(1.0, uDeckMassLean, smoothstep(');
    expect(SKY.split('uDeckMassLean').length - 1).toBe(3);
  });

  it('keeps a share of its band on iPad, where the hero\'s line stands over it; Desktop and iPhone keep the whole', () => {
    const ice = DECK_RELIEF.byKind.ice!, whole = sky('ice', -1.78).uDeckBand.value as number[];
    expect(whole).toEqual([...ice.band]);
    expect(sky('ice', -1.78, 'desktop').uDeckBand.value).toEqual(whole);
    expect(sky('ice', -1.78, 'iphone').uDeckBand.value).toEqual(whole);
    (sky('ice', -1.78, 'ipad').uDeckBand.value as number[]).forEach((v, i) => expect(v).toBeCloseTo(whole[i]! * ice.bandByLayout!.ipad!, 12));
  });
});
