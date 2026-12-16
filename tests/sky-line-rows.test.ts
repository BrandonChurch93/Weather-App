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
// The sun stands before the camera unless behind is asked (SUN_GLOW.behind: the evening of Hot's own hour).
const sky = (kind: string, deg: number, layout?: 'desktop' | 'ipad' | 'iphone', behind = false) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), (behind ? 1 : -1) * Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind, layout });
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
    const own = sky('hot', 11.91, 'desktop', true), at = sky('hot', 0.22, 'desktop', true);
    expect(own.uWallMid.value).toEqual([...row.mid]);
    for (const name of ['uWallDark', 'uWallMid', 'uWallLight'] as const) (at[name].value as number[]).forEach((v, i) => expect(v).toBeCloseTo((own[name].value as number[])[i]! * row.line!.least, 12));
  });

  it('has a second set for Hot\'s morning, where the sun stands before the camera, and none for Blizzard', () => {
    const row = DECK_WALL.byKind.hot!.line!, set = row.before!;
    expect((DECK_RELIEF.byKind.blizzard!.bandLine as { before?: unknown }).before).toBeUndefined();
    // Lower and to a higher sun than the evening's, and still under the kind's own hour.
    expect(set.least).toBeGreaterThan(0); expect(set.least).toBeLessThan(row.least);
    expect(set.deg[0]).toBe(row.deg[0]); expect(set.deg[1]).toBe(row.deg[1]);
    expect(set.deg[2]).toBeGreaterThan(row.deg[2]); expect(set.deg[3]).toBeGreaterThan(row.deg[3]); expect(set.deg[3]).toBeLessThan(11.91);
    const dir = (deg: number, z: number, x = 0): number[] => [x * Math.cos(deg * RAD), Math.sin(deg * RAD), z * Math.cos(deg * RAD)];
    const alone = { deg: set.deg, least: set.least, layouts: row.layouts };
    for (const deg of [-18, -1.8, -1, -0.31, 0, 0.25, 0.83, 1.75, 2.38, 3.7, 5.4, 6, 11.91]) {
      // Behind the camera and with no bearing given, the row's own set to the bit; before it, the morning's.
      expect(lineNotch(row, deg, 'desktop', dir(deg, 1)), `behind ${deg}`).toBe(lineNotch(row, deg, 'desktop'));
      expect(lineNotch(row, deg, 'desktop', dir(deg, -1)), `before ${deg}`).toBeCloseTo(lineNotch(alone, deg, 'desktop'), 12);
      // Abeam it stands between the two, and on iPad and iPhone there is neither.
      const a = lineNotch(row, deg, 'desktop'), b = lineNotch(alone, deg, 'desktop'), mid = lineNotch(row, deg, 'desktop', dir(deg, 0, 1));
      expect(mid).toBeGreaterThanOrEqual(Math.min(a, b) - 1e-12); expect(mid).toBeLessThanOrEqual(Math.max(a, b) + 1e-12);
      for (const layout of ['ipad', 'iphone', undefined]) expect(lineNotch(row, deg, layout, dir(deg, -1))).toBe(1);
    }
    for (const deg of [-0.1, 0.25, 0.83, 1.75, 2.6]) expect(lineNotch(row, deg, 'desktop', dir(deg, -1))).toBeCloseTo(set.least, 12);
    // The frame: every gain of the amber at the morning's least with the sun before the camera, whole at its own hour either way.
    const wall = DECK_WALL.byKind.hot!, own = sky('hot', 11.91, 'desktop', true), morning = sky('hot', 0.83, 'desktop');
    // At that height in the morning the amber stands at the climbing sun's share (the row's rise), the evening's own hour whole.
    (sky('hot', 11.91, 'desktop').uWallMid.value as number[]).forEach((v, i) => expect(v).toBeCloseTo((own.uWallMid.value as number[])[i]! * wall.rise!.before!.least, 12));
    for (const name of ['uWallDark', 'uWallMid', 'uWallLight'] as const) (morning[name].value as number[]).forEach((v, i) => expect(v).toBeCloseTo((sky('hot', 0.83, 'desktop', true)[name].value as number[])[i]! * set.least / row.least, 12));
    expect(wall.line).toBe(row);
  });

  it('has two rows for Hot\'s climbing sun before the camera, a share of the gains and a turn of the lean across, on Desktop alone', () => {
    const wall = DECK_WALL.byKind.hot!, rise = wall.rise!, across = wall.across!;
    expect(Object.entries(DECK_WALL.byKind).filter(([, row]) => row.rise || row.across).map(([kind]) => kind)).toEqual(['hot']);
    const dir = (deg: number, z: number): number[] => [0, Math.sin(deg * RAD), z * Math.cos(deg * RAD)];
    for (const [name, row] of [['rise', rise], ['across', across]] as const) {
      const set = row.before!;
      expect(row.layouts).toEqual(['desktop']);
      // With the sun behind the camera (the evening and the kind's own hour) it is nothing at all.
      expect(row.least).toBe(1); expect(row.deg).toEqual(set.deg);
      // It comes in after the sun's line has had its least and is gone before the wall is (the wall's own last height).
      expect(set.deg[0]).toBeGreaterThanOrEqual(wall.line!.before!.deg[2]); expect(set.deg[3]).toBeLessThanOrEqual(wall.sun![3]!);
      for (const deg of [-6, 0, 0.83, set.deg[0], set.deg[3], 18.03, 40]) expect(lineNotch(row, deg, 'desktop', dir(deg, -1)), `${name} before ${deg}`).toBe(1);
      for (const deg of [set.deg[1], 11.91, 12.5, set.deg[2]]) {
        expect(lineNotch(row, deg, 'desktop', dir(deg, -1)), `${name} before ${deg}`).toBeCloseTo(set.least, 12);
        expect(lineNotch(row, deg, 'desktop', dir(deg, 1)), `${name} behind ${deg}`).toBe(1);
        for (const layout of ['ipad', 'iphone', undefined]) expect(lineNotch(row, deg, layout, dir(deg, -1))).toBe(1);
      }
    }
    // The share of the gains dims: between 0 and 1. The lean across is turned whole and no further.
    // Restated on D2073 part 2 (old: 'expect(across.before!.least).toBe(-1)', the lean turned away from the sun): the
    // lean stands toward the sun and the ground under the hero's type is held by the wall's own hold (DECK_WALL.hold).
    expect(rise.before!.least).toBeGreaterThan(0); expect(rise.before!.least).toBeLessThan(1); expect(across.before!.least).toBe(1);
    // The frame: both shares stand in every gain of the amber, one times the other; the lean's first part alone takes the turn.
    for (const deg of [4, 5.4, 9, 12.5, 15.3]) {
      const both = lineNotch(wall.line, deg, 'desktop', dir(deg, -1)) * lineNotch(rise, deg, 'desktop', dir(deg, -1));
      for (const name of ['uWallDark', 'uWallMid'] as const) (sky('hot', deg, 'desktop')[name].value as number[]).forEach((v, i) => expect(v).toBeCloseTo((sky('hot', deg, 'desktop', true)[name].value as number[])[i]! * both / lineNotch(wall.line, deg, 'desktop'), 12));
      const lean = sky('hot', deg, 'desktop').uWallLean.value as number[];
      expect(lean[0]).toBeCloseTo(wall.lean[0]! * lineNotch(across, deg, 'desktop', dir(deg, -1)), 12); expect(lean[1]).toBe(wall.lean[1]); expect(lean[2]).toBe(wall.lean[2]);
      expect(sky('hot', deg, 'desktop', true).uWallLean.value).toEqual([...wall.lean]);
      for (const layout of ['ipad', 'iphone'] as const) expect(sky('hot', deg, layout).uWallLean.value).toEqual([...wall.lean]);
    }
  });
});
