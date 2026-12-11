// THE DOOR OF THE MAP'S CLOUDS AND OF A CELL'S BURST (src/world/land/clouds.ts and index.ts, `warmBuffers`; the world's
// seam, src/world/index.ts, which names the frame a part is warmed for; kit/03-METHOD.md part 16; the lead's word of
// Dec 7, 2026, 5:31 AM MT): each cloud and each cell of the named frame is made whole behind the cover, and so is the
// burst under each cell, so the frame that first shows one makes nothing.
// The glass is not drawn here: its dress and the towns' drawer are stood in for by ones that count.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

const made = vi.hoisted(() => ({ dresses: 0, programs: 0, towns: 0, townsWarmed: 0, townsDrawn: 0, townsLaid: 0, scenes: 0 }));
vi.mock('../src/world/glass/dress', () => ({
  GLASS_PASSES: ['glass-back', 'glass', 'glass-over'],
  GLASS_OVER_PASS: 'glass-over',
  dressGlass: () => {
    made.dresses += 1;
    // The dress's door as the glass has it: one program a call, three to a dress, true while one is left.
    let met = 0;
    const warmBuffers = (): boolean => { if (met >= 3) return false; met += 1; made.programs += 1; return met < 3; };
    return { draw: () => true, arrival: () => undefined, rimTimes: () => undefined, milkLight: () => undefined, inner: () => undefined, warmBuffers, dispose: () => undefined };
  },
}));
vi.mock('../src/world/land/towns', async (real) => ({
  ...(await real<typeof import('../src/world/land/towns')>()),
  drawTowns: () => {
    made.towns += 1;
    let warmed = false;
    return { specks: 0, towns: 0, triangles: 0, fill: () => { made.townsLaid += 1; }, draw: () => { made.townsDrawn += 1; }, warm: () => { if (warmed) return false; warmed = true; made.townsWarmed += 1; return true; }, dispose: () => undefined };
  },
}));

import type { WorldObject } from '../src/core/frame';
import { mapCloudPart } from '../src/world/land/clouds';
import { landPart, type LandGiven } from '../src/world/land/index';
import { fields, rectangle, ROOT, testLay } from './land-shared';

