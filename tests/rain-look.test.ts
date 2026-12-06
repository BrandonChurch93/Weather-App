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
  test('the threads are many, thin, whole and evenly lit (the lead, Dec 5, 8:48 and 9:38 PM MT)', () => {
    expect(RAIN.lead.parts.gapLight).toBe(1); // one thread, never a string of dashes
    expect(RAIN.lead.parts.shape.light).toBe(1);
    expect(RAIN.lead.parts.most).toBeLessThanOrEqual(2); // at most one drop part way down
    expect(RAIN.streak.lenM).toBeGreaterThan(0.015); // longer than the first look's, to the picture's 24 px at p90
    expect(RAIN.lead.fromMm).toBeGreaterThan(RAIN.bead.fromMm); // fewer threads than drops that raise a crown
    expect(RAIN.lead.wide).toBeLessThan(0.6); // thin: under the floor's width
    expect(RAIN.lead.top[1]).toBeGreaterThanOrEqual(0.8); // no fade toward the upper end
    expect(RAIN.lead.top[0]).toBeGreaterThanOrEqual(0.8);
  });
  test('about one thread in five ends in a drop, a lens; more drops fall alone; a speck is a small drop with a short tail', () => {
    expect(RAIN.lead.foot.share).toBeGreaterThan(0.05); // the picture's tile: 17 of 80 threads end in a drop
    expect(RAIN.lead.foot.share).toBeLessThan(0.4);
    expect(RAIN.lead.foot.lens.core).toBeGreaterThan(0.3); // a dark core
    expect(RAIN.lead.foot.lens.sun).toBeGreaterThan(0); // lit on the sun's side by light().sun, so warm
    expect(RAIN.lead.foot.wide[0]).toBeGreaterThanOrEqual(3); // a drop, several times the thread's width
    expect(RAIN.lead.foot.swell).toBeGreaterThan(0); // the thread widens into it: a teardrop, not a ball on a line
    expect(RAIN.bead.apart).toBeGreaterThan(RAIN.lead.foot.share); // the picture's tile: 57 drops alone beside 17 on a thread
    expect(RAIN.bead.apart).toBeLessThan(1);
    expect(RAIN.streak.speckTail).toBeGreaterThan(0);
    expect(RAIN.streak.speckTail).toBeLessThan(0.5);
    expect(RAIN.lead.sun).toBeGreaterThan(RAIN.sunRim[1]);
  });
});
