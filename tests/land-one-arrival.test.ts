// ONE ARRIVAL (src/world/land/index.ts, `arrivalLit` and `arrivalHeld`; the lead's ruling D884 of Dec 12, 2026, fault row
// 511: "the Map's land arrives as a flat blue shape, then lines, then lights"). The small first body stands dim; the
// country's own body takes its place as dim and comes to its light on the one share its lines and its towns' lights grow by.
import { describe, expect, it } from 'vitest';
import { arrivalHeld, arrivalLit, cameShare } from '../src/world/land/index';
import { ARRIVAL } from '../src/world/land/settings';

describe('one arrival', () => {
  it('the first body stands dim, whatever the share', () => {
    for (const grow of [0, 0.3, 1]) expect(arrivalLit(false, grow)).toBe(ARRIVAL.dim);
    expect(ARRIVAL.dim).toBeGreaterThan(0);
    expect(ARRIVAL.dim).toBeLessThan(1);
  });

  it('the country\'s own body begins as dim as the first stood and ends whole, never dimmer on the way', () => {
    expect(arrivalLit(true, 0)).toBe(ARRIVAL.dim);
    expect(arrivalLit(true, 1)).toBe(1);
    let last = arrivalLit(true, 0);
    for (let step = 1; step <= 40; step += 1) {
      const now = arrivalLit(true, step / 40);
      expect(now).toBeGreaterThanOrEqual(last);
      last = now;
    }
    // Eased as the lines and the lights are: half the way at half the share.
    expect(arrivalLit(true, 0.5)).toBeCloseTo(ARRIVAL.dim + (1 - ARRIVAL.dim) * 0.5, 12);
    expect(arrivalLit(true, -1)).toBe(ARRIVAL.dim);
    expect(arrivalLit(true, 2)).toBe(1);
  });

  it('the land of a visitor\'s first frame begins part of the way up its rise and is whole one rise less that part later (lab, D947 item 4)', () => {
    expect(ARRIVAL.cover).toBe(true);
    expect(ARRIVAL.from).toBeGreaterThan(0);
    expect(ARRIVAL.from).toBeLessThan(0.5);
    // As ./index.ts sets it: the rise is counted from `from` of its length before the frame the land is first drawn in.
    const comeBars = 0.5, bars = 3, cameAt = bars - comeBars * ARRIVAL.from;
    expect(cameShare(bars, cameAt, comeBars)).toBeCloseTo(ARRIVAL.from, 12);
    expect(cameShare(bars + comeBars * (1 - ARRIVAL.from), cameAt, comeBars)).toBeCloseTo(1, 12);
    expect(cameShare(bars + comeBars, cameAt, comeBars)).toBe(1);
    // Reduced motion (a rise of no length): whole in the first frame.
    expect(cameShare(bars, bars, 0)).toBe(1);
  });

  it('a land whose light is whole keeps the held light as it was given, the same object or none', () => {
    const held = [0.9, 0.8, 0.7] as const;
    expect(arrivalHeld(held, 1)).toBe(held);
    expect(arrivalHeld(undefined, 1)).toBeUndefined();
  });

  it('a dim land keeps that share of each colour of the held light, and of the whole where none is held', () => {
    expect(arrivalHeld([0.9, 0.8, 0.7], 0.5)).toEqual([0.45, 0.4, 0.35]);
    expect(arrivalHeld(undefined, 0.25)).toEqual([0.25, 0.25, 0.25]);
  });
});