type Door = { warmBuffers(renderer: unknown, layout: string, frame?: { objects: readonly WorldObject[] }): boolean | 'wait' | void };
const body = (part: string, x: number, widthM: number, heightM: number): WorldObject => ({ id: `${part}.${x}`, part, unit: 'map', at: { position: [x, 0.6, 0.1], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [widthM, heightM, widthM / 2], values: {} }) as WorldObject;
/** The door called with a frame until it says no more: the calls it took. */
const through = (drawer: object, frame?: { objects: readonly WorldObject[] }): number => {
  for (let calls = 1; ; calls++) {
    if ((drawer as Door).warmBuffers(null, 'none', frame) !== true) return calls;
    if (calls > 20_000) throw new Error('the door never ended');
  }
};

describe('the door of the Map\'s clouds', () => {
  it('each body of the named frame is made whole, one program a call; the frame that first shows it makes nothing; a frame not named makes nothing', () => {
    for (const kind of ['cloud', 'cell'] as const) {
      const part = kind === 'cell' ? 'storm-cells' : 'map-clouds', other = kind === 'cell' ? 'map-clouds' : 'storm-cells';
      // A renderer that counts the scenes drawn through it (the cell's bolt is the world's own channel, drawn as a scene).
      const renderer = { getRenderTarget: () => null, setRenderTarget: () => undefined, getDrawingBufferSize: <T>(into: T): T => into, render: () => { made.scenes += 1; } };
      const drawer = mapCloudPart(kind)({ renderer, config: { motion: { liveBeatSeconds: 1 } }, seed: 1 } as never);
      const kept = (): number => (drawer.info!() as { kept: number }).kept;
      const dresses = made.dresses, programs = made.programs, scenes = made.scenes;
      // No frame named, and a frame with none of the kind's bodies: nothing is made and the door says no more.
      expect(through(drawer)).toBe(1);
      expect(through(drawer, { objects: [body(other, 0, 0.6, 0.36), body('map-slab', 0, 3, 0.04)] })).toBe(1);
      expect(made.dresses - dresses).toBe(0);
      // Two bodies of one size and one of another: two bodies made, three programs each, a call a program.
      const objects = [body(part, -1, 0.6, 0.36), body(part, 1, 0.6, 0.36), body(part, 0, 0.9, 0.4), body(other, 0, 0.5, 0.3)];
      // A cell's bolt after them, in one call more: its scene drawn once where nothing is seen.
      expect(through(drawer, { objects })).toBe(kind === 'cell' ? 6 : 5);
      expect(made.dresses - dresses).toBe(2);
      expect(made.programs - programs).toBe(6);
      expect(made.scenes - scenes).toBe(kind === 'cell' ? 1 : 0);
      expect(kept()).toBe(2);
      // Called again it does nothing; and the frame that draws them makes nothing.
      expect(through(drawer, { objects })).toBe(1);
      expect(made.scenes - scenes).toBe(kind === 'cell' ? 1 : 0);
      for (const name of drawer.passes!) drawer.draw({ name, objects: objects.slice(0, 3), frame: { motionBars: 0, reducedMotion: false } } as never);
      expect(made.dresses - dresses).toBe(2);
      expect(made.programs - programs).toBe(6);
      expect(kept()).toBe(2);
    }
  });
});

describe('the door of a cell\'s burst', () => {
  it('the land\'s door, called with the frame it names, makes the burst under each cell of that frame; the frame that first shows the cell makes none', async () => {
    const lay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
    const slab = { id: 'map.slab', part: 'map-slab', unit: 'map', at: { position: [0, 0.05, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [3, 0.04, 2], values: {} } as unknown as WorldObject;
    const cell = { ...body('storm-cells', 0.2, 0.63, 0.24), arrival: { way: 'form', share: 1, vapour: 1, glass: 1, opacity: 1, weatherBorn: true } } as WorldObject;
    const given: LandGiven = {
      read: (path) => Promise.resolve(new Uint8Array(readFileSync(join(ROOT, 'public', path)))),
      fields: () => ({ grid: fields.grid, rectangle }), laying: () => ({ key: 'one', lay }), first: 'none',
      layingOf: () => ({ key: 'one', lay, fields: { grid: fields.grid, rectangle }, wallM: 0.07 }),
      underSun: () => ({ latDeg: 10, lonDeg: -100 }),
    };
    const drawer = landPart(given)({ renderer: null, config: { motion: { liveBeatSeconds: 1 } }, seed: 1 } as never);
    // The files, then the door with no frame named: the land and its towns, and no burst.
    expect((drawer as unknown as Door).warmBuffers(null, 'none')).toBe('wait');
    await drawer.settled!();
    const before = made.towns, warmedBefore = made.townsWarmed;
    through(drawer);
    // The body's towns and the towns' holder of one speck (src/world/land/door.ts, HOLDER), each met once.
    expect(made.towns - before).toBe(2);
    expect(made.townsWarmed - warmedBefore).toBe(2);
    // The same door with the frame named: the one cell's burst and the rain's band through it (the rain's field,
    // tests/rain-field.test.ts), each made and warmed in one call more.
    const frame = { objects: [slab, cell] };
    expect(through(drawer, frame)).toBe(3);
    expect(made.towns - before).toBe(4);
    expect(made.townsWarmed - warmedBefore).toBe(4);
    expect(through(drawer, frame)).toBe(1);
    // The first frame that shows the cell draws the towns, the burst and the band, and makes nothing.
    const drawnBefore = made.townsDrawn;
    for (const name of ['glass-back', 'glass', 'glass-over']) drawer.draw({ name, objects: [slab], camera: {}, frame: { format: { capture: false, pixelRatio: 1, layout: 'none', tier: 'high' }, motionBars: 10, reducedMotion: false, objects: frame.objects } } as never);
    expect(made.townsDrawn - drawnBefore).toBe(3);
    expect(made.towns - before).toBe(4);
    expect(made.townsWarmed - warmedBefore).toBe(4);
    // The cell moved (a move between layouts moves it every frame): its one burst is laid again, none is made; where it
    // stands still the burst is not laid (the band is, once: it waits for the first frame at rest); back at the place it
    // left the burst is laid again (the band lies there already), and still none is made.
    const laid = made.townsLaid;
    const show = (x: number): void => {
      const objects = [slab, { ...cell, at: { ...cell.at, position: [x, 0.6, 0.1] } } as WorldObject];
      for (const name of ['glass-back', 'glass', 'glass-over']) drawer.draw({ name, objects: [slab], camera: {}, frame: { format: { capture: false, pixelRatio: 1, layout: 'none', tier: 'high' }, motionBars: 10, reducedMotion: false, objects } } as never);
    };
    show(0.2);
    expect(made.townsLaid - laid).toBe(0);
    show(0.3);
    expect(made.townsLaid - laid).toBe(1);
    show(0.3);
    expect(made.townsLaid - laid).toBe(2);
    show(0.2);
    expect(made.townsLaid - laid).toBe(3);
    expect(made.towns - before).toBe(4);
    expect(made.townsWarmed - warmedBefore).toBe(4);
  }, 120_000);
});
