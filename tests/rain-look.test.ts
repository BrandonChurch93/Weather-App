import { describe, expect, test } from 'vitest';
import { RAIN } from '../src/world/weather/settings';
import { RAIN_FRAG, RAIN_VERT } from '../src/world/weather/shaders';

// The first look on rainbow (kit/FAULTS.md 70): the rain drew white beside an orange glow on the glass, in streaks
// of one length. What holds the mend: the fills give way to the sun where the sun reaches the rain, read through
// light() alone; the streaks are of many lengths by seed and thin to a point.
describe('the rain of the first look', () => {
  test('a mark keeps a small share of the fills under the sun and all of them under a closed sky', () => {
    expect(RAIN.sunFill).toBeGreaterThan(0);
    expect(RAIN.sunFill).toBeLessThan(1); // the lead, Dec 6, 12:09 AM MT: pale rose cream by the mended measure, so most of the fill stays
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
    expect(RAIN.lead.parts.gapLight).toBeGreaterThanOrEqual(0.3); // one thread, never a string of dashes: lit in runs (Dec 6, 12:09 AM MT)
    expect(RAIN.lead.parts.shape.light).toBeGreaterThanOrEqual(0.5);
    expect(RAIN.lead.parts.most).toBeLessThanOrEqual(4);
    expect(RAIN.streak.lenM).toBeGreaterThan(0.015); // longer than the first look's, to the picture's 24 px at p90
    expect(RAIN.lead.fromMm).toBeGreaterThan(RAIN.bead.fromMm); // fewer threads than drops that raise a crown
    expect(RAIN.lead.wide).toBeLessThan(1); // thin: under the floor's width (Dec 6, 1:31 AM MT: the picture's threads are 3 px at the median, ours were 2)
    expect(RAIN.lead.top[1]).toBeLessThanOrEqual(0.5); // the thread thins upward to nothing (the lead, 10:52 PM MT)
    expect(RAIN.lead.top[0]).toBeLessThanOrEqual(0.5);
  });
  test('a drop is the swollen foot of a tapered thread, a lens; few stand alone; a speck is a small drop with a short tail', () => {
    expect(RAIN.lead.foot.share).toBeGreaterThan(0.1); // Dec 6, 12:09 AM MT: of the picture's threads 32 % end in a drop, the rest are bare
    expect(RAIN.lead.foot.share).toBeLessThanOrEqual(1);
    expect(RAIN.lead.foot.lens.core).toBeGreaterThan(0.3); // a dark core
    expect(RAIN.lead.foot.lens.sun).toBeGreaterThan(0); // lit on the sun's side by light().sun, so warm
    expect(RAIN.lead.foot.wide[0]).toBeGreaterThanOrEqual(3); // a drop, several times the thread's width
    expect(RAIN.lead.foot.swell).toBeGreaterThan(0); // the thread widens into it: a teardrop, not a ball on a line
    expect(RAIN.bead.apart).toBeLessThan(0.5); // the picture's tile: 31 of 114 drops stand alone (Dec 6, 12:09 AM MT: most threads are bare)
    expect(RAIN.streak.speckTail).toBeGreaterThan(0);
    expect(RAIN.streak.speckTail).toBeLessThan(0.5);
    expect(RAIN.lead.sun).toBeGreaterThan(RAIN.sunRim[1]);
  });
  test('a mark takes light at its sides (the dark edge), only where the light shows a body, and never past its most', () => {
    expect(RAIN_FRAG).toContain('uniform vec3 uTake;');
    expect(RAIN_FRAG).toContain('float take = min(uTake.x * dropLight * ');
    expect(RAIN_FRAG).toContain('max(max(a * uAdd.x, take), hid)');
    expect(RAIN.take.k).toBeGreaterThan(0);
    expect(RAIN.take.most).toBeLessThanOrEqual(0.4); // no mark's side darker than 0.6 of its ground
  });
});
