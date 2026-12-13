// The six hour words only iPad has, on a visitor's own window going from iPhone to iPad (src/ui/frame/slide.ts, `loneTravel`, `loneSeen`;
// the lead's D1223, 4, Dec 13, 2026): none is seen before the move's last quarter. MEASURED on two live runs of tests/size-slide.mjs: the
// first of the six stood at 0.063 at share 0.7255 and at 0.477 at share 0.7542, because the words' clock was the move's eased word.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loneSeen, loneTravel } from '../src/ui/frame/slide';

const eased = (x: number): number => x * x * (3 - 2 * x);
const SIX = [0, 1, 2, 3, 4, 5];

describe('the six words only iPad has (D1223, 4)', () => {
  it('the way before, as measured: on the eased word the first of the six is seen at share 0.7255 and at 0.7542', () => {
    expect(loneSeen(eased(0.7255), 0, 6)).toBeCloseTo(0.063, 2);
    expect(loneSeen(eased(0.7542), 0, 6)).toBeCloseTo(0.477, 2);
  });

  it('on a visitor\'s own window, to iPad, none of the six is seen before the last quarter of the move', () => {
    for (let k = 0; k <= 750; k += 1) for (const at of SIX) expect(loneSeen(loneTravel(eased(k / 1000), true, true, k / 1000), at, 6)).toBe(0);
  });

  it('they come clockwise from NOW over the last quarter, never going back, and all stand whole at the move\'s end', () => {
    let before = SIX.map(() => 0);
    for (let k = 750; k <= 1000; k += 1) {
      const now = SIX.map((at) => loneSeen(loneTravel(eased(k / 1000), true, true, k / 1000), at, 6));
      for (const at of SIX) { expect(now[at]).toBeGreaterThanOrEqual(before[at]!); if (at > 0) expect(now[at]).toBeLessThanOrEqual(now[at - 1]!); }
      before = now;
    }
    for (const at of SIX) expect(before[at]).toBeCloseTo(1, 9);
    expect(loneSeen(loneTravel(eased(0.76), true, true, 0.76), 0, 6)).toBeGreaterThan(0);
  });

  it('the film\'s road and the way to iPhone keep the travel handed', () => {
    for (const travel of [0, 0.3, 0.8, 0.85, 1]) {
      expect(loneTravel(travel, false, true, 0.5)).toBe(travel);
      expect(loneTravel(travel, true, false, 0.5)).toBe(travel);
      expect(loneTravel(travel, false, false, 0.5)).toBe(travel);
    }
  });

  it('the slide reads the six by the one function, with the road and the move\'s share', () => {
    const source = readFileSync(new URL('../src/ui/frame/slide.ts', import.meta.url), 'utf8');
    expect(source).toContain('const loneShown = (name: string): number => loneSeen(loneTravel(travel, now.live === true, toPad, now.share), lone.indexOf(name), lone.length);');
  });
});
