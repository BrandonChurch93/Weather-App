// A BODY THAT RIDES THE SEA BY ITS ARRIVAL (src/world/stage/ride.ts): the Map's slab goes under the sea and comes out of it
// as a rigid whole by the share the mover gives it, where the land's drawer draws no forming. Before it, Map to Places cut
// in one frame at the half (frame 67 to 68: 23.12 of 255 against about 3.5 beside it). THE SECOND FORM (the lead's fault
// rows of Dec 11, 2026, 5:48 PM MT): the slab starts down by its top and its highest ground and no more, by `settle`, so
// its last peak goes under in the last frames of the leaving; the jars ride no more (they form at their seats).
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { OVER_BOX_KEY } from '../src/motion/settings';
import { ridesTheSea, seaDepthM, seaRideM, seaRidden, seaShare } from '../src/world/stage/ride';
import { SEA_RIDE } from '../src/world/stage/settings';

const HIGH_M = 0.04;
const body = (unit: string, part: string, y: number, tall: number, arrival?: Partial<NonNullable<WorldObject['arrival']>>): WorldObject => ({
  id: `${unit}.${part}.${y}`, unit, part, at: { position: [1, y, 2], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [0.1, tall, 0.1], values: part === SEA_RIDE.slabPart ? { [OVER_BOX_KEY]: HIGH_M } : {},
  ...(arrival ? { arrival: { way: 'form', share: 0.5, vapour: 0, glass: 0, opacity: 1, weatherBorn: false, ...arrival } } : {}),
} as unknown as WorldObject);
const frameOf = (objects: WorldObject[]) => ({ objects });
// The slab of these lines: its box's top 0.02 m over the sea, its highest ground `HIGH_M` over that.
const PEAK_M = 0.02 + HIGH_M;

describe('the ride by the arrival', () => {
  it('a body at rest and a faded one do not ride; nothing of the Places unit rides', () => {
    const rest = body('map', SEA_RIDE.slabPart, 0.01, 0.02), faded = body('map', SEA_RIDE.slabPart, 0.01, 0.02, { opacity: 0.5 });
    const jar = body('places', 'domes', 0.1, 0.2, { way: 'form', share: 0.3 }), plate = body('places', 'dome-plates', 0.005, 0.01, { way: 'unform', share: 0.3 });
    for (const one of [rest, faded, jar, plate]) {
      expect(ridesTheSea(one, frameOf([one]))).toBe(false);
      expect(seaRidden(one, frameOf([one]))).toBe(one);
    }
  });
  it('only the slab of the Map unit rides; never in a frame that holds the Storm slab', () => {
    const slab = body('map', SEA_RIDE.slabPart, 0.01, 0.02, { way: 'unform', share: 0.5 }), cloud = body('map', 'map-clouds', 0.1, 0.05, { way: 'unform', share: 0.5 });
    expect(ridesTheSea(slab, frameOf([slab, cloud]))).toBe(true);
    expect(ridesTheSea(cloud, frameOf([slab, cloud]))).toBe(false);
    expect(ridesTheSea(slab, frameOf([slab, body('storm', SEA_RIDE.notWithPart, 0, 0.02)]))).toBe(false);
  });
  it('the slab starts down by its top, its highest ground and `underM`, and no more', () => {
    expect(seaDepthM(body('map', SEA_RIDE.slabPart, 0.01, 0.02))).toBeCloseTo(PEAK_M + SEA_RIDE.underM, 12);
    expect(seaDepthM(body('places', 'domes', 0.01, 0.02))).toBeCloseTo(0.02 + SEA_RIDE.underM, 12);
  });
  it('a leaving slab is whole at share 0 and its last peak is under the sea at share 1, lower in every step between', () => {
    let before = 1;
    for (let k = 0; k <= 20; k++) {
      const slab = body('map', SEA_RIDE.slabPart, 0.01, 0.02, { way: 'unform', share: k / 20 }), down = seaRideM(slab, frameOf([slab]));
      if (k === 0) expect(down).toBe(0);
      else expect(down).toBeLessThan(before);
      before = down;
      if (k === 20) expect(PEAK_M + down).toBeCloseTo(-SEA_RIDE.underM, 12);
    }
  });
  it('the last peak stands out of the sea until the last twentieth of the leaving (fault row 2: no 16 frames of bare sea before the half)', () => {
    const at = (share: number) => { const slab = body('map', SEA_RIDE.slabPart, 0.01, 0.02, { way: 'unform', share }); return PEAK_M + seaRideM(slab, frameOf([slab])); };
    expect(at(0.95)).toBeGreaterThan(0);
    expect(at(1)).toBeLessThan(0);
  });
  it('the way is the kit\'s `settle`: an arriving slab has three quarters of its way behind it at the half', () => {
    const slab = body('map', SEA_RIDE.slabPart, 0.01, 0.02, { way: 'form', share: 0.5 });
    expect(seaShare(slab, frameOf([slab]))).toBeCloseTo(0.75, 12);
  });
  it('no step of the way is a jump: 120 frames of a leaving slab, the most one frame moves is under a fiftieth of the way', () => {
    const slab0 = body('map', SEA_RIDE.slabPart, 0.01, 0.02), depth = seaDepthM(slab0);
    let most = 0, last = 0;
    for (let k = 0; k <= 120; k++) {
      const slab = body('map', SEA_RIDE.slabPart, 0.01, 0.02, { way: 'unform', share: k / 120 }), down = seaRideM(slab, frameOf([slab]));
      most = Math.max(most, Math.abs(down - last)); last = down;
    }
    expect(most).toBeLessThan(depth / 50);
  });
  it('an arriving slab is wholly under at share 0 and at its place at share 1; only its height changes', () => {
    const under = body('map', SEA_RIDE.slabPart, 0.01, 0.02, { way: 'form', share: 0 }), there = body('map', SEA_RIDE.slabPart, 0.01, 0.02, { way: 'form', share: 1 });
    expect(PEAK_M + seaRideM(under, frameOf([under]))).toBeLessThanOrEqual(-SEA_RIDE.underM + 1e-12);
    expect(seaRideM(there, frameOf([there]))).toBe(0);
    const moved = seaRidden(under, frameOf([under]));
    expect(moved.at.position[0]).toBe(1);
    expect(moved.at.position[2]).toBe(2);
    expect(moved.arrival).toBe(under.arrival);
  });
});
