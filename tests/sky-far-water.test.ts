import { describe, expect, it } from 'vitest';
import { FAR_WATER } from '../src/world/sky/constants';

// The far mirror's read in the sea's pass belongs to the water's builder; the numbers it reads (FAR_WATER) are the
// sky's. These cases judge the numbers by what they do in the read's arithmetic, never by the text of that code.
describe('sky far water', () => {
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
  it('the settings are a slope and a length of ripple, in range', () => {
    // Cox and Munk (1954): the mean square slope of a wind-roughened sea is of the order 0.003 + 0.005 x wind (m/s).
    expect(FAR_WATER.rippleMeanSquare).toBeGreaterThan(0);
    expect(FAR_WATER.rippleMeanSquare).toBeLessThan(0.003 + 0.00512 * 4.0);
    expect(FAR_WATER.rippleLengthM).toBeGreaterThan(0.001);
    expect(FAR_WATER.rippleLengthM).toBeLessThan(1);
  });
  it.todo('the far read\'s result for a given ray, through a function the water\'s builder exports (asked of /root/water_builder): the mirrored ray leaves higher by twice the mean tilt, and the read takes FAR_WATER once');
});
