// The edge of night on the Map's land (kit/03-METHOD.md part 13, `map-night`; kit/spec/MOTION.md 8.2; DATA 5.6):
// at the authored moment New York is on the night side, Los Angeles on the day side, and the sun at Denver is 7.5 degrees
// up; and the line between day and night, as the land's picture of its light holds it, lies where the sun's height is
// -0.833 degrees at five times, within 1% of the slab's width. The sun's height is the data's own function throughout.
import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/core/config';
import { subsolarPoint, sunAltitudeFromSubsolar } from '../src/data/astro';
import { DAY_SUN_ALTITUDE_DEG } from '../src/data/astro/settings';
import { gridOfTexel, landExtent, landGrid, landPlace, texelOf } from '../src/world/land/index';
import { nightLight, nightPicture } from '../src/world/land/night';
import { NIGHT } from '../src/world/land/settings';
import { readJson } from './helpers';
import { baked, fields, rectangle } from './land-shared';

const config = readJson<AppConfig>('config/showcase.json');
const MOMENT = Date.parse(config.showcase.moment);
const HOUR_MS = 3600000;
const CITIES = { newYork: [40.7128, -74.006], losAngeles: [34.0522, -118.2437], denver: [39.7392, -104.9903] } as const;

/** The picture's light at a point of it (texels), read between its texels as the glass reads it: red, green, blue, the lines' share. */
function lightAt(picture: ReturnType<typeof nightPicture>, u: number, v: number): number[] {
  const x = Math.min(picture.width - 1, Math.max(0, u - 0.5)), y = Math.min(picture.height - 1, Math.max(0, v - 0.5));
  const x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.min(picture.width - 1, x0 + 1), y1 = Math.min(picture.height - 1, y0 + 1), fx = x - x0, fy = y - y0;
  const byte = (px: number, py: number, c: number): number => picture.bytes[(py * picture.width + px) * 4 + c]!;
  return [0, 1, 2, 3].map((c) => ((byte(x0, y0, c) * (1 - fx) + byte(x1, y0, c) * fx) * (1 - fy) + (byte(x0, y1, c) * (1 - fx) + byte(x1, y1, c) * fx) * fy) / 255 * (c < 3 ? picture.most : 1));
}

