// TODAY ON A NARROW PHONE: A POINT'S TYPE STAYS WHOLE IN THE WINDOW (kit/spec/SCREENS.md 4 and 8, R44).
// FOUND Dec 14, 2026 by the frame seat on a phone 320 wide at the text size 1.3: the first hour's type stood on the
// window's left edge and the last hour's was cut by its right edge. The points stand from the window's centre, so on a
// window narrower than the pictures' the outer two stand near its edges. The numbers are read, never typed.
import { describe, expect, it } from 'vitest';
import { POINT_EDGE, POINTS, pointIn } from '../src/ui/screens/tonight';
import { labelWide, roleWide } from '../src/ui/frame/typeBox';
import { TEXT_SIZE_FACTOR } from '../src/ui/type/settings';

const REFERENCE = 393;
/** The points' centres on a phone `W` wide: the pictures' places, from the window's centre. */
const centres = (W: number): number[] => POINTS.iphone.map(([x]) => x - REFERENCE / 2 + W / 2);
/** The most a point's two lines take at the text size f, px. */
const wide = (label: string, value: string, f: number): number => Math.max(labelWide(label, 'iphone'), roleWide(value, 'value', 'iphone')) * f;
const WORDS: readonly (readonly [string, string])[] = [['NOW', '61°'], ['1 AM', '58°'], ['12 AM', '100°'], ['10 PM', '-12°']];
const SIZES = [TEXT_SIZE_FACTOR.min, 1.15, TEXT_SIZE_FACTOR.max];

describe('Today on a phone: a point\'s type keeps inside the window', () => {
  it('on the pictures\' width no point moves, at any text size', () => {
    for (const f of SIZES) for (const [label, value] of WORDS) for (const x of centres(REFERENCE)) expect(pointIn(x, wide(label, value, f), REFERENCE)).toBe(0);
  });
  it('on a window 320 wide the outer two move in at the largest size, and the three between stay over their points', () => {
    const at = centres(320);
    const w = wide('1 AM', '58°', TEXT_SIZE_FACTOR.max);
    expect(pointIn(at[0]!, w, 320)).toBeGreaterThan(0);
    expect(pointIn(at[at.length - 1]!, w, 320)).toBeLessThan(0);
    for (const x of at.slice(1, -1)) expect(pointIn(x, w, 320)).toBe(0);
  });
  it('a moved point\'s type ends the edge\'s room inside the window, and no further in than that', () => {
    for (const W of [320, 340, 360]) for (const f of SIZES) for (const [label, value] of WORDS) for (const x of centres(W)) {
      const w = wide(label, value, f);
      const to = x + pointIn(x, w, W);
      expect(to - w / 2).toBeGreaterThanOrEqual(POINT_EDGE - 1e-9);
      expect(to + w / 2).toBeLessThanOrEqual(W - POINT_EDGE + 1e-9);
      if (to !== x) expect(Math.min(to - w / 2, W - to - w / 2)).toBeCloseTo(POINT_EDGE, 9);
    }
  });
  it('two points beside each other still keep apart after the move', () => {
    for (const W of [320, 340, 360]) for (const f of SIZES) {
      const w = wide('12 AM', '100°', f);
      const to = centres(W).map((x) => x + pointIn(x, w, W));
      for (let i = 1; i < to.length; i++) expect(to[i]! - to[i - 1]!).toBeGreaterThan(w);
    }
  });
  it('type wider than the window stands on its middle', () => {
    expect(10 + pointIn(10, 400, 320)).toBe(160);
  });
  it('the edge\'s room is 4 px', () => {
    expect(POINT_EDGE).toBe(4);
  });
});
