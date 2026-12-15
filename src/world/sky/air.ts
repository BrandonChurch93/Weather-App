// The air, worked in numbers: what the air leaves of the sun, the sky's colour in a direction, the fill lights
// and the exposure, each a pure function of the sun's height. The shader in ./shaders.ts is the same formula.
// kit/03-METHOD.md part 4. Closed form of one even layer of air; see STAND_IN_NOTES in ./constants.ts.
import { AIR, DECK, DECK_SHEET, DUSK, EXPOSURE_CURVE, FILL, BREAK, BREAK_KIND_DEFAULT, FAR_AIR, LOW_GLOW, LOW_SUN, SUN_GLOW, NIGHT, NIGHT_HELD, AIR_HELD, AURORA } from './constants';

export type Rgb = [number, number, number];
const RAD = Math.PI / 180;

/** The share of sea-level air above a place `heightM` up. */
export function airShare(heightM: number): number {
  return Math.exp(-heightM / AIR.scaleHeightM);
}

/** The visibility the haze is worked from, km: the set's reading in miles where it carries one, the named setting where not. */
export function visibilityKmOf(visibilityMiles?: number | null): number {
  if (visibilityMiles === undefined || visibilityMiles === null || !(visibilityMiles > 0)) return AIR.visibilityKm;
  return visibilityMiles >= AIR.visibilityCapMiles ? AIR.visibilityAtCapKm : visibilityMiles * 1.609344;
}

/**
 * D78. The visibility of the far air, km, for a kind and the set's reading in miles: the kind's clear-air number moved
 * by the reading, monotone, between two named ends; the reading itself in the kinds whose weather is the air, and
 * where such a kind has no reading its own set's reading (FAR_AIR.noReadingM), never clear air.
 */
export function farVisibilityKm(kind?: string | null, visibilityMiles?: number | null): number {
  const k = kind ?? BREAK_KIND_DEFAULT;
  const has = visibilityMiles !== undefined && visibilityMiles !== null && visibilityMiles > 0;
  if (FAR_AIR.airKinds.includes(k)) {
    const own = FAR_AIR.noReadingM[k];
    return visibilityKmOf(has ? visibilityMiles : own !== undefined ? own / FAR_AIR.mPerMile : null);
  }
  const clear = FAR_AIR.clearKm[k] ?? FAR_AIR.clearDefaultKm;
  if (!has) return clear;
  const own = FAR_AIR.ownMiles[k] ?? FAR_AIR.ownDefaultMiles;
  const share = Math.pow(Math.min(visibilityMiles as number, AIR.visibilityCapMiles) / own, FAR_AIR.follow);
  return clear * Math.min(FAR_AIR.thinEnd, Math.max(FAR_AIR.thickEnd, share));
}

/** The share of the haze that is fog's drops, by the visibility: 1 at AIR.fogKm[0] and under, 0 at AIR.fogKm[1] and over. */
export function dropShare(visibilityKm: number = AIR.visibilityKm): number {
  const t = Math.min(1, Math.max(0, (AIR.fogKm[1] - visibilityKm) / (AIR.fogKm[1] - AIR.fogKm[0])));
  return t * t * (3 - 2 * t);
}

/**
 * Haze's optical depth overhead, by wavelength, seen from `aboveKm` over the ground: Koschmieder's extinction at the
 * ground less the air's own, over a layer that thins with the scale height hazeLayerKm, falling with wavelength by
 * the Angstrom exponent.
 */
export function hazeDepth(visibilityKm: number = AIR.visibilityKm, aboveKm: number = 0): Rgb {
  const perKm = Math.max(0, AIR.koschmieder / visibilityKm - AIR.rayleighDepthSeaLevel[1] / (AIR.scaleHeightM / 1000));
  const overhead = perKm * AIR.hazeLayerKm * Math.exp(-aboveKm / AIR.hazeLayerKm);
  return AIR.wavelengthsNm.map((nm) => overhead * Math.pow(nm / AIR.wavelengthsNm[1], -AIR.hazeAngstrom * (1 - dropShare(visibilityKm)))) as Rgb;
}

/**
 * The haze the sun's own ray crosses, overhead: the layer over the scene and the far low air before it
 * (AIR.sunFarHazeKm, authored), as one layer of both depths. The direct sun of light() stands on this one.
 */
export function sunHazeDepth(visibilityKm: number = AIR.visibilityKm, aboveKm: number = 0): Rgb {
  const layer = AIR.hazeLayerKm + AIR.sunFarHazeKm;
  const perKm = Math.max(0, AIR.koschmieder / visibilityKm - AIR.rayleighDepthSeaLevel[1] / (AIR.scaleHeightM / 1000));
  const overhead = perKm * layer * Math.exp(-aboveKm / layer);
  return AIR.wavelengthsNm.map((nm) => overhead * Math.pow(nm / AIR.wavelengthsNm[1], -AIR.hazeAngstrom * (1 - dropShare(visibilityKm)))) as Rgb;
}

/** Earth's radius over the haze layer's scale height, and how many times the overhead haze a ray at height-sine `y` crosses. */
export const HAZE_SHELL = AIR.earthRadiusM / 1000 / AIR.hazeLayerKm;
export function hazeMass(y: number): number {
  const a = HAZE_SHELL * Math.max(y, 0);
  return Math.sqrt(a * a + 2 * HAZE_SHELL + 1) - a;
}

/** (1 - exp(-q)) / q, whole at q = 0: the mean of a fall along a way. q is held at AIR.slabLow, so the shader's 32-bit twin never reaches infinity. */
export function slabMean(q: number): number {
  return Math.abs(q) > 1e-3 ? (1 - Math.exp(-Math.max(q, AIR.slabLow))) / q : 1 - 0.5 * q;
}

/** Optical depths overhead for a place, `aboveKm` over its ground: Rayleigh (thinner with height), haze, ozone. */
export function depths(heightM: number, visibilityKm: number = AIR.visibilityKm, aboveKm: number = 0): { rayleigh: Rgb; haze: Rgb; ozone: Rgb } {
  const k = airShare(heightM + aboveKm * 1000);
  return {
    rayleigh: AIR.rayleighDepthSeaLevel.map((v) => v * k) as Rgb,
    haze: hazeDepth(visibilityKm, aboveKm),
    ozone: [...AIR.ozoneDepth] as Rgb,
  };
}

/** Earth's radius over the air's scale height: the one number the air mass of an even shell needs. */
export const SHELL = AIR.earthRadiusM / AIR.scaleHeightM;

/**
 * How many times the overhead air a ray at height-sine `y` crosses, for an even shell of air
 * (STATED: https://en.wikipedia.org/wiki/Air_mass_(astronomy), homogeneous atmosphere). 1 overhead, about 39 at the horizon.
 */
export function airMass(y: number): number {
  const a = SHELL * Math.max(y, 0);
  return Math.sqrt(a * a + 2 * SHELL + 1) - a;
}

/** The share of its own air mass a line of sight crosses of the ozone, by the sun's height in degrees (AIR.ozoneSeen). */
export function ozoneSeen(sunAltitudeDeg: number): number {
  const o = AIR.ozoneSeen;
  const t = Math.min(1, Math.max(0, (sunAltitudeDeg - o.sunDeg[0]) / (o.sunDeg[1] - o.sunDeg[0])));
  return o.low + (o.high - o.low) * t * t * (3 - 2 * t);
}

/** The sky's fall once the sun is under the horizon. */
export function twilight(sunY: number): number {
  return twilightOwn(sunY) * airHeld(Math.asin(Math.min(1, Math.max(-1, sunY))) / RAD);
}

/** The twilight's own fall, with its linger and nothing held. */
function twilightOwn(sunY: number): number {
  return Math.exp(Math.min(sunY, 0) * AIR.twilightFall) * twilightLinger(sunY);
}

/** The row of AIR_HELD in hand: the one of the kind and the layout the sky draws, named by the sky once a frame before it reads any light (holdAir). None until then and for a kind with no row: the twilight is as it was. Only the sky's own frame reads it: fills(), which others read before the sky is told the frame's kind, takes the row its own arguments name. */
let airRow: { readonly deg: readonly [number, number]; readonly at: readonly number[]; readonly keep: readonly number[] } | undefined;

/** Names the kind and the layout whose row of AIR_HELD the twilight follows from here on. */
export function holdAir(kind?: string | null, layout?: string | null): void {
  const row = kind ? AIR_HELD.byKind[kind] : undefined;
  airRow = row ? { deg: row.deg, at: row.at, keep: (layout ? row.keepByLayout[layout] : undefined) ?? row.keep } : undefined;
}

