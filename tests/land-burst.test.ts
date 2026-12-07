// THE BURST UNDER A CELL (src/world/land/burst.ts; kit/spec/MOTION.md 8.2: a storm cell's "light shows on the slab under
// it"; approved 09: a burst of fine violet points on the land by the cell's town, white at its middle). The specks are
// the towns' own kind, drawn by the towns' own drawer; here: which specks, where the burst lies, and that the land's top
// is read at a point of the stage as the mesh was laid.
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { burstLook, burstPlace, burstSpecks } from '../src/world/land/burst';
import { buildLandMesh, landGrid } from '../src/world/land/index';
import { MAP_CLOUDS, TOWNS } from '../src/world/land/settings';
import { baked, CITIES, fields, rectangle, testLay } from './land-shared';

const B = MAP_CLOUDS.cell.burst;

describe('the burst under a cell', () => {
  it('holds the setting\'s specks within its reach and the wide soft ones at its middle, the same every time, and is as large as the cell is wide', () => {
    const width = 0.63, one = burstSpecks(width), again = burstSpecks(width), twice = burstSpecks(width * 2);
    const count = B.specks + B.cores.length;
    expect(one.specks.length).toBe(count * 5);
    expect([...again.specks]).toEqual([...one.specks]);
    expect(one.towns).toEqual([0]);
    expect(one.townOf.length).toBe(count);
    let far = 0, inner = 0;
    for (let i = 0; i < B.specks; i++) {
      const x = one.specks[i * 5]!, y = one.specks[i * 5 + 1]!, z = one.specks[i * 5 + 2]!, half = one.specks[i * 5 + 3]!, share = one.specks[i * 5 + 4]!;
      const r = Math.hypot(x, z / B.deepShare);
      far = Math.max(far, r);
      if (r < (B.reachShare * width) / 2) inner += 1;
      expect(y).toBe(0);
      expect(half).toBeGreaterThanOrEqual(B.sizeM[0] - 1e-7);
      expect(half).toBeLessThanOrEqual(B.sizeM[1] + 1e-7);
      expect(share).toBeGreaterThan(0);
      expect(share).toBeLessThanOrEqual(1);
      // Twice as wide a cell: every speck twice as far, no larger itself.
      expect(twice.specks[i * 5]!).toBeCloseTo(x * 2, 6);
      expect(twice.specks[i * 5 + 3]!).toBeCloseTo(half, 9);
    }
    expect(far).toBeLessThanOrEqual(B.reachShare * width * (1 + 1e-6));
    expect(far).toBeGreaterThan(B.reachShare * width * 0.9);
    // Thick at the middle: more than half the specks within half the reach (a quarter of the area).
    expect(inner).toBeGreaterThan(B.specks / 2);
    B.cores.forEach((core, i) => {
      const at = (B.specks + i) * 5;
      expect([one.specks[at], one.specks[at + 1], one.specks[at + 2]]).toEqual([0, 0, 0]);
      expect(one.specks[at + 3]!).toBeCloseTo(core[0] * width, 6);
      expect(one.specks[at + 4]!).toBeCloseTo(core[1], 6);
    });
  });

  it('is drawn with the towns\' own numbers in the cell\'s light, lit by day as by night', () => {
    const look = burstLook();
    expect(look.light).toEqual(B.light);
    expect(look.gain).toBe(B.gain);
    // The towns' light comes on with the night (`lit`: from where to where of the place's light); the burst's is on at every light.
    expect(look.lit[0]).toBeGreaterThan(1);
    expect(look.lit[1]).toBeGreaterThan(1);
    expect(look.turns).toEqual(TOWNS.turns);
  });

  it('lies by the cell, the setting\'s shares of its width to the side and toward the eye', () => {
    const cell = { box: [0.5, 0.2, 0.3], at: { position: [0.9, 0.3, -0.4], scale: [1.2, 1, 1] } } as unknown as WorldObject;
    const place = burstPlace(cell);
    expect(place.widthM).toBeCloseTo(0.6, 12);
    expect(place.x).toBeCloseTo(0.9 + B.sideShare * 0.6, 12);
    expect(place.z).toBeCloseTo(-0.4 + B.nearShare * 0.6, 12);
  });

  it('on a ground lies about the ground\'s middle, each speck on the top at its own point and none where there is no land', () => {
    const width = 0.63, flat = burstSpecks(width);
    // A ground that slopes, with no land on its far side (x over the middle's by a tenth of the reach).
    const edge = 2 + 0.1 * B.reachShare * width;
    const on = burstSpecks(width, B, { x: 2, z: -1, top: (x, z) => (x > edge ? null : 0.07 + 0.01 * x - 0.02 * z) });
    let kept = 0;
    for (let i = 0; i < flat.specks.length / 5; i++) {
      const dx = flat.specks[i * 5]!, dz = flat.specks[i * 5 + 2]!;
      // The test's own sum in the numbers the specks are held in (32 bits), as the ground was asked.
      if (2 + dx > edge) continue;
      const at = kept * 5;
      expect(on.specks[at]!).toBeCloseTo(2 + dx, 5);
      expect(on.specks[at + 2]!).toBeCloseTo(-1 + dz, 5);
      expect(on.specks[at + 1]!).toBeCloseTo(0.07 + 0.01 * (2 + dx) - 0.02 * (-1 + dz) + B.liftM, 5);
      expect(on.specks[at + 3]).toBe(flat.specks[i * 5 + 3]);
      expect(on.specks[at + 4]).toBe(flat.specks[i * 5 + 4]);
      kept += 1;
    }
    expect(on.specks.length).toBe(kept * 5);
    expect(on.townOf.length).toBe(kept);
    expect(kept).toBeGreaterThan(B.specks / 2);
    expect(kept).toBeLessThan(B.specks);
    // No land at all: no speck, and the wide soft ones gone with them.
    expect(burstSpecks(width, B, { x: 0, z: 0, top: () => null }).specks.length).toBe(0);
  });

  it('the land\'s top at a point of the body is the top at the grid\'s point laid there', async () => {
    const lay = testLay(3 / 1799, 4, 0.82, -7, [0.2, -0.1]);
    const land = buildLandMesh(await baked(), rectangle, lay, { cellMetres: fields.grid.cellMetres, wallM: 0.07 });
    let worst = 0;
    for (const city of Object.values(CITIES)) {
      const g = landGrid(fields.grid, city.latitude, city.longitude), at = lay(g.x, g.y);
      worst = Math.max(worst, Math.abs(land.topOver(at[0], at[1]) - land.topAt(g.x, g.y)));
    }
    expect(worst).toBeLessThan(1e-9);
    // Denver's top stands over Atlanta's (the Rockies' foot against the Piedmont).
    const d = landGrid(fields.grid, CITIES.denver.latitude, CITIES.denver.longitude), a = landGrid(fields.grid, CITIES.atlanta.latitude, CITIES.atlanta.longitude);
    expect(land.topOver(...lay(d.x, d.y))).toBeGreaterThan(land.topOver(...lay(a.x, a.y)));
    // On the land at both; no land in the Gulf south of Mobile (28 N, 88 W).
    expect(land.landOver(...lay(d.x, d.y))).toBe(true);
    expect(land.landOver(...lay(a.x, a.y))).toBe(true);
    const gulf = landGrid(fields.grid, 28, -88);
    expect(land.landOver(...lay(gulf.x, gulf.y))).toBe(false);
  });
});
