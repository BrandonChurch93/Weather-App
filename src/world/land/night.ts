// THE EDGE OF NIGHT ON THE LAND (kit/03-METHOD.md part 13; kit/sheets/map.md 4.6): the light of each place of the slab at
// the instant shown, from the place on Earth directly under the sun. The sun's height at a place is the data's own
// function (`sunAltitudeFromSubsolar`, src/data/astro) and the line between day and night the data's own number
// (`DAY_SUN_ALTITUDE_DEG`, -0.833 degrees, DATA 5.6): no second formula stands here. What is made is a small picture over
// the same rectangle as the land's pictures: at each texel the share of its own colour the body keeps there (`NIGHT`).
// The glass multiplies by it (its `slabTop.light`). Nothing here reads a clock: the picture is of the place under the sun
// it is handed, and of nothing else.
import { latitudeTerms, sunAltitudeFromSubsolar, sunAltitudesFromSubsolar, type SubsolarPoint } from '../../data/astro';
import { DAY_SUN_ALTITUDE_DEG } from '../../data/astro/settings';
import type { FieldGrid } from '../../data/fields';
import { gridOfTexel, landPlace, type GridRectangle } from './projection';
import { BEATS_PER_BAR } from '../../core/settings';
import { FIELD, NIGHT } from './settings';

// The night side's towns are the land's own (`./towns.ts`): warm specks lit by this file's picture, by the share of its
// lines' light a place keeps. What the row still lacks is said in parts/PARTS.json (`map-night`).

/** Added to the way between two suns where it bounds what a place's height can differ by (`nightPicture`, `bound`), degrees. */
const BOUND_SPARE_DEG = 0.001;

/** Beyond this many squared radii a thrown light turns nothing (under 1 part in 8,000 of its most). */
const GLOW_REACH = 9;

/** The steps the share kept is laid by (a step is under a part in 250 of the land's light). */
const HELD_STEPS = 256;
const WHOLE: readonly [number, number, number] = [1, 1, 1];

const smooth = (t: number): number => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };

/** The stops of a set's light, from the night up: beyond the band's end, the line, the day side's pink, the whole day. Made once for a set. */
type Stops = readonly (readonly [number, readonly number[]])[];
const stopsMade = new WeakMap<object, Stops>();
const stopsOf = (set: typeof NIGHT): Stops => {
  let stops = stopsMade.get(set);
  if (!stops) { stops = [[set.bandEndDeg, set.night], [DAY_SUN_ALTITUDE_DEG, set.line], [set.pinkDeg, set.pink], [set.dayDeg, set.day]]; stopsMade.set(set, stops); }
  return stops;
};
/** `nightLight` into four numbers of `out` from `at` on: the one formula, with nothing made for a call (the land's light asks it 60,160 times a laying). */
function lightInto(out: { [index: number]: number }, at: number, sunDeg: number, stops: Stops): void {
  let from: readonly number[] | null = null;
  if (sunDeg <= stops[0]![0]) from = stops[0]![1];
  else {
    for (let i = 1; i < stops.length; i++) {
      const highDeg = stops[i]![0];
      if (sunDeg <= highDeg) {
        const lowDeg = stops[i - 1]![0], low = stops[i - 1]![1], high = stops[i]![1], t = smooth((sunDeg - lowDeg) / (highDeg - lowDeg));
        out[at] = low[0]! + (high[0]! - low[0]!) * t; out[at + 1] = low[1]! + (high[1]! - low[1]!) * t; out[at + 2] = low[2]! + (high[2]! - low[2]!) * t; out[at + 3] = low[3]! + (high[3]! - low[3]!) * t;
        return;
      }
    }
    from = stops[stops.length - 1]![1];
  }
  out[at] = from[0]!; out[at + 1] = from[1]!; out[at + 2] = from[2]!; out[at + 3] = from[3]!;
}

