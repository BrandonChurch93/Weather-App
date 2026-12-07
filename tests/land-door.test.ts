// THE LAND'S DOOR BEHIND THE PRELOADER (src/world/land/index.ts and storm.ts, `warmBuffers`; the world's seam,
// src/world/index.ts; kit/FAULTS.md 149; D312; kit/03-METHOD.md part 16): one call does one counted piece and says
// "more" while a piece is left; when it says no more, the first frame that holds the slab and every step of level after
// it make nothing. The glass is not drawn here: its dress is stood in for by one that counts.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

const made = vi.hoisted(() => ({ dresses: 0, lines: 0, warmed: 0, programs: 0 }));
vi.mock('../src/world/land/valleys', async (real) => ({
  ...(await real<typeof import('../src/world/land/valleys')>()),
  drawValleys: (_renderer: unknown, of: { index: Uint32Array | Uint16Array }) => {
    made.lines += 1;
    let warmed = false;
    return { pieces: 0, triangles: of.index.length / 3, draw: () => undefined, warm: () => { if (warmed) return false; warmed = true; made.warmed += 1; return true; }, dispose: () => undefined };
  },
}));
vi.mock('../src/world/glass/dress', () => ({
  GLASS_PASSES: ['a', 'b', 'c'],
  dressGlass: (_renderer: unknown, mesh: { indices: Uint32Array }) => {
    made.dresses += 1;
    // The dress's door as the glass has it: one program a call, three to a dress, true while one is left.
    let met = 0;
    const warmBuffers = (): boolean => { if (met >= 3) return false; met += 1; made.programs += 1; return met < 3; };
    return { draw: (pass: { seen: number[] }) => { pass.seen.push(mesh.indices.length / 3); return true; }, warmBuffers, dispose: () => undefined };
  },
}));

import { landGrid, landPart, type LandGiven } from '../src/world/land/index';
import { grownLay, layStretch } from '../src/world/land/piece';
import { doorPiece } from '../src/world/land/door';
import { SLAB_STEP, STORM_SLAB, WARM } from '../src/world/land/settings';
import { pieceBoxOf, stormSlabPart, type StormSlabGiven } from '../src/world/land/storm';
import { CITIES, fields, rectangle, ROOT, testLay } from './land-shared';

const lay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
const object = { at: { position: [0, 0.05, 0], scale: [1, 1, 1] }, box: [3, 0.04, 2] };
const read = (path: string) => Promise.resolve(new Uint8Array(readFileSync(join(ROOT, 'public', path))));
const sum = (list: number[]): number => list.reduce((all, one) => all + one, 0);
type Door = { warmBuffers(renderer: unknown, layout: string): boolean | 'wait' | void };

/** The door called until it says no more: the calls it took, how many of them answered `'wait'`, and the longest of them by this machine's clock, ms. */
async function through(drawer: object, layout: string, settled: () => Promise<void> | null): Promise<{ calls: number; waits: number; longestMs: number; longestAt: number }> {
  let calls = 0, waits = 0, longestMs = 0, longestAt = 0;
  for (;;) {
    const from = performance.now();
    const answer = (drawer as Door).warmBuffers(null, layout), more = answer === true || answer === 'wait';
    const took = performance.now() - from;
    calls += 1;
    if (answer === 'wait') waits += 1;
    if (took > longestMs) { longestMs = took; longestAt = calls; }
    if (!more) return { calls, waits, longestMs, longestAt };
    if (calls > 20_000) throw new Error('the door never ended');
    // The first call asks for the files: the caller gives way, and they come.
    if (calls === 1) await settled();
  }
}

