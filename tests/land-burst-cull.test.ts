// THE BURST UNDER A CELL OFF THE FRAME (src/world/land/index.ts, the cells' loop; src/world/land/clouds.ts, `offFrame`;
// the lead's word of Dec 8, 2026, 6:34 PM MT): a cell whose box lies wholly off the frame is not drawn, and the burst
// under it lay on the frame's list all the same (iPhone's Map at rest: every speck of it drawn beyond the frame's
// side). The burst goes with its cell: where the cell's width about the burst's place lies wholly off the frame it is
// not drawn and not laid; a pass that hands no camera draws it as before.
// The glass is not drawn here: its dress and the towns' drawer are stood in for by ones that count.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PerspectiveCamera } from 'three';
import { describe, expect, it, vi } from 'vitest';

const made = vi.hoisted(() => ({ towns: 0, drawn: 0, laid: 0 }));
vi.mock('../src/world/glass/dress', () => ({
  GLASS_PASSES: ['glass-back', 'glass', 'glass-over'],
  GLASS_OVER_PASS: 'glass-over',
  dressGlass: () => ({ draw: () => true, arrival: () => undefined, rimTimes: () => undefined, milkLight: () => undefined, inner: () => undefined, warmBuffers: () => false, dispose: () => undefined }),
}));
vi.mock('../src/world/land/towns', async (real) => ({
  ...(await real<typeof import('../src/world/land/towns')>()),
  drawTowns: () => {
    made.towns += 1;
    return { specks: 0, towns: 0, triangles: 0, fill: () => { made.laid += 1; }, draw: () => { made.drawn += 1; }, warm: () => false, dispose: () => undefined };
  },
}));

import type { WorldObject } from '../src/core/frame';
import { landPart, type LandGiven } from '../src/world/land/index';
import { fields, rectangle, ROOT, testLay } from './land-shared';

type Door = { warmBuffers(renderer: unknown, layout: string, frame?: { objects: readonly WorldObject[] }): boolean | 'wait' | void };
// A camera 3 m back from the stage's middle, 40 degrees high and as wide as iPhone's frame is to its height: the frame
// is about 0.5 m to a side at the stage's middle (tests/land-cell-cull.test.ts).
const camera = new PerspectiveCamera(40, 1179 / 2556, 0.1, 100);
camera.position.set(0, 0.3, 3); camera.updateMatrixWorld();

describe('the burst under a cell off the frame', () => {
  it('is drawn and laid with its cell on the frame; not drawn and not laid with its cell wholly off it; drawn as before by a pass with no camera', async () => {
    const lay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
    const slab = { id: 'map.slab', part: 'map-slab', unit: 'map', at: { position: [0, 0.05, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [3, 0.04, 2], values: {} } as unknown as WorldObject;
    const cellAt = (x: number): WorldObject => ({ id: 'storm-cells.one', part: 'storm-cells', unit: 'map', at: { position: [x, 0.6, 0.1], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [0.63, 0.24, 0.315], values: {}, arrival: { way: 'form', share: 1, vapour: 1, glass: 1, opacity: 1, weatherBorn: true } }) as unknown as WorldObject;
    const given: LandGiven = {
      read: (path) => Promise.resolve(new Uint8Array(readFileSync(join(ROOT, 'public', path)))),
      fields: () => ({ grid: fields.grid, rectangle }), laying: () => ({ key: 'one', lay }), first: 'none',
      layingOf: () => ({ key: 'one', lay, fields: { grid: fields.grid, rectangle }, wallM: 0.07 }),
      underSun: () => ({ latDeg: 10, lonDeg: -100 }),
    };
    const drawer = landPart(given)({ renderer: null, config: { motion: { liveBeatSeconds: 1 } }, seed: 1 } as never);
    expect((drawer as unknown as Door).warmBuffers(null, 'none')).toBe('wait');
    await drawer.settled!();
    // The door with the frame named makes what lies under the cell, behind the cover.
    for (let calls = 0; (drawer as unknown as Door).warmBuffers(null, 'none', { objects: [slab, cellAt(0.2)] }) === true; calls++) if (calls > 20_000) throw new Error('the door never ended');
    /** What one frame with the cell at `x` draws and lays through the towns' drawers, seen by `seen`. */
    const show = (x: number, seen: object): { drawn: number; laid: number } => {
      const drawn = made.drawn, laid = made.laid;
      for (const name of ['glass-back', 'glass', 'glass-over']) drawer.draw({ name, objects: [slab], camera: seen, frame: { format: { capture: false, pixelRatio: 1, layout: 'none', tier: 'high' }, motionBars: 10, reducedMotion: false, objects: [slab, cellAt(x)] } } as never);
      return { drawn: made.drawn - drawn, laid: made.laid - laid };
    };
    const towns = made.towns;
    // On the frame: the land's towns and what lies under the cell (more than the towns alone).
    const on = show(0.2, camera);
    expect(on.drawn).toBeGreaterThan(1);
    // Wholly beyond the frame's side, right and left: the towns alone, and nothing laid at the new place.
    for (const x of [3, -3]) expect(show(x, camera)).toEqual({ drawn: 1, laid: 0 });
    // Reaching in at the frame's side (the cell's width about the burst's place crosses it): drawn.
    expect(show(0.7, camera).drawn).toBe(on.drawn);
    // A pass that hands no camera of the frame's draws it as before, far as it stands.
    expect(show(3, {}).drawn).toBe(on.drawn);
    // And nothing was made for any of it.
    expect(made.towns - towns).toBe(0);
  });
});