describe('map-night: the edge of night on the land', () => {
  it('the light by the sun\'s height: the night beyond the band, the line\'s own light on the line, the day whole', () => {
    expect(nightLight(-30)).toEqual([...NIGHT.night]);
    expect(nightLight(NIGHT.bandEndDeg)).toEqual([...NIGHT.night]);
    // At a stop between two the light is the stop's own to the last bits of a float (the run between is a sum).
    for (const [deg, at] of [[DAY_SUN_ALTITUDE_DEG, NIGHT.line], [NIGHT.pinkDeg, NIGHT.pink], [NIGHT.dayDeg, NIGHT.day]] as const) nightLight(deg).forEach((share, c) => expect(share).toBeCloseTo(at[c]!, 12));
    expect(nightLight(60)).toEqual([...NIGHT.day]);
    // No step anywhere: a twentieth of a degree moves no share by more than 0.02.
    // No jump anywhere: over a twentieth of a degree the light moves no more than a smooth run between two stops can
    // at its steepest (one and a half times the stops' difference over their distance).
    const stops = [[NIGHT.bandEndDeg, NIGHT.night], [DAY_SUN_ALTITUDE_DEG, NIGHT.line], [NIGHT.pinkDeg, NIGHT.pink], [NIGHT.dayDeg, NIGHT.day]] as const;
    let steepest = 0;
    for (let i = 1; i < stops.length; i++) for (let c = 0; c < 4; c++) steepest = Math.max(steepest, 1.5 * Math.abs(stops[i]![1][c]! - stops[i - 1]![1][c]!) / (stops[i]![0] - stops[i - 1]![0]));
    for (let deg = -12; deg < 14; deg += 0.05) {
      const a = nightLight(deg), b = nightLight(deg + 0.05);
      for (let c = 0; c < 4; c++) expect(Math.abs(a[c]! - b[c]!)).toBeLessThanOrEqual(steepest * 0.05 * 1.001);
    }
  });

  it('at the authored moment New York is on the night side, Los Angeles on the day side, the sun at Denver 7.5 degrees up', () => {
    const picture = nightPicture(fields.grid, rectangle);
    expect(picture.lay(subsolarPoint(MOMENT))).toBe(true);
    expect(picture.lay(subsolarPoint(MOMENT))).toBe(false);   // the same place under the sun: the bytes stand
    const texel = (place: readonly [number, number]) => { const at = landGrid(fields.grid, place[0], place[1]); return texelOf(rectangle, picture.width, picture.height, at.x, at.y); };
    const newYork = texel(CITIES.newYork), losAngeles = texel(CITIES.losAngeles), denver = texel(CITIES.denver);
    expect(picture.sunDegAt(newYork.u, newYork.v)).toBeLessThan(NIGHT.bandEndDeg);
    expect(picture.sunDegAt(losAngeles.u, losAngeles.v)).toBeGreaterThan(NIGHT.dayDeg);
    expect(sunAltitudeFromSubsolar(subsolarPoint(MOMENT), CITIES.denver[0], CITIES.denver[1])).toBeCloseTo(7.5, 0);
    expect(Math.abs(picture.sunDegAt(denver.u, denver.v) - 7.5)).toBeLessThan(0.5);   // the texel's middle, not the city's own point
    // And so the light: New York keeps the night's shares, Los Angeles the day's whole.
    const night = lightAt(picture, newYork.u, newYork.v), day = lightAt(picture, losAngeles.u, losAngeles.v);
    for (let c = 0; c < 4; c++) { expect(night[c]!).toBeCloseTo(NIGHT.night[c]!, 1); expect(day[c]!).toBeCloseTo(NIGHT.day[c]!, 1); }
  });

  it('with no place under the sun the whole land is in the day\'s light', () => {
    const picture = nightPicture(fields.grid, rectangle);
    picture.lay(null);
    for (let i = 0; i < picture.width * picture.height; i++) for (let c = 0; c < 4; c++) expect(picture.bytes[i * 4 + c]).toBe(Math.round((NIGHT.day[c]! / (c < 3 ? picture.most : 1)) * 255));
  });

  it('the line lies where the sun\'s height is -0.833 degrees at five times, within 1% of the slab\'s width (MOTION 8.2)', async () => {
    const picture = nightPicture(fields.grid, rectangle);
    const extent = landExtent(await baked(), rectangle);
    // The slab's width, coast to coast, in the picture's texels.
    const slabTexels = ((extent.east - extent.west) / (rectangle.east - rectangle.west)) * picture.width;
    // The line's own light is the picture's where the sun is -0.833 degrees up: its red share crosses `line`'s there.
    const lineRed = NIGHT.line[0];
    let crossings = 0, worst = 0;
    for (const hours of [-0.75, -0.25, 0, 0.5, 1]) {
      const under = subsolarPoint(MOMENT + hours * HOUR_MS);
      picture.lay(under);
      const sunAt = (u: number, v: number): number => { const at = gridOfTexel(rectangle, picture.width, picture.height, u, v), place = landPlace(fields.grid, at.x, at.y); return sunAltitudeFromSubsolar(under, place.latitude, place.longitude); };
      for (const v of [0.25, 0.4, 0.55, 0.7].map((share) => share * picture.height)) {
        // Walk the row west to east in fine steps: where the true height falls through the line, and where the picture's red does.
        let truth: number | null = null, shown: number | null = null;
        const step = 0.02;
        for (let u = 1; u < picture.width - 1; u += step) {
          if (truth === null && sunAt(u, v) >= DAY_SUN_ALTITUDE_DEG && sunAt(u + step, v) < DAY_SUN_ALTITUDE_DEG) truth = u + step / 2;
          if (shown === null && lightAt(picture, u, v)[0]! >= lineRed && lightAt(picture, u + step, v)[0]! < lineRed) shown = u + step / 2;
        }
        if (truth === null) continue;   // the line is off this row at this time
        expect(shown, `no line shown at ${hours} h, row ${v}`).not.toBeNull();
        crossings += 1;
        worst = Math.max(worst, Math.abs(shown! - truth) / slabTexels);
      }
    }
    expect(crossings).toBeGreaterThanOrEqual(5 * 2);   // the line is on the land at each of the five times
    expect(worst).toBeLessThan(0.01);
    console.log(`MEASURED the line's place: ${crossings} crossings, the worst ${(worst * 100).toFixed(3)}% of the slab's width (${slabTexels.toFixed(1)} texels)`);
  });
});
