import { describe, expect, it } from 'vitest';
import { backgroundFrag } from '../src/world/water/shaders';
import { FAR_WATER } from '../src/world/sky/constants';

// The far mirror's read in the sea's pass: waves too small to draw still tilt the water, so far water returns the sky
// from above the horizon. The shader's text is checked for the read, and the read's own arithmetic for its bounds.
describe('sky far water', () => {
  const src = backgroundFrag(4);
  it('takes the ripple from the named setting, once, and lifts the mirrored ray by twice the mean tilt', () => {
    expect(src.split(FAR_WATER.rippleMeanSquare.toFixed(5)).length - 1).toBe(1);
    expect(src).toContain((2 * Math.PI / FAR_WATER.rippleLengthM).toFixed(2));
    expect(src).toContain('float tilt = lost / (th + 0.7978846 * sqrt(lost) + 1e-4);');
    expect(src).toContain('r.y + 2.0 * tilt');
  });
  it('the read uses only guarded maths, and the pass no clock or chance', () => {
    // Only the read's own lines: the rest of the pass is the world's builder's.
    const read = src.slice(src.indexOf('// The far mirror.'), src.indexOf('float c = min('));
    expect(read.length).toBeGreaterThan(200);
    expect(read).not.toMatch(/[^A-Za-z]normalize\(/);
    expect(read).not.toMatch(/[^A-Za-z]pow\(/);
    expect(read).not.toMatch(/[^A-Za-z]atan\(/);
    expect(src).not.toMatch(/Math\.random|Date\.now|performance\.now/);
  });
  it('the mean tilt of the faces seen falls as the eye looks more steeply and never passes the slopes\' own spread', () => {
    const tilt = (th: number, lost: number) => lost / (th + 0.7978846 * Math.sqrt(lost) + 1e-4);
    const lost = FAR_WATER.rippleMeanSquare;
    let last = Infinity;
    for (let th = 0; th <= 0.3; th += 0.005) {
      const t = tilt(th, lost);
      expect(t).toBeLessThanOrEqual(last);
      expect(t).toBeLessThanOrEqual(Math.sqrt(lost) / 0.7978846);
      last = t;
    }
    expect(tilt(0.3, lost)).toBeLessThan(0.01);
    expect(tilt(0.0166, 0)).toBe(0);
  });
});
