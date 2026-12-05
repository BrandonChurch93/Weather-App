// `heading` (kit/spec/MOTION.md 12.15, 12.4; kit/spec/DATA.md 10.10): for each
// of the 25 sets the camera's heading on Now is the one given there within
// 1 degree. The config holds DATA 10.10's headings (`kinds.<kind>.headingDeg`;
// tests/astro.test.ts proves them against the sun and moon). Here: the staged
// camera carries them on every layout and on the other screens of the place,
// and the rules of 12.4 that need no sun or moon give the same figure.
import { describe, expect, it } from 'vitest';
import { LAYOUTS, config, staged } from './camera-shared';

/** Degrees: the test's tolerance (12.15). */
const HEADING_DEG = 1;
const WIND_KINDS = ['rain', 'showers', 'heavy_rain', 'thunderstorm', 'snow', 'blizzard', 'ice', 'fog', 'dust', 'windy', 'tornado', 'hurricane', 'cloudy'];
const FIXED: Record<string, number> = { stars: 180, northern_lights: 0 };
const apart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const heading = config.camera.heading as unknown as { calmMph: number };

describe('heading', () => {
  for (const [kind, set] of Object.entries(config.kinds)) {
    it(`${kind}: the staged camera looks toward ${set.headingDeg} degrees on the three layouts, and every screen of the place keeps it`, () => {
      for (const layout of LAYOUTS) {
        expect(apart(staged(`/now?kind=${kind}`, layout).camera.headingDeg, set.headingDeg)).toBeLessThanOrEqual(HEADING_DEG);
        for (const route of ['tonight', 'week', 'wind']) expect(apart(staged(`/${route}?kind=${kind}`, layout).camera.headingDeg, set.headingDeg)).toBeLessThanOrEqual(HEADING_DEG);
      }
    });
  }
  for (const kind of WIND_KINDS) {
    it(`${kind}: a wind kind looks 90 degrees right of where the wind comes from, unless guard 1 (calm) sends it to the clear rule`, () => {
      const set = config.kinds[kind];
      if (set.windMph < heading.calmMph) return; // Guard 1: the clear rule, which needs the sun or moon (tests/astro.test.ts).
      expect(apart(set.headingDeg, (set.windFromDeg + 90) % 360)).toBeLessThanOrEqual(HEADING_DEG);
    });
  }
  for (const [kind, degrees] of Object.entries(FIXED)) {
    it(`${kind}: looks toward ${degrees} degrees`, () => expect(apart(config.kinds[kind].headingDeg, degrees)).toBeLessThanOrEqual(HEADING_DEG));
  }
  it.todo('guard 2 on the staged frame: the real sun or moon never stands inside the frame of a kind with a glass one; needs the sky bodies staged as objects with their azimuth (tests/astro.test.ts holds the arithmetic on the config today)');
});
