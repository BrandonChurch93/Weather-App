// THE LAND IS NEVER BUILT SUNK (src/world/land/index.ts, `bodyFor`; kit/FAULTS.md 176): a body whose making begins in a
// frame that holds the slab under the water (the move from Now to the Map, where the slab rises) is built to the slab's
// top AT REST, the one the stage tells by the layout (`layingOf`), and is the same body as one made at rest. Where the
// stage tells no laying by the layout, or tells one that is not the frame's own, the top is the frame's slab's as before.
// The glass is not drawn here: its dress is stood in for by one that keeps what it was given.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

const made = vi.hoisted(() => ({ bodies: [] as { slabM: number; highest: number; lowest: number; sum: number; count: number }[] }));
vi.mock('../src/world/glass/dress', () => ({
  GLASS_PASSES: ['a', 'b', 'c'],
  dressGlass: (_renderer: unknown, mesh: { positions: Float32Array }, options: { slabM: number }) => {
    let highest = -Infinity, lowest = Infinity, sum = 0;
    for (let i = 1; i < mesh.positions.length; i += 3) { const y = mesh.positions[i]!; highest = Math.max(highest, y); lowest = Math.min(lowest, y); sum += y; }
    made.bodies.push({ slabM: options.slabM, highest, lowest, sum, count: mesh.positions.length / 3 });
    return { draw: (pass: { seen: number[] }) => { pass.seen.push(1); return true; }, warmBuffers: () => false, dispose: () => undefined };
  },
}));

import { landPart, type LandGiven } from '../src/world/land/index';
import { fields, rectangle, ROOT, testLay } from './land-shared';

const lay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
/** The slab at rest, and the same slab as the first frame of its rise holds it: under the water. */
const REST = { at: { position: [0, 0.05, 0], scale: [1, 1, 1] }, box: [3, 0.04, 2] };
const SUNK = { at: { position: [0, -0.4, 0], scale: [1, 1, 1] }, box: [3, 0.04, 2] };
const REST_TOP_M = REST.at.position[1]! + REST.box[1]! / 2;
const SUNK_TOP_M = SUNK.at.position[1]! + SUNK.box[1]! / 2;
const read = (path: string) => Promise.resolve(new Uint8Array(readFileSync(join(ROOT, 'public', path))));
type Door = { warmBuffers(renderer: unknown, layout: string): boolean | 'wait' | void };

/**
 * A drawer whose ground is read ahead (the door, told no laying yet, makes no body), then live frames that hold `slab`
 * until the country's own body is drawn. What the dress was given for that body's top, and the frames it took.
 */
async function builtOn(slab: object, told: LandGiven['layingOf'] | null): Promise<{ body: (typeof made.bodies)[number]; frames: number }> {
  let ready = false;
  const given: LandGiven = {
    read, fields: () => ({ grid: fields.grid, rectangle }), laying: () => ({ key: 'one', lay }), first: 'none',
    ...(told ? { layingOf: (layout) => (ready ? told(layout) : null) } : {}),
  };
  const drawer = landPart(given)({ renderer: null } as never);
  const more = (): boolean => { const answer = (drawer as unknown as Door).warmBuffers(null, 'desktop'); return answer === true || answer === 'wait'; };
  for (let calls = 0; more(); calls += 1) {
    if (calls === 0) await drawer.settled!();
    if (calls > 20_000) throw new Error('the door never ended');
  }
  expect((drawer.info!() as { ahead: boolean }).ahead).toBe(true);
  ready = true;
  const from = made.bodies.length;
  let frames = 0;
  for (; frames < 5000; frames += 1) {
    const seen: number[] = [];
    for (const name of ['a', 'b', 'c']) drawer.draw({ name, objects: [slab], frame: { format: { capture: false, pixelRatio: 1, layout: 'desktop', tier: 'high' }, motionBars: 10 + frames * 0.05 }, seen } as never);
    if (seen.length > 0) break;
  }
  // The body's two dresses, the top's first.
  expect(made.bodies.length - from).toBe(2);
  drawer.dispose();
  return { body: made.bodies[from]!, frames };
}

/** The body made at rest with no laying told by the layout: made once for both cases. */
let atRest: ReturnType<typeof builtOn> | null = null;
const restBody = () => (atRest ??= builtOn(REST, null));

describe('the land is never built sunk (fault 176)', () => {
  it('a body whose making begins on a frame with the slab under the sea has its top at the rest\'s height, and is the body made at rest', async () => {
    const tells: LandGiven['layingOf'] = () => ({ key: 'one', lay, fields: { grid: fields.grid, rectangle }, wallM: REST_TOP_M });
    const rest = await restBody();
    const sunk = await builtOn(SUNK, tells);
    // The making took more than one frame: it began while the slab was under the water.
    expect(sunk.frames).toBeGreaterThan(1);
    expect(SUNK_TOP_M).toBeLessThan(0);
    // The top the body was built to: the rest's, not the frame's.
    expect(sunk.body.slabM).toBeCloseTo(rest.body.slabM, 12);
    expect(sunk.body.slabM - rest.body.slabM + REST_TOP_M).toBeCloseTo(REST_TOP_M, 12);
    // The same body, vertex for vertex in height: its highest point stands over the water, as the rest's does.
    expect(sunk.body.count).toBe(rest.body.count);
    expect(sunk.body.highest).toBe(rest.body.highest);
    expect(sunk.body.lowest).toBe(rest.body.lowest);
    expect(sunk.body.sum).toBe(rest.body.sum);
    expect(sunk.body.highest).toBeGreaterThan(REST_TOP_M);
    console.log(`SUNK: frames until the body ${sunk.frames} (at rest ${rest.frames}); top built to ${(sunk.body.slabM - rest.body.slabM + REST_TOP_M).toFixed(3)} m with the slab's top in the frame at ${SUNK_TOP_M.toFixed(3)} m; highest point ${sunk.body.highest.toFixed(4)} m`);
  }, 120_000);

  it('where the stage tells no laying by the layout, or one that is not the frame\'s own, the top is the frame\'s slab\'s', async () => {
    const rest = await restBody();
    const none = await builtOn(SUNK, null);
    expect(rest.body.slabM - none.body.slabM).toBeCloseTo(REST_TOP_M - SUNK_TOP_M, 9);
    const other = await builtOn(SUNK, () => ({ key: 'another', lay, fields: { grid: fields.grid, rectangle }, wallM: REST_TOP_M }));
    expect(other.body.slabM).toBeCloseTo(none.body.slabM, 12);
  }, 180_000);
});
