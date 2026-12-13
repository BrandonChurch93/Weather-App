// The rain's light under a Map cloud as a spray: the light torn into long streaks and the rain's fine dust on them
// (src/world/land/night.ts, `sprayAt`, `sprayDust`; ./burst.ts, `BurstGround.there`; settings, `GlowSpray`; approved 09:
// fine dust on long streaks under the cloud, no smooth oval; the lead's ruling D726).
import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import { subsolarPoint } from '../src/data/astro';
import { burstSpecks } from '../src/world/land/burst';
import { cloudGlowWhole, cloudGlows } from '../src/world/land/clouds';
import { nightPicture, sprayAt, sprayDust } from '../src/world/land/night';
import { MAP_CLOUDS } from '../src/world/land/settings';
import { GRAIN } from '../src/world/weather/settings';
import { readJson } from './helpers';
import { fields, rectangle } from './land-shared';

const SPRAY = MAP_CLOUDS.cloud.glow.spray!;
const body = (part: string, arrival?: WorldObject['arrival']): WorldObject => ({ id: `${part}.0`, part, unit: 'map', at: { position: [0, 0.3, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [0.6, 0.27, 0.3], values: {}, ...(arrival ? { arrival } : {}) });
// A pictures' matrix: 3 m by 2 m about the stage's middle onto a picture 320 by 188 texels.
const UV = [1 / 3, 0, 0.5, 0, 1 / 2, 0.5], SIZE = [320, 188] as const;

describe('the rain\'s light under a Map cloud as a spray', () => {
  // Restated Dec 12, 2026 (D786, the second cell). Old: the one spray on every layout. New: the tablet's and the phone's keep the whole wash under it.
  it('the cloud\'s light is a spray on every layout and the cell\'s is none; whole, it is the frame\'s light of a cloud that stands, and stands for one that is not there', () => {
    for (const layout of ['', 'ipad', 'iphone']) {
      const [cloud, cell] = cloudGlows([body('map-clouds'), body('storm-cells')], UV, SIZE[0], SIZE[1], layout);
      // Restated Dec 13, 2026 (lab (b), D947). Old: the tablet's and the phone's spray is the one spray but for its wash and rag. New: but for its light's own dust too (more of it there, held less).
      // Restated Dec 13, 2026 (lab (b), own6). Old: the own light there differs by dustFade and dustGain alone. New: by its wisps, tear, streak, haze, milk and knotAt too (the phone's has no wisps: at 3 device pixels to 1 they read as marbling).
      const there = cloud!.spray!.own!;
      expect(cloud!.spray, layout).toEqual(layout ? { ...SPRAY, wash: 1, rag: cloud!.spray!.rag, own: { ...SPRAY.own!, wisps: there.wisps, tear: there.tear, streak: there.streak, haze: there.haze, milk: there.milk, knotAt: there.knotAt, dustFade: there.dustFade, dustGain: there.dustGain } } : SPRAY);
      if (layout) { expect(there.wisps, layout).toBeLessThan(SPRAY.own!.wisps); expect(there.haze[0], layout).toBeGreaterThan(SPRAY.own!.haze[0]); }
      if (layout) { expect(cloud!.spray!.own!.dustFade, layout).toBeLessThan(SPRAY.own!.dustFade); expect(cloud!.spray!.own!.dustGain, layout).toBeGreaterThan(SPRAY.own!.dustGain); }
      expect(cloud!.spray!.rag, layout).toBeGreaterThan(0);
      expect(cell!.spray, layout).toBeUndefined();
      expect(cloudGlowWhole(body('map-clouds'), UV, SIZE[0], SIZE[1], layout)).toEqual(cloud);
      const gone = body('map-clouds', { way: 'form', share: 0, vapour: 0, glass: 0, opacity: 0, weatherBorn: false });
      expect(cloudGlows([gone], UV, SIZE[0], SIZE[1], layout)).toEqual([]);
      expect(cloudGlowWhole(gone, UV, SIZE[0], SIZE[1], layout)).toEqual(cloud);
    }
    expect(cloudGlowWhole(body('rain'), UV, SIZE[0], SIZE[1])).toBeNull();
    expect(SPRAY.rag).toBeGreaterThan(0);
    expect(SPRAY.streak).toBeGreaterThan(1);
    expect(SPRAY.wash).toBeLessThan(1);
  });

  it('with no tear it is the smooth bell near the middle; whole at the middle; none at the reach; the same point is the same in every call', () => {
    const smooth = { ...SPRAY, rag: 0 };
    for (const far of [0, 0.5, 1, 4]) expect(sprayAt(31.5, 17.5, far, 2, smooth)).toBeCloseTo(Math.exp(-far), 12);
    expect(sprayAt(50.5, 50.5, 0, 2.1, SPRAY)).toBe(1);
    for (let u = 0; u < 60; u++) { expect(sprayAt(u + 0.5, 20.5, 9, 2.1, SPRAY)).toBe(0); expect(sprayAt(u + 0.5, 20.5, 12, 2.1, SPRAY)).toBe(0); }
    for (const [u, v] of [[3.5, 4.5], [120.5, 60.5], [319.5, 187.5]] as const) expect(sprayAt(u, v, 1.3, 2.1, SPRAY)).toBe(sprayAt(u, v, 1.3, 2.1, SPRAY));
  });

  // Restated Dec 12, 2026 (D786). Old: 'torn into streaks longer along the width than across', the change from row to row over
  // twice that along a row over the whole light. New: the streaks run in several directions about the middle.
  it('it is torn into streaks that run in several directions about the middle: here the light changes most from row to row, there most along a row', () => {
    const torn = { ...SPRAY, wash: 0 }, ways: number[] = [];
    let least = 1, most = 0;
    for (const [mu, mv] of [[-40, 0], [40, 0], [0, -20], [0, 20], [-28, -14], [28, 14], [-28, 14], [28, -14]] as const) {
      let along = 0, across = 0;
      for (let v = -8; v < 8; v++) for (let u = -8; u < 8; u++) {
        const at = sprayAt(mu + u, mv + v, 2, 2.1, torn);
        along += Math.abs(sprayAt(mu + u + 1, mv + v, 2, 2.1, torn) - at); across += Math.abs(sprayAt(mu + u, mv + v + 1, 2, 2.1, torn) - at);
        least = Math.min(least, at); most = Math.max(most, at);
        expect(at).toBeGreaterThanOrEqual(0);
        expect(at).toBeLessThanOrEqual(1);
      }
      ways.push(across / along);
    }
    expect(Math.max(...ways)).toBeGreaterThan(1.1);
    expect(Math.min(...ways)).toBeLessThan(0.9);
    expect(Math.max(...ways)).toBeGreaterThan(Math.min(...ways) * 1.5);
    expect(most).toBeGreaterThan(least * 3);
  });

  it('the wash under the streaks: whole, the light is nowhere under the smooth bell; with none there are gaps under half of it', () => {
    let gaps = 0;
    for (let v = -20; v <= 20; v++) for (let u = -40; u <= 40; u++) {
      const far = (u * u / (2.1 * 2.1) + v * v) / 100, bell = Math.exp(-far) * Math.min(1, (2 * (9 - far)) / 9);
      if (far >= 9) continue;
      expect(sprayAt(u, v, far, 2.1, { ...SPRAY, wash: 1 })).toBeGreaterThanOrEqual(bell);
      if (sprayAt(u, v, far, 2.1, { ...SPRAY, wash: 0 }) < bell / 2) gaps += 1;
    }
    expect(gaps).toBeGreaterThan(20);
  });

  it('the dust: all of it under a light that is no spray; on a spray kept by the streaks, never under the floor, further out than the wash, and more of it east and south than west and north', () => {
    const glow = cloudGlowWhole(body('map-clouds'), UV, SIZE[0], SIZE[1])!, plain = { u: glow.u, v: glow.v, radius: glow.radius, to: glow.to, share: glow.share };
    expect(sprayDust(glow.u + 9, glow.v + 3, plain)).toBe(1);
    expect(sprayDust(glow.u, glow.v, glow)).toBe(1);
    let kept = 0, wash = 0, least = 1, n = 0, east = 0, west = 0, south = 0, north = 0;
    for (let v = -3; v <= 3; v += 0.25) for (let u = -3; u <= 3; u += 0.25) {
      const at = [glow.u + u * glow.radius * glow.wide!, glow.v + v * glow.radius] as const, far = u * u + v * v;
      const dust = sprayDust(at[0], at[1], glow);
      kept += dust; wash += sprayAt(at[0] - glow.u, at[1] - glow.v, far, glow.wide!, { ...SPRAY, wash: 0 }); least = Math.min(least, dust); n += 1;
      if (u > 0) east += dust; else if (u < 0) west += dust;
      if (v > 0) south += dust; else if (v < 0) north += dust;
      expect(dust).toBeLessThanOrEqual(1);
    }
    expect(least).toBeGreaterThanOrEqual(SPRAY.dust.floor);
    expect(kept / n).toBeGreaterThan((wash / n) * 1.5);
    expect(kept / n).toBeLessThan(0.8);
    expect(east).toBeGreaterThan(west * 1.15);
    expect(south).toBeGreaterThan(north * 1.1);
  });

  it('the rain\'s specks on a ground that keeps a share: the same twice, each on a point kept, none where the share is none; the count is the set\'s where enough are tried, fewer where not', () => {
    const set = { ...GRAIN, specks: 4000, cores: [] }, flat = { x: 0, z: 0, top: () => 0 }, east = (x: number): number => (x > 0 ? 1 : 0);
    const all = burstSpecks(0.6, set, flat), half = burstSpecks(0.6, set, { ...flat, there: east }), again = burstSpecks(0.6, set, { ...flat, there: east });
    expect(all.specks.length).toBe(4000 * 5);
    expect(half.specks.length).toBeGreaterThan(4000 * 5 * 0.4);
    expect(half.specks.length).toBeLessThan(4000 * 5 * 0.6);
    expect(Array.from(again.specks)).toEqual(Array.from(half.specks));
    const laid = new Set<string>();
    for (let i = 0; i < all.specks.length; i += 5) laid.add(`${all.specks[i]} ${all.specks[i + 2]}`);
    for (let i = 0; i < half.specks.length; i += 5) { expect(half.specks[i]!).toBeGreaterThan(0); expect(laid.has(`${half.specks[i]} ${half.specks[i + 2]}`)).toBe(true); }
    expect(burstSpecks(0.6, set, { ...flat, there: () => 0, tries: 4 }).specks.length).toBe(0);
    // Tried four times the count, a half kept: the count whole, all on kept points; a quarter kept and tried twice: about half the count.
    const whole = burstSpecks(0.6, set, { ...flat, there: east, tries: 4 });
    expect(whole.specks.length).toBe(4000 * 5);
    for (let i = 0; i < whole.specks.length; i += 5) expect(whole.specks[i]!).toBeGreaterThan(0);
    const some = burstSpecks(0.6, set, { ...flat, there: () => 0.25, tries: 2 }).specks.length / 5;
    expect(some).toBeGreaterThan(4000 * 0.4);
    expect(some).toBeLessThan(4000 * 0.6);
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
    // The milk at the middle: with it the middle's texel is whiter (more red in it) than with none, and no texel is over the most.
    const bare = nightPicture(fields.grid, rectangle), middle = (60 * bare.width + 120) * 4;
    bare.lay(under, [{ ...glow, spray: { ...SPRAY, core: { ...SPRAY.core, share: 0 } } }]);
    expect(spray.bytes[middle]!).toBeGreaterThan(bare.bytes[middle]!);
  });
});
