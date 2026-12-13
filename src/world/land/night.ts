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
import { BEATS_PER_BAR } from '../../core/settings';
import { hashToUnit } from '../../core/random';
import { FIELD, NIGHT, type GlowSpray } from './settings';

// The night side's towns are the land's own (`./towns.ts`): warm specks lit by this file's picture, by the share of its
// lines' light a place keeps. What the row still lacks is said in parts/PARTS.json (`map-night`).

/** Beyond this many squared radii a thrown light turns nothing (under 1 part in 8,000 of its most). */
const GLOW_REACH = 9;

/** The hash a spray is torn by: a fixed number, so the same place is the same streak in every frame. */
const SPRAY_SEED = 0x51ab3d;
/** A smooth lump of noise at a place, 0 to 1: the hash of the four whole places round it, eased between. */
function lump(x: number, y: number): number {
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hashToUnit(SPRAY_SEED, x0, y0), b = hashToUnit(SPRAY_SEED, x0 + 1, y0), c = hashToUnit(SPRAY_SEED, x0, y0 + 1), d = hashToUnit(SPRAY_SEED, x0 + 1, y0 + 1);
  return a + (b - a) * sx + (c + (d - c) * sx - a - (b - a) * sx) * sy;
}
/**
 * How much of a thrown light stands at a point of the picture where it is a SPRAY (settings, `GlowSpray`), 0 to 1; `du`,
 * `dv`: the point from the light's middle, texels; `far`: its distance from it in squared radii. The bell is torn into
 * long streaks, two sizes of them (the large tear it, those a third their size fray it). The streaks turn about the
 * middle and from place to place (`curlTexels`, `turn`), so they run in several directions and none lies level across the
 * whole light; under them stands `wash` of the smooth bell. `rag`: the tear as this reader takes it (the spray's own where
 * none is said; the land's light picture takes `light` of it, the dust the whole). All is taken to none by the reach, so a streak that runs far
 * out ends softly and not at the reach's edge.
 */
export function sprayAt(du: number, dv: number, far: number, wide: number, spray: GlowSpray, rag: number = spray.rag): number {
  const end = Math.min(1, Math.max(0, (2 * (GLOW_REACH - far)) / GLOW_REACH));
  if (!(rag > 0)) return Math.exp(-far) * end;
  // The way the streaks run at this point: turned by how far out it is, and more or less by a wide lump.
  const way = Math.hypot(du / wide, dv) / spray.curlTexels + spray.turn * (2 * lump(du / spray.turnTexels + 91, dv / spray.turnTexels + 13) - 1);
  const cos = Math.cos(way), sin = Math.sin(way), x = du * cos + dv * sin, y = dv * cos - du * sin;
  // And each is bent off its line, by a lump as long as a streak and four times as thick.
  const long = spray.ragTexels * wide * spray.streak, bent = y + spray.bendTexels * (2 * lump(x / long + 41, y / (4 * spray.ragTexels) + 7) - 1);
  const lumps = 0.6 * lump(x / long, bent / spray.ragTexels) + 0.4 * lump((3 * x) / long + 17, (3 * bent) / spray.ragTexels + 29);
  // The tear is not the same everywhere: in wide patches the streaks are strong, between them the light is nearly smooth (wisps, no comb).
  const tear = rag * (spray.even + (1 - spray.even) * lump(du / spray.turnTexels + 53, dv / spray.turnTexels + 67));
  return Math.max(Math.exp(-far * Math.max(0, 1 + tear * (2 * lumps - 1))), spray.wash * Math.exp(-far)) * end;
}
/**
 * THE DUST ON A SPRAY (settings, `GlowSpray.dust`): the share of the rain's specks kept at a point (u, v) of the picture
 * under a thrown light, 0 to 1: by the light's own streaks there (not by the wash under them), further out than the light,
 * and further yet to the east and the south. 1 for a light that is no spray.
 */
