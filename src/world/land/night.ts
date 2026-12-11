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

// The night side's towns are the land's own (`./towns.ts`): warm specks lit by this file's picture, by the share of its
// lines' light a place keeps. What the row still lacks is said in parts/PARTS.json (`map-night`).

/** Beyond this many squared radii a thrown light turns nothing (under 1 part in 8,000 of its most). */
const GLOW_REACH = 9;

/** The steps the share kept is laid by (a step is under a part in 250 of the land's light). */
const HELD_STEPS = 256;
const WHOLE: readonly [number, number, number] = [1, 1, 1];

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

/**
 * THE DAY HELD (fault 155): the share of each colour of its light the whole land keeps with the frame's own sun
 * `frameSunDeg` over the horizon (`NIGHT.held`: stops of a height and three shares, run smoothly from one to the next;
 * whole under the first, the last one's over it). The frame's light grows many times over between a low sun and a high
 * one, and the land's own colour is set at a low sun: unheld, the top passes white at midday.
 */
export function heldLight(frameSunDeg: number, set: typeof NIGHT = NIGHT): [number, number, number] {
  const stops = set.held;
  let low: readonly number[] = [Number.NEGATIVE_INFINITY, 1, 1, 1];
  for (const high of stops) {
    if (frameSunDeg <= high[0]) {
      if (!Number.isFinite(low[0]!)) return [1, 1, 1];
      const t = smooth((frameSunDeg - low[0]!) / (high[0] - low[0]!));
      return [low[1]! + (high[1] - low[1]!) * t, low[2]! + (high[2] - low[2]!) * t, low[3]! + (high[3] - low[3]!) * t];
    }
    low = high;
  }
  return Number.isFinite(low[0]!) ? [low[1]!, low[2]!, low[3]!] : [1, 1, 1];
}

/** A light thrown on the land: its middle and its radius (where it is 1/e of its most) in the picture's texels, the light it turns a place's own toward (red, green, blue in the body's own colour's measure, as `NIGHT.day`) and how far at its middle (0 none, 1 wholly; over 1 it is whole as far out as its fall leaves 1, a level top with a nearer edge). */
export interface NightGlow { u: number; v: number; radius: number; /** Its radius along the picture's width over `radius` (none: 1). */ wide?: number; to: readonly [number, number, number]; share: number }

export interface NightPicture {
  width: number; height: number;
  /** RGBA bytes row by row from the north-west: in red, green and blue 255 is `most` times the body's own colour; in alpha 255 is the lines' own light whole. */
  bytes: Uint8Array;
  most: number;
  /**
   * Lays the picture for a place under the sun; true where the bytes changed. Null: the whole land in the day's light.
   * `glows`: lights thrown on the land from over it (a cloud's rain light, a cell's violet), each turning a place's own
   * light toward its own, held at `most`; none where none is given. `held`: the share of each colour the whole keeps
   * (`heldLight`), the thrown lights with it; whole where none is given. `left`: a second place under the sun and the
   * part of each place's light that is that sun's (the leaving end of a move whose sky crosses over); none where none.
   */
  lay(underSun: SubsolarPoint | null, glows?: readonly NightGlow[], held?: readonly [number, number, number], left?: { point: SubsolarPoint; part: number } | null): boolean;
  /** The sun's height at a texel's middle for the place under the sun last laid, degrees; NaN with none laid. */
  sunDegAt(u: number, v: number): number;
}

