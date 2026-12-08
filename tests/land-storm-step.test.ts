// THE STORM'S SLAB AT A STEP OF SIZE (src/world/land/storm.ts; the lead's ruling of Dec 8, 2026, 2:34 AM MT: the rise,
// not the cross; kit/spec/MOTION.md 12.12, "Rigid glass keeps its size"; 2.4: glass moves only as a whole). While the
// stage moves its slab from one layout's lie to the next, the box is another in every frame. Held here:
//   - a box in a move begins no body of its own: the one body made is the arriving layout's, for its box AT REST, and
//     it is made while the slab moves, in no more frames than a slab at rest takes;
//   - the body kept from the layout before is carried with the frame's slab, rigid (its place and its turn, its own
//     size), until the arriving one stands; that one then rises out of the water as the kept one sinks, and the kept
//     one is let go when the rise is over.
// The glass is not drawn here: its dress is stood in for by one that writes down where it was drawn.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

/** A draw of a dress: which dress (the order it was made in), and where its body's middle was put (x, y, z) and turned (degrees about the upright). */
type Drawn = { dress: number; at: number[]; turnDeg: number };
const made = vi.hoisted(() => ({ dresses: 0, gone: [] as number[] }));
vi.mock('../src/world/land/valleys', async (real) => ({
  ...(await real<typeof import('../src/world/land/valleys')>()),
  drawValleys: () => ({ pieces: 0, triangles: 0, draw: () => undefined, warm: () => false, dispose: () => undefined }),
}));
vi.mock('../src/world/glass/dress', () => ({
  GLASS_PASSES: ['a', 'b', 'c'],
  dressGlass: () => {
    const dress = (made.dresses += 1);
    return {
      draw: (pass: { seen: Drawn[] }, model: { elements: number[] }) => {
        const e = model.elements;
        pass.seen.push({ dress, at: [e[12]!, e[13]!, e[14]!], turnDeg: (Math.atan2(e[8]!, e[0]!) * 180) / Math.PI });
        return true;
      },
      warmBuffers: () => false,
      dispose: () => { made.gone.push(dress); },
    };
  },
}));

import { landGrid } from '../src/world/land/index';
import { grownLay, layStretch } from '../src/world/land/piece';
import { pieceBoxOf, stormSlabPart, type StormSlabGiven } from '../src/world/land/storm';
import { CITIES, fields, rectangle, ROOT, testLay } from './land-shared';

const lay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
const at = landGrid(fields.grid, CITIES.atlanta.latitude, CITIES.atlanta.longitude);
const grown = grownLay(lay, at, 0.48 / (50000 * 0.3048) / (layStretch(lay, rectangle) / fields.grid.cellMetres), [0, 0]);
type Slab = { at: { position: number[]; scale: number[]; rotation: number[] }; box: number[] };
/** The slab at rest on a layout: one box, the layout's own lie (its place and its turn). */
const REST: Record<string, Slab> = {
  iphone: { at: { position: [0, 0.015, -0.9], scale: [1, 1, 1], rotation: [0, -3.6, 0] }, box: [7.2, 0.03, 3.4] },
  ipad: { at: { position: [0.4, 0.015, -1.5], scale: [1, 1, 1], rotation: [0, 2.4, 0] }, box: [7.2, 0.03, 3.4] },
};
/** The slab `share` of the way from iPhone's lie to iPad's. */
const moving = (share: number): Slab => {
  const a = REST.iphone!, b = REST.ipad!, mix = (from: number[], to: number[]): number[] => from.map((one, i) => one + (to[i]! - one) * share);
  return { at: { position: mix(a.at.position, b.at.position), scale: [1, 1, 1], rotation: mix(a.at.rotation, b.at.rotation) }, box: a.box };
};
const COME_BARS = 2, BARS_A_FRAME = 0.05;

function stage() {
  const given: StormSlabGiven = {
    read: (path) => Promise.resolve(new Uint8Array(readFileSync(join(ROOT, 'public', path)))),
    fields: () => ({ grid: fields.grid, rectangle }),
    laying: (frame) => ({ key: frame.format.layout, lay: grown }),
    layingOf: (layout) => ({ key: layout, lay: grown, fields: { grid: fields.grid, rectangle }, box: pieceBoxOf(REST[layout] as never), wallM: 0.03 }),
    comeBars: COME_BARS,
  };
  const drawer = stormSlabPart(given)({ renderer: null } as never);
  let frames = 0;
  /** One frame of the three passes: every draw of a dress in it. */
  const frame = (layout: string, slab: Slab, capture = false): Drawn[] => {
    const seen: Drawn[] = [];
    const of = { format: { capture, pixelRatio: 1, layout, tier: 'high' }, motionBars: 10 + frames * BARS_A_FRAME };
    frames += 1;
    for (const name of ['a', 'b', 'c']) drawer.draw({ name, objects: [slab], frame: of, seen, camera: null } as never);
    return seen;
  };
  /** iPhone's body whole, as a capture makes it: asked, read, made. */
  const first = async (): Promise<void> => {
    frame('iphone', REST.iphone!, true);
    await drawer.settled!();
    expect(frame('iphone', REST.iphone!, true).length).toBe(3);
  };
  return { drawer, frame, first, share: () => (drawer.info!() as { share: number }).share };
}

