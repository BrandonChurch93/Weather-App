// A BODY THAT RIDES THE SEA BY ITS ARRIVAL (src/world/stage/ride.ts): the Map's slab and everything of the Places unit go
// under the sea and come out of it as rigid wholes by the share the mover gives them, where their drawers draw no forming.
// Before it, Map to Places cut in one frame at the half (frame 67 to 68: 23.12 of 255 against about 3.5 beside it).
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { ridesTheSea, seaDepthM, seaRideM, seaRidden, seaShare } from '../src/world/stage/ride';
import { SEA_RIDE } from '../src/world/stage/settings';

const body = (unit: string, part: string, y: number, tall: number, arrival?: Partial<NonNullable<WorldObject['arrival']>>): WorldObject => ({
  id: `${unit}.${part}.${y}`, unit, part, at: { position: [1, y, 2], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [0.1, tall, 0.1], values: {},
  ...(arrival ? { arrival: { way: 'form', share: 0.5, vapour: 0, glass: 0, opacity: 1, weatherBorn: false, ...arrival } } : {}),
} as unknown as WorldObject);
const frameOf = (objects: WorldObject[]) => ({ objects });

describe('the ride by the arrival', () => {
  it('a body at rest, a faded one and a lifted one do not ride', () => {
    const rest = body('places', 'domes', 0.1, 0.2), faded = body('places', 'domes', 0.1, 0.2, { opacity: 0.5 }), slab = body('map', 'map-slab', 0.01, 0.02);
    for (const one of [rest, faded, slab]) {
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
  it('a leaving slab is whole at share 0 and wholly under the sea at share 1, lower in every step between', () => {
    let before = 1;
    for (let k = 0; k <= 20; k++) {
      const slab = body('map', SEA_RIDE.slabPart, 0.01, 0.02, { way: 'unform', share: k / 20 }), down = seaRideM(slab, frameOf([slab]));
      if (k === 0) expect(down).toBe(0);
      else expect(down).toBeLessThan(before);
      before = down;
      if (k === 20) { expect(down).toBeCloseTo(-(0.02 + SEA_RIDE.underM) * SEA_RIDE.slabDeepShare, 9); expect(0.01 + 0.02 / 2 + down).toBeLessThanOrEqual(-SEA_RIDE.underM); }
    }
  });
  it('no step of the way is a jump: 120 frames of a leaving slab, the most one frame moves is under a fortieth of the way', () => {
    const depth = (0.02 + SEA_RIDE.underM) * SEA_RIDE.slabDeepShare;
    let most = 0, last = 0;
    for (let k = 0; k <= 120; k++) {
      const slab = body('map', SEA_RIDE.slabPart, 0.01, 0.02, { way: 'unform', share: k / 120 }), down = seaRideM(slab, frameOf([slab]));
      most = Math.max(most, Math.abs(down - last)); last = down;
    }
    expect(most).toBeLessThan(depth / 40);
  });
  it('the Places unit rides as one group: jar, plate and what stands inside keep their places to each other', () => {
    const arrival = { way: 'form' as const, share: 0.3 };
    const plate = body('places', 'dome-plates', 0.005, 0.01, arrival), jar = body('places', 'domes', 0.11, 0.2, arrival), inside = body('places', 'dome-weather', 0.08, 0.1, arrival);
    const frame = frameOf([plate, jar, inside, body('now', 'sky', 5, 1)]);
    const downs = [plate, jar, inside].map((one) => seaRideM(one, frame));
    expect(downs[0]).toBeLessThan(0);
    expect(downs[1]).toBe(downs[0]);
    expect(downs[2]).toBe(downs[0]);
    expect(seaDepthM(jar, frame)).toBeCloseTo((0.11 + 0.1 + SEA_RIDE.underM) * SEA_RIDE.groupDeepShare, 9);
    expect(downs[0]).toBeCloseTo(-(1 - seaShare(jar, frame)) * seaDepthM(jar, frame), 9);
    const moved = seaRidden(jar, frame);
    expect(moved.at.position[0]).toBe(1);
    expect(moved.at.position[2]).toBe(2);
    expect(moved.at.position[1]).toBeCloseTo(0.11 + downs[1], 9);
    expect(moved.arrival).toBe(jar.arrival);
  });
  it('an arriving body is wholly under at share 0 and at its place at share 1', () => {
    const under = body('places', 'domes', 0.11, 0.2, { way: 'form', share: 0 }), there = body('places', 'domes', 0.11, 0.2, { way: 'form', share: 1 });
    expect(0.11 + 0.1 + seaRideM(under, frameOf([under]))).toBeLessThanOrEqual(-SEA_RIDE.underM);
    expect(seaRideM(there, frameOf([there]))).toBe(0);
  });
  it('the Storm unit rides as a group too: its slab and its tower keep their places to each other', () => {
    expect(SEA_RIDE.groupUnits).toEqual(['places', 'storm']);
    const slab = body('storm', 'storm-slab', 0.01, 0.02, { way: 'form', share: 0.25 }), tower = body('storm', 'storm-sculpture', 0.2, 0.3, { way: 'form', share: 0.25 });
    const frame = frameOf([slab, tower]);
    expect(ridesTheSea(slab, frame)).toBe(true);
    expect(seaRideM(slab, frame)).toBeLessThan(0);
    expect(seaRideM(slab, frame)).toBeCloseTo(seaRideM(tower, frame), 9);
    // The Map's slab still rides in a frame with none of the Storm's in it (the first half of Map to Storm).
    const land = body('map', SEA_RIDE.slabPart, 0.01, 0.02, { way: 'unform', share: 0.5 });
    expect(ridesTheSea(land, frameOf([land]))).toBe(true);
  });
});
