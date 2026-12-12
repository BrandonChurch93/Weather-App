// THE SLAB BY THE LEVEL (src/world/land/index.ts; settings.ts SLAB_STEP; kit/03-METHOD.md, the table of levels): a
// layout's frame draws the land on the lattice its level asks for; the lighter bodies are made ahead, in slices, after the
// country's own stands, so a step of level makes nothing. The glass is not drawn here: its dress is stood in for by one
// that counts.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

const made = vi.hoisted(() => ({ dresses: 0, lines: 0, lineDraws: [] as number[] }));
// The lines' bodies are counted as they are made, and a draw of one says how many triangles it draws (the run it is asked for, or all it has).
vi.mock('../src/world/land/valleys', async (real) => ({
  ...(await real<typeof import('../src/world/land/valleys')>()),
  drawValleys: (_renderer: unknown, of: { index: Uint32Array | Uint16Array }) => {
    made.lines += 1;
    return { pieces: 0, triangles: of.index.length / 3, draw: (_camera: unknown, _model: unknown, _share: number, run?: readonly [number, number]) => { made.lineDraws.push((run ? run[1] : of.index.length) / 3); }, dispose: () => undefined };
  },
}));
vi.mock('../src/world/glass/dress', () => ({
  GLASS_PASSES: ['a', 'b', 'c'],
  dressGlass: (_renderer: unknown, mesh: { indices: Uint32Array }) => {
    made.dresses += 1;
    return { draw: (pass: { seen: number[] }) => { pass.seen.push(mesh.indices.length / 3); return true; }, dispose: () => undefined };
  },
}));

import { landPart, type LandGiven } from '../src/world/land/index';
import { landGrid } from '../src/world/land/index';
import { grownLay, layStretch } from '../src/world/land/piece';
import { MESH_STEP_TEXELS, SLAB_STEP, STORM_SLAB } from '../src/world/land/settings';
import { stormSlabPart, type StormSlabGiven } from '../src/world/land/storm';
import { valleyRibbons } from '../src/world/land/valleys';
import { CITIES, fields, rectangle, ROOT, testLay } from './land-shared';

const lay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
const object = { at: { position: [0, 0.05, 0], scale: [1, 1, 1] }, box: [3, 0.04, 2] };

function stage(capture: boolean) {
  const given: LandGiven = {
    read: (path) => Promise.resolve(new Uint8Array(readFileSync(join(ROOT, 'public', path)))),
    fields: () => ({ grid: fields.grid, rectangle }),
    laying: () => ({ key: 'one', lay }),
    first: 'none',
  };
  const drawer = landPart(given)({ renderer: null } as never);
  let frames = 0;
  const frame = (layout: string, tier: string): number[] => {
    const seen: number[] = [];
    const at = { format: { capture, pixelRatio: 1, layout, tier }, motionBars: 10 + frames * 0.05 };
    frames += 1;
    for (const name of ['a', 'b', 'c']) drawer.draw({ name, objects: [object], frame: at, seen } as never);
    return seen;
  };
  const info = () => drawer.info!() as { step: number; drawn: number; lighter: number[]; triangles: number };
  return { drawer, frame, info };
}
const sum = (list: number[]): number => list.reduce((all, one) => all + one, 0);