describe('the Storm\'s slab at a step of size', () => {
  it('a box in a move begins no body of its own: the arriving layout\'s one body, for its box at rest, is made while the slab moves, in no more frames than at rest', async () => {
    // AT REST: the live frames a body takes on iPad, from nothing.
    const still = stage();
    still.frame('ipad', REST.ipad!);
    await still.drawer.settled!();
    let atRest = 0;
    while (still.frame('ipad', REST.ipad!).length === 0 && atRest < 4000) atRest += 1;
    expect(atRest).toBeGreaterThan(2);
    expect(atRest).toBeLessThan(4000);
    // IN A MOVE: iPhone's body stands; the layout steps to iPad and the slab moves, another box in every frame.
    const step = stage();
    await step.first();
    const before = made.dresses;
    for (let n = 0; n <= atRest; n += 1) step.frame('ipad', moving((n + 1) / (atRest + 2)));
    // The arriving body stood while the slab still moved: one body (its two dresses), not one begun again a frame.
    expect(made.dresses - before).toBe(2);
    // It is the body of iPad's box at rest: the frame at rest makes nothing more, and the door finds its body made.
    step.frame('ipad', REST.ipad!);
    expect(made.dresses - before).toBe(2);
    expect((step.drawer as unknown as { warmBuffers(renderer: null, layout: string): unknown }).warmBuffers(null, 'ipad')).toBe(false);
    expect(made.dresses - before).toBe(2);
  }, 120_000);

  it('the body kept from the layout before is carried with the frame\'s slab, rigid, until the arriving one stands; that one rises as the kept one sinks, and the kept one is then let go', async () => {
    const step = stage();
    await step.first();
    const kept = [made.dresses - 1, made.dresses], let0 = made.gone.length;
    // The first frame of the move: the kept body alone, whole, at the frame's slab (its middle and its turn), not where it was made.
    const slab = moving(0.25), box = pieceBoxOf(slab as never);
    const seen = step.frame('ipad', slab);
    expect(seen.length).toBe(3);
    for (const one of seen) {
      expect(kept).toContain(one.dress);
      expect(one.at[0]).toBeCloseTo(box.centre[0], 9);
      expect(one.at[1]).toBe(0);
      expect(one.at[2]).toBeCloseTo(box.centre[1], 9);
      expect(one.turnDeg).toBeCloseTo(box.turnDeg - REST.iphone!.at.rotation[1]!, 6);
    }
    // Frames at iPad's rest until the arriving body stands: in its first frame it is wholly under the water and the kept one is whole.
    let drawn = seen, frames = 0;
    while (drawn.length === 3 && frames < 4000) { drawn = step.frame('ipad', REST.ipad!); frames += 1; }
    expect(drawn.length).toBe(6);
    expect(step.share()).toBe(0);
    const old = drawn.filter((one) => kept.includes(one.dress)), arriving = drawn.filter((one) => !kept.includes(one.dress));
    expect([old.length, arriving.length]).toEqual([3, 3]);
    expect(old.every((one) => one.at[1] === 0)).toBe(true);
    expect(arriving.every((one) => one.at[1]! < 0)).toBe(true);
    expect(made.gone.length).toBe(let0);
    // Half way: both in the frame, the arriving one higher than it was, the kept one under its place; both at the frame's slab.
    for (let n = 1; n < COME_BARS / BARS_A_FRAME / 2; n += 1) drawn = step.frame('ipad', REST.ipad!);
    expect(drawn.length).toBe(6);
    expect(drawn.filter((one) => kept.includes(one.dress)).every((one) => one.at[1]! < 0)).toBe(true);
    expect(drawn.filter((one) => !kept.includes(one.dress)).every((one) => one.at[1]! < 0 && one.at[1]! > arriving[0]!.at[1]! && one.turnDeg === 0)).toBe(true);
    expect(drawn.every((one) => one.at[0] === REST.ipad!.at.position[0] && one.at[2] === REST.ipad!.at.position[2])).toBe(true);
    // The rise over: the arriving body alone, in its place, and the kept one's two dresses let go.
    for (let n = 0; n <= COME_BARS / BARS_A_FRAME / 2; n += 1) drawn = step.frame('ipad', REST.ipad!);
    expect(step.share()).toBe(1);
    expect(drawn.length).toBe(3);
    expect(drawn.every((one) => !kept.includes(one.dress) && one.at[1] === 0)).toBe(true);
    expect(made.gone.slice(let0).sort()).toEqual(kept);
  }, 120_000);
});
