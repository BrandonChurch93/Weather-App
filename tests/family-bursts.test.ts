// The showers' bursts on I14 and I15 (kit/spec/MOTION.md 4.4: "`burst` | 2 per schedule | 1 bar | Showers only. Between bursts one lane rains. In a burst all lanes rain."). A first form
// (Brandon's order of Dec 11, 2026: the missing parts first): src/world/family/motion.ts `laneRains`, settings BURSTS.
import { describe, expect, it } from 'vitest';
import { dropAt, laneRains, loopAt } from '../src/world/family/motion';
import { BURSTS, DROPS } from '../src/world/family/settings';
import { MOTION } from '../src/world/shared/motion';

const STEP = 1 / 240;

describe('family-bursts: a showers icon rains from one lane, and from all three in a burst', () => {
  it('is the kit\'s: two bursts of one bar in a schedule of eight, on I14 and I15 alone', () => {
    expect(BURSTS.codes).toEqual(['I14', 'I15']);
    expect(BURSTS.everyBars).toBe(8);
    expect(BURSTS.at).toHaveLength(2);
    expect(BURSTS.bars).toBe(1);
  });

  it('the first lane rains always; the others only in a burst, and the timetable closes every eight bars', () => {
    let both = 0, none = 0;
    for (let n = 0; n < 8 / STEP; n += 1) {
      const bars = n * STEP;
      expect(laneRains(0, bars)).toBe(true);
      for (const lane of [1, 2]) expect(laneRains(lane, bars + BURSTS.everyBars), `${lane} ${bars}`).toBe(laneRains(lane, bars));
      if (laneRains(1, bars) && laneRains(2, bars)) both += 1;
      if (!laneRains(1, bars) && !laneRains(2, bars)) none += 1;
    }
    // Each other lane lets go one drop a burst, and the drop lives one cycle (a bar): two bars of the eight, less the lanes' own starts apart.
    expect(both * STEP).toBeGreaterThan(1.5);
    expect(none * STEP).toBeGreaterThan(5.5);
  });

  it('a drop is never cut in mid-fall: a lane starts and stops raining only where its drop has no size', () => {
    for (const lane of [1, 2]) for (let n = 1; n < 16 / STEP; n += 1) {
      const before = (n - 1) * STEP, bars = n * STEP;
      if (laneRains(lane, before) === laneRains(lane, bars)) continue;
      expect(dropAt(lane, loopAt(bars)).size, `lane ${lane} at ${bars}`).toBeLessThan(0.05);
      expect(dropAt(lane, loopAt(before)).size, `lane ${lane} before ${bars}`).toBeLessThan(0.05);
    }
  });

  it('the frame the stills are read at (frame 600, bar 2.5) is inside a burst: the three drops of the approved icons', () => {
    for (const lane of [0, 1, 2]) expect(laneRains(lane, 2.5)).toBe(true);
    expect(MOTION.loopBars / DROPS.cycles).toBe(1);
  });
});
