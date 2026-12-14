// THE HAND-OVER OF THE CHOSEN PLACE'S WEATHER (src/world/land/hand.ts; kit/FAULTS.md row 610; the lead's D1525, D1550, D1556; LAB):
// Now's sculpture kept on the jar's side of the half of the way between Now and Places, and the storm jar's bolt under its own cloud.
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { boltUnder } from '../src/world/land/dome-inside';
import { handMeets, handOver } from '../src/world/land/hand';
import { JARS } from '../src/world/land/settings';

const H = JARS.hand;
describe('the sculpture on the jar\'s side of the half', () => {
  it('meets the wall where the way left is half the jar\'s width and half its own', () => {
    expect(handMeets(1, 0.8, 0.6)).toBeCloseTo(0.3, 9);
    expect(handMeets(0.7, 0.8, 0.6)).toBeCloseTo(0, 9);
    expect(handMeets(0, 0.8, 0.6)).toBe(0);
  });
  it('is whole at the half, stops short of the wall and is gone by its stop where the jar holds an icon; never a step', () => {
    const stop = H.before * 0.3;
    expect(handOver(0, 1, 0.8, 0.6)).toEqual({ cover: 1, stands: 0 });
    expect(handOver(stop / 2, 1, 0.8, 0.6).cover).toBeCloseTo(0.5, 9);
    expect(handOver(stop, 1, 0.8, 0.6).cover).toBe(0);
    expect(handOver(1, 1, 0.8, 0.6).cover).toBe(0);
    let before = handOver(0, 1, 0.8, 0.6);
    for (let i = 1; i <= 120; i++) {
      const now = handOver(i / 120, 1, 0.8, 0.6);
      // It never goes back, never passes its stop, moves no faster than the stage carries it, and no frame takes over a tenth of it.
      expect(now.stands, `${i}`).toBeGreaterThanOrEqual(before.stands); expect(now.stands, `${i}`).toBeLessThan(stop); expect(now.stands - before.stands, `${i}`).toBeLessThanOrEqual(1 / 120 + 1e-12);
      expect(before.cover - now.cover, `${i}`).toBeGreaterThanOrEqual(0); expect(before.cover - now.cover, `${i}`).toBeLessThan(0.1);
      before = now;
    }
    // To `slowFrom` of the way to its stop it stands where the stage carries it.
    expect(handOver(stop * H.slowFrom, 1, 0.8, 0.6).stands).toBeCloseTo(stop * H.slowFrom, 9);
    expect(H.before).toBeLessThan(1); expect(H.slowFrom).toBeLessThan(1); expect(H.least).toBeGreaterThan(0);
  });
  it('where the jar\'s own weather is a body of vapour it stays whole until that body begins to be seen, and is gone after it', () => {
    expect(handOver(H.cloudBy[0], 1, 0.8, 0.6, true).cover).toBe(1);
    expect(handOver((H.cloudBy[0] + H.cloudBy[1]) / 2, 1, 0.8, 0.6, true).cover).toBeCloseTo(0.5, 9);
    expect(handOver(H.cloudBy[1], 1, 0.8, 0.6, true).cover).toBe(0);
    // It stands short of the wall all that while.
    expect(handOver(H.cloudBy[1], 1, 0.8, 0.6, true).stands).toBeLessThan(H.before * 0.3);
  });
  it('at the wall by the half already (the iPhone\'s two by two) it is brought inside the wall over the least share and thins inside the jar', () => {
    // 0.5 m from the axis at the half, a jar 0.8 m wide, itself 0.6 m: inside the wall 0.1 m from the axis, 0.8 of its way.
    expect(handOver(0, 0.5, 0.8, 0.6)).toEqual({ cover: 1, stands: 0 });
    expect(handOver(H.least, 0.5, 0.8, 0.6).stands).toBeCloseTo(0.8, 9);
    expect(handOver(0.5, 0.5, 0.8, 0.6).stands).toBeCloseTo(0.8, 9);
    expect(handOver(0.9, 0.5, 0.8, 0.6).stands).toBe(0.9);
    let before = 0;
    for (let i = 1; i <= 120; i++) { const now = handOver(i / 120, 0.5, 0.8, 0.6).stands; expect(now, `${i}`).toBeGreaterThanOrEqual(before); before = now; }
    // It thins inside: gone by `inside` where the jar holds an icon, over `cloudBy` where it holds a body of vapour.
    expect(handOver(H.inside / 2, 0.5, 0.8, 0.6).cover).toBeCloseTo(0.5, 9);
    expect(handOver(H.inside, 0.5, 0.8, 0.6).cover).toBe(0);
    expect(handOver(H.cloudBy[0], 0.5, 0.8, 0.6, true).cover).toBe(1);
    expect(handOver(H.cloudBy[1], 0.5, 0.8, 0.6, true).cover).toBe(0);
    // Wider than its jar: no place inside; it goes on as carried.
    expect(handOver(H.least, 0.5, 0.5, 0.6).stands).toBe(H.least);
  });
});

describe('the storm jar\'s bolt under its own cloud (D1525: nothing falls under no cloud)', () => {
  const thing = (id: string, vapour?: number) => ({ id, part: 'x', unit: 'places', at: { position: [0, 0, 0] }, box: [1, 1, 1], values: {}, ...(vapour === undefined ? {} : { arrival: { way: 'form', share: vapour / 2, vapour, glass: 0, opacity: 1, weatherBorn: false } }) }) as unknown as WorldObject;
  const fall = thing('places.dome.0.fall');
  it('none until the cloud is `under[0]` there, whole from `under[1]`, whole at a rest and with no cloud in the frame', () => {
    expect(boltUnder(fall, [thing('places.dome.0.cloud', JARS.bolt.under[0])])).toBe(0);
    expect(boltUnder(fall, [thing('places.dome.0.cloud', (JARS.bolt.under[0] + JARS.bolt.under[1]) / 2)])).toBeCloseTo(0.5, 9);
    expect(boltUnder(fall, [thing('places.dome.0.cloud', JARS.bolt.under[1])])).toBe(1);
    expect(boltUnder(fall, [thing('places.dome.0.cloud')])).toBe(1);
    expect(boltUnder(fall, [thing('places.dome.1.cloud', 0)])).toBe(1);
    expect(boltUnder(fall, [])).toBe(1);
  });
});
