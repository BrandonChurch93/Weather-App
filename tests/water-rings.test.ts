// The ring trains of the water: one stamp for each landing of the rain that is still spreading, made from the rain's
// own `landings` and `sinceLandS` and from nothing else (the lead's ruling D88; MOTION 2.1, 2.2).
import { describe, expect, it } from 'vitest';
import { landings } from '../src/world/weather/hits';
import type { Slot } from '../src/world/weather/slots';
import { ringClass, ringCopies, ringSizePx, ringSpentS, ringStamps, ringStampShape, ringStampsMost, RING_STRIDE } from '../src/world/water/rings';
import { RINGS } from '../src/world/water/settings';

const slots: Slot[] = [
  { birth: 0.1, x: 0.05, z: 0.02, sizeMm: 0.8, beadY: 0.23, fallShownS: 0.433 },
  { birth: 0.5, x: 0.0, z: 0.0, sizeMm: 1.5, beadY: 0.22, fallShownS: 0.42 },
  { birth: 0.95, x: -0.1, z: -0.03, sizeMm: 3, beadY: 0.2, fallShownS: 0.404 },
];
const S = 0.5;
const hitsOf = (loopS: number) => landings(slots, { loopS, lean: [0.88, 2.7], g: 9.81, hangShownS: 0.6 });
const stampsAt = (loop: number, loopS: number) => {
  const hits = hitsOf(loopS), out = new Float32Array(ringStampsMost(hits.length, loopS, S) * RING_STRIDE);
  const n = ringStamps(hits, loop, loopS, S, out);
  return { hits, n, rows: Array.from({ length: n }, (_, i) => Array.from(out.subarray(i * RING_STRIDE, (i + 1) * RING_STRIDE))) };
};

describe('the ring trains of the water', () => {
  it('sorts drops into the three classes of MOTION 2.2 by the named edges', () => {
    expect(ringClass(RINGS.classMm[0] - 0.01)).toBe(0);
    expect(ringClass(RINGS.classMm[0])).toBe(1);
    expect(ringClass(RINGS.classMm[1])).toBe(2);
  });

  it('is pure and closes with the loop: the same share of the loop gives the same stamps, and 0 gives what 1 gives', () => {
    expect(stampsAt(0.37, 8).rows).toEqual(stampsAt(0.37, 8).rows);
    expect(stampsAt(0, 8).rows).toEqual(stampsAt(1, 8).rows);
  });

  it('starts a ring where and when its drop lands, and ends it at its life', () => {
    const { hits } = stampsAt(0, 8);
    for (const hit of hits) {
      const life = RINGS.lifeS[ringClass(hit.sizeMm)] / S; // shown seconds
      const just = stampsAt((hit.landS + 0.01) / 8, 8).rows.find((r) => r[3] === Math.fround(hit.sizeMm));
      expect(just).toBeDefined();
      expect(just![0]).toBeCloseTo(hit.x, 6); expect(just![1]).toBeCloseTo(hit.z, 6);
      expect(just![2]).toBeCloseTo(0.01 * S, 5); // the age is in real seconds
      const late = stampsAt((((hit.landS + life + 0.01) / 8) % 1 + 1) % 1, 8).rows.find((r) => r[3] === Math.fround(hit.sizeMm));
      expect(late).toBeUndefined();
    }
  });

  it('draws a ring that outlives the loop as copies born one loop apart', () => {
    const loopS = 2; // the portfolio loop: a large drop's ring lives 6.4 shown seconds at S 0.5
    expect(ringCopies(2, loopS, S)).toBe(Math.ceil(RINGS.lifeS[2] / S / loopS));
    const { rows } = stampsAt(0.25, loopS);
    const big = rows.filter((r) => r[3] === 3).map((r) => r[2]).sort((a, b) => a - b);
    // As many as its life holds loops: all the copies, or one fewer where the oldest has just ended.
    expect(big.length).toBeLessThanOrEqual(ringCopies(2, loopS, S));
    // And no fewer than the loops held by the time it still draws (ringSpentS), less the one that has just ended.
    expect(big.length).toBeGreaterThanOrEqual(Math.ceil(ringSpentS(2) / S / loopS) - 1);
    for (let i = 1; i < big.length; i++) expect(big[i] - big[i - 1]).toBeCloseTo(loopS * S, 5);
    for (const age of big) expect(age).toBeLessThan(ringSpentS(2));
  });

  it('ends a ring when its tail has passed its reach, where it draws nothing, and never after its life (D163)', () => {
    for (const cls of [0, 1, 2]) {
      const spent = ringSpentS(cls);
      expect(spent).toBeLessThanOrEqual(RINGS.lifeS[cls]);
      // At that age the tail (the front less the whole train) stands at the reach or past it.
      const tail = RINGS.frontStartM + RINGS.speedMS * spent - RINGS.crests[cls] * RINGS.crestGapM;
      if (spent < RINGS.lifeS[cls]) expect(tail).toBeGreaterThanOrEqual(RINGS.reachM[cls] - 1e-9);
    }
    const hit = hitsOf(8).find((h) => h.sizeMm === 3)!;
    const at = (realS: number) => stampsAt((((hit.landS + realS / S) / 8) % 1 + 1) % 1, 8).rows.find((r) => r[3] === 3);
    expect(at(ringSpentS(2) - 0.01)).toBeDefined();
    expect(at(ringSpentS(2) + 0.01)).toBeUndefined();
  });

  it('shapes the stamp as a flat ring whose sides clear the circle of the front', () => {
    const { position, index, out } = ringStampShape(), n = RINGS.stampSides;
    expect(position.length).toBe(n * 2 * 3); expect(index.length).toBe(n * 2 * 3);
    for (let i = 0; i < n * 2; i++) expect(Math.hypot(position[i * 3], position[i * 3 + 1])).toBeCloseTo(1, 6);
    // The middle of an outer side stands on the unit circle, not inside it.
    const mx = (position[3] + position[9]) / 2 * out, my = (position[4] + position[10]) / 2 * out;
    expect(Math.hypot(mx, my)).toBeGreaterThanOrEqual(1 - 1e-6);
  });

  it('sizes the stamp by the drawn width: the layout\'s side at its picture\'s width, less below, floored (D183)', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const full = RINGS.sizePx[layout], at = RINGS.sizeAtWidthPx[layout];
      expect(ringSizePx(layout, 'high', at)).toBe(full);
      expect(ringSizePx(layout, 'high', at * 2)).toBe(full);
      expect(ringSizePx(layout, 'high', at / 2)).toBe(full / 2);
      expect(ringSizePx(layout, 'high', 1)).toBe(Math.min(RINGS.sizeFloorPx, full));
      expect(ringSizePx(layout, 'low', at)).toBe(full * RINGS.lowSize);
      let last = 0;
      for (let w = 0; w <= at * 1.5; w += 97) { const n = ringSizePx(layout, 'high', w); expect(n).toBeGreaterThanOrEqual(last); expect(Number.isInteger(n)).toBe(true); last = n; }
    }
  });

  it('never writes more stamps than the list can hold', () => {
    const hits = hitsOf(2), out = new Float32Array(2 * RING_STRIDE);
    expect(ringStamps(hits, 0.25, 2, S, out)).toBe(2);
  });
});
