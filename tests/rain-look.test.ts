import { describe, expect, test } from 'vitest';
import { RAIN } from '../src/world/weather/settings';
import { RAIN_FRAG, RAIN_VERT } from '../src/world/weather/shaders';

// The first look on rainbow (kit/FAULTS.md 70): the rain drew white beside an orange glow on the glass, in streaks
// of one length. What holds the mend: the fills give way to the sun where the sun reaches the rain, read through
// light() alone; the streaks are of many lengths by seed and thin to a point.
describe('the rain of the first look', () => {
  test('a mark keeps a small share of the fills under the sun and all of them under a closed sky', () => {
    expect(RAIN.sunFill).toBeGreaterThan(0);
    expect(RAIN.sunFill).toBeLessThan(0.5);
    expect(RAIN_FRAG).toContain('mix(1.0, uSunFill, sunLight.sunShare.x)');
  });
  test('the light is the one handed by light(): no colour of its own in the shader', () => {
    expect(RAIN_FRAG).toContain('Light sunLight = light(');
    expect(RAIN_FRAG).toContain('col += sunLight.sun * lit');
    expect(RAIN_FRAG).not.toMatch(/uTint|uWarm|uLamp/);
  });
  test('the streaks are of many lengths by seed: the longest at least five times the shortest', () => {
    const [short, long] = RAIN.streak.lenBy.share;
    expect(short).toBeLessThan(1);
    expect(long / short).toBeGreaterThanOrEqual(5);
    expect(RAIN.streak.lenBy.skew).toBeGreaterThan(1);
    expect(RAIN_VERT).toContain('uLenBy');
  });
  test('the threads are few, long and whole (the lead, Dec 5, 8:48 PM MT)', () => {
    expect(RAIN.lead.parts.most).toBe(1); // one thread, not a string of parts
    expect(RAIN.streak.lenM).toBeGreaterThanOrEqual(2 * 0.019); // two to three times the first look's length
    expect(RAIN.lead.fromMm).toBeGreaterThan(RAIN.bead.fromMm); // fewer threads than drops that raise a crown
    expect(RAIN.lead.foot.share).toBe(1); // each ends in a drop
  });
  test('a long streak thins to a point at its upper end and a speck keeps a tail', () => {
    expect(RAIN.lead.top[0]).toBeLessThanOrEqual(0.3);
    expect(RAIN.streak.speckTail).toBeGreaterThan(0.5);
    expect(RAIN.lead.sun).toBeGreaterThan(RAIN.sunRim[1]);
  });
});