/**
 * LAB (AIR_HELD): what the air's twilight is shown by so that, between the row's two heights, the frame keeps the
 * row's share of the air's light it shows at the first: the share, times what the exposure and the twilight's own
 * fall make of that light at the first height, over what they make of it now. 1 outside the two heights and with
 * no row in hand.
 */
export function airHeld(sunAltitudeDeg: number): number {
  const row = airRow;
  if (!row) return 1;
  const [from, to] = row.deg;
  if (!(sunAltitudeDeg < from) || !(sunAltitudeDeg > to)) return 1;
  let x0 = from, y0 = 1, x1 = to, y1 = 0;
  for (let i = 0; i < row.at.length; i++) {
    if (sunAltitudeDeg >= row.at[i]!) { x1 = row.at[i]!; y1 = row.keep[i]!; break; }
    x0 = row.at[i]!; y0 = row.keep[i]!;
  }
  const share = y0 + ((y1 - y0) * (sunAltitudeDeg - x0)) / (x1 - x0);
  return (share * exposureOf(from) * twilightOwn(Math.sin(from * RAD))) / (exposureOf(sunAltitudeDeg) * twilightOwn(Math.sin(sunAltitudeDeg * RAD)));
}

/** LAB (AIR_HELD.low): the share of the held air's light that is shown as its own grey on the horizon, for a kind at a sun height: the kind's row at even steps down its night's fall, 0 with no row and outside the air's two heights. */
export function airLow(kind: string | null | undefined, sunAltitudeDeg: number): number {
  const own = kind ? AIR_HELD.byKind[kind] : undefined;
  if (!own?.low || !(sunAltitudeDeg < own.deg[0]) || !(sunAltitudeDeg > own.deg[1])) return 0;
  return Math.min(1, Math.max(0, rowAt(own.low, nightFall(sunAltitudeDeg, kind), own.low[own.low.length - 1]!)));
}

/** LAB (AIR_HELD.lit): what the held air's light on the things of the scene (the fills from overhead and from the horizon's ring) is shown by, for a kind at a sun height: the kind's row at even steps down its night's fall, 1 at the fall's end, with no row and outside the air's two heights. */
export function airLit(kind: string | null | undefined, sunAltitudeDeg: number): number {
  const own = kind ? AIR_HELD.byKind[kind] : undefined;
  if (!own?.lit || !(sunAltitudeDeg < own.deg[0]) || !(sunAltitudeDeg > own.deg[1])) return 1;
  return rowAt(own.lit, nightFall(sunAltitudeDeg, kind), 1);
}

/** LAB (AIR_HELD.litGrey): the share by which the held air's light on the things of the scene is drawn toward its own grey, for a kind at a sun height: the kind's row at even steps down its night's fall, 0 at the fall's end, with no row and outside the air's two heights. */
export function airLitGrey(kind: string | null | undefined, sunAltitudeDeg: number): number {
  const own = kind ? AIR_HELD.byKind[kind] : undefined;
  if (!own?.litGrey || !(sunAltitudeDeg < own.deg[0]) || !(sunAltitudeDeg > own.deg[1])) return 0;
  return Math.min(1, Math.max(0, rowAt(own.litGrey, nightFall(sunAltitudeDeg, kind), 0)));
}

/** The twilight's linger (AIR.twilightLinger): what the air's light is shown by in the blue hour, 1 by day, at every picture's hour and by night. */
export function twilightLinger(sunY: number): number {
  const row = AIR.twilightLinger, d = -Math.min(sunY, 0);
  const step = (lo: number, hi: number): number => { const t = Math.min(1, Math.max(0, (d - lo) / (hi - lo))); return t * t * (3 - 2 * t); };
  return 1 + (row.gain - 1) * step(Math.sin(-row.inDeg[0] * RAD), Math.sin(-row.inDeg[1] * RAD)) * (1 - step(Math.sin(-row.outDeg[0] * RAD), Math.sin(-row.outDeg[1] * RAD)));
}

/** The direct light of the sun after the air: its colour is what the air leaves of it. */
export function sunAfterAir(sunAltitudeDeg: number, heightM: number, visibilityKm: number = AIR.visibilityKm, aboveKm: number = 0): Rgb {
  const y = Math.sin(sunAltitudeDeg * RAD);
  const d = depths(heightM, visibilityKm, aboveKm), m = airMass(y);
  d.haze = sunHazeDepth(visibilityKm, aboveKm);
  const up = y >= 0 ? 1 : twilight(y) * Math.max(0, 1 + y * 12); // the disc is gone 4.8 degrees under
  return [0, 1, 2].map((i) => AIR.sunAboveAir * Math.exp(-(d.rayleigh[i] + d.haze[i] + d.ozone[i]) * m) * up) as Rgb;
}

/** How much of the fitted low sun reddening works at this sun height: all of it under AIR.lowSunDeg[0], none over AIR.lowSunDeg[1]. */
export function lowSun(sunAltitudeDeg: number): number {
  const lo = Math.sin(AIR.lowSunDeg[0] * RAD), hi = Math.sin(AIR.lowSunDeg[1] * RAD);
  const t = Math.min(1, Math.max(0, (Math.sin(sunAltitudeDeg * RAD) - lo) / (hi - lo)));
  return 1 - t * t * (3 - 2 * t);
}

/** What the fitted extra low air of AIR.lowSunAir leaves of the sun's light, by colour (1, 1, 1 over AIR.lowSunDeg[1]). */
export function lowSunFactor(sunAltitudeDeg: number, heightM: number, visibilityKm: number = AIR.visibilityKm, aboveKm: number = 0): Rgb {
  const extra = AIR.lowSunAir * lowSun(sunAltitudeDeg);
  const d = depths(heightM, visibilityKm, aboveKm), m = airMass(Math.sin(sunAltitudeDeg * RAD));
  d.haze = sunHazeDepth(visibilityKm, aboveKm);
  return [0, 1, 2].map((i) => Math.exp(-(d.rayleigh[i]! + d.haze[i]!) * m * extra)) as Rgb;
}

/**
 * The sun's direct light as light() hands it on: what the air leaves of it, and under a low sun the fitted
 * reddening of AIR.lowSunAir (the picture wins over the physics there, D90). The fill lights stand on sunAfterAir.
 */
export function sunDirect(sunAltitudeDeg: number, heightM: number, visibilityKm: number = AIR.visibilityKm, aboveKm: number = 0): Rgb {
  const after = sunAfterAir(sunAltitudeDeg, heightM, visibilityKm, aboveKm);
  const left = lowSunFactor(sunAltitudeDeg, heightM, visibilityKm, aboveKm);
  return [0, 1, 2].map((i) => after[i]! * left[i]!) as Rgb;
}

/** The low air and haze under AIR.lowSunTopKm, per km of the way (the haze thins with height: its mean share under that height). */
export function lowSunExt(heightM: number, visibilityKm: number = AIR.visibilityKm): Rgb {
  const d = depths(heightM, visibilityKm);
  const hazeShare = (1 - Math.exp(-AIR.lowSunTopKm / AIR.hazeLayerKm)) * (AIR.hazeLayerKm / AIR.lowSunTopKm);
  return [0, 1, 2].map((i) => d.rayleigh[i]! / (AIR.scaleHeightM / 1000) + (d.haze[i]! / AIR.hazeLayerKm) * hazeShare) as Rgb;
}

/**
 * Of the air's light on a line of sight that climbs at `y` (the unit ray's height), the share scattered under
 * AIR.lowSunTopKm, by colour: only that share crossed the fitted extra low air (D99). `curve` keeps the way finite.
 */
export function lowSunSeen(y: number, heightM: number, visibilityKm: number = AIR.visibilityKm, curve: number = 0): Rgb {
  const d = depths(heightM, visibilityKm), ext = lowSunExt(heightM, visibilityKm), mv = airMass(y), mvH = hazeMass(y);
  const way = AIR.lowSunTopKm / (Math.max(y, 0) + curve);
  return [0, 1, 2].map((i) => {
    const whole = 1 - Math.exp(-(d.rayleigh[i]! * mv + d.haze[i]! * mvH));
    return Math.min(1, Math.max(0, (1 - Math.exp(-ext[i]! * way)) / Math.max(whole, 1e-4)));
  }) as Rgb;
}