/** The picture of the land's light over the rectangle the land's pictures cover on the fields' grid. */
export function nightPicture(grid: FieldGrid, rectangle: GridRectangle, set: typeof NIGHT = NIGHT): NightPicture {
  const [width, height] = set.picture, most = Math.max(set.thrownMost, ...[set.day, set.pink, set.line, set.night].flatMap((at) => at.slice(0, 3)));
  const latitudes = new Float32Array(width * height), longitudes = new Float32Array(width * height);
  for (let v = 0; v < height; v++) for (let u = 0; u < width; u++) {
    const at = gridOfTexel(rectangle, width, height, u + 0.5, v + 0.5), place = landPlace(grid, at.x, at.y);
    latitudes[v * width + u] = place.latitude; longitudes[v * width + u] = place.longitude;
  }
  const bytes = new Uint8Array(width * height * 4), own = new Float64Array(width * height * 4);
  let laid: SubsolarPoint | null | undefined, laidGlows = '';
  // The leaving end's own light, made when a move first asks for it.
  let ownLeft: Float32Array | null = null, laidLeft = '';
  const picture: NightPicture = {
    width, height, bytes, most,
    lay(underSun, glows = [], held = WHOLE, left = null) {
      // The leaving end's part goes by whole steps too, and its light is worked out once for a place under the sun.
      const part = left ? Math.round(Math.min(1, Math.max(0, left.part)) * HELD_STEPS) / HELD_STEPS : 0, leftAt = left && part > 0 ? `${left.point.latDeg} ${left.point.lonDeg}` : '';
      if (left && leftAt !== '' && leftAt !== laidLeft) {
        ownLeft ??= new Float32Array(width * height * 4);
        for (let i = 0; i < width * height; i++) ownLeft.set(nightLight(sunAltitudeFromSubsolar(left.point, latitudes[i]!, longitudes[i]!), set), i * 4);
        laidLeft = leftAt;
      }
      const thrown = `${part} ${leftAt}|${held.map((share) => Math.round(share * HELD_STEPS)).join(' ')}|` + glows.map((glow) => `${glow.u.toFixed(2)} ${glow.v.toFixed(2)} ${glow.radius.toFixed(2)} ${glow.wide ?? 1} ${glow.to.map((to) => to.toFixed(3)).join(' ')} ${glow.share.toFixed(3)}`).join('|');
      const sameSun = laid !== undefined && (laid === null ? underSun === null : underSun !== null && laid.latDeg === underSun.latDeg && laid.lonDeg === underSun.lonDeg);
      if (sameSun && thrown === laidGlows) return false;
      if (!sameSun) {
        laid = underSun ? { latDeg: underSun.latDeg, lonDeg: underSun.lonDeg } : null;
        for (let i = 0; i < width * height; i++) {
          const light = laid ? nightLight(sunAltitudeFromSubsolar(laid, latitudes[i]!, longitudes[i]!), set) : set.day;
          own[i * 4] = light[0]!; own[i * 4 + 1] = light[1]!; own[i * 4 + 2] = light[2]!; own[i * 4 + 3] = light[3]!;
        }
      }
      laidGlows = thrown;
      // The share kept goes by whole steps, so a sun that climbs lays the picture again only when a step is passed.
      const hold = held.map((share) => Math.round(share * HELD_STEPS) / HELD_STEPS);
      for (let i = 0; i < width * height; i++) {
        let red = own[i * 4]!, green = own[i * 4 + 1]!, blue = own[i * 4 + 2]!, lines = own[i * 4 + 3]!;
        if (part > 0 && ownLeft) { red += (ownLeft[i * 4]! - red) * part; green += (ownLeft[i * 4 + 1]! - green) * part; blue += (ownLeft[i * 4 + 2]! - blue) * part; lines += (ownLeft[i * 4 + 3]! - lines) * part; }
        for (const glow of glows) {
          const du = (i % width) + 0.5 - glow.u, dv = Math.floor(i / width) + 0.5 - glow.v, wide = glow.wide ?? 1, far = (du * du / (wide * wide) + dv * dv) / (glow.radius * glow.radius);
          if (far > GLOW_REACH) continue;
          const share = Math.min(1, Math.max(0, glow.share) * Math.exp(-far));
          red += (glow.to[0] - red) * share; green += (glow.to[1] - green) * share; blue += (glow.to[2] - blue) * share;
        }
        bytes[i * 4] = Math.round((Math.min(most, red * hold[0]!) / most) * 255); bytes[i * 4 + 1] = Math.round((Math.min(most, green * hold[1]!) / most) * 255); bytes[i * 4 + 2] = Math.round((Math.min(most, blue * hold[2]!) / most) * 255); bytes[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, lines)) * 255);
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