describe('the slab by the level', () => {
  it('the table: the first lattice where the levels have room, a wider one on iPad low and iPhone medium and low', () => {
    expect(SLAB_STEP.desktop).toEqual({ high: MESH_STEP_TEXELS, medium: MESH_STEP_TEXELS, low: MESH_STEP_TEXELS });
    expect(SLAB_STEP.ipad).toEqual({ high: MESH_STEP_TEXELS, medium: MESH_STEP_TEXELS, low: 12 });
    expect(SLAB_STEP.iphone).toEqual({ high: MESH_STEP_TEXELS, medium: 12, low: 24 });
  });

  it('live on iPhone: the lighter bodies are made ahead in slices after the first; a step of level then makes nothing and draws the lighter body', async () => {
    const s = stage(false);
    expect(s.frame('iphone', 'high')).toEqual([]);
    await s.drawer.settled!();
    // The country's own body, a slice a frame.
    let seen = s.frame('iphone', 'high'), frames = 0;
    while (seen.length === 0 && frames < 4000) { seen = s.frame('iphone', 'high'); frames += 1; }
    expect(seen.length).toBe(3);
    const high = sum(seen);
    expect(s.info().lighter).toEqual([]);
    // A step of level before a lighter body is made draws the body that stands: nothing is made in that frame.
    const before = made.dresses;
    expect(sum(s.frame('iphone', 'low'))).toBe(high);
    expect(made.dresses).toBe(before);
    // The lighter bodies come ahead, each over more frames than one, the frame drawing the first body all the while.
    let ahead = 0;
    while (s.info().lighter.length < 2 && ahead < 8000) { expect(sum(s.frame('iphone', 'high'))).toBe(high); ahead += 1; }
    expect(s.info().lighter).toEqual([12, 24]);
    expect(ahead).toBeGreaterThan(10);
    // Now every level's body stands: a step makes nothing, and each level draws its own.
    const all = made.dresses;
    const medium = sum(s.frame('iphone', 'medium')), low = sum(s.frame('iphone', 'low'));
    expect(sum(s.frame('iphone', 'high'))).toBe(high);
    expect(made.dresses).toBe(all);
    expect(s.info().drawn).toBe(high);
    expect(medium).toBeLessThan(high * 0.62);
    expect(low).toBeLessThan(high * 0.27);
    // The slab's share of iPhone's table: under a third of `low`'s 150,000 and under half of `medium`'s 250,000.
    expect(low).toBeLessThan(50_000);
    expect(medium).toBeLessThan(125_000);
    // And nothing more is made in the frames after.
    for (let i = 0; i < 20; i++) s.frame('iphone', 'low');
    expect(made.dresses).toBe(all);
    expect(s.info().step).toBe(24);
  }, 120_000);

  it('Desktop makes no lighter body: every level draws the first', async () => {
    const s = stage(false);
    s.frame('desktop', 'high');
    await s.drawer.settled!();
    let seen = s.frame('desktop', 'high'), frames = 0;
    while (seen.length === 0 && frames < 4000) { seen = s.frame('desktop', 'high'); frames += 1; }
    const high = sum(seen), stands = made.dresses;
    for (let i = 0; i < 40; i++) expect(sum(s.frame('desktop', i % 2 ? 'low' : 'medium'))).toBe(high);
    expect(s.info().lighter).toEqual([]);
    expect(made.dresses).toBe(stands);
  }, 60_000);

  it('a capture is drawn as high; one asked at a level (a look) makes that level\'s body on the spot', async () => {
    const s = stage(true);
    s.frame('ipad', 'final');
    await s.drawer.settled!();
    const high = sum(s.frame('ipad', 'final'));
    expect(s.info().lighter).toEqual([]);
    expect(sum(s.frame('ipad', 'medium'))).toBe(high);
    const low = sum(s.frame('ipad', 'low'));
    expect(s.info().lighter).toEqual([12]);
    expect(low).toBeLessThan(high * 0.62);
    expect(low).toBeLessThan(125_000);
  }, 60_000);

  it('the Storm\'s slab is ONE body for every level: a step of level makes nothing, and each level draws its own lines', async () => {
    const at = landGrid(fields.grid, CITIES.atlanta.latitude, CITIES.atlanta.longitude);
    const rod = 0.48 / (50000 * 0.3048);
    const grown = grownLay(lay, at, rod / (layStretch(lay, rectangle) / fields.grid.cellMetres), [0, 0]);
    const given: StormSlabGiven = {
      read: (path) => Promise.resolve(new Uint8Array(readFileSync(join(ROOT, 'public', path)))),
      fields: () => ({ grid: fields.grid, rectangle }),
      laying: () => ({ key: 'one', lay: grown }),
    };
    const drawer = stormSlabPart(given)({ renderer: null } as never);
    const slab = { at: { position: [0, 0.015, -0.9], scale: [1, 1, 1], rotation: [0, -3.6, 0] }, box: [7.2, 0.03, 3.4] };
    let frames = 0;
    const frame = (tier: string): number[] => {
      const seen: number[] = [];
      const at = { format: { capture: false, pixelRatio: 1, layout: 'iphone', tier }, motionBars: 10 + frames * 0.05 };
      frames += 1;
      made.lineDraws.length = 0;
      for (const name of ['a', 'b', 'c']) drawer.draw({ name, objects: [slab], frame: at, seen, camera: null } as never);
      return seen;
    };
    const info = () => drawer.info!() as { level: string; drawn: number; triangles: number; valleyTriangles: number };
    frame('high');
    await drawer.settled!();
    let seen = frame('high'), tries = 0;
    while (seen.length === 0 && tries < 4000) { seen = frame('high'); tries += 1; }
    expect(seen.length).toBe(3);
    // The body: two dresses. The lines: the cracks ONE body and their light side one, each holding every number of cuts
    // the levels name as a run (kit/FAULTS.md 149: no buffer waits for a level's first draw); the near edge's line and
    // the face's glints once; the shore's line once (none about Atlanta, a body all the same).
    const dresses = made.dresses, lines = made.lines;
    expect(lines).toBe(5);
    const high = [...made.lineDraws], highBody = sum(seen);
    expect(high.length).toBe(5);
    // The run drawn is the level's own: a piece cut in `lineCuts` is two triangles a cut.
    const pieces = high[0]! / (2 * STORM_SLAB.byLevel.high.lineCuts);
    expect(pieces).toBeGreaterThan(0);
    expect(Number.isInteger(pieces)).toBe(true);
    // A step of level: nothing is made, the body is the same, the lines are the level's own.
    const mediumBody = sum(frame('medium')), medium = [...made.lineDraws];
    const lowBody = sum(frame('low')), low = [...made.lineDraws];
    expect(made.dresses).toBe(dresses);
    expect(made.lines).toBe(lines);
    expect(mediumBody).toBe(highBody);
    expect(lowBody).toBe(highBody);
    expect(info().drawn).toBe(highBody);
    expect(info().level).toBe('low');
    // `medium`: the cracks and their light side in fewer parts; `low`: the cracks in the fewest, no light side, no glints. The near edge's line and the shore's at every level.
    expect(medium.length).toBe(5);
    expect(medium[0]!).toBeLessThan(high[0]!);
    expect(medium[1]!).toBeLessThan(high[1]!);
    expect(low.length).toBe(3);
    expect(low[0]!).toBeLessThan(medium[0]!);
    expect([medium[0], medium[1], low[0]]).toEqual([pieces * 2 * STORM_SLAB.byLevel.medium.lineCuts, pieces * 2 * STORM_SLAB.byLevel.medium.lineCuts, pieces * 2 * STORM_SLAB.byLevel.low.lineCuts]);
    expect(info().valleyTriangles).toBe(sum(low));
    // Back at `high` the frame is as it was, and still nothing is made.
    frame('high');
    expect([...made.lineDraws]).toEqual(high);
    expect(made.dresses).toBe(dresses);
    expect(made.lines).toBe(lines);
  }, 120_000);

  // ONE BODY OF LINES FOR EVERY NUMBER OF CUTS (kit/FAULTS.md 149; the lead's order of Dec 7, 2026, 6:25 PM MT): each
  // run holds, corner for corner, what a body of that number of cuts alone holds, so a level's lines are drawn as they
  // were, and no level's first draw makes a buffer.
  it('the lines of every number of cuts in one body: each run is the body that number of cuts alone makes', () => {
    const lines = [0, 0, 1, 0.3, -0.2, 0.1, 0.4, 0.9, 0.5, -0.5, 0.52, 0.7];
    const topAt = (x: number, z: number): number => 0.1 * Math.sin(x * 3) + 0.05 * z;
    const all = [...new Set(Object.values(STORM_SLAB.byLevel).map((level) => level.lineCuts))];
    expect(all.length).toBeGreaterThan(1);
    for (const set of [STORM_SLAB.valley, STORM_SLAB.valleyGlint]) {
      const one = valleyRibbons(lines, topAt, set, all);
      let corner = 0, at = 0;
      for (const cuts of all) {
        const alone = valleyRibbons(lines, topAt, { ...set, cuts });
        const corners = alone.across.length;
        expect([...one.position.subarray(corner * 3, (corner + corners) * 3)]).toEqual([...alone.position]);
        expect([...one.middle.subarray(corner * 3, (corner + corners) * 3)]).toEqual([...alone.middle]);
        expect([...one.along.subarray(corner * 3, (corner + corners) * 3)]).toEqual([...alone.along]);
        expect([...one.across.subarray(corner, corner + corners)]).toEqual([...alone.across]);
        // The run: this many of the index from here, the same corners in the same order.
        expect(alone.index.length).toBe(3 * cuts * 6);
        expect([...one.index.subarray(at, at + alone.index.length)].map((i) => i - corner)).toEqual([...alone.index]);
        corner += corners; at += alone.index.length;
      }
      expect([corner, at]).toEqual([one.across.length, one.index.length]);
      expect(one.pieces).toBe(3);
    }
  });
});
