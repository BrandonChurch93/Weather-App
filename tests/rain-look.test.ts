import { describe, expect, test } from 'vitest';
import { RAIN } from '../src/world/weather/settings';
import { rainDress, rainUniforms, updateRainUniforms } from '../src/world/weather/setup';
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
  test('row 503: the ring\'s long streaks are longer and wider on iPad and iPhone, and Desktop\'s are as they were (D843)', () => {
    expect(RAIN.streak.layoutLen.desktop).toBe(1);
    expect(RAIN.lead.layoutWide.desktop).toBe(1);
    expect(RAIN.streak.layoutLen.ipad).toBeGreaterThanOrEqual(3); // MEASURED: 1.0 drew 3 / 3 / 1 long streaks for the picture's 9 / 13 / 4
    expect(RAIN.streak.layoutLen.iphone).toBeGreaterThan(RAIN.streak.layoutLen.ipad); // the phone's world is the fewest px a metre
    for (const layout of ['ipad', 'iphone'] as const) {
      expect(RAIN.lead.layoutWide[layout]).toBeGreaterThan(0.36); // 0.36 drew them 2.2 to 2.5 px wide for the pictures' 3.2 and over
      expect(RAIN.lead.wide * RAIN.lead.layoutWide[layout]).toBeLessThan(1); // still thin: under the floor's width
    }
  });
  test('row 503: a driven rain keeps the dress it had, and the ring\'s light rain keeps the layout\'s through its gust', () => {
    expect(RAIN.driven.len).toEqual({ desktop: 1, ipad: 1, iphone: 2.9 }); // the numbers that stood before row 503
    expect(RAIN.driven.wide).toEqual({ desktop: 1, ipad: 0.36, iphone: 0.36 });
    expect(RAIN.driven.cover).toEqual({ desktop: 1, ipad: 1, iphone: 1 });
    expect(RAIN.lead.layoutCover.desktop).toBe(1);
    expect(RAIN.driven.mph[0]).toBeGreaterThanOrEqual(RAIN.gust.toMph);
    expect(RAIN.driven.mph[1]).toBeGreaterThan(RAIN.driven.mph[0]);
    for (const layout of ['ipad', 'iphone'] as const) expect(RAIN.lead.layoutCover[layout]).toBeLessThan(1); // a wider line carries more light: its cover is less
    const air = (windMph: number) => ({ windMph, windFromDeg: 270, headingDeg: 0, visibilityM: 8000, objects: [{ part: RAIN.funnel.ringed.part }] as never }); // under the hour ring, where a hold on the lean may stand
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const set = () => rainUniforms({ shutterS: 1 / 48, minDrawPx: 1, focalPx: 1000, pixelRatio: 1, layout, level: 'high' });
      const own = set(), u = set(), was = [own.uStreak.value.w, own.uLead.value.z, own.uLeadSky.value.y];
      const now = () => [u.uStreak.value.w, u.uLead.value.z, u.uLeadSky.value.y];
      updateRainUniforms(u, air(RAIN.gust.toMph)); rainDress(u, own, own, 0);
      expect(now()).toEqual(was); // the ring's light rain at its gust's top: the layout's own, whole
      updateRainUniforms(u, air(81)); expect(u.uDrivenBy.value).toBe(1); rainDress(u, own, own, 0);
      expect(now()).toEqual(own.uDriven.value.toArray()); // a hurricane: what stood before
      if (layout === 'desktop') expect(now()).toEqual(was); // Desktop's two are one number
    }
  });
  test('row 503, step two: a speck is a short dash on iPad and iPhone, Desktop\'s is as it was, and a driven rain keeps the dot (D901, D931)', () => {
    expect(RAIN.streak.layoutSpeckShutter.desktop).toBe(RAIN.streak.speckShutter);
    expect(RAIN.streak.layoutSpeckRound.desktop).toBe(RAIN.streak.speckRound);
    for (const layout of ['ipad', 'iphone'] as const) {
      expect(RAIN.streak.layoutSpeckShutter[layout]).toBeGreaterThan(2); // MEASURED: at 2 the marks were still dots (61 of 103 under 6 px on iPad)
      expect(RAIN.streak.layoutSpeckShutter[layout]).toBeLessThan(4); // MEASURED: at 4 the median mark is over the pictures' (10.4 px to 7.1 on iPad)
      expect(RAIN.streak.layoutSpeckRound[layout]).toBeGreaterThanOrEqual(RAIN.streak.layoutSpeckShutter[layout]); // the cap never cuts the dash the shutter draws
    }
    const air = (windMph: number) => ({ windMph, windFromDeg: 270, headingDeg: 0, visibilityM: 8000, objects: [{ part: RAIN.funnel.ringed.part }] as never });
    const bare = rainUniforms({ shutterS: 1 / 48, minDrawPx: 1, focalPx: 1000, pixelRatio: 1, level: 'high' });
    expect([bare.uSpeckShut.value, bare.uSpeckRound.value.x]).toEqual([RAIN.streak.speckShutter, RAIN.streak.speckRound]); // no layout told: the settings' own
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const set = () => rainUniforms({ shutterS: 1 / 48, minDrawPx: 1, focalPx: 1000, pixelRatio: 1, layout, level: 'high' });
      const own = set(), u = set(), now = () => [u.uSpeckShut.value, u.uSpeckRound.value.x];
      expect(now()).toEqual([RAIN.streak.layoutSpeckShutter[layout], RAIN.streak.layoutSpeckRound[layout]]);
      expect(u.uSpeckRound.value.y).toBe(RAIN.streak.speckTail);
      updateRainUniforms(u, air(RAIN.gust.toMph)); rainDress(u, own, own, 0);
      expect(now()).toEqual([RAIN.streak.layoutSpeckShutter[layout], RAIN.streak.layoutSpeckRound[layout]]); // the ring's light rain through its gust: the layout's dash
      updateRainUniforms(u, air(81)); rainDress(u, own, own, 0);
      expect(now()).toEqual([RAIN.streak.speckShutter, RAIN.streak.speckRound]); // a hurricane: the dot that stood before
    }
  });
});
