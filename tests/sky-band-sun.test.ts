// A day sheet's band with sun heights and layout shares of its own (src/world/sky/constants.ts DECK_RELIEF bandSun,
// bandByLayout; a FIRST FORM of Dec 12, 2026): Tornado's pale gap goes with the sun, so it is no lavender bar at
// sunset, and is less on iPad and iPhone, where the hour ring's side labels stand on it (kit/spec/SCREENS.md 8).
import { describe, expect, it } from 'vitest';
import { DECK_RELIEF } from '../src/world/sky/constants';
import { setSky, skyUniforms } from '../src/world/sky';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
const band = (kind: string, deg: number, layout?: 'desktop' | 'ipad' | 'iphone') => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind, layout });
  return u.uDeckBand.value as number[];
};

describe('a band with sun heights and layout shares of its own', () => {
  const row = DECK_RELIEF.byKind.tornado!;

  it('is named by Tornado and, for its heights and late gains alone, by Blizzard, with heights in order and shares from 0 to 1', () => {
    const named = Object.entries(DECK_RELIEF.byKind).filter(([, r]) => r.bandSun || r.bandSunBy || r.bandLate || r.bandByLayout).map(([kind]) => kind);
    expect(named.sort()).toEqual(['blizzard', 'tornado']);
    expect(row.bandSun![0]).toBeLessThan(row.bandSun![1]);
    for (const share of Object.values(row.bandByLayout!)) { expect(share).toBeGreaterThan(0); expect(share).toBeLessThanOrEqual(1); }
    expect(row.bandByLayout!.desktop).toBeUndefined();
  });

  it('is whole from the second height up, on Desktop and where no layout is told: the own hour is as it was', () => {
    for (const deg of [row.bandSun![1], 20, 38, 60]) {
      expect(band('tornado', deg), `${deg}`).toEqual([...row.band]);
      expect(band('tornado', deg, 'desktop'), `${deg} on Desktop`).toEqual([...row.band]);
    }
  });

  it('is the late gains at the first height and under, and goes level between with no step', () => {
    for (const deg of [row.bandSun![0], -6, -18]) expect(band('tornado', deg), `${deg}`).toEqual([...row.bandLate!]);
    // The late blue is a share taken off (under 0, over -1, so the sky's gain 1 + band stays over 0); the red is the most.
    expect(row.bandLate![2]).toBeLessThan(0);
    expect(row.bandLate![2]).toBeGreaterThan(-1);
    expect(row.bandLate![0]).toBeGreaterThan(row.bandLate![1]);
    let last: number[] | null = null;
    for (let deg = row.bandSun![0]; deg <= row.bandSun![1]; deg += 0.25) {
      const now = band('tornado', deg);
      if (last) for (let i = 0; i < 3; i += 1) expect(Math.abs(now[i]! - last[i]!), `${deg} ${i}`).toBeLessThan(row.band[i]! * 0.06);
      last = now;
    }
    // Half way the level share is a half; each channel of the day's band has it to its own power, the blue's the largest (it goes first).
    const mid = band('tornado', (row.bandSun![0] + row.bandSun![1]) / 2);
    for (let i = 0; i < 3; i += 1) expect(mid[i]).toBeCloseTo(row.band[i]! * Math.pow(0.5, row.bandSunBy![i]!) + row.bandLate![i]! * 0.5, 9);
    expect(row.bandSunBy![0]).toBeLessThan(row.bandSunBy![1]);
    expect(row.bandSunBy![1]).toBeLessThan(row.bandSunBy![2]);
    expect(row.bandSunBy![0]).toBeGreaterThanOrEqual(1);
  });

  it('is the layout\'s share of itself on iPad and iPhone, by channel alike', () => {
    for (const layout of ['ipad', 'iphone'] as const) {
      const got = band('tornado', 38, layout), share = row.bandByLayout![layout]!;
      for (let i = 0; i < 3; i += 1) expect(got[i], layout).toBeCloseTo(row.band[i]! * share, 9);
    }
  });

  it('blizzard keeps its whole band at every height and its share at the right falls to leanLate from 1 degree down (a look, Dec 16, 2026)', () => {
    const own = DECK_RELIEF.byKind.blizzard!;
    expect(own.bandSun).toEqual([1, 4]);
    expect(own.bandLate).toEqual([...own.band]);
    for (const deg of [-14.62, -1.91, 0.51, 1, 2.5, 4, 28.15]) for (let i = 0; i < 3; i += 1) expect(band('blizzard', deg)[i], `${deg} ${i}`).toBeCloseTo(own.band[i]!, 9);
    const lean = (deg: number) => { const u = skyUniforms(); setSky(u, { sunDirection: [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind: 'blizzard' }); return u.uDeckLean.value as number; };
    for (const deg of [4, 9.05, 28.15]) expect(lean(deg), `${deg}`).toBe(own.lean);
    for (const deg of [1, 0.51, -1.91, -14.62]) expect(lean(deg), `${deg}`).toBe(own.leanLate);
    expect(own.leanLate!).toBeLessThan(own.lean!);
    let last = lean(1);
    for (let deg = 1.25; deg <= 4; deg += 0.25) { const now = lean(deg); expect(now, `${deg}`).toBeGreaterThanOrEqual(last); last = now; }
  });

  it('leaves every other kind\'s band as it is at every height and layout', () => {
    for (const kind of Object.keys(showcase.kinds).filter((k) => k !== 'tornado')) for (const deg of [-6, 0, 3, 38]) {
      const plain = band(kind, deg);
      for (const layout of ['desktop', 'ipad', 'iphone'] as const) expect(band(kind, deg, layout), `${kind} ${deg} ${layout}`).toEqual(plain);
    }
  });
});
