// `heading` (kit/spec/MOTION.md 12.15, 12.4; kit/spec/DATA.md 10.10): for each
// of the 25 sets the camera's heading on Now is the one given there within
// 1 degree. The config holds DATA 10.10's headings (`kinds.<kind>.headingDeg`;
// tests/astro.test.ts proves them against the sun and moon). Here: the staged
// camera carries them on every layout and on the other screens of the place,
// and the rules of 12.4 that need no sun or moon give the same figure. Guard 2
// is held on the staged frame: the real sun or moon is never seen inside it
// beside a glass one.
import { describe, expect, it } from 'vitest';
import type { WorldFrame } from '../src/core/frame';
import { moonPosition, sunPosition } from '../src/data/astro';
import { LAYOUTS, config, staged } from './camera-shared';

/** Degrees: the test's tolerance (12.15). */
const HEADING_DEG = 1;
const WIND_KINDS = ['rain', 'showers', 'heavy_rain', 'thunderstorm', 'snow', 'blizzard', 'ice', 'fog', 'dust', 'windy', 'tornado', 'hurricane', 'cloudy'];
const FIXED: Record<string, number> = { stars: 180, northern_lights: 0 };
const apart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const heading = config.camera.heading as unknown as { calmMph: number };
/** The showcase place (Denver), where the 25 sets are (kit/spec/DATA.md 10.10). */
const PLACE = { latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609 };
const RAD = Math.PI / 180;

/** The parts that are a glass sun or a glass moon, by the last word of their names in parts/PARTS.json (the sun is an orb in the kinds of heat and haze, the moon a crescent or a sphere). */
const GLASS_BODY = { sun: /-(sun|orb)$/, moon: /-(crescent|sphere)$/ } as const;

/** The glass bodies a staged Now sculpture carries: its own objects (`now.`) whose part is a glass sun or a glass moon. */
function glassBodies(frame: WorldFrame): ('sun' | 'moon')[] {
  const parts = frame.objects.filter((object) => object.id.startsWith('now.')).map((object) => object.part);
  return (['sun', 'moon'] as const).filter((body) => parts.some((part) => GLASS_BODY[body].test(part)));
}

/** Where the staged camera sees a direction of the sky, CSS px; null behind the camera. A level camera: the horizon is its row. */
function seenInSky(frame: WorldFrame, altitudeDeg: number, azimuthDeg: number): [number, number] | null {
  const { camera } = frame;
  const turn = (((azimuthDeg - camera.headingDeg + 540) % 360) - 180) * RAD;
  if (Math.abs(turn) >= Math.PI / 2) return null;
  return [camera.axisX + camera.focalPx * Math.tan(turn), camera.horizonY! - (camera.focalPx * Math.tan(altitudeDeg * RAD)) / Math.cos(turn)];
}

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

  // Guard 2 (12.4) on the staged frame: where the staged Now sculpture carries a glass sun or a glass moon, the real one,
  // at the set's own instant over the showcase place, is seen by the staged camera (its heading, focal length, axis and
  // horizon row) outside the frame's four sides, or it is under the horizon, where the sea hides it.
  const glassKinds: string[] = [];
  for (const kind of Object.keys(config.kinds)) {
    const bodies = glassBodies(staged(`/now?kind=${kind}`, 'desktop'));
    if (bodies.length === 0) continue;
    glassKinds.push(kind);
    it(`${kind}: guard 2, the real ${bodies.join(' and ')} never stands inside the staged frame beside the glass one`, () => {
      const instant = Date.parse(config.kinds[kind].testTime);
      for (const layout of LAYOUTS) {
        const frame = staged(`/now?kind=${kind}`, layout);
        expect(glassBodies(frame)).toEqual(bodies);
        for (const body of bodies) {
          const sky = body === 'sun' ? sunPosition(instant, PLACE) : moonPosition(instant, PLACE);
          const seen = seenInSky(frame, sky.altitudeDeg, sky.azimuthDeg);
          const size = config.sizes[layout];
          const inside = seen !== null && sky.altitudeDeg > 0 && seen[0] >= 0 && seen[0] <= size.width && seen[1] >= 0 && seen[1] <= size.height;
          expect(inside, `${layout}: the real ${body} at altitude ${sky.altitudeDeg.toFixed(1)}, azimuth ${sky.azimuthDeg.toFixed(1)}, heading ${frame.camera.headingDeg}, seen at ${seen ? seen.map((n) => Math.round(n)).join(', ') : 'behind the camera'}`).toBe(false);
        }
      }
    });
  }
  it('guard 2 has kinds to hold: some staged sculpture carries a glass sun and some a glass moon', () => {
    const all = glassKinds.flatMap((kind) => glassBodies(staged(`/now?kind=${kind}`, 'desktop')));
    expect(all).toContain('sun');
    expect(all).toContain('moon');
  });
});
