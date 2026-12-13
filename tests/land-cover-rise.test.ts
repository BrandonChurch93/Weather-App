// ONE ARRIVAL WHEN THE COVER GOES (src/world/land/index.ts; the lead's rulings D947 item 4 and D1017 of Dec 13, 2026, fault
// row 511). The land that stands whole in a visitor's first frame comes as a late land does, once, begun part of the way up
// its rise so that the first picture reads as the land (kit/01-SUBJECT.md line 119).
import { describe, expect, it } from 'vitest';
import { cameShare } from '../src/world/land/index';
import { ARRIVAL } from '../src/world/land/settings';

describe('the land\'s rise when the cover goes', () => {
  it('begins where the country\'s outline is whole and is whole one rise less that part later', () => {
    expect(ARRIVAL.cover).toBe(true);
    // MEASURED on the capture road at 393 x 852 and 667 x 375: under 0.6 the East is still under the water.
    expect(ARRIVAL.from).toBeGreaterThanOrEqual(0.6);
    expect(ARRIVAL.from).toBeLessThan(1);
    // As ./index.ts sets it: the rise is counted from `from` of its length before the frame the land is first drawn in.
    const comeBars = 0.5, bars = 3, cameAt = bars - comeBars * ARRIVAL.from;
    expect(cameShare(bars, cameAt, comeBars)).toBeCloseTo(ARRIVAL.from, 12);
    expect(cameShare(bars + comeBars * (1 - ARRIVAL.from), cameAt, comeBars)).toBeCloseTo(1, 12);
    expect(cameShare(bars + comeBars, cameAt, comeBars)).toBe(1);
  });

  it('never falls on the way and never passes the whole', () => {
    const comeBars = 0.5, bars = 7, cameAt = bars - comeBars * ARRIVAL.from;
    let last = 0;
    for (let k = 0; k <= 60; k++) { const now = cameShare(bars + (k / 60) * comeBars, cameAt, comeBars); expect(now).toBeGreaterThanOrEqual(last); expect(now).toBeLessThanOrEqual(1); last = now; }
  });

  it('is whole in the first frame under reduced motion (a rise of no length)', () => {
    expect(cameShare(3, 3, 0)).toBe(1);
    expect(cameShare(3, 3 - 0 * ARRIVAL.from, 0)).toBe(1);
  });

  it('holds the stage\'s own ride apart by a small measure, not none', () => {
    expect(ARRIVAL.atRestM).toBeGreaterThan(0);
    expect(ARRIVAL.atRestM).toBeLessThan(0.001);
  });
});
