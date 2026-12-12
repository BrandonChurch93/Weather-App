// THE LOW GROUND COMES AND GOES SLOWLY (src/world/land/cross.ts, `slowThroughLowM`; kit/spec/MOTION.md 12, Now to Map:
// "The slab rises out of the sea as a rigid whole"): a drop told to the land is told again so the water takes its time
// over the plain and the high ground just over it, and both ends stay where they were told.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RISE, slowThroughLowM } from '../src/world/land/cross';

const lowM = 0.07, deepM = 0.12;
const at = (t: number): number => slowThroughLowM(-t * deepM, deepM, lowM);

describe('a drop told to the land, slow through the low ground', () => {
  it('no drop, a drop of the whole depth or more, and a rise are as told', () => {
    expect(slowThroughLowM(0, deepM, lowM)).toBe(0);
    expect(slowThroughLowM(0.01, deepM, lowM)).toBe(0.01);
    expect(slowThroughLowM(-deepM, deepM, lowM)).toBe(-deepM);
    expect(slowThroughLowM(-0.2, deepM, lowM)).toBe(-0.2);
  });
  it('a body with no ground over its plain, or with no wall, is as told', () => {
    expect(slowThroughLowM(-0.03, lowM + RISE.low.overM, lowM)).toBe(-0.03);
    expect(slowThroughLowM(-0.03, deepM, 0)).toBe(-0.03);
  });
  it('the drop only grows on the way, with no step, and meets both ends', () => {
    let last = 0, widest = 0;
    for (let i = 1; i <= 1000; i++) {
      const now = at(i / 1000);
      expect(now).toBeLessThanOrEqual(last);
      widest = Math.max(widest, last - now);
      last = now;
    }
    expect(at(0.0005)).toBeGreaterThan(-0.0002);
    expect(at(0.9995)).toBeLessThan(-deepM + 0.0002);
    expect(widest).toBeLessThan(deepM / 200);
  });
  it('the wall is under by the band, and the plain takes the band to be crossed', () => {
    expect(at(RISE.low.from)).toBeCloseTo(-(lowM - RISE.low.underM), 9);
    expect(at(RISE.low.to)).toBeCloseTo(-(lowM + RISE.low.overM), 9);
    expect(RISE.low.to - RISE.low.from).toBeGreaterThan(0.35);
  });
  it('what is left starts slowly: a third of the high ground takes more than half of its time', () => {
    const x = RISE.low.to + (1 - RISE.low.to) * 0.5, second = lowM + RISE.low.overM;
    expect(-at(x) - second).toBeLessThan((deepM - second) / 3);
  });
  it('the land tells each of its drops through it', () => {
    expect(readFileSync('src/world/land/index.ts', 'utf8')).toMatch(/slowThroughLowM\(dropM, toM, builtToM\)/);
  });
  it('the Storm page\'s piece tells its rise through it, to the top it was built to', () => {
    expect(readFileSync('src/world/land/storm.ts', 'utf8')).toMatch(/slowThroughLowM\(comeDropM\(by, one\.land\.highest\.y\), one\.land\.highest\.y \+ COME\.underM, one\.wallM\)/);
  });
});
