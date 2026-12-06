// THE EDGE OF NIGHT ON THE LAND (kit/03-METHOD.md part 13; kit/sheets/map.md 4.6): the light of each place of the slab at
// the instant shown, from the place on Earth directly under the sun. The sun's height at a place is the data's own
// function (`sunAltitudeFromSubsolar`, src/data/astro) and the line between day and night the data's own number
// (`DAY_SUN_ALTITUDE_DEG`, -0.833 degrees, DATA 5.6): no second formula stands here. What is made is a small picture over
// the same rectangle as the land's pictures: at each texel the share of its own colour the body keeps there (`NIGHT`).
// The glass multiplies by it (its `slabTop.light`). Nothing here reads a clock: the picture is of the place under the sun
// it is handed, and of nothing else.
import { sunAltitudeFromSubsolar, type SubsolarPoint } from '../../data/astro';
import { DAY_SUN_ALTITUDE_DEG } from '../../data/astro/settings';
import type { FieldGrid } from '../../data/fields';
import { gridOfTexel, landPlace, type GridRectangle } from './projection';
import { NIGHT } from './settings';

/**
 * STAND-IN (parts/PARTS.json, `map-night`), for the towns' lights alone: the edge of night is drawn in the app (the stage
 * hands the place under the sun, `LandGiven.underSun`, and the drawer lays this file's picture from it), but the lit towns
 * of the night side and their twinkle (MOTION 8.2) are not made: the night side is dark with no towns. Struck when the
 * towns' lights are drawn.
 */
export const STAND_IN_MAP_NIGHT_TOWNS = true;

const smooth = (t: number): number => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };

/** What a place keeps with the sun `sunDeg` over its horizon: of its own colour (red, green, blue shares) and, fourth, of its lines' light. */
export function nightLight(sunDeg: number, set: typeof NIGHT = NIGHT): [number, number, number, number] {
  // The stops, from the night up: beyond the band's end, the line, the day side's pink, the whole day.
  const stops: readonly (readonly [number, readonly number[]])[] = [[set.bandEndDeg, set.night], [DAY_SUN_ALTITUDE_DEG, set.line], [set.pinkDeg, set.pink], [set.dayDeg, set.day]];
  const whole = (at: readonly number[]): [number, number, number, number] => [at[0]!, at[1]!, at[2]!, at[3]!];
  if (sunDeg <= stops[0]![0]) return whole(stops[0]![1]);
  for (let i = 1; i < stops.length; i++) {
    const [lowDeg, low] = stops[i - 1]!, [highDeg, high] = stops[i]!;
    if (sunDeg <= highDeg) {
      const t = smooth((sunDeg - lowDeg) / (highDeg - lowDeg));
      return [low[0]! + (high[0]! - low[0]!) * t, low[1]! + (high[1]! - low[1]!) * t, low[2]! + (high[2]! - low[2]!) * t, low[3]! + (high[3]! - low[3]!) * t];
    }
  }
  return whole(stops[stops.length - 1]![1]);
}

export interface NightPicture {
  width: number; height: number;
  /** RGBA bytes row by row from the north-west: in red, green and blue 255 is `most` times the body's own colour; in alpha 255 is the lines' own light whole. */
  bytes: Uint8Array;
  most: number;
  /** Lays the picture for a place under the sun; true where the bytes changed. Null: the whole land in the day's light. */
  lay(underSun: SubsolarPoint | null): boolean;
  /** The sun's height at a texel's middle for the place under the sun last laid, degrees; NaN with none laid. */
  sunDegAt(u: number, v: number): number;
}

/** The picture of the land's light over the rectangle the land's pictures cover on the fields' grid. */
export function nightPicture(grid: FieldGrid, rectangle: GridRectangle, set: typeof NIGHT = NIGHT): NightPicture {
  const [width, height] = set.picture, most = Math.max(...[set.day, set.pink, set.line, set.night].flatMap((at) => at.slice(0, 3)));
  const latitudes = new Float32Array(width * height), longitudes = new Float32Array(width * height);
  for (let v = 0; v < height; v++) for (let u = 0; u < width; u++) {
    const at = gridOfTexel(rectangle, width, height, u + 0.5, v + 0.5), place = landPlace(grid, at.x, at.y);
    latitudes[v * width + u] = place.latitude; longitudes[v * width + u] = place.longitude;
  }
  const bytes = new Uint8Array(width * height * 4);
  let laid: SubsolarPoint | null | undefined;
  const picture: NightPicture = {
    width, height, bytes, most,
    lay(underSun) {
      if (laid !== undefined && (laid === null ? underSun === null : underSun !== null && laid.latDeg === underSun.latDeg && laid.lonDeg === underSun.lonDeg)) return false;
      laid = underSun ? { latDeg: underSun.latDeg, lonDeg: underSun.lonDeg } : null;
      for (let i = 0; i < width * height; i++) {
        const light = laid ? nightLight(sunAltitudeFromSubsolar(laid, latitudes[i]!, longitudes[i]!), set) : set.day;
        bytes[i * 4] = Math.round((light[0]! / most) * 255); bytes[i * 4 + 1] = Math.round((light[1]! / most) * 255); bytes[i * 4 + 2] = Math.round((light[2]! / most) * 255); bytes[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, light[3]!)) * 255);
      }
      return true;
    },
    sunDegAt(u, v) {
      const i = Math.min(height - 1, Math.max(0, Math.floor(v))) * width + Math.min(width - 1, Math.max(0, Math.floor(u)));
      return laid ? sunAltitudeFromSubsolar(laid, latitudes[i]!, longitudes[i]!) : Number.NaN;
    },
  };
  return picture;
}
