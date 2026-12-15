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

  it('is named by Tornado alone, with heights in order and shares from 0 to 1; Ice names a share on iPad and no more', () => {
    const named = Object.entries(DECK_RELIEF.byKind).filter(([, r]) => r.bandSun || r.bandSunBy || r.bandLate).map(([kind]) => kind);
    expect(named).toEqual(['tornado']);
    // Ice's share on iPad, where the hero's line stands over its band (tests/sky-line-share.test.ts).
    expect(Object.entries(DECK_RELIEF.byKind).filter(([, r]) => r.bandByLayout).map(([kind]) => kind)).toEqual(['tornado', 'ice']);
    expect(Object.keys(DECK_RELIEF.byKind.ice!.bandByLayout!)).toEqual(['ipad']);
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

  it('leaves every other kind\'s band as it is at every height and layout', () => {
    for (const kind of Object.keys(showcase.kinds).filter((k) => k !== 'tornado')) for (const deg of [-6, 0, 3, 38]) {
      const plain = band(kind, deg);
      // Ice's band on iPad is its own share of itself (tests/sky-line-share.test.ts); on Desktop and iPhone it is as it is.
      // Restated Dec 15, 2026: Blizzard's band on Desktop has a share of itself at the sun's line (bandLine, tests/sky-line-rows.test.ts); on iPad and iPhone it is as it is.
      for (const layout of ['desktop', 'ipad', 'iphone'] as const) if (!(kind === 'ice' && layout === 'ipad') && !(kind === 'blizzard' && layout === 'desktop')) expect(band(kind, deg, layout), `${kind} ${deg} ${layout}`).toEqual(plain);
    }
  });
});
