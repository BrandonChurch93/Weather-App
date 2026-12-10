// The fine set's reads across the view (WATER.footAcross; kit/FAULTS.md 153: a lattice of dots on fog's sea at noon
// on iPhone). A set's reads lie along the view; the fine set's inner and outer reads are moved to either side of
// that line, so the grid of the level read is softened across the view too. In numbers and in the shader's text.
import { describe, expect, it } from 'vitest';
import { backgroundFrag } from '../src/world/water/shaders';
import { WATER } from '../src/world/water/settings';

const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
// MEASURED Dec 7 on iPhone, fog at noon, frame 240 (see settings): the lattice's peak fell from 15 to 4 at 1 texel,
// 2 at 1.5, 4 at 2, and stood at 15 again at 3. The bounds are the two that left a peak of 4.
const ACROSS_LEAST = 1, ACROSS_MOST = 2;
// The share of `footAcross` a read is moved by, as the shader writes it.
const PAIR = 2; // with two reads both sides are 0: the shader leaves the text out there (#if FOOTB > 2)
const side = (j: number, reads: number): number => Math.abs(j - 0.5 * (reads - 1)) - 0.25 * reads;

describe('water-foot-across', () => {
  it('the two sides stand between the two texel steps that left the lattice faint', () => {
    expect(WATER.footAcross).toBeGreaterThanOrEqual(ACROSS_LEAST);
    expect(WATER.footAcross).toBeLessThanOrEqual(ACROSS_MOST);
  });

  it('moves no read where a layout takes two, and the mean of the reads stays on the line', () => {
    for (const layout of LAYOUTS) {
      const reads = WATER.footTaps[layout][1];
      const sides = Array.from({ length: reads }, (_, j) => side(j, reads));
      expect(sides.reduce((a, b) => a + b, 0)).toBe(0);
      sides.forEach((s, j) => expect(s).toBe(sides[reads - 1 - j])); // the same either end: no lean to a diagonal
      if (reads === PAIR) sides.forEach((s) => expect(s).toBe(0));
    }
    const four = WATER.footTaps.iphone[1];
    expect(Array.from({ length: four }, (_, j) => side(j, four))).toEqual([0.5, -0.5, -0.5, 0.5]);
  });

  it('is written once, on the fine set\'s reads alone', () => {
    const src = backgroundFrag(WATER.trains);
    const once = (text: string) => expect(src.split(text).length - 1).toBe(1);
    once(`vec2 zig = vec2(-along.y, along.x) * (uTile.w * exp2(tapB) * ${WATER.footAcross.toFixed(2)}) * (1.0 - uTapFold);`);
    once('(mix((float(j) + 0.5) / float(FOOTB) - 0.5, (float(j * 2 / FOOTB) + 0.5) / 2.0 - 0.5, uTapFold) * reach) + zig * (abs(float(j) - 0.5 * float(FOOTB - 1)) - 0.25 * float(FOOTB))) * uTile.y, tapB).ba - 0.5;');
    expect(src.split('zig').length - 1).toBe(2);
    // A layout of two reads keeps the old read, text for text: both forms stand under one switch on the count.
    const from = src.indexOf('#if FOOTB > 2\n'), other = src.indexOf('#else\n', from), end = src.indexOf('#endif\n', other);
    expect(from).toBeGreaterThan(0); expect(other).toBeGreaterThan(from); expect(end).toBeGreaterThan(other);
    expect(src.slice(from, other)).toContain('zig');
    expect(src.slice(other, end).trim()).toBe('#else\n    for(int j = 0; j < FOOTB; j++) slB += textureLod(uSea, (p.xz + along * (((float(j) + 0.5) / float(FOOTB) - 0.5) * reach)) * uTile.y, tapB).ba - 0.5;');
    expect(WATER.footTaps.desktop[1]).toBe(2); expect(WATER.footTaps.ipad[1]).toBe(2);
  });
});