export function sprayDust(u: number, v: number, glow: NightGlow): number {
  if (!glow.spray) return 1;
  const wide = glow.wide ?? 1, du = u - glow.u, dv = v - glow.v, dust = glow.spray.dust, eu = du > 0 ? du / dust.east : du, ev = dv > 0 ? dv / dust.south : dv;
  const far = (eu * eu / (wide * wide) + ev * ev) / (glow.radius * glow.radius);
  return Math.min(1, Math.max(dust.floor, dust.dense * sprayAt(du, dv, far * dust.reach, wide, { ...glow.spray, wash: 0, even: dust.even })));
}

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
export interface NightGlow { u: number; v: number; radius: number; /** Its radius along the picture's width over `radius` (none: 1). */ wide?: number; to: readonly [number, number, number]; share: number; /** A spray of long streaks where given (settings, `GlowSpray`); a smooth bell where none. */ spray?: GlowSpray }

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
        for (let i = 0; i < width * height; i++) ownLeft.set(nightLight(sunAltitudeFromSubsolar(left.point, latitudes[i]!, longitudes[i]!), set), i * 4);
        laidLeft = leftAt;
      }
      const thrown = `${part} ${leftAt}|${tints} ${tintShare.toFixed(4)}|${falls} ${fall ? fallShare.toFixed(4) : ''}|${swellAt === null ? '' : swellAt.toFixed(5)}${swellStill ? 's' : ''}|${held.map((share) => Math.round(share * HELD_STEPS)).join(' ')}|` + glows.map((glow) => `${glow.u.toFixed(2)} ${glow.v.toFixed(2)} ${glow.radius.toFixed(2)} ${glow.wide ?? 1} ${glow.to.map((to) => to.toFixed(3)).join(' ')} ${glow.share.toFixed(3)}${glow.spray ? ` s${glow.spray.ragTexels} ${glow.spray.rag} ${glow.spray.streak} ${glow.spray.bendTexels} ${glow.spray.curlTexels} ${glow.spray.turn} ${glow.spray.turnTexels} ${glow.spray.light} ${glow.spray.even} ${glow.spray.wash} ${glow.spray.core.to.join(' ')} ${glow.spray.core.radius} ${glow.spray.core.share}` : ''}`).join('|');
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
      const turn = swellAt === null ? 0 : 2 * Math.PI * swellAt * (swellStill ? 1 : swellTurns), turnCos = Math.cos(turn), turnSin = Math.sin(turn);
      for (let i = 0; i < width * height; i++) {
        let red = own[i * 4]!, green = own[i * 4 + 1]!, blue = own[i * 4 + 2]!, lines = own[i * 4 + 3]!;
        if (part > 0 && ownLeft) { red += (ownLeft[i * 4]! - red) * part; green += (ownLeft[i * 4 + 1]! - green) * part; blue += (ownLeft[i * 4 + 2]! - blue) * part; lines += (ownLeft[i * 4 + 3]! - lines) * part; }
        for (const glow of glows) {
          const du = (i % width) + 0.5 - glow.u, dv = Math.floor(i / width) + 0.5 - glow.v, wide = glow.wide ?? 1, far = (du * du / (wide * wide) + dv * dv) / (glow.radius * glow.radius);
          if (far > GLOW_REACH) continue;
          // LAB (D860): where the light has a picture of its own (./rain-light.ts) the land keeps only `under` of its smooth bell, a faint wide wash under the torn sheet.
          const under = glow.spray?.own?.under ?? 1;
          const share = Math.min(1, Math.max(0, glow.share) * under * (glow.spray ? sprayAt(du, dv, far, wide, glow.spray, glow.spray.rag * glow.spray.light) : Math.exp(-far)));
          red += (glow.to[0] - red) * share; green += (glow.to[1] - green) * share; blue += (glow.to[2] - blue) * share;
          // The milk at a spray's middle: a smooth bell, there as the light is there.
          if (glow.spray) { const core = glow.spray.core, milk = Math.min(1, Math.max(0, glow.share)) * under * core.share * Math.exp(-far / (core.radius * core.radius)); red += (core.to[0] - red) * milk; green += (core.to[1] - green) * milk; blue += (core.to[2] - blue) * milk; }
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
