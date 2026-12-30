// THE LAND'S LIGHT IS LAID WITHOUT WASTE, AND IS THE SAME BYTES (src/world/land/night.ts, src/data/astro): the sun's
// height for many places under one sun is the data's own function to the last bit, the picture laid is the bytes the
// place-by-place laying made, and a sun that changes no place's own light lays nothing.
import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/core/config';
import { latitudeTerms, subsolarPoint, sunAltitudeFromSubsolar, sunAltitudesFromSubsolar, type SubsolarPoint } from '../src/data/astro';
import { gridOfTexel, landPlace } from '../src/world/land/index';
import { nightLight, nightPicture } from '../src/world/land/night';
import { NIGHT } from '../src/world/land/settings';
import { readJson } from './helpers';
import { fields, rectangle } from './land-shared';

const config = readJson<AppConfig>('config/showcase.json');
const MOMENT = Date.parse(config.showcase.moment), HOUR_MS = 3600000;

/** The places of the picture's texels, as the picture keeps them (32-bit numbers). */
function places(width: number, height: number): { latitudes: Float32Array; longitudes: Float32Array } {
  const latitudes = new Float32Array(width * height), longitudes = new Float32Array(width * height);
  for (let v = 0; v < height; v++) for (let u = 0; u < width; u++) {
    const at = gridOfTexel(rectangle, width, height, u + 0.5, v + 0.5), place = landPlace(fields.grid, at.x, at.y);
    latitudes[v * width + u] = place.latitude; longitudes[v * width + u] = place.longitude;
  }
  return { latitudes, longitudes };
}

/** The bytes as the laying made them place by place before (no light thrown, the whole kept): the sun's, and the leaving end's by its part. */
function bytesByPlace(at: { latitudes: Float32Array; longitudes: Float32Array }, sun: SubsolarPoint | null, left: { point: SubsolarPoint; part: number } | null, most: number): Uint8Array {
  const count = at.latitudes.length, bytes = new Uint8Array(count * 4), part = left ? Math.round(Math.min(1, Math.max(0, left.part)) * 256) / 256 : 0;
  const ownLeft = left && part > 0 ? new Float32Array(count * 4) : null;
  if (ownLeft && left) for (let i = 0; i < count; i++) ownLeft.set(nightLight(sunAltitudeFromSubsolar(left.point, at.latitudes[i]!, at.longitudes[i]!)), i * 4);
  for (let i = 0; i < count; i++) {
    const light = sun ? nightLight(sunAltitudeFromSubsolar(sun, at.latitudes[i]!, at.longitudes[i]!)) : NIGHT.day;
    let red = light[0]!, green = light[1]!, blue = light[2]!, lines = light[3]!;
    if (part > 0 && ownLeft) { red += (ownLeft[i * 4]! - red) * part; green += (ownLeft[i * 4 + 1]! - green) * part; blue += (ownLeft[i * 4 + 2]! - blue) * part; lines += (ownLeft[i * 4 + 3]! - lines) * part; }
    bytes[i * 4] = Math.round((Math.min(most, red) / most) * 255); bytes[i * 4 + 1] = Math.round((Math.min(most, green) / most) * 255); bytes[i * 4 + 2] = Math.round((Math.min(most, blue) / most) * 255); bytes[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, lines)) * 255);
  }
  return bytes;
}

