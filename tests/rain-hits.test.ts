// The hits of the rain: one pure function that the crowns and the water's rings both read (the lead's ruling D88).
import { describe, expect, it } from 'vitest';
import { landings, sinceLandS } from '../src/world/weather/hits';
import { slotInUse, type Slot } from '../src/world/weather/slots';

const slots: Slot[] = [
  { birth: 0.1, x: 0.05, z: 0.02, sizeMm: 1.2, beadY: 0.23, fallShownS: 0.433 },
  { birth: 0.95, x: -0.1, z: -0.03, sizeMm: 3, beadY: 0.2, fallShownS: 0.404 },
];
const setup = { loopS: 8, lean: [0.88, 2.7] as const, g: 9.81, hangShownS: 0.6 };

describe('the hits of the rain', () => {
  it('is pure: the same slots and the same wind give the same hits', () => {
    expect(landings(slots, setup)).toEqual(landings(slots, setup));
  });

  it('lands each drop after its hang and its fall, inside the loop', () => {
    const hits = landings(slots, setup);
    expect(hits[0].landS).toBeCloseTo(0.1 * 8 + 0.6 + 0.433, 6);
    expect(hits[1].landS).toBeCloseTo((0.95 * 8 + 0.6 + 0.404) % 8, 6);
    for (const hit of hits) { expect(hit.landS).toBeGreaterThanOrEqual(0); expect(hit.landS).toBeLessThan(8); }
  });

  it('carries the landing downwind, a light drop farther than a heavy one, and straight down in still air', () => {
    const hits = landings(slots, setup);
    expect(hits[0].x - slots[0].x).toBeGreaterThan(hits[1].x - slots[1].x);
    expect(hits[1].x - slots[1].x).toBeGreaterThan(0);
    const still = landings(slots, { ...setup, lean: [0, 0] });
    expect(still[0].x).toBe(slots[0].x);
    expect(still[0].z).toBe(slots[0].z);
  });

  it('takes the slots in use evenly through the list, so a thinner rain falls all through the loop', () => {
    const count = 20384, inUse = 3920; // Desktop's slots and a thinner rain's
    const used = Array.from({ length: count }, (_, id) => slotInUse(id, inUse, count));
    expect(used.filter(Boolean)).toHaveLength(inUse);
    for (let part = 0; part < 16; part++) {
      const here = used.slice(part * count / 16, (part + 1) * count / 16).filter(Boolean).length;
      expect(Math.abs(here - inUse / 16)).toBeLessThanOrEqual(1);
    }
    expect(Array.from({ length: count }, (_, id) => slotInUse(id, count, count)).every(Boolean)).toBe(true);
    expect(Array.from({ length: count }, (_, id) => slotInUse(id, 0, count)).some(Boolean)).toBe(false);
  });

  it('counts only the slots in use and tells the time since a landing', () => {
    expect(landings(slots, { ...setup, inUse: 1 })).toHaveLength(1);
    const hit = landings(slots, setup)[0];
    expect(sinceLandS(hit, hit.landS / 8, 8)).toBeCloseTo(0, 6);
    expect(sinceLandS(hit, (hit.landS + 1) / 8, 8)).toBeCloseTo(1, 6);
  });
});
