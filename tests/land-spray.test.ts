// The rain's light under a Map cloud as a ragged spray of grains (src/world/land/night.ts, `sprayAt`; settings, `GlowSpray`;
// approved 09: a streaked grainy blue white spray under the cloud, no smooth oval).
import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import { subsolarPoint } from '../src/data/astro';
import { cloudGlows } from '../src/world/land/clouds';
import { nightPicture, sprayAt } from '../src/world/land/night';
import { MAP_CLOUDS } from '../src/world/land/settings';
import { readJson } from './helpers';
import { fields, rectangle } from './land-shared';

const SPRAY = MAP_CLOUDS.cloud.glow.spray!;

describe('the rain\'s light under a Map cloud as a spray', () => {
  it('the cloud\'s light is a spray on every layout and the cell\'s is none', () => {
    const body = (part: string): WorldObject => ({ id: `${part}.0`, part, unit: 'map', at: { position: [0, 0.3, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [0.6, 0.27, 0.3], values: {} });
    const UV = [1 / 3, 0, 0.5, 0, 1 / 2, 0.5];
    for (const layout of ['', 'ipad', 'iphone']) {
      const [cloud, cell] = cloudGlows([body('map-clouds'), body('storm-cells')], UV, 160, 94, layout);
      expect(cloud!.spray, layout).toEqual(SPRAY);
      expect(cell!.spray, layout).toBeUndefined();
    }
    expect(SPRAY.grain).toBeGreaterThan(0);
    expect(SPRAY.rag).toBeGreaterThan(0);
  });

  it('with no tear and no grain it is the smooth bell; the same texel is the same in every call', () => {
    const smooth = { ragTexels: 6, rag: 0, grain: 0, dense: 1 };
    for (const far of [0, 0.5, 1, 4]) expect(sprayAt(31, 17, far, 2, smooth)).toBeCloseTo(Math.exp(-far), 12);
    for (const [u, v] of [[3, 4], [120, 60], [319, 187]] as const) expect(sprayAt(u, v, 1.3, 2.1, SPRAY)).toBe(sprayAt(u, v, 1.3, 2.1, SPRAY));
  });

  it('whole at the middle; outward its light lies in grains: some texels lit, some left dim, fewer lit the further out, none over 1', () => {
    expect(sprayAt(50, 50, 0, 2.1, SPRAY)).toBe(1);
    const ring = (far: number): { lit: number; dim: number; most: number } => {
      let lit = 0, dim = 0, most = 0;
      for (let v = 0; v < 40; v++) for (let u = 0; u < 40; u++) {
        // The torn bell there with the grain off: a lit texel keeps it whole, a dim one the share that is no grain.
        const whole = sprayAt(u, v, far, 2.1, { ...SPRAY, grain: 0 }), at = sprayAt(u, v, far, 2.1, SPRAY);
        most = Math.max(most, at);
        if (at === whole) lit += 1; else { dim += 1; expect(at).toBeCloseTo(whole * (1 - SPRAY.grain), 12); }
      }
      return { lit, dim, most };
    };
    const near = ring(0.6), far = ring(3);
    expect(near.most).toBeLessThanOrEqual(1);
    expect(near.lit).toBeGreaterThan(0);
    expect(near.dim).toBeGreaterThan(0);
    expect(far.lit).toBeGreaterThan(0);
    expect(far.lit).toBeLessThan(near.lit);
  });

  it('the outline is torn: at one distance two texels far apart keep unlike shares of the light with the grain off', () => {
    const torn = { ...SPRAY, grain: 0 };
    let least = 1, most = 0;
    for (let u = 0; u < 200; u += 7) { const at = sprayAt(u, 40, 2, 2.1, torn); least = Math.min(least, at); most = Math.max(most, at); }
    expect(most).toBeGreaterThan(least * 2);
  });

  it('laid on the land\'s picture: other bytes than the smooth light\'s, the same bytes laid twice, never over the most', () => {
    const config = readJson<AppConfig>('config/showcase.json'), under = subsolarPoint(Date.parse(config.showcase.moment));
    const smooth = nightPicture(fields.grid, rectangle), spray = nightPicture(fields.grid, rectangle), again = nightPicture(fields.grid, rectangle);
    const glow = { u: 120.5, v: 60.5, radius: 9, wide: 2.1, to: MAP_CLOUDS.cloud.glow.to, share: MAP_CLOUDS.cloud.glow.share };
    smooth.lay(under, [glow]);
    expect(spray.lay(under, [{ ...glow, spray: SPRAY }])).toBe(true);
    expect(spray.lay(under, [{ ...glow, spray: SPRAY }])).toBe(false);
    again.lay(under, [{ ...glow, spray: SPRAY }]);
    expect(Array.from(again.bytes)).toEqual(Array.from(spray.bytes));
    let other = 0;
    for (let i = 0; i < spray.bytes.length; i++) { if (spray.bytes[i] !== smooth.bytes[i]) other += 1; expect(spray.bytes[i]!).toBeLessThanOrEqual(255); }
    expect(other).toBeGreaterThan(100);
    // A spray laid after a smooth light of the same place and share is laid anew (its settings are in what is told apart).
    expect(smooth.lay(under, [{ ...glow, spray: SPRAY }])).toBe(true);
    expect(Array.from(smooth.bytes)).toEqual(Array.from(spray.bytes));
  });
});