describe('the land\'s light is laid without waste', () => {
  it('the sun\'s height for many places under one sun is the data\'s own function to the last bit', () => {
    const latitudes = new Float32Array(4000), longitudes = new Float32Array(4000);
    for (let i = 0; i < 4000; i++) { latitudes[i] = -89.9 + (i % 80) * 2.2748 + i * 1e-4; longitudes[i] = -179.9 + Math.floor(i / 80) * 7.1963 + i * 3e-4; }
    const terms = latitudeTerms(latitudes), out = new Float64Array(4000);
    for (const sun of [subsolarPoint(MOMENT), subsolarPoint(MOMENT + 5 * HOUR_MS), subsolarPoint(MOMENT + 1000), { latDeg: -23.44, lonDeg: 179.99 }, { latDeg: 23.44, lonDeg: -0.0001 }, { latDeg: 0, lonDeg: 0 }]) {
      sunAltitudesFromSubsolar(sun, terms, longitudes, out);
      let differ = 0;
      for (let i = 0; i < 4000; i++) if (!Object.is(out[i], sunAltitudeFromSubsolar(sun, latitudes[i]!, longitudes[i]!))) differ += 1;
      expect(differ).toBe(0);
    }
  });

  it('the picture laid is the bytes the place-by-place laying made: by the hour, a second on, with a leaving end, and with no sun', () => {
    const picture = nightPicture(fields.grid, rectangle), at = places(picture.width, picture.height);
    const suns: (SubsolarPoint | null)[] = [-6, -3, -1, 0, 1, 2, 3, 5, 9, 14].map((hours) => subsolarPoint(MOMENT + hours * HOUR_MS));
    suns.push(subsolarPoint(MOMENT + 1000), subsolarPoint(MOMENT + 2000), null, subsolarPoint(MOMENT));
    let differ = 0;
    for (const sun of suns) {
      picture.lay(sun);
      const want = bytesByPlace(at, sun, null, picture.most);
      for (let i = 0; i < want.length; i++) if (picture.bytes[i] !== want[i]) differ += 1;
    }
    expect(differ).toBe(0);
    for (const [hours, leftHours, part] of [[0, 3, 0.25], [0, 3, 0.75], [1, -4, 0.5], [2, 9, 1]] as const) {
      const sun = subsolarPoint(MOMENT + hours * HOUR_MS), left = { point: subsolarPoint(MOMENT + leftHours * HOUR_MS), part };
      picture.lay(sun, [], [1, 1, 1], left);
      const want = bytesByPlace(at, sun, left, picture.most);
      for (let i = 0; i < want.length; i++) if (picture.bytes[i] !== want[i]) differ += 1;
    }
    expect(differ).toBe(0);
  });

  it('a sun that changes no place\'s own light lays nothing, and the bytes are those a laying anew makes; a sun that changes one lays', () => {
    // The whole land in the day: the sun over the land's middle, and a second on.
    const noon: SubsolarPoint = { latDeg: 23, lonDeg: -98 }, next: SubsolarPoint = { latDeg: 23, lonDeg: -98.004 };
    const picture = nightPicture(fields.grid, rectangle), at = places(picture.width, picture.height);
    for (let i = 0; i < at.latitudes.length; i++) expect(sunAltitudeFromSubsolar(next, at.latitudes[i]!, at.longitudes[i]!)).toBeGreaterThan(NIGHT.dayDeg);
    expect(picture.lay(noon)).toBe(true);
    expect(picture.lay(next)).toBe(false);
    expect([...picture.bytes]).toEqual([...bytesByPlace(at, next, null, picture.most)]);
    expect(Number.isFinite(picture.sunDegAt(10, 10))).toBe(true);
    // And the sun is the last one handed, though no place was asked of it.
    expect(picture.sunDegAt(10, 10)).toBe(sunAltitudeFromSubsolar(next, at.latitudes[10 * picture.width + 10]!, at.longitudes[10 * picture.width + 10]!));
    // What else the bytes are made of is still read: a share kept that changed lays, with the same sun's light.
    expect(picture.lay({ latDeg: 23, lonDeg: -98.008 }, [], [0.5, 0.5, 0.5])).toBe(true);
    // At the authored moment the line between day and night is on the land: a second on, places' own light is another.
    expect(picture.lay(subsolarPoint(MOMENT))).toBe(true);
    expect(picture.lay(subsolarPoint(MOMENT + 1000))).toBe(true);
    expect([...picture.bytes]).toEqual([...bytesByPlace(at, subsolarPoint(MOMENT + 1000), null, picture.most)]);
  });

  it('twelve hours through a dusk, half a minute a step: at every step the bytes are the place-by-place laying\'s, and a step that lays nothing has the bytes of the step before', () => {
    // A smaller picture of the same land (the same code, a sixteenth of the places), so every step is held to the laying by place.
    const set = { ...NIGHT, picture: [80, 47] } as unknown as typeof NIGHT;
    const picture = nightPicture(fields.grid, rectangle, set), at = places(picture.width, picture.height);
    const byPlace = (sun: SubsolarPoint): Uint8Array => {
      const bytes = new Uint8Array(at.latitudes.length * 4);
      for (let i = 0; i < at.latitudes.length; i++) {
        const light = nightLight(sunAltitudeFromSubsolar(sun, at.latitudes[i]!, at.longitudes[i]!), set);
        for (let c = 0; c < 3; c++) bytes[i * 4 + c] = Math.round((Math.min(picture.most, light[c]!) / picture.most) * 255);
        bytes[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, light[3]!)) * 255);
      }
      return bytes;
    };
    let differ = 0, laidNone = 0, laidNoneOther = 0, before = new Uint8Array(0);
    for (let step = 0; step <= 1440; step++) {
      const sun = subsolarPoint(MOMENT - 6 * HOUR_MS + step * 30000), laid = picture.lay(sun), want = byPlace(sun);
      for (let i = 0; i < want.length; i++) if (picture.bytes[i] !== want[i]) differ += 1;
      if (!laid) { laidNone += 1; for (let i = 0; i < want.length; i++) if (before[i] !== want[i]) { laidNoneOther += 1; break; } }
      before = picture.bytes.slice();
    }
    expect(differ).toBe(0);
    expect(laidNoneOther).toBe(0);
    // Both sides of the dusk are in the twelve hours: steps of the whole day and of the whole night laid nothing.
    expect(laidNone).toBeGreaterThan(200);
    console.log(`MEASURED: ${laidNone} of 1441 steps laid nothing`);
  });
});
