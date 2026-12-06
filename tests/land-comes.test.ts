// HOW THE LAND COMES in live frames (src/world/land/index.ts; kit/FAULTS.md 128 and 132): nothing, then the small first
// body rising, then the country's own body in its place with its lines growing in; a frame never stops for the ground's
// reading; a capture's frame is the country's own body or nothing. The glass is not drawn here: its dress is stood in for
// by one that counts, so the test runs with no screen.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/world/glass/dress', () => ({
  GLASS_PASSES: ['a', 'b', 'c'],
  dressGlass: (_renderer: unknown, mesh: { indices: Uint32Array }, options: { slabTop?: { linePx: { x: number; y: number } } }) => ({
    draw: (pass: { seen: { triangles: number; linePx: [number, number] | null; y: number }[] }, model: { elements: number[] }) => {
      pass.seen.push({ triangles: mesh.indices.length / 3, linePx: options.slabTop ? [options.slabTop.linePx.x, options.slabTop.linePx.y] : null, y: model.elements[13]! });
      return true;
    },
    dispose: () => undefined,
  }),
}));

import { landPart, type LandGiven } from '../src/world/land/index';
import { FIRST, LAND_READ, TOP_PICTURE } from '../src/world/land/settings';
import { fields, rectangle, ROOT, testLay } from './land-shared';

/** The country's own files: its two pictures and the reading's three (THE READING BAKED, src/world/land/baked.ts). */
const THE_COUNTRYS = ['land/relief.png', 'land/lines.png', ...[LAND_READ.tops, LAND_READ.mesh, LAND_READ.coasts].map((file) => 'land/' + LAND_READ.folder + file)];

const COME_BARS = 0.5, BARS_A_FRAME = 0.05;
const lay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
const object = { at: { position: [0, 0.05, 0], scale: [1, 1, 1] }, box: [3, 0.04, 2] };

/** A drawer whose files come when the test lets them, and a way to draw one frame of it. */
function stage(capture: boolean, first: boolean) {
  const gates = new Map<string, () => void>();
  const shares: number[] = [];
  const given: LandGiven = {
    read: (path) => new Promise((done) => { gates.set(path, () => done(new Uint8Array(readFileSync(join(ROOT, 'public', path))))); }),
    fields: () => ({ grid: fields.grid, rectangle }),
    laying: () => ({ key: 'one', lay }),
    comeBars: COME_BARS,
    came: (share) => { shares.push(share); },
    ...(first ? {} : { first: 'none' as const }),
  };
  const drawer = landPart(given)({ renderer: null } as never);
  let frames = 0;
  const frame = (): { triangles: number; linePx: [number, number] | null; y: number }[] => {
    const seen: { triangles: number; linePx: [number, number] | null; y: number }[] = [];
    const at = { format: { capture, pixelRatio: 1 }, motionBars: 10 + frames * BARS_A_FRAME };
    frames += 1;
    for (const name of ['a', 'b', 'c']) drawer.draw({ name, objects: [object], frame: at, seen } as never);
    return seen;
  };
  /** Lets the files of these paths come, and waits until `until` holds (the files are read and unpacked off the test's own turn). */
  const let_ = async (paths: string[], until: () => boolean): Promise<void> => {
    for (const path of paths) { for (let i = 0; i < 200 && !gates.has(path); i++) await new Promise((done) => setImmediate(done)); gates.get(path)!(); }
    for (let i = 0; i < 2000 && !until(); i++) await new Promise((done) => setTimeout(done, 5));
    expect(until()).toBe(true);
  };
  const info = () => drawer.info!() as { read: boolean; firstRead: boolean; first: boolean; ahead: boolean; share: number; grow: number; triangles: number };
  return { drawer, frame, shares, let: let_, info, asked: () => gates.size };
}