/** What a place keeps with the sun `sunDeg` over its horizon: of its own colour (red, green, blue shares) and, fourth, of its lines' light. */
export function nightLight(sunDeg: number, set: typeof NIGHT = NIGHT): [number, number, number, number] {
  const out: [number, number, number, number] = [0, 0, 0, 0];
  lightInto(out, 0, sunDeg, stopsOf(set));
  return out;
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
  /**
   * LAB (the layers' cell): a field's own light (three numbers a texel, in the measure of `NIGHT.day`) takes the day's place: a
   * place keeps of it what it keeps of the day's own. `of` names the field, so one field is made once; null: none. `night`: the share of the night's dimming it keeps (1 where not given).
   * `share`: how far the field has taken the day's place, 0 to 1 (1 where not given): a layer never comes or goes in one frame (./cross.ts).
   */
  field(of: object | null, make: () => Float32Array, night?: number, share?: number): void;
  /**
   * THE RAIN'S LIGHT (./field.ts, `rainLight`): three numbers a texel ADDED to the land's light, `share` of them (a layer
   * never comes or goes in one frame, ./cross.ts). `of` names the picture, so one is made once; null: none.
   */
  fall(of: object | null, make: () => Float32Array, share?: number): void;
  /** LAB: the field's slow swells at a place of the loop (0 to 1; null: none). `still`: they rise and fall in place (reduced motion). */
  swell(phase: number | null, still?: boolean): void;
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
  // LAID WITHOUT WASTE. A live Map hands a new place under the sun each second of the place's clock, and each laying
  // asked the sun's height and the light of it place by place: 12 to 14 ms of the page's thread once a second while
  // the Map stood, and in the first frame of a move to it (MEASURED Dec 29, 2026, software drawing, draws left out,
  // 390 by 844 at 3). The same numbers are now made with nothing made for a place: what the height reads of a
  // place's latitude alone is kept (`latitudeTerms`, the data's own form of its own function), and the light is
  // written where it is kept (`lightInto`). And a sun that changed no place's own light (the whole land in the day,
  // or in the night beyond the band) with nothing else changed lays nothing: the bytes would be the same bytes.
  const terms = latitudeTerms(latitudes), heights = new Float64Array(width * height), stops = stopsOf(set), was = new Float64Array(4);
  // AND A SUN THAT CAN CHANGE NO PLACE'S LIGHT IS NOT ASKED OF ANY PLACE. The sun's height at a place is 90 degrees less
  // the way from it to the place under the sun, so between two suns no place's height differs by more than the way from
  // one sun to the other. `bound`: the sun the heights were last worked out for, and the lowest and the highest of them.
  // Where the highest and that way are still under the first stop (the whole land in the night beyond the band), or
  // the lowest less that way still over the last (the whole land in the day), every place's own light is the stop's own
  // as it was: nothing is worked out. `BOUND_SPARE_DEG` is far over what the numbers' last bits can be out by.
  let bound: { sun: SubsolarPoint; lowest: number; highest: number } | null = null;
  let laid: SubsolarPoint | null | undefined, laidGlows = '';
  // The leaving end's own light, made when a move first asks for it.
  let ownLeft: Float32Array | null = null, laidLeft = '';
  let tint: Float32Array | null = null, tintOf: object | null = null, tints = 0, tintNight = 1, tintShare = 1;
  let fall: Float32Array | null = null, fallOf: object | null = null, falls = 0, fallShare = 0;
  // LAB, the swells: one wave along the picture's width, `wide` from crest to crest, whose place and height change from row to row;
  // it drifts by whole waves a loop (the nearest whole number to the kit's drift), so the loop closes.
  const swellSet = FIELD.temp.swell, swellTurns = Math.max(1, Math.round((swellSet.driftBeat * swellSet.loopBars * BEATS_PER_BAR) / swellSet.wide));
  const swellSin = new Float32Array(width), swellCos = new Float32Array(width), swellX = new Float32Array(height), swellY = new Float32Array(height);
  for (let u = 0; u < width; u++) { const a = (2 * Math.PI * (u + 0.5)) / width / swellSet.wide; swellSin[u] = Math.sin(a); swellCos[u] = Math.cos(a); }
  for (let v = 0; v < height; v++) {
    const far = (v + 0.5) / width, one = 1.7 * Math.sin((2 * Math.PI * far) / 0.23 + 0.9), two = 2.6 * Math.sin((2 * Math.PI * far) / 0.11) + 2;
    swellX[v] = 0.6 * Math.cos(one) + 0.4 * Math.cos(two); swellY[v] = 0.6 * Math.sin(one) + 0.4 * Math.sin(two);
  }
  let swellAt: number | null = null, swellStill = false;
  const picture: NightPicture = {
    width, height, bytes, most,
    lay(underSun, glows = [], held = WHOLE, left = null) {
      // The leaving end's part goes by whole steps too, and its light is worked out once for a place under the sun.
      const part = left ? Math.round(Math.min(1, Math.max(0, left.part)) * HELD_STEPS) / HELD_STEPS : 0, leftAt = left && part > 0 ? `${left.point.latDeg} ${left.point.lonDeg}` : '';
      if (left && leftAt !== '' && leftAt !== laidLeft) {
        ownLeft ??= new Float32Array(width * height * 4);
        sunAltitudesFromSubsolar(left.point, terms, longitudes, heights);
        for (let i = 0; i < width * height; i++) lightInto(ownLeft, i * 4, heights[i]!, stops);
        laidLeft = leftAt;
      }
      const thrown = `${part} ${leftAt}|${tints} ${tintShare.toFixed(4)}|${falls} ${fall ? fallShare.toFixed(4) : ''}|${swellAt === null ? '' : swellAt.toFixed(5)}${swellStill ? 's' : ''}|${held.map((share) => Math.round(share * HELD_STEPS)).join(' ')}|` + glows.map((glow) => `${glow.u.toFixed(2)} ${glow.v.toFixed(2)} ${glow.radius.toFixed(2)} ${glow.wide ?? 1} ${glow.to.map((to) => to.toFixed(3)).join(' ')} ${glow.share.toFixed(3)}`).join('|');
      const sameSun = laid !== undefined && (laid === null ? underSun === null : underSun !== null && laid.latDeg === underSun.latDeg && laid.lonDeg === underSun.lonDeg);
      if (sameSun && thrown === laidGlows) return false;
      if (!sameSun) {
        // True where a place's own light is another than it was (and at the first laying, which has none before it).
        let other = laid === undefined;
        laid = underSun ? { latDeg: underSun.latDeg, lonDeg: underSun.lonDeg } : null;
        const moved = laid && bound ? 90 - sunAltitudeFromSubsolar(bound.sun, laid.latDeg, laid.lonDeg) + BOUND_SPARE_DEG : Number.NaN;
        const same = !other && bound !== null && (bound.highest + moved <= stops[0]![0] || bound.lowest - moved > stops[stops.length - 1]![0]);
        if (!same) {
          let lowest = Infinity, highest = -Infinity, numbers = laid !== null;
          if (laid) sunAltitudesFromSubsolar(laid, terms, longitudes, heights);
          for (let i = 0; i < width * height; i++) {
            const at = i * 4;
            if (!other) { was[0] = own[at]!; was[1] = own[at + 1]!; was[2] = own[at + 2]!; was[3] = own[at + 3]!; }
            if (laid) {
              const high = heights[i]!;
              if (high < lowest) lowest = high;
              if (high > highest) highest = high;
              if (high !== high) numbers = false;
              lightInto(own, at, high, stops);
            } else { own[at] = set.day[0]!; own[at + 1] = set.day[1]!; own[at + 2] = set.day[2]!; own[at + 3] = set.day[3]!; }
            if (!other && (own[at] !== was[0] || own[at + 1] !== was[1] || own[at + 2] !== was[2] || own[at + 3] !== was[3])) other = true;
          }
          bound = laid && numbers ? { sun: laid, lowest, highest } : null;
        }
        if (!other && thrown === laidGlows) return false;
      }
      laidGlows = thrown;
      // The share kept goes by whole steps, so a sun that climbs lays the picture again only when a step is passed.
      const hold = held.map((share) => Math.round(share * HELD_STEPS) / HELD_STEPS);
      const turn = swellAt === null ? 0 : 2 * Math.PI * swellAt * (swellStill ? 1 : swellTurns), turnCos = Math.cos(turn), turnSin = Math.sin(turn);
      for (let i = 0; i < width * height; i++) {
        let red = own[i * 4]!, green = own[i * 4 + 1]!, blue = own[i * 4 + 2]!, lines = own[i * 4 + 3]!;
        if (part > 0 && ownLeft) { red += (ownLeft[i * 4]! - red) * part; green += (ownLeft[i * 4 + 1]! - green) * part; blue += (ownLeft[i * 4 + 2]! - blue) * part; lines += (ownLeft[i * 4 + 3]! - lines) * part; }
        for (const glow of glows) {
          const du = (i % width) + 0.5 - glow.u, dv = Math.floor(i / width) + 0.5 - glow.v, wide = glow.wide ?? 1, far = (du * du / (wide * wide) + dv * dv) / (glow.radius * glow.radius);
          if (far > GLOW_REACH) continue;
          const share = Math.min(1, Math.max(0, glow.share) * Math.exp(-far));
          red += (glow.to[0] - red) * share; green += (glow.to[1] - green) * share; blue += (glow.to[2] - blue) * share;
        }
        const red0 = red, green0 = green, blue0 = blue; // as it is with no field: a field that comes or goes is mixed with it (`tintShare`)
        if (tint) { red = (1 + (red / set.day[0] - 1) * tintNight) * tint[i * 3]!; green = (1 + (green / set.day[1] - 1) * tintNight) * tint[i * 3 + 1]!; blue = (1 + (blue / set.day[2] - 1) * tintNight) * tint[i * 3 + 2]!; }
        if (tint && swellAt !== null) {
          const u = i % width, v = Math.floor(i / width), x = swellX[v]!, y = swellY[v]!;
          const lift = 1 + swellSet.rise * (swellStill ? (x * swellSin[u]! + y * swellCos[u]!) * turnCos : swellSin[u]! * (x * turnCos + y * turnSin) + swellCos[u]! * (y * turnCos - x * turnSin));
          red *= lift; green *= lift; blue *= lift;
        }
        if (tint && tintShare < 1) { red = red0 + (red - red0) * tintShare; green = green0 + (green - green0) * tintShare; blue = blue0 + (blue - blue0) * tintShare; }
        if (fall && fallShare > 0) { red += fall[i * 3]! * fallShare; green += fall[i * 3 + 1]! * fallShare; blue += fall[i * 3 + 2]! * fallShare; }
        bytes[i * 4] = Math.round((Math.min(most, red * hold[0]!) / most) * 255); bytes[i * 4 + 1] = Math.round((Math.min(most, green * hold[1]!) / most) * 255); bytes[i * 4 + 2] = Math.round((Math.min(most, blue * hold[2]!) / most) * 255); bytes[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, lines)) * 255);
      }
      return true;
    },
    swell(phase, still = false) { swellAt = phase; swellStill = still; },
    fall(of, make, share = 1) { fallShare = of ? Math.min(1, Math.max(0, share)) : 0; if (of === fallOf) return; fallOf = of; fall = of ? make() : null; falls += 1; },
    field(of, make, night = 1, share = 1) { tintShare = of ? share : 1; if (of === tintOf) return; tintOf = of; tint = of ? make() : null; tintNight = night; tints += 1; },
    sunDegAt(u, v) {
      const i = Math.min(height - 1, Math.max(0, Math.floor(v))) * width + Math.min(width - 1, Math.max(0, Math.floor(u)));
      return laid ? sunAltitudeFromSubsolar(laid, latitudes[i]!, longitudes[i]!) : Number.NaN;
    },
  };
  return picture;
}
