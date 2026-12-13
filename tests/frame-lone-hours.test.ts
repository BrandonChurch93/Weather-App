// The six hour words only iPad has, on a visitor's own window going from iPhone to iPad (src/ui/frame/slide.ts, `loneRide`, `loneSeen`;
// the lead's D1223, 4 and D1233, A, Dec 13, 2026): none is seen before the move's last quarter. MEASURED on two live runs of
// tests/size-slide.mjs: the first of the six stood at 0.063 at share 0.7255 and at 0.477 at share 0.7542, because the words' clock, the
// move's eased word, passes the written first instant (0.8 of the way) at share 0.713.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { swell } from '../src/motion';
import { LONE_COMES, loneRide, loneSeen } from '../src/ui/frame/slide';

const SIX = [0, 1, 2, 3, 4, 5];
const live = loneRide(true, true);
/** As the slide reads it on a visitor's own window: the ring's travel there is the move's eased word. */
const seenLive = (share: number, at: number): number => loneSeen(swell(share), at, 6, live);

describe('the six words only iPad has (D1223, 4)', () => {
  it('the way before, as measured: by the written ride the first of the six is seen at share 0.7255 and at 0.7542', () => {
    expect(loneSeen(swell(0.7255), 0, 6)).toBeCloseTo(0.063, 2);
    expect(loneSeen(swell(0.7542), 0, 6)).toBeCloseTo(0.477, 2);
  });

  it('on a visitor\'s own window, to iPad, the ride begins at the eased word of the last quarter\'s first instant and ends at 1', () => {
    expect(LONE_COMES).toBe(0.75);
    expect(live.from).toBeCloseTo(0.84375, 12);
    expect(live.from + live.span).toBeCloseTo(1, 12);
    expect(live.each).toBe(loneRide(false, true).each);
  });

  it('none of the six is seen before the last quarter of the move', () => {
    for (let k = 0; k <= 750; k += 1) for (const at of SIX) expect(seenLive(k / 1000, at)).toBe(0);
  });

  it('they come clockwise from NOW over the last quarter, never going back, and all stand whole at the move\'s end', () => {
    let before = SIX.map(() => 0);
    for (let k = 750; k <= 1000; k += 1) {
      const now = SIX.map((at) => seenLive(k / 1000, at));
      for (const at of SIX) { expect(now[at]).toBeGreaterThanOrEqual(before[at]!); if (at > 0) expect(now[at]).toBeLessThanOrEqual(now[at - 1]!); }
      before = now;
    }
    for (const at of SIX) expect(before[at]).toBeCloseTo(1, 9);
    expect(seenLive(0.76, 0)).toBeGreaterThan(0);
  });

  it('the film\'s road and the way to iPhone keep the ride as written', () => {
    for (const [isLive, toPad] of [[false, true], [true, false], [false, false]] as const) expect(loneRide(isLive, toPad)).toEqual({ from: 0.8, span: 0.2, each: 0.1 });
  });

  it('the slide reads the six by the one function, with the road', () => {
    const source = readFileSync(new URL('../src/ui/frame/slide.ts', import.meta.url), 'utf8');
    expect(source).toContain('const loneShown = (name: string): number => loneSeen(travel, lone.indexOf(name), lone.length, loneRide(now.live === true, toPad));');
  });
});

describe('the shade as handed, read back (D1233, B)', () => {
  it('the runtime keeps the shade of the frame drawn last and hands it by the name "shade", which the names list carries', () => {
    const source = readFileSync(new URL('../src/capture/drawn.ts', import.meta.url), 'utf8');
    expect(source).toContain("skyFrom: frame.skyFrom ?? null, shade: frame.shade ?? null };");
    expect(source).toContain("        case 'shade':");
    expect(source).toContain('          return seenDrawn ? seenDrawn.shade : null;');
    expect(source).toContain("'week', 'frame', 'shade', 'objects',");
  });
});
