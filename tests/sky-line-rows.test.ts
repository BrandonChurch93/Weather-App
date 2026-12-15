// Two more rows with a share at the sun's line (src/world/sky/air.ts lineNotch; DECK_SHEET.lineByKind's form):
// Blizzard's band (DECK_RELIEF.byKind.blizzard.bandLine), and Hot's amber air (DECK_WALL.byKind.hot.line),
// on Desktop alone. The stage's soft shade leaves as the sun reaches the line (config
// look.shade.wholeSunDeg), and there the page's words stood on these two with too pale a ground. AUTHORED and
// FITTED on the kit's judge of the type; the numbers are in the settings.
import { describe, expect, it } from 'vitest';
import { lineNotch, lineShare } from '../src/world/sky/air';
import { DECK_RELIEF, DECK_SHEET, DECK_WALL } from '../src/world/sky/constants';
import { setSky, skyUniforms } from '../src/world/sky';

const RAD = Math.PI / 180;
const sky = (kind: string, deg: number, layout?: 'desktop' | 'ipad' | 'iphone') => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind, layout });
  return u;
};
const rows = { blizzard: DECK_RELIEF.byKind.blizzard!.bandLine!, hot: DECK_WALL.byKind.hot!.line! };

describe('a row\'s share at the sun\'s line', () => {
  it('is 1 with no row, the twilight rows\' own form, and named by these two rows alone', () => {
    for (const deg of [-18, -1, 0, 0.22, 2, 40]) expect(lineNotch(undefined, deg)).toBe(1);
    for (const [kind, row] of Object.entries(DECK_SHEET.lineByKind)) for (const deg of [-2, -0.5, 0, 1, 3]) expect(lineShare(kind, deg)).toBe(lineNotch(row, deg));
    expect(Object.entries(DECK_RELIEF.byKind).filter(([, row]) => row.bandLine).map(([kind]) => kind)).toEqual(['blizzard']);
    expect(Object.entries(DECK_WALL.byKind).filter(([, row]) => row.line).map(([kind]) => kind)).toEqual(['hot']);
  });

  it('is whole outside the row\'s heights and its least across the sun\'s line, with no turn between', () => {
    for (const [kind, row] of Object.entries(rows)) {
      const [from, low, high, to] = row.deg;
      expect(from).toBeLessThan(low); expect(low).toBeLessThanOrEqual(0); expect(high).toBeGreaterThan(0.22); expect(high).toBeLessThan(to);
      expect(row.least).toBeGreaterThan(0); expect(row.least).toBeLessThan(1);
      for (const deg of [-18, from, to, 12, 60]) expect(lineNotch(row, deg, 'desktop'), `${kind} ${deg}`).toBe(1);
      for (const deg of [low, 0.22, high]) expect(lineNotch(row, deg, 'desktop'), `${kind} ${deg}`).toBeCloseTo(row.least, 12);
      let last = 1;
      for (let deg = from; deg <= low + 1e-9; deg += (low - from) / 40) { const v = lineNotch(row, deg, 'desktop'); expect(v).toBeLessThanOrEqual(last + 1e-12); last = v; }
      for (let deg = high; deg <= to + 1e-9; deg += (to - high) / 40) { const v = lineNotch(row, deg, 'desktop'); expect(v).toBeGreaterThanOrEqual(last - 1e-12); last = v; }
    }
  });

  it('stands on Desktop alone: iPad, iPhone and a frame with no layout keep the whole of the two rows', () => {
    for (const row of Object.values(rows)) {
      expect(row.layouts).toEqual(['desktop']);
      expect(lineNotch(row, 0.22, 'desktop')).toBeCloseTo(row.least, 12);
      for (const layout of ['ipad', 'iphone', undefined]) expect(lineNotch(row, 0.22, layout)).toBe(1);
    }
    for (const layout of ['ipad', 'iphone', undefined] as const) {
      expect(sky('blizzard', 0.22, layout).uDeckBand.value).toEqual(sky('blizzard', 27, layout).uDeckBand.value);
      expect(sky('hot', 0.22, layout).uWallMid.value).toEqual(sky('hot', 11.91, layout).uWallMid.value);
    }
    // The twilight rows of snow and ice name no layout and stand on every one.
    for (const row of Object.values(DECK_SHEET.lineByKind)) expect((row as { layouts?: readonly string[] }).layouts).toBeUndefined();
  });

  it('takes Blizzard\'s band down at the sun\'s line and leaves its day whole', () => {
    const row = DECK_RELIEF.byKind.blizzard!;
    expect(sky('blizzard', 27, 'desktop').uDeckBand.value).toEqual([...row.band]);
    expect(sky('blizzard', row.bandLine!.deg[3], 'desktop').uDeckBand.value).toEqual([...row.band]);
    (sky('blizzard', 0.22, 'desktop').uDeckBand.value as number[]).forEach((v, i) => expect(v).toBeCloseTo(row.band[i]! * row.bandLine!.least, 12));
    // The blown snow's haze goes with the day's light: the share stands at its least through the minutes after sunset.
    expect(row.bandLine!.deg[1]).toBeLessThanOrEqual(-3);
  });

  it('takes every gain of Hot\'s amber down at the sun\'s line and leaves its own hour whole', () => {
    const row = DECK_WALL.byKind.hot!;
    // Its approved hour stands 11.91 degrees up, over the row's last height.
    expect(row.line!.deg[3]).toBeLessThan(11.91);
    const own = sky('hot', 11.91, 'desktop'), at = sky('hot', 0.22, 'desktop');
    expect(own.uWallMid.value).toEqual([...row.mid]);
    for (const name of ['uWallDark', 'uWallMid', 'uWallLight'] as const) (at[name].value as number[]).forEach((v, i) => expect(v).toBeCloseTo((own[name].value as number[])[i]! * row.line!.least, 12));
  });
});