/**
 * Q38. The haze's own light scattered many times, by colour, before the sun's strength and the ozone: haze takes the
 * sun's ray out of its line but does not swallow it, so as the direct light is put out the layer glows with it.
 * The two-stream law of a layer that scatters and does not absorb (STATED: Bohren, Am. J. Phys. 55, 524 (1987),
 * https://doi.org/10.1119/1.15109 ; the slant form in Coakley and Chylek, J. Atmos. Sci. 32, 409 (1975)): of the
 * light that falls on a layer of slant depth x it passes 1 / (1 + (1 - g) x / 2) in all, direct and scattered, g the
 * share thrown forward less the share thrown back. From that whole the direct beam exp(-x) and the light scattered
 * once and passed on, exp(-x) x (1 + g) / 2, are taken off (the sky's once-scattered light carries those), so what
 * is left starts as x squared: nothing in thin air, most of the light in fog. It falls on a level face as the sun's
 * height-sine and is thrown evenly (1 / pi). 0, 0, 0 where `on` is 0: see FAR_AIR.ownLightKinds.
 */
export function hazeOwnLight(sunY: number, heightM: number, visibilityKm: number = AIR.visibilityKm, on: number | Rgb = 1): Rgb {
  const d = depths(heightM, visibilityKm), ms = airMass(sunY), drops = dropShare(visibilityKm);
  const g = AIR.hazeForward + (AIR.dropForward - AIR.hazeForward) * drops;
  return [0, 1, 2].map((i) => {
    const x = d.haze[i]! * ms;
    const whole = 1 / (1 + 0.5 * (1 - g) * x);
    const left = Math.max(0, whole - Math.exp(-x) * (1 + 0.5 * (1 + g) * x));
    return (typeof on === 'number' ? on : on[i]!) * (Math.max(sunY, 0) / Math.PI) * Math.exp(-d.rayleigh[i]! * ms) * left;
  }) as Rgb;
}

/**
 * Fog's late light (AIR.fogLate): what the drops' share of the haze adds to hazeOwnLight with the sun under the row's
 * hold. The light the layer had at the hold, as the frame shows it (so over the exposure's rise and the twilight's
 * fall and the ozone on the sun's longer way, which the sky lays on every light of the air), going out evenly to the
 * row's end and cooled by the row's tint as the sun sets; less the beam's own light, so the two together never stand
 * under the beam's. At the row's end and lower it stands at the row's night share of the held light, as the frame
 * shows it, all night. 0, 0, 0 with the sun at the hold and higher, in a haze with no drops (2 km and more) and
 * where `on` is 0.
 */
export function fogLateLight(sunAltitudeDeg: number, heightM: number, visibilityKm: number = AIR.visibilityKm, on: number | Rgb = 1): Rgb {
  const row = AIR.fogLate, drops = dropShare(visibilityKm);
  if (!(drops > 0) || !(sunAltitudeDeg < row.holdDeg)) return [0, 0, 0];
  const sunY = Math.sin(sunAltitudeDeg * RAD), heldY = Math.sin(row.holdDeg * RAD);
  const held = hazeOwnLight(heldY, heightM, visibilityKm, on), beam = hazeOwnLight(sunY, heightM, visibilityKm, on);
  const t = Math.max(0, (sunAltitudeDeg - row.outDeg) / (row.holdDeg - row.outDeg));
  // The fall ends on the night's share of the held light (row.night), not on nothing: a fog by night is still lit.
  const dim = (row.night + (1 - row.night) * t * t * (3 - 2 * t)) * (exposureOf(row.holdDeg) / exposureOf(sunAltitudeDeg));
  const u = Math.min(1, Math.max(0, (row.tintDeg[1] - sunAltitudeDeg) / (row.tintDeg[1] - row.tintDeg[0]))), cool = u * u * (3 - 2 * u);
  const d = depths(heightM, visibilityKm), way = airMass(sunY) - airMass(heldY), tw = twilight(sunY);
  return [0, 1, 2].map((i) => {
    const back = Math.exp(d.ozone[i]! * way) / tw;
    return drops * Math.max(0, held[i]! * dim * (1 + (row.tint[i]! - 1) * cool) - beam[i]! / back) * back;
  }) as Rgb;
}

/**
 * The fine haze's late light (AIR.fineLate): a grey light of the row's gain times the luminance (Rec. 709,
 * https://www.itu.int/rec/R-REC-BT.709) of the layer's own many-times light at the row's hold, coming in under the
 * hold over the row's rise, whole to the row's full height and going out evenly from there to the row's end, held as the frame shows it (over the exposure's
 * rise, the twilight's fall and the ozone on the sun's longer way, as fog's is), warmed by the row's low gains as the
 * sun nears the horizon and cooled by its dusk gains after sunset. For the haze's share that is not drops, and only
 * where the own light is entered whole (`on` the number 1 of FAR_AIR.ownLightKinds; a swallowing air hands its shares
 * by channel and has its own fall, swallowOf). 0, 0, 0 with the sun at the hold and higher and at the end and lower.
 */
export function fineLateLight(sunAltitudeDeg: number, heightM: number, visibilityKm: number = AIR.visibilityKm, on: number | Rgb = 1): Rgb {
  const row = AIR.fineLate, fine = 1 - dropShare(visibilityKm);
  if (typeof on !== 'number' || !(on > 0) || !(fine > 0) || !(sunAltitudeDeg < row.holdDeg) || !(sunAltitudeDeg > row.outDeg)) return [0, 0, 0];
  const step = (lo: number, hi: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - lo) / (hi - lo))); return t * t * (3 - 2 * t); };
  const sunY = Math.sin(sunAltitudeDeg * RAD), heldY = Math.sin(row.holdDeg * RAD);
  const held = hazeOwnLight(heldY, heightM, visibilityKm, 1), grey = 0.2126 * held[0] + 0.7152 * held[1] + 0.0722 * held[2];
  const dim = Math.pow(step(row.outDeg, row.fullDeg, sunAltitudeDeg), row.fall) * (exposureOf(row.holdDeg) / exposureOf(sunAltitudeDeg));
  const rise = Math.min(1, (row.holdDeg - sunAltitudeDeg) / row.riseDeg);
  const low = 1 - step(row.lowDeg[0], row.lowDeg[1], sunAltitudeDeg), dusk = 1 - step(row.duskDeg[0], row.duskDeg[1], sunAltitudeDeg);
  const d = depths(heightM, visibilityKm), way = airMass(sunY) - airMass(heldY), tw = twilight(sunY);
  return [0, 1, 2].map((i) => {
    const colour = 1 + (row.low[i]! - 1) * low, gains = colour + (row.dusk[i]! - colour) * dusk;
    // The fine haze is deeper to the blue, and the sky shows this light by the haze's share on the sight line: the
    // light is entered so that it reads grey straight overhead.
    const even = (1 - Math.exp(-d.haze[1]!)) / (1 - Math.exp(-d.haze[i]!));
    return on * fine * grey * row.gain * rise * dim * gains * even * (Math.exp(d.ozone[i]! * way) / tw);
  }) as Rgb;
}

/** The haze's own light as the sky enters it (uHazeOwn, and skyAir's): the beam's many-times light, fog's late light and the fine haze's. */
export function hazeLight(sunY: number, heightM: number, visibilityKm: number = AIR.visibilityKm, on: number | Rgb = 1): Rgb {
  const own = hazeOwnLight(sunY, heightM, visibilityKm, on), deg = Math.asin(Math.min(1, Math.max(-1, sunY))) / RAD;
  const late = fogLateLight(deg, heightM, visibilityKm, on), fine = fineLateLight(deg, heightM, visibilityKm, on);
  return [own[0] + late[0] + fine[0], own[1] + late[1] + fine[1], own[2] + late[2] + fine[2]];
}

/** Whether the kind's air carries its own many-times light (FAR_AIR.ownLightKinds): 1 or 0. */
export function ownLightOf(kind?: string | null): number {
  return FAR_AIR.ownLightKinds.includes(kind ?? BREAK_KIND_DEFAULT) ? 1 : 0;
}

/**
 * The share of the haze's own light a kind's air enters: ownLightOf's 1 or 0, and by channel where the kind has a
 * tint (FAR_AIR.ownLightTint) and its haze is all drops (dropShare 1; see the row's note).
 */
export function ownLightTinted(kind?: string | null, visibilityKm: number = AIR.visibilityKm): number | Rgb {
  const on = ownLightOf(kind), tint = FAR_AIR.ownLightTint[kind ?? BREAK_KIND_DEFAULT];
  return on && tint && dropShare(visibilityKm) >= 1 ? [tint[0], tint[1], tint[2]] : on;
}

