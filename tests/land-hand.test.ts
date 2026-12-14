// THE HAND-OVER OF THE CHOSEN PLACE'S WEATHER (src/motion/kept.ts; kit/FAULTS.md row 610; the lead's D1525, D1550, D1556; LAB):
// Now's sculpture kept on the jar's side of the half of the way between Now and Places, and the storm jar's bolt under its own cloud.
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { boltUnder, formedOutOfKept, jarLift, raisedWithJar } from '../src/world/land/dome-inside';
import { handInside, handMeets, handOver } from '../src/motion/kept';
import { KEPT } from '../src/motion/settings';
import { JARS } from '../src/world/land/settings';

const H = KEPT;
describe('the sculpture on the jar\'s side of the half', () => {
  it('meets the wall where the way left is half the jar\'s width and half its own, and is inside where it is half the jar\'s less half its own', () => {
    expect(handMeets(1, 0.8, 0.6)).toBeCloseTo(0.3, 9);
    expect(handMeets(0.7, 0.8, 0.6)).toBeCloseTo(0, 9);
    expect(handMeets(0, 0.8, 0.6)).toBe(0);
    expect(handInside(1, 0.8, 0.6)).toBeCloseTo(0.9, 9);
    expect(handInside(1, 0.5, 0.6)).toBe(1);
    expect(handInside(0, 0.8, 0.6)).toBe(0);
    // Sized along its way, 0.6 m at the half to 0.4 m on the seat: it meets the wall later and is inside sooner.
    expect(handMeets(1, 0.8, 0.6, 0.4)).toBeCloseTo(0.3 / 0.9, 9);
    expect(handInside(1, 0.8, 0.6, 0.4)).toBeCloseTo(0.9 / 1.1, 9);
  });
  it('is whole at the half, leaves it at the stage\'s pace, is on the seat by `seatBy` and gone by the end of its thinning; never a step, never back', () => {
    expect(handOver(0, 1, 0.8, 0.6)).toEqual({ cover: 1, stands: 0 });
    expect(handOver(1 / 1200, 1, 0.8, 0.6).stands).toBeCloseTo(1 / 1200, 4);
    expect(handOver(H.seatBy, 1, 0.8, 0.6).stands).toBe(1);
    expect(handOver(1, 1, 0.8, 0.6)).toEqual({ cover: 0, stands: 1 });
    expect(handOver(H.iconBy[1], 1, 0.8, 0.6).cover).toBe(0);
    for (const [away, cloud] of [[1, false], [1, true], [0.5, false], [0.5, true], [2, false]] as const) {
      let before = handOver(0, away, 0.8, 0.6, cloud, 0.5);
      for (let i = 1; i <= 120; i++) {
        const now = handOver(i / 120, away, 0.8, 0.6, cloud, 0.5);
        expect(now.stands, `${away} ${i}`).toBeGreaterThanOrEqual(before.stands); expect(now.stands, `${away} ${i}`).toBeLessThanOrEqual(1);
        // No frame of 120 takes over a tenth of the way or of the thing.
        expect(now.stands - before.stands, `${away} ${i}`).toBeLessThan(0.1);
        expect(before.cover - now.cover, `${away} ${i}`).toBeGreaterThanOrEqual(0); expect(before.cover - now.cover, `${away} ${i}`).toBeLessThan(0.1);
        before = now;
      }
    }
  });
  it('is whole to `lead` before the wall, `through` of itself when all of it is inside, and thins to nothing inside', () => {
    // 1 m away, a jar 0.8 m wide, itself 0.6 m: the wall at 0.3 of the way, inside at 0.9.
    const at = (stands: number) => { let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (handOver(mid, 1, 0.8, 0.6).stands < stands) lo = mid; else hi = mid; } return hi; };
    expect(handOver(at(0.3 - H.lead), 1, 0.8, 0.6).cover).toBeCloseTo(1, 6);
    expect(handOver(at(0.3), 1, 0.8, 0.6).cover).toBeLessThan(1);
    expect(handOver(at(0.9), 1, 0.8, 0.6).cover).toBeCloseTo(H.through, 6);
    expect(handOver(H.seatBy, 1, 0.8, 0.6).cover).toBeCloseTo(H.through, 9);
    expect(handOver((H.iconBy[0] + H.iconBy[1]) / 2, 1, 0.8, 0.6).cover).toBeCloseTo(H.through / 2, 9);
    // Where the jar's own weather is a body of vapour it stays until that body begins to be seen, and is gone after it.
    expect(handOver(H.cloudBy[0], 1, 0.8, 0.6, true).cover).toBeCloseTo(H.through, 9);
    expect(handOver(H.cloudBy[1], 1, 0.8, 0.6, true).cover).toBe(0);
    expect(H.seatBy).toBeLessThanOrEqual(H.iconBy[0]); expect(H.seatBy).toBeLessThanOrEqual(H.cloudBy[0]); expect(H.through).toBeGreaterThan(0); expect(H.through).toBeLessThan(1);
  });
  it('inside the wall by the half already, it does not thin for the wall', () => {
    expect(handOver(0.2, 0.05, 0.8, 0.3).cover).toBe(1);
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

describe('what a jar holds rides with its lifted glass and forms out of the body kept in it (the lead\'s D1611)', () => {
  const pose = (y: number) => ({ position: [2, y, 3], rotation: [0, 0, 0, 1], scale: [1, 1, 1] });
  const one = (id: string, part: string, y: number, high: number, arrival?: object) => ({ id, part, unit: 'places', at: pose(y), box: [1, high, 1], values: {}, ...(arrival ? { arrival } : {}) }) as unknown as WorldObject;
  const formed = { way: 'form', share: 0.5, vapour: 1, glass: 0.5, opacity: 1 };
  // A jar 1 m high on a plate whose top is at 0.06 m, its fall box 0.4 m high on that top, its icon at 0.7 m.
  const fall = one('places.dome.0.fall', 'dome-weather', 0.26, 0.4), icon = one('places.dome.0.icon', 'jar-icons', 0.7, 0.3, formed);
  const jarAt = (up: number) => one('places.dome.0', 'domes', 0.56 + up, 1);
  it('the lift is the glass\'s foot over its fall box\'s foot: 0 at rest, with no fall box, and for a jar that holds a cloud of vapour', () => {
    expect(jarLift(jarAt(0), [jarAt(0), fall, icon])).toBe(0);
    expect(jarLift(jarAt(0.25), [jarAt(0.25), fall, icon])).toBeCloseTo(0.25, 9);
    expect(jarLift(jarAt(0.25), [jarAt(0.25), icon])).toBe(0);
    expect(jarLift(jarAt(0.25), [jarAt(0.25), fall, one('places.dome.0.cloud', 'jar-thunder', 0.7, 0.3)])).toBe(0);
  });
  it('a thing of a lifted jar is raised by as much; of a jar at rest, of another jar, or of none, it is the same object', () => {
    const lifted = [jarAt(0.25), fall, icon];
    expect(raisedWithJar(icon, lifted).at.position).toEqual([2, 0.7 + 0.25, 3]);
    expect(raisedWithJar(icon, [jarAt(0), fall, icon])).toBe(icon);
    const other = one('places.dome.1.icon', 'jar-icons', 0.7, 0.3);
    expect(raisedWithJar(other, lifted)).toBe(other);
    const sculpture = one('now.sculpture', 'glass', 0.7, 0.3);
    expect(raisedWithJar(sculpture, lifted)).toBe(sculpture);
  });
  it('while a body is kept in its jar the jar\'s own thing is seen as far as that body has thinned; with the jar\'s body box in the frame, or no kept body, it is the same object', () => {
    const kept = (opacity: number) => one('now.sculpture', 'glass', 0.7, 0.3, { way: 'cloud', share: 0.6, vapour: 1, glass: 0, opacity, kept: true });
    const frame = (opacity: number) => [jarAt(0), fall, icon, kept(opacity)];
    expect(formedOutOfKept(icon, frame(1)).arrival!.opacity).toBe(0);
    expect(formedOutOfKept(icon, frame(0.25)).arrival!.opacity).toBeCloseTo(0.75, 9);
    expect(formedOutOfKept(icon, frame(0)).arrival!.opacity).toBe(1);
    expect(formedOutOfKept(icon, [jarAt(0), fall, icon])).toBe(icon);
    expect(formedOutOfKept(icon, [...frame(1), one('places.dome.0.weather', 'dome-weather', 0.7, 0.3)])).toBe(icon);
  });
});
