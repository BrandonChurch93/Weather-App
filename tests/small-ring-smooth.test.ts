// The ring in a route move (settings: RING_SMOOTH; fault 417's eighths): its tube and its core wear ONE dress each, at
// rest and in a move, with the glass's forming named, and are handed their shares as smooth numbers. The glass throws
// where a dress that is not a small body is told to form (src/world/glass/dress.ts, `arrival`), so both are held here
// to be small bodies that name it, at both grades of glass; and the core's share is held to its rule.
import { describe, expect, it } from 'vitest';
import type { GlassDressOptions } from '../src/world/glass/dress';
import { CLOUDED, coreDress, coreSeen, sunWay, tubeDress } from '../src/world/small';
import { WHOLE } from '../src/world/small/arrival';
import { ARRIVAL } from '../src/world/family/settings';
import { DOOR, RING, RING_FORM, RING_SMOOTH } from '../src/world/small/settings';

const smallBody = (o: GlassDressOptions): boolean =>
  o.body === 'solid' && [o.blur, o.rim, o.fire, o.milk, o.floorM, o.slabM, o.slabReachM, o.reachM, o.slabMirror, o.slabDew].some((one) => one !== undefined);

describe('the small things: the ring goes and comes unstepped in a route move', () => {
  it('the tube and the core are small bodies that name the forming, whole and clouded, at both grades: one dress serves rest and move', () => {
    const sunny = sunWay(RING.core.sunWhenNone);
    for (const grade of ['full', 'light'] as const) for (const at of [WHOLE, CLOUDED]) for (const dress of [tubeDress, coreDress]) {
      const worn = dress(DOOR.ringM, grade, sunny, at, DOOR.mediumPx);
      expect(smallBody(worn), `${dress.name} ${grade}`).toBe(true);
      expect(worn.arrival, `${dress.name} ${grade}`).toEqual({ ...RING_SMOOTH.tube, night: 0 }); // LAB (the lead's D1930, restated in the world's head): the ring keeps its night dress through a move; the table's numbers are whole
    }
  });
  it('the tube\'s vapour is the hours\' own at a cover under theirs, with no spread: it thins with them and they read on it', () => {
    expect(RING_SMOOTH.tube.cover).toBeGreaterThan(0);
    expect(RING_SMOOTH.tube.cover).toBeLessThan(RING_FORM.cover);
    expect(RING_SMOOTH.tube.spread).toBe(0);
    expect(RING_SMOOTH.tube.sun).toBe(ARRIVAL.sun);
    expect([...RING_SMOOTH.tube.fill]).toEqual([...ARRIVAL.fill]);
  });
  it('the core\'s lines: whole with the whole ring, gone with its glass, its vapour or its opacity, never rising as the ring goes, no step over a twentieth a frame', () => {
    expect(coreSeen([1, 1, 1])).toBe(1); expect(coreSeen([2, 2, 2])).toBe(1);
    expect(coreSeen([0, 1, 1])).toBe(0); expect(coreSeen([1, 0, 1])).toBe(0); expect(coreSeen([1, 1, 0])).toBe(0); expect(coreSeen([-1, 1, 1])).toBe(0);
    let before = 1, most = 0;
    for (let k = 1; k <= 30; k++) { const now = coreSeen([1 - k / 30, 1, 1]); expect(now).toBeLessThanOrEqual(before); most = Math.max(most, before - now); before = now; }
    expect(most).toBeLessThan(0.05);
  });
});