/**
 * The swallowing air of dust and of smoke as the sun falls (FAR_AIR.swallow). own: the share of the many-times light
 * it passes on, by channel, to be entered where ownLightOf is (0 with the sun at the row's upper height and higher
 * and in a kind with no row: the number 0, so every call is then the one it was). keep: what it leaves of the far
 * wall's gains and of the fills, by channel (1, 1, 1 with the sun at the row's upper keep height and higher and in a
 * kind with no row).
 */
export function swallowOf(kind: string | null | undefined, sunAltitudeDeg: number): { own: number | Rgb; keep: Rgb } {
  const row = kind ? FAR_AIR.swallow[kind] : undefined;
  if (!row) return { own: 0, keep: [1, 1, 1] };
  const step = (lo: number, hi: number): number => { const t = Math.min(1, Math.max(0, (sunAltitudeDeg - lo) / (hi - lo))); return t * t * (3 - 2 * t); };
  const fall = 1 - step(row.sunDeg[0], row.sunDeg[1]), low = 1 - step(row.keepDeg[0], row.keepDeg[1]);
  return { own: fall > 0 ? (row.share.map((v) => v * fall) as Rgb) : 0, keep: row.keep.map((v) => v * low + (1 - low)) as Rgb };
}

/**
 * The far wall's own share of that light (FAR_AIR.swallow, uWallOwn), before the wall's gains and the frame's
 * exposure: hazeOwnLight by the row's shares at the sun's strength above the air, times the row's wall. Under the
 * row's hold the light keeps that height's colour and goes out by the row's dusk (all of it at dusk[1] and higher,
 * the row's night share at dusk[0] and lower, to the power dusk[2]), against the exposure that rises as the sun sets,
 * so the wall dims evenly into the night and stands at that share, as the frame shows it, until the morning. 0, 0, 0 by the pictures' hour and in a kind with no row.
 */
export function wallOwnLight(kind: string | null | undefined, sunAltitudeDeg: number, heightM: number, visibilityKm: number = AIR.visibilityKm): Rgb {
  const row = kind ? FAR_AIR.swallow[kind] : undefined, own = swallowOf(kind, sunAltitudeDeg).own;
  if (!row || typeof own === 'number') return [0, 0, 0];
  const at = Math.max(sunAltitudeDeg, row.hold), t = Math.min(1, Math.max(0, (sunAltitudeDeg - row.dusk[0]) / (row.dusk[1] - row.dusk[0])));
  // The fall ends on the row's night share of the held light, not on nothing: the dust is still there by night.
  const dim = (row.night + (1 - row.night) * Math.pow(t * t * (3 - 2 * t), row.dusk[2])) * (exposureOf(at) / exposureOf(sunAltitudeDeg));
  return hazeOwnLight(Math.sin(at * RAD), heightM, visibilityKm, own).map((v) => v * AIR.sunAboveAir * row.wall * dim) as Rgb;
}

/** The clear sky's colour in the unit direction `dir` with the sun at the unit direction `sun` (+y up). `ownLight`: 1 where the haze's own many-times light is entered (hazeOwnLight), 0 where not. */
export function skyAir(dir: readonly number[], sun: readonly number[], heightM: number, onceShare: number = 1, visibilityKm: number = AIR.visibilityKm, ownLight: number | Rgb = 0): Rgb {
  const d = depths(heightM, visibilityKm);
  const mv = airMass(dir[1]), ms = airMass(sun[1]);
  const mu = dir[0] * sun[0] + dir[1] * sun[1] + dir[2] * sun[2];
  const g = AIR.hazeForward;
  const pr = (3 / (16 * Math.PI)) * (1 + mu * mu);
  const pm = ((3 / (8 * Math.PI)) * ((1 - g * g) * (1 + mu * mu))) / ((2 + g * g) * Math.pow(Math.max(1 + g * g - 2 * g * mu, 1e-4), 1.5));
  const many = AIR.manyTimesShare / (4 * Math.PI);
  const mvH = hazeMass(dir[1]), tw = twilight(sun[1]);
  // The sun on the scene's air has crossed the far low air first (AIR.sunFarHazeKm): the same held sun as light()'s.
  const far = AIR.sunFarHazeKm / AIR.hazeLayerKm;
  const own = hazeLight(sun[1]!, heightM, visibilityKm, ownLight);
  const seenOzone = ozoneSeen(Math.asin(Math.min(1, Math.max(-1, sun[1]!))) / RAD);
  return [0, 1, 2].map((i) => {
    // The haze lies in its own shallow layer, so a line of sight crosses its own multiple of each: the long way at
    // the horizon stays hazy and bright, the air above goes clean.
    const seen = d.rayleigh[i] * mv + d.haze[i] * mvH, sunWay = (d.rayleigh[i] + d.haze[i] * (1 + far)) * ms;
    const slab = Math.exp(-sunWay) * slabMean(seen - (d.rayleigh[i] + d.haze[i]) * ms);
    const once = (d.rayleigh[i] * mv * pr + d.haze[i] * mvH * pm) * slab;
    const more = many * (1 - Math.exp(-d.rayleigh[i] * ms * AIR.manyTimesPath)) * ((d.rayleigh[i] * mv) / seen) * (1 - Math.exp(-seen));
    // The haze's own light is seen as far as the line of sight is filled with haze.
    const glow = own[i]! * (1 - Math.exp(-d.haze[i] * mvH));
    return AIR.sunAboveAir * tw * Math.exp(-d.ozone[i] * (ms + mv * seenOzone)) * (once * onceShare + more + glow);
  }) as Rgb;
}

// The mean of the night's ground (NIGHT) between two heights and round the whole compass, even by solid angle.
function nightMean(lowDeg: number, highDeg: number): [number, number, number] {
  const sum = [0, 0, 0];
  const N = 2000, B = 360;
  const lo = Math.sin(lowDeg * RAD), hi = Math.sin(highDeg * RAD);
  let side = 0;
  for (let b = 0; b < B; b += 1) side += Math.exp(-NIGHT.glowTight * (1 - Math.cos((2 * Math.PI * (b + 0.5)) / B))) / B;
  for (let i = 0; i < N; i += 1) {
    const h = lo + ((hi - lo) * (i + 0.5)) / N;
    const band = Math.exp(-h / NIGHT.bandUp);
    const low = NIGHT.glowLine * Math.exp(-h / NIGHT.glowLineUp) + (1 - NIGHT.glowLine) * Math.exp(-h / NIGHT.glowUp);
    for (let c = 0; c < 3; c += 1) sum[c]! += (NIGHT.zenith[c]! + (NIGHT.horizon[c]! - NIGHT.zenith[c]!) * band + NIGHT.glow[c]! * side * low) / N;
  }
  return [sum[0]!, sum[1]!, sum[2]!];
}
/** Over the whole dome: what lights a cloud or a fog by night. */
export const nightAround = nightMean(0, 90);
/** Over the heights the day's fills read: the sky overhead (30 to 90 degrees) and the ring of the horizon (0 to 15). */
export const nightOverhead = nightMean(30, 90);
export const nightRing = nightMean(0, 15);
/** What the sea throws up of the night's own: its albedo of the sky overhead and of the ring by the day's shares, NIGHT.seaLit times over. No sea light stands under it. */
export const nightSea = [0, 1, 2].map((i) => FILL.seaAlbedo * NIGHT.seaLit * (nightOverhead[i]! * 0.75 + nightRing[i]! * 0.25)) as [number, number, number];

/** The night's share at a sun height: 0 to the end of civil twilight, 1 from the end of astronomical twilight (as the sky's shader reads it). */
export function nightShare(sunAltitudeDeg: number): number {
  const t = Math.min(1, Math.max(0, (Math.sin(sunAltitudeDeg * RAD) - NIGHT.full) / (NIGHT.from - NIGHT.full)));
  return 1 - t * t * (3 - 2 * t);
}

/** The dusk's share at a sun height (DUSK): 0 over riseDeg[0] and from fallDeg[1] down. */
export function duskShare(sunAltitudeDeg: number): number {
  const step = (from: number, to: number): number => { const t = Math.min(1, Math.max(0, (sunAltitudeDeg - from) / (to - from))); return t * t * (3 - 2 * t); };
  // Over the hold the share is entered over the exposure's rise from there, so the ground is shown as at the hold.
  const lift = sunAltitudeDeg > DUSK.holdDeg ? exposureOf(DUSK.holdDeg) / exposureOf(sunAltitudeDeg) : 1;
  return DUSK.most * step(DUSK.riseDeg[0], DUSK.riseDeg[1]) * lift * (1 - step(DUSK.fallDeg[0], DUSK.fallDeg[1]));
}