describe('the land\'s door behind the preloader', () => {
  it('the Map on iPhone: the door makes the body and each lighter one in counted pieces; the first frame and a step of level then make nothing', async () => {
    const given: LandGiven = {
      read, fields: () => ({ grid: fields.grid, rectangle }), laying: () => ({ key: 'one', lay }), first: 'none',
      layingOf: () => ({ key: 'one', lay, fields: { grid: fields.grid, rectangle }, wallM: object.at.position[1]! + object.box[1]! / 2 }),
    };
    const drawer = landPart(given)({ renderer: null } as never);
    const before = made.dresses, programs = made.programs;
    // The files on their way: a call makes nothing and answers the seam's `'wait'`, as often as it is asked.
    for (let asked = 0; asked < 3; asked += 1) expect((drawer as unknown as Door).warmBuffers(null, 'iphone')).toBe('wait');
    expect(made.dresses - before).toBe(0);
    const door = await through(drawer, 'iphone', () => drawer.settled!());
    // The files in: no call waits again (the one that did is the walk's first, before the caller gave way).
    expect(door.waits).toBe(1);
    // The dress's door: each of the six dresses met until it says no more, three programs each.
    expect(made.programs - programs).toBe(18);
    console.log(`the Map's door on iPhone: ${door.calls} calls, the longest ${door.longestMs.toFixed(1)} ms (call ${door.longestAt})`);
    // More calls than pieces: the reading and each body are made over many calls.
    expect(door.calls).toBeGreaterThan(40);
    // The body and its two lighter ones: two dresses each.
    expect(made.dresses - before).toBe(6);
    const info = () => drawer.info!() as { lighter: number[]; step: number; drawn: number };
    expect(info().lighter).toEqual([SLAB_STEP.iphone.medium, SLAB_STEP.iphone.low]);
    // A call after the end does nothing.
    expect((drawer as unknown as Door).warmBuffers(null, 'iphone')).toBe(false);
    expect(made.dresses - before).toBe(6);
    // The first live frame that holds the slab draws the country's own body whole, and each level its own: nothing is made.
    const frame = (tier: string): number[] => {
      const seen: number[] = [];
      for (const name of ['a', 'b', 'c']) drawer.draw({ name, objects: [object], frame: { format: { capture: false, pixelRatio: 1, layout: 'iphone', tier }, motionBars: 10 }, seen } as never);
      return seen;
    };
    const high = sum(frame('high')), medium = sum(frame('medium')), low = sum(frame('low'));
    expect(high).toBeGreaterThan(100_000);
    expect(medium).toBeLessThan(high * 0.62);
    expect(low).toBeLessThan(high * 0.27);
    expect(info().step).toBe(SLAB_STEP.iphone.low);
    expect(made.dresses - before).toBe(6);
  }, 120_000);

  it('a call\'s piece: the settings\' count of slices, by no clock; the work\'s end ends the call', () => {
    let done = 0;
    expect(doorPiece(() => { done += 1; return false; })).toBe(false);
    expect(done).toBe(WARM.doorSlices);
    done = 0;
    expect(doorPiece(() => { done += 1; return true; })).toBe(true);
    expect(done).toBe(1);
  });

  it('with no laying told for the layout the door reads the ground, makes no body and says no more', async () => {
    const drawer = landPart({ read, fields: () => ({ grid: fields.grid, rectangle }), laying: () => ({ key: 'one', lay }), first: 'none' })({ renderer: null } as never);
    const before = made.dresses;
    const door = await through(drawer, 'desktop', () => drawer.settled!());
    expect(door.calls).toBeGreaterThan(3);
    expect(made.dresses).toBe(before);
    expect((drawer.info!() as { ahead: boolean }).ahead).toBe(true);
  }, 60_000);

  it('a read that fails: the door says no more', async () => {
    const drawer = landPart({ read: () => Promise.reject(new Error('gone')), fields: () => null, laying: () => ({ key: 'one', lay }), first: 'none' })({ renderer: null } as never);
    expect((drawer as unknown as Door).warmBuffers(null, 'desktop')).toBe('wait');
    await drawer.settled!();
    expect((drawer as unknown as Door).warmBuffers(null, 'desktop')).toBe(false);
  });

  it('the Storm\'s slab: the one body in counted pieces, then each body of lines once; a frame at any level then makes nothing', async () => {
    const at = landGrid(fields.grid, CITIES.atlanta.latitude, CITIES.atlanta.longitude);
    const rod = 0.48 / (50000 * 0.3048);
    const grown = grownLay(lay, at, rod / (layStretch(lay, rectangle) / fields.grid.cellMetres), [0, 0]);
    const slab = { at: { position: [0, 0.015, -0.9], scale: [1, 1, 1], rotation: [0, -3.6, 0] }, box: [7.2, 0.03, 3.4] };
    const given: StormSlabGiven = {
      read, fields: () => ({ grid: fields.grid, rectangle }), laying: () => ({ key: 'one', lay: grown }),
      layingOf: () => ({ key: 'one', lay: grown, fields: { grid: fields.grid, rectangle }, box: pieceBoxOf(slab as never), wallM: slab.at.position[1]! + slab.box[1]! / 2 }),
    };
    const drawer = stormSlabPart(given)({ renderer: null } as never);
    const dresses = made.dresses, lines = made.lines, warmed = made.warmed, programs = made.programs;
    // The files on their way: a call makes nothing and answers the seam's `'wait'`, as often as it is asked.
    for (let asked = 0; asked < 3; asked += 1) expect((drawer as unknown as Door).warmBuffers(null, 'iphone')).toBe('wait');
    expect(made.dresses - dresses).toBe(0);
    expect(made.lines - lines).toBe(0);
    const door = await through(drawer, 'iphone', () => drawer.settled!());
    // The files in: no call waits again (the one that did is the walk's first, before the caller gave way).
    expect(door.waits).toBe(1);
    // The dress's door: the body's two dresses met until each says no more, three programs each.
    expect(made.programs - programs).toBe(6);
    console.log(`the Storm's door on iPhone: ${door.calls} calls, the longest ${door.longestMs.toFixed(1)} ms (call ${door.longestAt})`);
    const cuts = new Set(Object.values(STORM_SLAB.byLevel).map((level) => level.lineCuts)).size;
    expect(made.dresses - dresses).toBe(2);
    expect(made.lines - lines).toBe(2 * cuts + 2);
    // Every body of lines was met by the door, each once.
    expect(made.warmed - warmed).toBe(2 * cuts + 2);
    expect(door.calls).toBeGreaterThan(2 * cuts + 2 + 40);
    for (const tier of ['high', 'medium', 'low']) {
      const seen: number[] = [];
      for (const name of ['a', 'b', 'c']) drawer.draw({ name, objects: [slab], frame: { format: { capture: false, pixelRatio: 1, layout: 'iphone', tier }, motionBars: 10 }, seen, camera: null } as never);
      expect(seen.length).toBe(3);
    }
    expect(made.dresses - dresses).toBe(2);
    expect(made.lines - lines).toBe(2 * cuts + 2);
  }, 120_000);
});
