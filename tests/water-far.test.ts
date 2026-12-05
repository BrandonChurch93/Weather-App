// The far read (src/world/water/far.ts): the plain function and the shader's lines are one sum from one set of
// constants; far water under the horizon returns the sky from above the horizon's own row.
import { describe, expect, it } from 'vitest';
import { FAR, FAR_GLSL, farRead } from '../src/world/water/far';
import { backgroundFrag } from '../src/world/water/shaders';

const down = (deg: number): [number, number, number] => [0, -Math.sin((deg * Math.PI) / 180), -Math.cos((deg * Math.PI) / 180)];

describe('water-far', () => {
  it('the sea\'s shader holds the far read\'s lines, built from the same constants', () => {
    expect(backgroundFrag(9)).toContain(FAR_GLSL);
    expect(FAR_GLSL).toContain(FAR.rippleFade.toFixed(4));
    expect(FAR_GLSL).toContain(FAR.meanFace.toFixed(7));
  });

  it('flat water seen close returns the mirrored ray; far water returns the sky from higher up', () => {
    const near = farRead(down(20), 0, 0);
    expect(near.tilt).toBe(0);
    expect(near.up).toBeCloseTo(Math.sin((20 * Math.PI) / 180) + FAR.lift, 3);
    const far = farRead(down(0.2), 0, 1);
    expect(far.tilt).toBeGreaterThan(0);
    expect(far.up).toBeGreaterThan(Math.sin((0.2 * Math.PI) / 180) + FAR.lift);
    expect(farRead(down(0.2), 4e-4, 1).up).toBeGreaterThan(far.up);
  });
});