/**
 * LAB (NIGHT_HELD.meetDeg): how far the settled night has come in for a kind at a sun height: 0 over the first
 * height, 1 from the second down to the exposure's first row; 0 from that row down (the settled night itself) and
 * with no kind. On a curve between the two, or straight for a kind whose row says even.
 */
export function nightMeet(kind: string | null | undefined, sunAltitudeDeg: number): number {
  if (!kind || !(sunAltitudeDeg > EXPOSURE_CURVE[0]![0])) return 0;
  const own = nightRow(kind), [from, whole] = own?.meetDeg ?? NIGHT_HELD.meetDeg;
  const t = Math.min(1, Math.max(0, (sunAltitudeDeg - from) / (whole - from)));
  return own?.even ? t : t * t * (3 - 2 * t);
}

/** LAB (NIGHT_HELD.byKind): a kind's own heights and rows where it has them, else nothing: the one course stands. */
function nightRow(kind: string | null | undefined): (typeof NIGHT_HELD.byKind)[string] | undefined {
  return kind ? NIGHT_HELD.byKind[kind] : undefined;
}

/**
 * A share (or a gain) drawn toward the one that is SHOWN as the settled night shows a whole one, by nightMeet.
 * `kept`: the share of its light a colour laid over it leaves (1: none), so that the level met is the level seen.
 */
function met(own: number, kind: string | null | undefined, sunAltitudeDeg: number, kept = 1, sea = false, layout?: string | null): number {
  const meet = nightMeet(kind, sunAltitudeDeg);
  return meet > 0 ? own + meet * ((nightCourse(sunAltitudeDeg, sea, layout, kind) * EXPOSURE_CURVE[0]![1]) / (exposureOf(sunAltitudeDeg) * kept) - own) : own;
}

/** How far down the fall the sun stands (NIGHT_HELD.fallDeg): 0 at the first height and over it, 1 from the second down. */
function nightFall(sunAltitudeDeg: number, kind?: string | null): number {
  const [from, to] = nightRow(kind)?.fallDeg ?? NIGHT_HELD.fallDeg;
  return Math.min(1, Math.max(0, (sunAltitudeDeg - from) / (to - from)));
}

/** LAB (NIGHT_HELD.course): the level the night's part is shown at against the settled night's, by the sun's height: the row's numbers at even steps down the fall, 1 at its end and under it. A layout may name its own row (courseByLayout); the sea's row is one for all. */
export function nightCourse(sunAltitudeDeg: number, sea = false, layout?: string | null, kind?: string | null): number {
  const own = nightRow(kind);
  const c = own ? (sea ? own.sea : own.course) : sea ? NIGHT_HELD.sea : ((layout ? NIGHT_HELD.courseByLayout[layout] : undefined) ?? NIGHT_HELD.course), at = nightFall(sunAltitudeDeg, kind) * c.length, i = Math.min(Math.floor(at), c.length - 1), t = at - i;
  return c[i]! + ((i + 1 < c.length ? c[i + 1]! : 1) - c[i]!) * t;
}

/** A row's number a share of the way down the fall: the row's numbers stand at even steps, `end` at the fall's end and under it. */
function rowAt(row: readonly number[], fall: number, end: number): number {
  const at = fall * row.length, i = Math.min(Math.floor(at), row.length - 1);
  return row[i]! + ((i + 1 < row.length ? row[i + 1]! : end) - row[i]!) * (at - i);
}

/** LAB (NIGHT_HELD.hue): what the night's part is multiplied by, by channel, for a kind at a sun height: the dusk's blue, whole at the fall's start and gone at its end, or by the kind's own row of shares where it has one; 1, 1, 1 where the settled night is not coming in. Its three have a mean of 1. */
export function nightHue(kind: string | null | undefined, sunAltitudeDeg: number): Rgb {
  const row = nightRow(kind)?.hue, fall = nightFall(sunAltitudeDeg, kind);
  const meet = nightMeet(kind, sunAltitudeDeg), share = meet * (row ? rowAt(row, fall, 0) : 1 - Math.pow(fall, NIGHT_HELD.hueKeep));
  if (!(share > 0)) return [1, 1, 1];
  const h = NIGHT_HELD.hue, mean = (h[0]! + h[1]! + h[2]!) / 3;
  return [1 + share * (h[0]! / mean - 1), 1 + share * (h[1]! / mean - 1), 1 + share * (h[2]! / mean - 1)];
}

/**
 * LAB (NIGHT_HELD): the least share of the night's ground for a kind at a sun height; 0 where nothing is held.
 * With the settled night coming in (nightMeet) it is the ground's own share drawn to the settled night's level.
 * Else, between the two heights of holdDeg (B1), the share that shows the ground falling evenly from what the first
 * height shows to what the night's own shows at the second.
 */
export function nightHold(kind: string | null | undefined, sunAltitudeDeg: number, layout?: string | null): number {
  if (nightMeet(kind, sunAltitudeDeg) > 0) {
    // The dusk's blue (DUSK.tint) takes a share of the ground it colours: the mean of its three, by the dusk's share.
    const dusk = duskShare(sunAltitudeDeg), kept = 1 + Math.min(dusk / DUSK.most, 1) * ((DUSK.tint[0] + DUSK.tint[1] + DUSK.tint[2]) / 3 - 1);
    return met(Math.max(dusk, nightShare(sunAltitudeDeg)), kind, sunAltitudeDeg, kept, false, layout);
  }
  const [from, to] = NIGHT_HELD.holdDeg;
  if (kind || !(sunAltitudeDeg < from) || !(sunAltitudeDeg > to)) return 0;
  const t = (sunAltitudeDeg - from) / (to - from), s = t * t * (3 - 2 * t);
  const first = Math.max(duskShare(from), nightShare(from)) * exposureOf(from), last = nightShare(to) * exposureOf(to);
  return (first + (last - first) * s) / exposureOf(sunAltitudeDeg);
}

/** The night's share a kind shows: the night's own, drawn to the settled night's level as that comes in (nightMeet). FOR THE WATER'S far lift. */
export function nightShareOf(kind: string | null | undefined, sunAltitudeDeg: number): number {
  return met(nightShare(sunAltitudeDeg), kind, sunAltitudeDeg, 1, true);
}

/** How many times the night's floor stands under the fills for a kind: 1, drawn to the settled night's level as that comes in (nightMeet). */
export function nightFloorHeld(kind: string | null | undefined, sunAltitudeDeg: number, sea = false, layout?: string | null): number {
  return met(1, kind, sunAltitudeDeg, 1, sea, layout);
}

/** The three fill lights for a sun height: the sky overhead, the ring of the horizon, and what the sea throws up. */
/**
 * The sun through the deck's sheet (DECK_SHEET): the share of the sun where it meets the layer that stands on the
 * sheet's under side with the sun `sunY` up (its height's sine), for a kind. The two-stream pass of the kind's
 * optical depth on the sun's slant way, on a level face (the sine), thrown evenly (1 / pi). 0 in a kind with no
 * depth named and with the sun on or under the horizon.
 */
export function deckThrough(kind: string | null | undefined, sunY: number): number {
  // A kind fitted at a low sun takes another kind's sheet as the sun climbs (DECK_SHEET.highByKind): none of it under the first height, to the bit.
  const high = kind ? DECK_SHEET.highByKind[kind] : undefined;
  const depth = (kind ? DECK_SHEET.depthByKind[high ? high.as : kind] : undefined) ?? 0;
  const mu = Math.max(sunY, 0);
  if (!(depth > 0) || !(mu > 0)) return 0;
  const share = high ? deckHigh(kind, (Math.asin(Math.min(1, mu)) * 180) / Math.PI) : 1;
  if (!(share > 0)) return 0;
  return (share * (mu / Math.PI)) / (1 + ((1 - DECK.dropAsymmetry) * depth) / (2 * mu));
}

/** How much of its high sun's sheet a kind fitted at a low sun has (DECK_SHEET.highByKind): 0 under the first height and in a kind not named, 1 over the second. */
export function deckHigh(kind: string | null | undefined, sunAltitudeDeg: number): number {
  const high = kind ? DECK_SHEET.highByKind[kind] : undefined;
  if (!high) return 0;
  const t = Math.max(0, Math.min(1, (sunAltitudeDeg - high.sunDeg[0]) / (high.sunDeg[1] - high.sunDeg[0])));
  return t * t * (3 - 2 * t);
}

