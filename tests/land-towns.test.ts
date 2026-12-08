// THE TOWNS' LIGHTS (src/world/land/towns.ts; scripts/land/towns.mjs; kit/spec/MOTION.md 8.2): the sheet's towns stand
// where the fields' projection puts them, on the land and on its top; the same town is the same specks; a turn to
// brighten is the event's own and no clock's.
import { describe, expect, it } from 'vitest';
import type { WorldEvent } from '../src/core/frame';
import { buildLandMeshOf, landBox, landGrid, landSamplers, shareOf, specksOfTown, townSpecks, townsTurns, type LandLay } from '../src/world/land/index';
import { TOWNS } from '../src/world/land/settings';
import { baked, fields, rectangle, testLay } from './land-shared';

describe('the towns\' lights', () => {
  it('the sheet holds the towns of the lower 48, the largest first, and each is a few specks by its people', async () => {
    const land = await baked();
    const places = land.sheet.towns!;
    expect(places.length % 3).toBe(0);
    expect(places.length / 3).toBeGreaterThan(400);
    // New York is the first: its place and its people in thousands (Natural Earth's populated places).
    expect(places.slice(0, 3)).toEqual([40.72, -74, 19040]);
    for (let i = 5; i < places.length; i += 3) expect(places[i]!).toBeLessThanOrEqual(places[i - 3]!);
    for (let i = 0; i < places.length; i += 3) { expect(places[i]!).toBeGreaterThan(24); expect(places[i]!).toBeLessThan(50); expect(places[i + 1]!).toBeGreaterThan(-125); expect(places[i + 1]!).toBeLessThan(-66); }
    expect(specksOfTown(1)).toBe(1);
    expect(specksOfTown(TOWNS.perSpeckThousands * 4)).toBe(2);
    expect(specksOfTown(TOWNS.perSpeckThousands * 9)).toBe(3);
    expect(specksOfTown(19040)).toBe(TOWNS.most);
  });

  it('every speck lies on the land\'s top, near its town, and the same land gives the same specks', async () => {
    const land = await baked();
    const read = landSamplers(land), box = landBox(land);
    // A laying like the stage's (the test's own numbers), and a coarse body: the specks ask the body's top and nothing finer.
    const about: LandLay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
    const mesh = buildLandMeshOf(land.sheet.country, rectangle, about, { cellMetres: fields.grid.cellMetres, wallM: 0.07, samplers: read, box, stepTexels: 8 });
    const made = townSpecks(land.sheet.towns!, fields.grid, rectangle, land.sheet.country, about, mesh.topAt, read);
    const again = townSpecks(land.sheet.towns!, fields.grid, rectangle, land.sheet.country, about, mesh.topAt, read);
    expect(Buffer.from(made.specks.buffer).equals(Buffer.from(again.specks.buffer))).toBe(true);
    expect(made.towns.length).toBeGreaterThan(400);
    expect(made.towns[0]).toBe(0);
    const count = made.townOf.length;
    expect(count).toBeGreaterThan(made.towns.length);
    expect(count * 2).toBeLessThan(8000);   // triangles: two a speck, inside what the iPhone's frame has left
    const perKm = Math.hypot(about(1, 0)[0] - about(0, 0)[0], about(1, 0)[1] - about(0, 0)[1]) / (fields.grid.cellMetres / 1000);
    // A town of the shore may be moved onto the land, by `shoreTexels` texels at most (a texel is the rectangle's width over the picture's).
    const shore = TOWNS.shoreTexels * ((rectangle.east - rectangle.west) / land.sheet.country.width) * (fields.grid.cellMetres / 1000) * perKm * 1.05;
    let seen = -1, glows = 0;
    for (let i = 0; i < count; i++) {
      const [x, y, z, size, bright] = [0, 1, 2, 3, 4].map((k) => made.specks[i * 5 + k]!);
      const town = made.towns[made.townOf[i]!]!, places = land.sheet.towns!, thousands = places[town * 3 + 2]!;
      const at = landGrid(fields.grid, places[town * 3]!, places[town * 3 + 1]!), [tx, tz] = about(at.x, at.y);
      const reachKm = TOWNS.spreadKm[0] + TOWNS.spreadKm[1] * Math.sqrt(thousands / 100);
      expect(Math.hypot(x! - tx, z! - tz)).toBeLessThanOrEqual(reachKm * perKm * 1.05 + shore + 1e-6);
      // On the top: the lift over it and nothing more, and over the resting water.
      expect(y!).toBeGreaterThan(TOWNS.liftM);
      expect(bright!).toBeGreaterThan(0);
      expect(bright!).toBeLessThanOrEqual(1);
      const first = made.townOf[i]! !== seen;
      seen = made.townOf[i]!;
      // A city's first speck is its glow: wide, soft, at its middle, a share of its brightest.
      const glow = first && thousands >= TOWNS.glowThousands;
      if (glow) { glows += 1; expect(size!).toBeGreaterThan(TOWNS.sizeM[1]); expect(size!).toBeLessThanOrEqual(reachKm * perKm * TOWNS.glowReach * 1.05); expect(bright!).toBeLessThanOrEqual(TOWNS.glowShare + 1e-6); continue; }
      expect(size!).toBeGreaterThanOrEqual(Math.fround(TOWNS.sizeM[0]));
      expect(size!).toBeLessThanOrEqual(Math.fround(TOWNS.sizeM[1]));
      // A town's first speck (a city's second) is its middle and its brightest: whole for a town of `wholeThousands` or more.
      if (first || (i > 0 && made.townOf[i - 1] === seen && thousands >= TOWNS.glowThousands && (i < 2 || made.townOf[i - 2] !== seen))) {
        expect(Math.hypot(x! - tx, z! - tz)).toBeLessThanOrEqual(shore + 1e-6);
        expect(bright!).toBeCloseTo(TOWNS.smallShare + (1 - TOWNS.smallShare) * Math.min(1, Math.sqrt(thousands / TOWNS.wholeThousands)), 5);
      }
    }
    expect(glows).toBeGreaterThan(20);
    // The ten largest towns of the sheet all stand on the slab (New York is moved in from the shore).
    expect(made.towns.slice(0, 10)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    console.log(`TOWNS on the land ${made.towns.length} of ${land.sheet.towns!.length / 3}; specks ${count} (${glows} of them a city's glow); triangles ${count * 2}`);
  });

  it('a town takes its turn by a running twinkle alone: the same event the same town, none waiting, eight at most', () => {
    const event = (startBars: number, share: number, more: Partial<WorldEvent> = {}): WorldEvent => ({ name: 'twinkle', share, startBars, strength: 1, by: 'schedule', fade: false, ...more });
    expect(townsTurns(undefined, 500)).toEqual([]);
    expect(townsTurns([event(3, 0.5, { name: 'gust' }), event(3, 0.5, { waiting: true })], 500)).toEqual([]);
    const one = townsTurns([event(3.25, 0.5)], 500);
    expect(one).toEqual(townsTurns([event(3.25, 0.5)], 500));
    expect(one[0]![0]).toBeLessThan(TOWNS.among);
    expect(one[0]![1]).toBeCloseTo(TOWNS.twinkle, 6);
    // It begins and ends at nothing, and reduced motion's half strength halves it.
    expect(townsTurns([event(3.25, 0)], 500)[0]![1]).toBeCloseTo(0, 6);
    expect(townsTurns([event(3.25, 1)], 500)[0]![1]).toBeCloseTo(0, 6);
    expect(townsTurns([event(3.25, 0.5, { strength: 0.5 })], 500)[0]![1]).toBeCloseTo(TOWNS.twinkle / 2, 6);
    expect(townsTurns(Array.from({ length: 12 }, (_, i) => event(i, 0.5)), 500).length).toBe(TOWNS.turns);
    // Other starts, other towns: the turns go round the map.
    expect(new Set(Array.from({ length: 40 }, (_, i) => townsTurns([event(i * 0.5, 0.5)], 500)[0]![0])).size).toBeGreaterThan(20);
    expect(shareOf(4, 9)).toBe(shareOf(4, 9));
    expect(townsTurns([event(1, 0.5)], 0)).toEqual([]);
  });
});
