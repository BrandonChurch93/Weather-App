// The fall of the sky's share toward the frame's foot (WATER.steepFall, WATER.steepShape; kit/FAULTS.md 72:
// "the sea is near black and flat"). The shape holds the sky over the middle of the sea and still lets the
// frame's foot go to the water's own colour. In numbers and in the shader's text.
import { describe, expect, it } from 'vitest';
import { backgroundFrag } from '../src/world/water/shaders';
import { WATER } from '../src/world/water/settings';

const steep = (over: number, width: number, shape: number): number => {
  const fall = Math.max(over, 0) / Math.max(width, 1e-4);
  return WATER.steepLeast + (1 - WATER.steepLeast) * Math.exp(-fall * (1 + (fall - 1) * shape));
};

describe('water-steep', () => {
  it('the shader falls by the layout\'s shape, and a shape of 0 is the old fall to the letter', () => {
    const src = backgroundFrag(WATER.trains);
    expect(src).toContain('uniform float uSteepShape;');
    expect(src).toContain('float fall = max(c - uSteep.x, 0.0) / max(uSteep.y, 1e-4);');
    expect(src).toContain('exp(-fall * mix(1.0, fall, uSteepShape))');
    for (const over of [0, 0.01, 0.05, 0.2]) expect(steep(over, 0.05, 0)).toBeCloseTo(WATER.steepLeast + (1 - WATER.steepLeast) * Math.exp(-over / 0.05), 12);
  });

  it('every layout\'s numbers are in bounds: a shape between 0 and 1, a fall that is not a step', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const [from, width] = WATER.steepFall[layout], shape = WATER.steepShape[layout];
      expect(shape).toBeGreaterThanOrEqual(0); expect(shape).toBeLessThanOrEqual(1);
      expect(from).toBeGreaterThan(0); expect(from).toBeLessThan(0.3);
      expect(width).toBeGreaterThanOrEqual(0.02); expect(width).toBeLessThanOrEqual(0.2);
    }
  });

  it('with the shape the sky is held near the first cosine and gone at the foot; the fall never rises', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const [, width] = WATER.steepFall[layout], shape = WATER.steepShape[layout];
      let last = 2;
      for (let over = 0; over <= 1; over += 0.001) { const s = steep(over, width, shape); expect(s).toBeLessThanOrEqual(last + 1e-12); expect(s).toBeGreaterThanOrEqual(WATER.steepLeast); last = s; }
      if (shape === 1) {
        expect(steep(width / 4, width, shape)).toBeGreaterThan(0.9); // held: the old fall stood at 0.78 here
        expect(steep(3 * width, width, shape)).toBeLessThan(0.001 + WATER.steepLeast); // the foot is the water's own colour
      }
    }
  });
});