/** How far the day has turned a twilight row to its day set (DECK_SHEET.dayByDeg): 0 with the sun on or under the horizon, 1 from dayByDeg up. */
export function dayTurn(sunAltitudeDeg: number): number {
  const d = Math.min(1, Math.max(0, sunAltitudeDeg / DECK_SHEET.dayByDeg));
  return d * d * (3 - 2 * d);
}

/**
 * The sheet at twilight (DECK_SHEET.duskByKind): by channel, how many times the clear zenith's light a kind's sheet
 * sends more from its under side with the sun `sunAltitudeDeg` up. The kind's dawn shares with the sun on or under
 * the horizon, its set for the sun under the horizon (DECK_SHEET.underByKind) from DECK_SHEET.underDeg[1] down where
 * it has one, its day set (DECK_SHEET.dayByKind) from DECK_SHEET.dayByDeg up, and 0, 0, 0 in a kind not named.
 */
export function deckDusk(kind: string | null | undefined, sunAltitudeDeg: number): Rgb {
  const shares = kind ? DECK_SHEET.duskByKind[kind] : undefined;
  if (!shares) return [0, 0, 0];
  // By day the clear zenith over the sheet is less blue than at dawn: the shares turn to the kind's day set (dayByKind)
  // while the sun climbs to dayByDeg, so the sheet keeps its dawn's colour. None of it with the sun on or under the horizon.
  const day = DECK_SHEET.dayByKind[kind!] ?? shares, turn = dayTurn(sunAltitudeDeg);
  // With the sun under the horizon the shares turn to the kind's set for that (underByKind) by underDeg; none of it from underDeg[0] up.
  const under = DECK_SHEET.underByKind[kind!] ?? shares, d = Math.min(1, Math.max(0, (sunAltitudeDeg - DECK_SHEET.underDeg[0]) / (DECK_SHEET.underDeg[1] - DECK_SHEET.underDeg[0]))), low = d * d * (3 - 2 * d);
  return [0, 1, 2].map((i) => (1 - low) * shares[i]! + low * under[i]! + (day[i]! - shares[i]!) * turn) as Rgb;
}

/** What a kind's sheet is multiplied by where it is seen, by channel (DECK_SHEET.seenByKind): 1, 1, 1 where none is named. */
export function deckSeen(kind: string | null | undefined, sunAltitudeDeg?: number): Rgb {
  const t = kind ? DECK_SHEET.seenByKind[kind] : undefined;
  if (t) return [t[0], t[1], t[2]];
  // A kind fitted at a low sun goes over to the seen colour of its high sun's sheet as the sun climbs (DECK_SHEET.highByKind).
  const high = kind ? DECK_SHEET.highByKind[kind] : undefined, to = high ? (high.seen ?? DECK_SHEET.seenByKind[high.as]) : undefined;
  const share = to && sunAltitudeDeg !== undefined ? deckHigh(kind, sunAltitudeDeg) : 0;
  return share > 0 && to ? [1 - share + to[0] * share, 1 - share + to[1] * share, 1 - share + to[2] * share] : [1, 1, 1];
}

/** How much of the deck a kind has (DECK_SHEET.shareByKind): 1 where none is named. */
export function deckShare(kind: string | null | undefined): number {
  return (kind ? DECK_SHEET.shareByKind[kind] : undefined) ?? 1;
}

/**
 * The fills of the frame. `through`: the sun through the deck's sheet (deckThrough) as a share of the sun where it
 * meets the layer; it lights the sheet's under side, so it stands in the light from overhead by the cover. 0: the
 * fills as they were, to the bit. `dusk`: the sheet at twilight (deckDusk), shares of the clear zenith's light.
 */
export function fills(sunAltitudeDeg: number, heightM: number, cover: number = DECK.cover, visibilityKm: number = AIR.visibilityKm, ownLight: number | Rgb = 0, through: number = 0, dusk: Rgb = [0, 0, 0], nightKind: string | null = null, nightLayout: string | null = null): { zenith: Rgb; horizon: Rgb; seaUp: Rgb } {
  // The row of AIR_HELD these fills follow is the one their own arguments name (none with no kind named, the kind's
  // first row with no layout named), never one a frame before left in hand: the stage asks the water's deep colour,
  // which reads these fills, before it names the frame's kind to the sky, so the first frame a page drew at an hour
  // read no row and every later one the row of the frame before it (Snow 5:37 PM, Desktop: 26.59 % of the pixels
  // apart, at most 2 levels, nearly all in the sea; MEASURED on 14d7922a with the water's lab patch, Dec 14, 2026).
  // The row in hand is put back as it was.
  const inHand = airRow;
  holdAir(nightKind, nightLayout);
  try {
    return fillsByRow(sunAltitudeDeg, heightM, cover, visibilityKm, ownLight, through, dusk, nightKind, nightLayout);
  } finally {
    airRow = inHand;
  }
}

/** fills() under the row of AIR_HELD in hand. */
function fillsByRow(sunAltitudeDeg: number, heightM: number, cover: number, visibilityKm: number, ownLight: number | Rgb, through: number, dusk: Rgb, nightKind: string | null, nightLayout: string | null): { zenith: Rgb; horizon: Rgb; seaUp: Rgb } {
  const alt = sunAltitudeDeg * RAD;
  const sun = [0, Math.sin(alt), -Math.cos(alt)];
  const mean = (lowDeg: number, highDeg: number): Rgb => {
    const sum: Rgb = [0, 0, 0]; let n = 0;
    for (let e = 0; e < 4; e++) for (let a = 0; a < 12; a++) {
      const el = (lowDeg + ((e + 0.5) / 4) * (highDeg - lowDeg)) * RAD, az = ((a + 0.5) / 12) * 2 * Math.PI;
      const c = skyAir([Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)], sun, heightM, 1, visibilityKm, ownLight);
      sum[0] += c[0]; sum[1] += c[1]; sum[2] += c[2]; n++;
    }
    return [sum[0] / n, sum[1] / n, sum[2] / n];
  };
  // Overhead: the clear air in the gaps, and under cloud only the light scattered many times.
  const clear = mean(30, 90), under = skyAir([0, 1, 0], sun, heightM, 0, visibilityKm, ownLight);
  const top = skyAir([0, 1, 0], sun, heightM, 1, visibilityKm, ownLight);
  // By night the day's air above gives next to nothing, and the night's own ground (NIGHT) is the light there is:
  // its mean over the same heights is the sky overhead and the horizon's ring then, and through them what the sea
  // throws up.
  // The night's ground is there at every hour and only drowned by day, so no fill stands under the night's own: each
  // is the greater of the day's and the night's. This closed air loses the dusk's light sooner than the night's share
  // came in (the sea's light stood at 0.004 of its light at sunset with the sun 7.5 degrees under, against 0.034 at
  // full night), and the fills fell through a dip there. While the day's light is over the night's the fill is the
  // day's, to the bit.
  const sheet: Rgb = through > 0 ? (sunDirect(sunAltitudeDeg, heightM, visibilityKm, DECK.baseKm).map((v) => v * through) as Rgb) : [0, 0, 0];
  const zenithDay = [0, 1, 2].map((i) => clear[i] * (1 - cover) + (under[i] * DECK.underGain + top[i] * (DECK.throughShare + dusk[i]) + sheet[i]) * cover) as Rgb;
  const horizonDay = mean(0, 15);
  // LAB (NIGHT_HELD): with a kind named, its floor is shown at the settled night's level as that comes in; 1 else.
  const lift = nightFloorHeld(nightKind, sunAltitudeDeg, false, nightLayout), hue = nightHue(nightKind, sunAltitudeDeg);
  // LAB (AIR_HELD.lit): the held air's light on the things of the scene, by the kind's row; 1 else. The sea's keeps its own.
  const lit = airLit(nightKind, sunAltitudeDeg);
  // LAB (AIR_HELD.litGrey): that light drawn toward its own grey by the kind's row; the same arrays with no row.
  const litGrey = airLitGrey(nightKind, sunAltitudeDeg);
  const zenith = greyed(zenithDay, litGrey, AIR_HELD.litHue).map((v, i) => Math.max(v * lit, nightOverhead[i]! * lift * hue[i]!)) as Rgb;
  const horizon = greyed(horizonDay, litGrey, AIR_HELD.litHue).map((v, i) => Math.max(v * lit, nightRing[i]! * lift * hue[i]!)) as Rgb;
  const direct = sunAfterAir(sunAltitudeDeg, heightM, visibilityKm);
  // The sea is lit by the sky overhead, the horizon's ring and the sun, and throws back its albedo evenly; of the
  // night's own it sends NIGHT.seaLit times as much (see there), and it never stands under that either.
  const seaDay = [0, 1, 2].map((i) => FILL.seaAlbedo * (zenithDay[i] * SEA_FROM_OVERHEAD + horizonDay[i] * (1 - SEA_FROM_OVERHEAD) + (direct[i] * Math.max(sun[1], 0)) / Math.PI));
  const seaLift = nightFloorHeld(nightKind, sunAltitudeDeg, true);
  const seaUp = seaDay.map((v, i) => Math.max(v, nightSea[i]! * seaLift * hue[i]!)) as Rgb;
  return { zenith, horizon, seaUp };
}

