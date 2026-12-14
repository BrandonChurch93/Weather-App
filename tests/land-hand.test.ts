// THE HAND-OVER OF THE CHOSEN PLACE'S WEATHER (src/motion/kept.ts; kit/FAULTS.md row 610; the lead's D1525, D1550, D1556; LAB):
// Now's sculpture kept on the jar's side of the half of the way between Now and Places, and the storm jar's bolt under its own cloud.
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { boltUnder, formedOutOfKept, keptIn, keptShare } from '../src/world/land/dome-inside';
import { handInside, handMeets, handOver, keptInsideBy, KEPT_SHARE, timeOfWay, wayOfTime } from '../src/motion/kept';
import { KEPT } from '../src/motion/settings';
import { swell } from '../src/motion/ease';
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
    // The lead's D1636: the share by which its far edge is inside the wall; from there on it stands wholly within the glass, before it not.
    for (const away of [0.3, 0.6, 1, 2]) {
      const by = keptInsideBy(away, 0.8, 0.6, 0.5), inside = handInside(away, 0.8, 0.6, 0.5);
      expect(by, `${away}`).toBeGreaterThan(0); expect(by, `${away}`).toBeLessThanOrEqual(H.seatBy);
      expect(handOver(by, away, 0.8, 0.6, false, 0.5).stands, `${away}`).toBeGreaterThanOrEqual(inside - 1e-12);
      expect(handOver(by - 1e-6, away, 0.8, 0.6, false, 0.5).stands, `${away}`).toBeLessThan(inside);
    }
    expect(keptInsideBy(0, 0.8, 0.6)).toBe(0);
    for (const [away, cloud] of [[1, false], [1, true], [0.5, false], [0.5, true], [2, false]] as const) {
      let before = handOver(0, away, 0.8, 0.6, cloud, 0.5);
      for (let i = 1; i <= 120; i++) {
        // The 120 frames of the jar's side: even in the move's time, and the way is the stage's `swell` of it.
        const now = handOver(2 * swell(0.5 + i / 240) - 1, away, 0.8, 0.6, cloud, 0.5);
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
    expect(handOver(at(0.3), 1, 0.8, 0.6).cover).toBeLessThanOrEqual(1);
    expect(handOver(at(0.9), 1, 0.8, 0.6).cover).toBeCloseTo(H.through, 6);
    expect(handOver(H.seatBy, 1, 0.8, 0.6).cover).toBeCloseTo(H.through, 9);
    // The thinning is even in the move's TIME (the lead's jar-swap ask of Dec 14, 2026): half gone at the middle of its time.
    expect(handOver(wayOfTime((timeOfWay(H.iconBy[0]) + timeOfWay(H.iconBy[1])) / 2), 1, 0.8, 0.6).cover).toBeCloseTo(H.through / 2, 9);
    // Where the jar's own weather is a body of vapour it stays until that body begins to be seen, and is gone after it.
    expect(handOver(H.cloudBy[0], 1, 0.8, 0.6, true).cover).toBeCloseTo(H.through, 9);
    expect(handOver(H.cloudBy[1], 1, 0.8, 0.6, true).cover).toBe(0);
    expect(H.seatBy).toBeLessThanOrEqual(H.iconBy[0]); expect(H.seatBy).toBeLessThanOrEqual(H.cloudBy[0]); expect(H.through).toBeGreaterThan(0); expect(H.through).toBeLessThanOrEqual(1);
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

describe('what a jar holds forms out of the body kept in it, by the kept share (the lead\'s D1611 and D1662)', () => {
  const pose = (y: number) => ({ position: [2, y, 3], rotation: [0, 0, 0, 1], scale: [1, 1, 1] });
  const one = (id: string, part: string, y: number, high: number, arrival?: object) => ({ id, part, unit: 'places', at: pose(y), box: [1, high, 1], values: {}, ...(arrival ? { arrival } : {}) }) as unknown as WorldObject;
  const formed = { way: 'form', share: 0.5, vapour: 1, glass: 0.5, opacity: 1 };
  // A jar 1 m high on a plate whose top is at 0.06 m, its fall box 0.4 m high on that top, its icon at 0.7 m.
  const fall = one('places.dome.0.fall', 'dome-weather', 0.26, 0.4), icon = one('places.dome.0.icon', 'jar-icons', 0.7, 0.3, formed);
  const jarAt = (up: number) => one('places.dome.0', 'domes', 0.56 + up, 1);
  it('while a body is kept in its jar the jar\'s own thing is seen at 1 less the kept share the stage hands it (D1662 a); with no number, or 0, it is the same object', () => {
    const with_ = (thing: WorldObject, share: number) => ({ ...thing, values: { ...thing.values, [KEPT_SHARE]: share } }) as WorldObject;
    expect(keptShare(icon)).toBe(0);
    expect(keptShare(with_(icon, 0.25))).toBe(0.25);
    expect(keptShare(with_(icon, 7))).toBe(1);
    expect(keptIn(jarAt(0), [jarAt(0), fall, with_(icon, 0.25)])).toBe(0.25);
    expect(keptIn(jarAt(0), [jarAt(0), fall, icon, with_(one('places.dome.1.icon', 'jar-icons', 0.7, 0.3), 1)])).toBe(0);
    expect(formedOutOfKept(with_(icon, 1)).arrival!.opacity).toBe(0);
    expect(formedOutOfKept(with_(icon, 0.25)).arrival!.opacity).toBeCloseTo(0.75, 9);
    expect(formedOutOfKept(icon)).toBe(icon);
    const bare = with_(one('places.dome.0.icon', 'jar-icons', 0.7, 0.3), 0.25);
    expect(formedOutOfKept(bare).arrival).toMatchObject({ way: 'form', share: 1, vapour: 1, glass: 1, opacity: 0.75 });
    const none = with_(icon, 0);
    expect(formedOutOfKept(none)).toBe(none);
    // Never both over half strength (D1662 b term 4): the jar's own thing at 1 less the kept share.
    for (let k = 0; k <= 100; k++) expect(Math.min(k / 100, formedOutOfKept(with_(icon, k / 100)).arrival!.opacity)).toBeLessThanOrEqual(0.5);
    // The storm jar's bolt comes in by the same number.
    const cloud = one('places.dome.0.cloud', 'jar-thunder', 0.7, 0.3, { ...formed, vapour: 1, opacity: 1 });
    expect(boltUnder(with_(fall, 1), [cloud])).toBe(0);
    expect(boltUnder(with_(fall, 0.5), [cloud])).toBeCloseTo(0.5 * boltUnder(fall, [cloud]), 12);
  });
});