describe('how the land comes', () => {
  it('live: nothing, then the first body rising as one, then the country\'s own in its place, its lines growing in', async () => {
    const s = stage(false, true);
    // No file yet: nothing is drawn, and what stands on the land is told there is none of it.
    expect(s.frame()).toEqual([]);
    expect(s.shares).toEqual([0]);
    await s.let(['land/land.json'], () => s.asked() === 2 + THE_COUNTRYS.length);
    expect(s.frame()).toEqual([]);
    // The first file in: the first body, and it is not whole in the frame it first draws in.
    await s.let(['land/' + FIRST.file], () => s.info().firstRead);
    // Its build is a slice a frame: a few frames more with nothing, never one frame that does the whole of it.
    let seen = s.frame(), building = 0;
    while (seen.length === 0 && building < 500) { seen = s.frame(); building += 1; }
    expect(building).toBeGreaterThan(5);
    expect(building).toBeLessThan(200);
    expect(seen.length).toBe(3);
    expect(s.info().first).toBe(true);
    expect(s.info().share).toBe(0);
    const small = s.info().triangles;
    const sunk = seen[0]!.y;
    expect(sunk).toBeLessThan(0);
    // It rises without a step back and is whole after its length; a rigid body, the same in every pass of a frame.
    let last = sunk;
    for (let i = 0; i < COME_BARS / BARS_A_FRAME + 1; i++) {
      seen = s.frame();
      expect(new Set(seen.map((one) => one.y)).size).toBe(1);
      expect(seen[0]!.y).toBeGreaterThanOrEqual(last);
      last = seen[0]!.y;
    }
    expect(last).toBe(0);
    expect(s.info().share).toBe(1);
    // The country's files in: each frame walks `shownSlices` of the reading and still shows the first body.
    await s.let(THE_COUNTRYS, () => s.info().read);
    let walked = 0;
    while (s.info().first && walked < 5000) { seen = s.frame(); walked += 1; }
    expect(walked).toBeGreaterThan(100);   // the reading from its files, the mesh and the pictures: 169 frames (Dec 6, 2026)
    expect(walked).toBeLessThan(400);
    // The frame that first shows the country's own body: in place (no second rise), more triangles, and no line yet.
    expect(s.info().ahead).toBe(true);
    expect(s.info().triangles).toBeGreaterThan(small * 2);
    expect(seen[0]!.y).toBe(0);
    expect(s.info().grow).toBe(0);
    expect(seen[2]!.linePx![1]).toBe(0);
    // Its lines grow in over the same length, to the settings' widths.
    let width = 0;
    for (let i = 0; i < COME_BARS / BARS_A_FRAME + 1; i++) { seen = s.frame(); expect(seen[2]!.linePx![1]).toBeGreaterThanOrEqual(width); width = seen[2]!.linePx![1]; }
    expect(seen[2]!.linePx).toEqual([TOP_PICTURE.linePx[0], TOP_PICTURE.linePx[1]]);
    expect(s.shares.every((share) => share >= 0 && share <= 1)).toBe(true);
    console.log(`COMES frames with nothing while the first body was built: ${building}; frames with the first body while the reading was walked and the country's own built: ${walked}; first body ${small} triangles, the country's own ${s.info().triangles}`);
  });

  it('live with no first body: nothing while the reading is walked, never a stopped frame, then the country\'s own rising', async () => {
    const s = stage(false, false);
    expect(s.frame()).toEqual([]);
    await s.let(['land/land.json', ...THE_COUNTRYS], () => s.info().read);
    let walked = 0;
    while (s.frame().length === 0 && walked < 5000) walked += 1;
    expect(walked).toBeGreaterThan(100);
    expect(s.info().first).toBe(false);
    expect(s.info().share).toBe(0);
    for (let i = 0; i < COME_BARS / BARS_A_FRAME + 1; i++) s.frame();
    expect(s.info().share).toBe(1);
    expect(s.info().grow).toBe(1);   // it was never the second body: its lines are there with it
  });

  it('a capture: the first body never shows, and the frame after the files are in is the country\'s own, whole, at once', async () => {
    const s = stage(true, true);
    expect(s.frame()).toEqual([]);
    await s.let(['land/land.json', 'land/' + FIRST.file], () => s.info().firstRead);
    expect(s.frame()).toEqual([]);
    await s.let(THE_COUNTRYS, () => s.info().read);
    const seen = s.frame();
    expect(seen.length).toBe(3);
    expect(s.info().first).toBe(false);
    expect(seen[0]!.y).toBe(0);
    expect(seen[2]!.linePx).toEqual([TOP_PICTURE.linePx[0], TOP_PICTURE.linePx[1]]);
    expect(s.shares).toEqual([0, 0, 1]);
  });
});