/** The share of the sea's light that comes from overhead (the rest from the horizon's ring), as fills() weighs them. */
const SEA_FROM_OVERHEAD = 0.75;

const heldSheets = new Map<string, Rgb>();
/**
 * The sheet's late light (DECK_SHEET.late), by channel, in the fills' own measure: what the sheet's fill from overhead
 * lacks, with the sun under the row's hold, of the row's gain times what it was at the hold, as the frame shows it (so
 * over the exposure's rise) and going out to the row's end. `present`: the kind's fill from overhead now
 * (fills().zenith). 0, 0, 0 in a kind the row does not name, with the sun at the hold and higher and at the row's end
 * and lower, and in a channel that already stands over it.
 */
export function deckLateLight(kind: string | null | undefined, sunAltitudeDeg: number, heightM: number, visibilityKm: number, present: readonly number[]): Rgb {
  const row = DECK_SHEET.late, share = (kind ? row.byKind[kind] : undefined) ?? 0;
  if (!(share > 0)) return [0, 0, 0];
  // The kind's own hold, end and fall where the row gives them (row.own); the fall begins at the hold or at the row's fullDeg, the lower.
  const own = row.own[kind!], holdDeg = own?.holdDeg ?? row.holdDeg, outDeg = own?.outDeg ?? row.outDeg, fall = own?.fall ?? row.fall, fullDeg = Math.min(row.fullDeg, holdDeg);
  if (!(sunAltitudeDeg < holdDeg) || !(sunAltitudeDeg > outDeg)) return [0, 0, 0];
  const key = kind + '|' + heightM + '|' + visibilityKm;
  let held = heldSheets.get(key);
  if (held === undefined) {
    held = fills(holdDeg, heightM, DECK.cover * deckShare(kind), visibilityKm, ownLightTinted(kind, visibilityKm), deckThrough(kind, Math.sin(holdDeg * RAD)), deckDusk(kind, holdDeg)).zenith;
    heldSheets.set(key, held);
  }
  const t = Math.min(1, Math.max(0, (sunAltitudeDeg - outDeg) / (fullDeg - outDeg)));
  const dim = share * row.gain * Math.pow(t * t * (3 - 2 * t), fall) * (exposureOf(holdDeg) / exposureOf(sunAltitudeDeg));
  return [0, 1, 2].map((i) => Math.max(0, held![i]! * dim - present[i]!)) as Rgb;
}

/** The fills with the sheet's late light in them: it stands in the light from overhead by the cover, and the sea throws its share of that back. */
export function fillsWithLate(whole: { zenith: Rgb; horizon: Rgb; seaUp: Rgb }, late: Rgb, cover: number): { zenith: Rgb; horizon: Rgb; seaUp: Rgb } {
  if (!(late[0] > 0 || late[1] > 0 || late[2] > 0)) return whole;
  return {
    zenith: whole.zenith.map((v, i) => v + late[i]! * cover) as Rgb,
    horizon: whole.horizon,
    seaUp: whole.seaUp.map((v, i) => v + FILL.seaAlbedo * SEA_FROM_OVERHEAD * late[i]! * cover) as Rgb,
  };
}

/**
 * How far a kind's sheet is drawn to its own luminance at sunset (DECK_SHEET.grey): the kind's share between the
 * row's sun heights, 0 over the first of inDeg, under the first of outDeg and in a kind not named.
 */
export function deckGrey(kind: string | null | undefined, sunAltitudeDeg: number): number {
  const row = DECK_SHEET.grey, share = (kind ? row.byKind[kind] : undefined) ?? 0;
  if (!(share > 0) || !(sunAltitudeDeg < row.inDeg[0]) || !(sunAltitudeDeg > row.outDeg[0])) return 0;
  const step = (a: number, b: number) => { const t = Math.min(1, Math.max(0, (sunAltitudeDeg - a) / (b - a))); return t * t * (3 - 2 * t); };
  return share * step(row.inDeg[0], row.inDeg[1]) * step(row.outDeg[0], row.outDeg[1]);
}

/** A light drawn toward its own luminance (Rec. 709) by `share`; the same array at 0. */
export function greyed(rgb: Rgb, share: number, hue?: readonly number[]): Rgb {
  if (!(share > 0)) return rgb;
  const y = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / (hue ? 0.2126 * hue[0]! + 0.7152 * hue[1]! + 0.0722 * hue[2]! : 1);
  return rgb.map((v, i) => v + (y * (hue ? hue[i]! : 1) - v) * share) as Rgb;
}

/**
 * The low glow held (LOW_GLOW.byLayout, levelDeg): by channel, the share of the glow's gain that is left while the sun
 * stands over `levelDeg`, so that the band's light as shown (the light times the exposure) is no more than it is at
 * `levelDeg`. 1, 1, 1 at or under that height and where a layout names none (0), so the glow there is as it was, to the bit.
 */
export function glowHeld(levelDeg: number, sunAltitudeDeg: number, heightM: number, visibilityKm: number): Rgb {
  if (!(levelDeg > 0) || !(sunAltitudeDeg > levelDeg)) return [1, 1, 1];
  const at = sunDirect(levelDeg, heightM, visibilityKm, DECK.baseKm), now = sunDirect(sunAltitudeDeg, heightM, visibilityKm, DECK.baseKm);
  const eAt = exposureOf(levelDeg), eNow = exposureOf(sunAltitudeDeg);
  return [0, 1, 2].map((i) => (now[i]! * eNow > 0 ? Math.min(1, (at[i]! * eAt) / (now[i]! * eNow)) : 1)) as Rgb;
}

/** Exposure: a fixed curve of the sun's height, never read back from the frame (LOOK 5). */
export function exposureOf(sunAltitudeDeg: number): number {
  const c = EXPOSURE_CURVE;
  if (sunAltitudeDeg <= c[0][0]) return c[0][1];
  for (let i = 1; i < c.length; i++) {
    if (sunAltitudeDeg <= c[i][0]) {
      const t = (sunAltitudeDeg - c[i - 1][0]) / (c[i][0] - c[i - 1][0]);
      return c[i - 1][1] + (c[i][1] - c[i - 1][1]) * t;
    }
  }
  return c[c.length - 1][1];
}

/**
 * A kind's glow with a light of its own (LOW_GLOW.ownByKind): its light at this sun height, its place (the sun's own
 * bearing from the heading in degrees, then its reach and its height), and its mean over the horizon's ring (0 to 15
 * degrees up, all round, the heights the horizon's fill reads). No place and no light in a kind with none.
 */
