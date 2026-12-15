// A day sheet's band with a further share on a layout at a low sun (src/world/sky/constants.ts DECK_RELIEF bandLow,
// Dec 15, 2026): on iPad and iPhone the hour ring's side labels stand on Heavy rain's pale band at the left of the
// horizon, and the band is brighter at a low sun than at its own hour (kit/spec/SCREENS.md 8: the picture's
// brightness under the type is given up before the type). Desktop and a sky with no layout told keep the whole band.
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

describe('a band with a further share on a layout at a low sun', () => {
  const row = DECK_RELIEF.byKind.heavy_rain!, low = row.bandLow!;

  it('is named by Heavy rain alone, with heights in order, over the horizon, and shares from 0 to 1 for iPad and iPhone only', () => {
    expect(Object.entries(DECK_RELIEF.byKind).filter(([, r]) => r.bandLow).map(([kind]) => kind)).toEqual(['heavy_rain']);
    expect(low.deg[0]).toBeGreaterThan(low.deg[1]);
    expect(low.deg[1]).toBeGreaterThan(0);
    expect(Object.keys(low.byLayout).sort()).toEqual(['ipad', 'iphone']);
    for (const share of Object.values(low.byLayout)) { expect(share).toBeGreaterThan(0); expect(share).toBeLessThan(1); }
    for (const share of Object.values(row.bandByLayout ?? {})) { expect(share).toBeGreaterThan(0); expect(share).toBeLessThanOrEqual(1); }
    expect(row.bandByLayout?.desktop).toBeUndefined();
  });

  it('keeps the whole band on Desktop and where no layout is told, at every height', () => {
    for (let deg = 90; deg >= -30; deg -= 0.7) {
      expect(band('heavy_rain', deg), `${deg}`).toEqual([...row.band]);
      expect(band('heavy_rain', deg, 'desktop'), `${deg} on Desktop`).toEqual([...row.band]);
    }
  });

  it('is the layout\'s day share from the first height up, its own hour among them', () => {
    const own = showcase.kinds.heavy_rain.testTime;
    expect(typeof own).toBe('string');
    for (const layout of ['ipad', 'iphone'] as const) {
      const day = row.bandByLayout?.[layout] ?? 1;
      for (const deg of [low.deg[0], 26, 43, 73.68, 90]) {
        const got = band('heavy_rain', deg, layout);
        for (let i = 0; i < 3; i += 1) expect(got[i], `${layout} at ${deg}`).toBe(row.band[i]! * day);
      }
    }
  });

  it('is the day share times the low share from the second height down, the night too, by channel alike', () => {
    for (const layout of ['ipad', 'iphone'] as const) {
      const day = row.bandByLayout?.[layout] ?? 1, share = low.byLayout[layout]!;
      for (const deg of [low.deg[1], 1.31, 0, -2, -13.46, -40]) {
        const got = band('heavy_rain', deg, layout);
        for (let i = 0; i < 3; i += 1) expect(got[i], `${layout} at ${deg}`).toBeCloseTo(row.band[i]! * day * share, 12);
      }
    }
  });

  it('goes level between the two heights, never rising as the sun goes down, with no step', () => {
    for (const layout of ['ipad', 'iphone'] as const) {
      let before = band('heavy_rain', low.deg[0], layout)[0]!;
      const whole = before, least = band('heavy_rain', low.deg[1], layout)[0]!;
      for (let deg = low.deg[0]; deg >= low.deg[1]; deg -= 0.05) {
        const now = band('heavy_rain', deg, layout)[0]!;
        expect(now, `${layout} at ${deg}`).toBeLessThanOrEqual(before + 1e-12);
        // No step: a twentieth of a degree moves it by less than a fiftieth of the whole way.
        expect(before - now, `${layout} at ${deg}`).toBeLessThan((whole - least) / 50);
        before = now;
      }
    }
  });

  it('leaves every kind that names none as it is at every height and layout', () => {
    for (const kind of Object.keys(showcase.kinds).filter((k) => !DECK_RELIEF.byKind[k]?.bandLow && !DECK_RELIEF.byKind[k]?.bandByLayout)) for (const deg of [-6, 0, 3, 8, 38]) {
      const plain = band(kind, deg);
      for (const layout of ['desktop', 'ipad', 'iphone'] as const) expect(band(kind, deg, layout), `${kind} ${deg} ${layout}`).toEqual(plain);
    }
  });
});
