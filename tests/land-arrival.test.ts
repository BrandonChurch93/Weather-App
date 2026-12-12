// The land goes and comes by the stage's word of its slab (src/world/land/cross.ts, `standsBy`): a slab that leaves sinks
// under the sea and one that arrives rises out of it, as a rigid whole, never whole in one frame and gone in the next.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TOP_OUT_FROM, linesBy, slowThroughLowM, standsBy } from '../src/world/land/cross';
import type { WorldObject } from '../src/core/frame';
import { comeDropM, standM } from '../src/world/land/index';

const arrival = (way: 'form' | 'unform' | 'cloud' | 'fade', share: number) => ({ way, share, vapour: 1, glass: 1, opacity: 1, weatherBorn: false });

describe('the land by its arrival', () => {
  it('a slab with no arrival, one that changes under vapour and one that fades stand whole', () => {
    expect(standsBy(undefined)).toBe(1);
    expect(standsBy(arrival('cloud', 0.3))).toBe(1);
    expect(standsBy(arrival('fade', 0.3))).toBe(1);
  });

  it('a slab that arrives stands by the share of its way, one that leaves by what is left of it', () => {
    expect(standsBy(arrival('form', 0))).toBe(0);
    expect(standsBy(arrival('form', 0.25))).toBe(0.25);
    expect(standsBy(arrival('form', 1))).toBe(1);
    expect(standsBy(arrival('unform', 0))).toBe(1);
    expect(standsBy(arrival('unform', 0.25))).toBe(0.75);
    expect(standsBy(arrival('unform', 1))).toBe(0);
    expect(standsBy(arrival('form', 7))).toBe(1);
    expect(standsBy(arrival('unform', -3))).toBe(1);
  });

  it('the drop it stands at has no step: through a leaving and an arriving, a sixtieth of a move apart, it never moves more than a twentieth of its whole way', () => {
    const highest = 0.05, whole = -comeDropM(0, highest);
    expect(whole).toBeGreaterThan(highest);
    expect(comeDropM(standsBy(arrival('unform', 0)), highest)).toBe(0);
    expect(comeDropM(standsBy(arrival('form', 1)), highest)).toBe(0);
    let before = comeDropM(1, highest);
    for (let i = 1; i <= 60; i++) {
      const now = comeDropM(standsBy(arrival('unform', i / 60)), highest);
      expect(Math.abs(now - before)).toBeLessThan(whole / 20);
      before = now;
    }
    for (let i = 0; i <= 60; i++) {
      const now = comeDropM(standsBy(arrival('form', i / 60)), highest);
      expect(Math.abs(now - before)).toBeLessThan(whole / 20);
      before = now;
    }
  });

  it('a slab\'s lines are none until its top is out of the water, then grow to whole with no step', () => {
    expect(linesBy(0)).toBe(0);
    expect(linesBy(TOP_OUT_FROM)).toBe(0);
    expect(linesBy(1)).toBe(1);
    expect(linesBy((1 + TOP_OUT_FROM) / 2)).toBeCloseTo(0.5, 12);
    expect(TOP_OUT_FROM).toBeGreaterThan(0.5);
    expect(TOP_OUT_FROM).toBeLessThan(1);
  });

  it('a slab the stage has lowered itself is not sunk twice: the land stands at the lower of the two words, never their sum', () => {
    const highest = 0.05, top = 0.03;
    // Each word is told slowly through the low ground (./cross.ts, `slowThroughLowM`): the shares to the depth all of it is under, the stage's to the highest ground.
    const deep = -comeDropM(0, highest), slow = (dropM: number, toM: number): number => slowThroughLowM(dropM, toM, top);
    const slab = (y: number, told?: ReturnType<typeof arrival>): WorldObject => ({ id: 'map.slab', part: 'map-slab', at: { position: [0, y, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [1, top, 1], values: {}, ...(told ? { arrival: told } : {}) }) as unknown as WorldObject;
    // At rest: in its place.
    expect(standM(slab(top / 2), top, 1, highest)).toBe(0);
    // The arrival's word alone (the stage has not moved the slab).
    expect(standM(slab(top / 2, arrival('unform', 0.5)), top, 1, highest)).toBeCloseTo(slow(comeDropM(0.5, highest), deep), 12);
    // The stage's lowering alone (no arrival).
    expect(standM(slab(top / 2 - 0.04), top, 1, highest)).toBeCloseTo(slow(-0.04, highest), 12);
    // Both: the lower of the two.
    const told = slow(comeDropM(0.5, highest), deep);
    expect(standM(slab(top / 2 - 0.01, arrival('unform', 0.5)), top, 1, highest)).toBeCloseTo(Math.min(slow(-0.01, highest), told), 12);
    expect(standM(slab(top / 2 - 0.2, arrival('unform', 0.5)), top, 1, highest)).toBeCloseTo(-0.2, 12);
    // No step where the stage's lowering begins: a hair under its place is the arrival's word still.
    expect(standM(slab(top / 2 - 1e-9, arrival('unform', 0.5)), top, 1, highest)).toBeCloseTo(told, 6);
  });

  it('both drawers of a slab read it: the Map\'s land and the Storm page\'s piece', () => {
    for (const file of ['src/world/land/index.ts', 'src/world/land/storm.ts']) expect(readFileSync(file, 'utf8')).toMatch(/standsBy\(\w[\w.!\[\]]*\.arrival\)/);
  });
});