/** The own streak's height summed over the ring's 15 degrees for a height measure, degrees (LOW_GLOW.ownLiftDeg, ownFall). */
const streakTall = (heightDeg: number, overDeg = 0): number => {
  let sum = 0;
  for (let i = 0; i < 1500; i += 1) {
    const up = (i + 0.5) / 100 - LOW_GLOW.ownLiftDeg, t = overDeg > 0 ? Math.min(Math.max((up / overDeg + 1) / 2, 0), 1) : 1;
    sum += (t * t * (3 - 2 * t) * Math.exp(-0.5 * Math.pow(Math.abs(up) / heightDeg, LOW_GLOW.ownFall))) / 100;
  }
  return sum;
};
/** The own glow's two means over the horizon's ring by kind: the streak's, and the wide bell's by channel. Worked once. */
const OWN_OF_RING = Object.fromEntries(Object.entries(LOW_GLOW.ownByKind).map(([kind, g]) => {
  const wide = [1, 2, 3].map((c) => {
    let sum = 0;
    for (let i = 0; i < 1500; i += 1) sum += Math.exp(-0.5 * Math.pow((i + 0.5) / 100 / LOW_GLOW.wideDeg[c]!, 2)) / 100;
    return (LOW_GLOW.wideDeg[0] * Math.sqrt(2 * Math.PI) * sum) / (360 * 15);
  });
  const [soft, tall, long] = LOW_GLOW.ownHalo;
  return [kind, { streak: (g.reachDeg * (LOW_GLOW.ownEnd[0] + LOW_GLOW.ownEnd[1]) * (streakTall(g.heightDeg) + soft * long * streakTall(g.heightDeg * tall, g.heightDeg))) / (360 * 15), wide }];
})) as Readonly<Record<string, { streak: number; wide: number[] }>>;
export function ownGlow(kind: string | null | undefined, sunDirection: readonly number[], sunAltitudeDeg: number): { light: Rgb; place: Rgb | null; ring: Rgb; wide: Rgb } {
  const g = kind ? LOW_GLOW.ownByKind[kind] : undefined;
  if (!g || !kind) return { light: [0, 0, 0], place: null, ring: [0, 0, 0], wide: [0, 0, 0] };
  const step = (a: number, b: number, x: number): number => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const share = step(g.sunDeg[0], g.sunDeg[1], sunAltitudeDeg) * (1 - step(g.sunDeg[2], g.sunDeg[3], sunAltitudeDeg));
  const light = g.light.map((v) => v * share) as Rgb;
  const of = OWN_OF_RING[kind]!;
  return { light, place: [Math.atan2(sunDirection[0]!, -sunDirection[2]!) / RAD, g.reachDeg, g.heightDeg], ring: light.map((v, i) => v * of.streak + g.wide[i]! * share * of.wide[i]!) as Rgb, wide: g.wide.map((v) => v * share) as Rgb };
}

// The low sun's colour (LOW_SUN): its mean over the horizon's ring by channel, the first 15 degrees up all round, as
// the own glow's is reckoned above, so the horizon's fill takes it and what the fill lights is warm with the sky.
const LOW_SUN_RING = LOW_SUN.ring.map((ring, c) => {
  let up = 0, bell = 0;
  for (let i = 0; i < 1500; i += 1) { const el = (i + 0.5) / 100; up += Math.exp(-el / LOW_SUN.ringUpDeg) / 100; bell += Math.exp(-0.5 * Math.pow(el / LOW_SUN.bellDeg[c + 1]!, 2)) / 100; }
  return (ring * up) / 15 + (LOW_SUN.bell[c]! * LOW_SUN.bellDeg[0] * Math.sqrt(2 * Math.PI) * bell) / (360 * 15);
}) as Rgb;
/**
 * The low sun's colour for a kind (LOW_SUN): the sun's bearing in degrees as the shader reads it, its share by the
 * kind and the sun's height as the shader takes it (held level under the exposure) and as it stands before that, and
 * what it adds to the horizon's fill. Share 0 in a kind not named and at every hour outside sunDeg.
 */
export function lowSunColour(kind: string | null | undefined, sunDirection: readonly number[], sunAltitudeDeg: number): { at: Rgb; ring: Rgb } {
  const step = (a: number, b: number, x: number): number => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const share = (LOW_SUN.byKind[kind ?? ''] ?? 0) * step(LOW_SUN.sunDeg[0], LOW_SUN.sunDeg[1], sunAltitudeDeg) * (1 - step(LOW_SUN.sunDeg[2], LOW_SUN.sunDeg[3], sunAltitudeDeg));
  // Held level in the picture: the frame's exposure rises as the sun goes down (EXPOSURE_CURVE), so the light is given
  // as it stands with the sun at levelDeg and lessened by the exposure's own rise under it.
  const level = share > 0 ? share * Math.min(1, exposureOf(LOW_SUN.levelDeg) / exposureOf(sunAltitudeDeg)) : 0;
  return { at: [Math.atan2(sunDirection[0]!, -sunDirection[2]!) / RAD, level, share], ring: LOW_SUN_RING.map((v) => v * level) as Rgb };
}

/**
 * The warm light in the middle of a kind's sky (SUN_GLOW): its wide bell's light by channel at this sun height and on
 * this layout, held level under the exposure as the low sun's colour is, and its place as a direction in the frame's
 * rest heading. Light 0, 0, 0 in a kind not named, at every sun height outside the kind's own, and where the sun
 * itself stands before the camera (SUN_GLOW.behind; a call with no direction asks by the height alone).
 */
export function sunGlow(kind: string | null | undefined, sunAltitudeDeg: number, layout?: string | null, sunDirection?: readonly number[]): { light: Rgb; at: Rgb } {
  const row = SUN_GLOW.byKind[kind ?? ''];
  if (!row) return { light: [0, 0, 0], at: [0, 1, 0] };
  const step = (a: number, b: number, x: number): number => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const share = step(row.sunDeg[0], row.sunDeg[1], sunAltitudeDeg) * (1 - step(row.sunDeg[2], row.sunDeg[3], sunAltitudeDeg)) * ((layout ? SUN_GLOW.byLayout[layout] : undefined) ?? 1)
    * (sunDirection ? step(SUN_GLOW.behind[0], SUN_GLOW.behind[1], (sunDirection[2] ?? 0) / Math.max(Math.hypot(sunDirection[0] ?? 0, sunDirection[2] ?? 0), 1e-9)) : 1);
  const level = share > 0 ? share * Math.min(1, exposureOf(SUN_GLOW.levelDeg) / exposureOf(sunAltitudeDeg)) : 0;
  const az = row.atDeg * RAD, el = row.upDeg * RAD;
  return { light: row.light.map((v) => v * level) as Rgb, at: [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)] };
}

/** The break in the sky's cloud for a kind: its centre as a direction, the cosines of its open and closed angles, and whether there is one. */
export function breakOf(kind: string | undefined | null, sunDirection: readonly number[]): { dir: number[]; shape: number[] } {
  const b = BREAK[kind ?? BREAK_KIND_DEFAULT];
  if (!b) return { dir: [0, 1, 0], shape: [2, 1.5, 0] };
  const [x, y, z] = sunDirection;
  const alt = Math.asin(Math.max(-1, Math.min(1, y))) + (b.upDeg * Math.PI) / 180;
  const az = Math.atan2(x, z) + (b.rightDeg * Math.PI) / 180;
  const dir = [Math.sin(az) * Math.cos(alt), Math.sin(alt), Math.cos(az) * Math.cos(alt)];
  return { dir, shape: [Math.cos((b.openDeg * Math.PI) / 180), Math.cos(((b.openDeg + b.softDeg) * Math.PI) / 180), 1] };
}

/** How open the break is on a direction, 0 to 1. The same curve as the shader's skyBreak. */
export function breakOpen(direction: readonly number[], brk: { dir: readonly number[]; shape: readonly number[] }): number {
  const c = direction[0] * brk.dir[0] + direction[1] * brk.dir[1] + direction[2] * brk.dir[2];
  const t = Math.max(0, Math.min(1, (c - brk.shape[1]) / (brk.shape[0] - brk.shape[1])));
  return brk.shape[2] * t * t * (3 - 2 * t);
}

/**
 * The share of the sun's direct light that reaches the stage through the sky's cloud, 0 to 1: all of it where the
 * break is open at the sun, and elsewhere the share of the sun's place the cloud leaves bare (1 less the cover there).
 * Rain cloud passes no direct beam, so a sun under full cover with no break gives exactly 0. The cloud is grey, so the
 * share is one number for the three wavelengths.
 */
export function sunShare(sunDirection: readonly number[], cover: number, kind?: string | null): number {
  const open = breakOpen(sunDirection, breakOf(kind, sunDirection));
  const bare = 1 - Math.max(0, Math.min(1, cover * DECK.coverThick));
  return open + (1 - open) * bare;
}

/**
 * The northern lights' strength by the aurora number A (MOTION 3.25 Data; AURORA.gainAt): 0.5 at A = 30, 2 at
 * A = 100, straight between and held outside; the Showcase set's A where none is given.
 */
export function auroraGain(a: number | null | undefined = AURORA.a): number {
  const [[a0, g0], [a1, g1]] = AURORA.gainAt;
  const t = Math.min(1, Math.max(0, ((a ?? AURORA.a) - a0) / (a1 - a0)));
  return g0 + (g1 - g0) * t;
}
