// The sky's door for the world's pipeline: the uniforms of the one light and how they follow the sun.
import { SHOWCASE_PLACE } from '../light/settings';
import { auroraGain, breakOf, glowHeld, ownGlow, lowSunColour, sunGlow, dayTurn, deckDusk, deckGrey, deckHigh, deckLateLight, deckSeen, deckShare, deckThrough, duskShare, exposureOf, farVisibilityKm, fills, fillsWithLate, greyed, hazeDepth, hazeLight, ownLightTinted, swallowOf, wallOwnLight, ozoneSeen, sunAfterAir, sunDirect, sunShare } from './air';
import { AIR, AURORA, MILKY, SHORE, BREAK_KIND_DEFAULT, DAY_HEAPS, CIRRUS, CLEAR_DAY, DECK, DECK_RELIEF, DECK_SHEET, DECK_SHUT, DECK_WALL, LOW_GLOW, NEAR_SUN, SUN_GLOW, NIGHT, NIGHT_BROKEN, REFLOW_TURN, SHADE_FIELD_ON, SHADE_FORM, SHADE_KIND_SHARE } from './constants';
import { SHADE_BLOCKS_MOST, setShadeHolders, shadeFormOf, shadeHolders } from '../shared/shade';
import type { WorldCamera, WorldShade } from '../../core/frame';
import { mixDeg } from '../../motion/stageMove';
import showcase from '../../../config/showcase.json';

export { exposureOf, fills, sunAfterAir, sunDirect, lowSun, skyAir, airMass, hazeDepth, hazeOwnLight, visibilityKmOf, farVisibilityKm } from './air';
export { SKY } from './shaders';
export { SKY_PARTS, registerSkyParts } from './parts';
export { createPanorama, panoramaUv, panoramaDirection, panoramaStrip } from './panorama';
export type { SkyPanorama } from './panorama';
export { PANORAMA } from './constants';

type Vec = { set(x: number, y: number, z: number): unknown };
export interface SkyUniforms { [name: string]: { value: unknown } }
export interface SkyState {
  /** Unit, stage space. */
  sunDirection: readonly [number, number, number];
  sunAltitudeDeg: number;
  /** 0 to 1 over the loop. */
  loop01: number;
  /** The place's height in metres; the Showcase place's where none is given. */
  heightM?: number;
  /** The set's `air.visibility`, miles. It moves the far air round the kind's clear-air number (D78); the kind's number where none is given. */
  visibilityMiles?: number | null;
  /** The kind on the screen, for the break in the cloud; the Showcase's kind where none is given. */
  kind?: string | null;
  /** The cloud cover, 0 to 1; the named setting's where none is given. */
  cover?: number | null;
  /** The set's aurora number A (kit/spec/DATA.md 4.5), for the northern lights' strength; the Showcase set's where none is given. */
  aurora?: number | null;
  /** The layout on the screen, for the authored low glow (LOW_GLOW); no glow where none is given. */
  layout?: string | null;
  /** A change of size (WorldFormat.reflow; faults 327 and 340): every set kept by a layout's name is mixed between the layout left and the one arrived at by `share`; null or absent at rest. */
  reflow?: { from: string; to: string; share: number } | null;
  /** The whole sky's turn, degrees (fault 180): the camera's heading less the frame's rest heading (skyRestDeg); 0 where none is given. */
  turnDeg?: number | null;
}

const writable = (): number[] => [0, 0, 0];

/**
 * Every uniform the sky and the light own, as plain `{ value }` holders of three numbers each, and after them the
 * soft shade's (`setSkyShade`): the shared field's own holders by its own names (../shared/shade.ts, shadeHolders).
 * The pipeline spreads them beside its own `uSunDir`, `uLoop`, `uNoise` and `uDeep`.
 */
export function skyUniforms(): SkyUniforms {
  const shade: SkyUniforms = shadeHolders();
  // The need by block (SHADE_NEED): its picture is the panorama's own, given at its first draw; here the blocks'
  // limits, which blocks are of one zone (a table, one row a block), the camera the blocks' rays are worked by and
  // the frame's exposure.
  shade.uSoftShadeLimits = { value: new Array<number>(SHADE_BLOCKS_MOST).fill(0) };
  shade.uSoftShadeCam = { value: [1, 0, 0, 1] };
  shade.uSoftShadeTurn = { value: [1, 0, 1, 0] };
  return { uSkyTurn: { value: [1, 0] }, uSkySlow: { value: 0 }, uAurora: { value: writable() }, uSunCol: { value: writable() }, uSunSeen: { value: writable() }, uSunBand: { value: writable() }, uHaze: { value: writable() }, uHazeOwn: { value: writable() }, uBreakDir: { value: writable() }, uBreakShape: { value: writable() }, uSunShare: { value: writable() }, uZenithLight: { value: writable() }, uHorizonLight: { value: writable() }, uSeaUp: { value: writable() }, uLowGlow: { value: writable() }, uLowGlowGain: { value: writable() }, uLowGlowHide: { value: writable() }, uLowGlowFar: { value: writable() }, uLowGlowFarGain: { value: writable() }, uFarAir: { value: [1, 1, 1] }, uFarAirAt: { value: writable() }, uLowGlowSeatM: { value: [0, 0] }, uLowGlowSeat: { value: 0 }, uLowGlowOwn: { value: writable() }, uLowGlowWide: { value: writable() }, uLowSun: { value: writable() }, uSunGlow: { value: writable() }, uSunGlowAt: { value: [0, 1, 0] }, uSunGlowNear: { value: [0, 1, 0] }, uHeaps: { value: writable() }, uCirrus: { value: 0 }, uNightBroken: { value: 0 }, uNightCloud: { value: writable() }, uDeckThrough: { value: 0 }, uDeckLit: { value: 1 }, uDeckLean: { value: DECK_RELIEF.lean }, uDeckHeavy: { value: writable() }, uDeckTint: { value: [1, 1, 1] }, uDeckDusk: { value: writable() }, uDeckLate: { value: writable() }, uDeckGrey: { value: 0 }, uDeckSeen: { value: writable() }, uDeckWhole: { value: 0 }, uDeckRelief: { value: writable() }, uWallDark: { value: writable() }, uWallMid: { value: writable() }, uWallLight: { value: writable() }, uWallLean: { value: writable() }, uWallGrain: { value: writable() }, uWallOwn: { value: writable() }, uDeckBand: { value: writable() }, uOzoneSeen: { value: AIR.ozoneSeen.low }, uDusk: { value: 0 }, uClearDay: { value: [1, 1, 1] }, uClearDayLow: { value: [1, 1, 1] }, ...shade, uSkyFrame: { value: [0, 1] } };
}

const put = (holder: { value: unknown }, rgb: readonly number[]) => {
  const v = holder.value as number[] | Vec;
  if (Array.isArray(v)) { v[0] = rgb[0]; v[1] = rgb[1]; v[2] = rgb[2]; } else v.set(rgb[0], rgb[1], rgb[2]);
};

/** Writes the sun's colour after the air and the three fill lights for this sun height. Once a frame. */
export function setSky(u: SkyUniforms, state: SkyState): void {
  // In a change of size: each end's holders whole, by its own layout's name, then mixed by the move's share (exactly
  // the layout left at 0 and the one arrived at at 1), so nothing of the sky steps where the layout of the instant flips.
  const flow = state.reflow;
  if (flow) {
    setSky(u, { ...state, layout: flow.from, reflow: null }); const from = skyKeep(u);
    setSky(u, { ...state, layout: flow.to, reflow: null }); const to = skyKeep(u);
    // A number the two layouts share stays that number to the bit; share 0 is the layout left, share 1 the one arrived at.
    // Each layout's sets are kept for its own type, so the cross is short and stands round the place where the name flips (REFLOW_TURN):
    // before it the layout left, whole; after it the one arrived at, whole; between, a soft step with no corner.
    const pair = `${flow.from}>${flow.to}`, turn = REFLOW_TURN.at[pair];
    const t = turn === undefined ? flow.share : Math.min(1, Math.max(0, (flow.share - turn) / (2 * REFLOW_TURN.half) + 0.5 - 0.5 * (REFLOW_TURN.lean[pair] ?? 0)));
    const w = turn === undefined ? t : t * t * (3 - 2 * t);
    const at = (x: number, y: number) => (w < 1 ? x + (y - x) * w : y);
    // A set that is a body's place (REFLOW_TURN.whole) goes by the share alone, the whole move long: by the short cross the body would cross the frame in a few frames.
    // It travels in its pair's part of the share (REFLOW_TURN.wholeSpan): eased out where the part begins the move, eased in where it ends it.
    const span = REFLOW_TURN.wholeSpan[pair] ?? [0, 1], part = Math.min(1, Math.max(0, (flow.share - span[0]) / (span[1] - span[0])));
    const plain = span[0] > 0 ? part * part : span[1] < 1 ? 1 - (1 - part) * (1 - part) : part, slow = (x: number, y: number) => (plain < 1 ? x + (y - x) * plain : y);
    for (const name in to) { const a = from[name]!, b = to[name]!, by = REFLOW_TURN.whole.includes(name) ? slow : at; to[name] = typeof b === 'number' ? by(a as number, b) : b.map((v, i) => by((a as number[])[i]!, v)); }
    skyGive(u, to);
    return;
  }
  // The sky's turn (fault 180) and the sun in the sky's rest frame, turned as the shader turns it (skyTurn): the
  // break and a kind's own glow are laid out by it. With no turn it is the stage's sun, the same numbers.
  const turn = ((state.turnDeg ?? 0) * Math.PI) / 180, tc = Math.cos(turn), ts = Math.sin(turn), [sx, sy, sz] = state.sunDirection;
  const held = u.uSkyTurn.value as number[];
  held[0] = tc; held[1] = ts;
  const sunRest: readonly number[] = turn ? [sx * tc - sz * ts, sy, sx * ts + sz * tc] : state.sunDirection;
  const heightM = state.heightM ?? SHOWCASE_PLACE.heightM;
  const visibilityKm = farVisibilityKm(state.kind, state.visibilityMiles);
  // Dust and smoke as the sun falls (FAR_AIR.swallow): their share of the many-times light stands where a kind of
  // ownLightKinds has 1, and the far wall's gains keep less of the blue. 0 and 1, 1, 1 by their pictures' hour.
  const swallow = swallowOf(state.kind, state.sunAltitudeDeg);
  const ownLight = ownLightTinted(state.kind, visibilityKm) || swallow.own;
  // A clear kind (NIGHT.clearKinds) has no deck by day either: no cover over the fills and none before the sun.
  const kind = state.kind ?? BREAK_KIND_DEFAULT;
  const clear = NIGHT.clearKinds.includes(kind);
  const cover = state.cover ?? (clear ? 0 : DECK.cover);
  // The sun through the deck's sheet and how much of the deck the kind has (DECK_SHEET): none and all of it in a kind
  // that names neither, so its sky and its fills are as they were.
  const through = clear ? 0 : deckThrough(kind, Math.sin((state.sunAltitudeDeg * Math.PI) / 180));
  const deck = clear ? 0 : deckShare(kind);
  u.uDeckThrough.value = through;
  // The sheet at twilight (DECK_SHEET.duskByKind): shares of the clear zenith's light, 0, 0, 0 in a kind not named.
  const dusk = clear ? ([0, 0, 0] as [number, number, number]) : deckDusk(kind, state.sunAltitudeDeg);
  put(u.uDeckDusk, dusk);
  put(u.uDeckSeen, clear ? [1, 1, 1] : deckSeen(kind, state.sunAltitudeDeg));
  // A day sheet's relief and its band (DECK_RELIEF): 0, 0, 0 in a kind with none, whose sky is then as it was to the bit.
  // A kind fitted at a low sun (DECK_SHEET.highByKind) has its high sun's sheet's relief by the share of that sheet it has: none of it at its own hour.
  const upShare = clear ? 0 : deckHigh(kind, state.sunAltitudeDeg);
  u.uDeckWhole.value = upShare;
  const relief = clear ? undefined : DECK_RELIEF.byKind[upShare > 0 ? DECK_SHEET.highByKind[kind]!.as : kind];
  // A row with sun heights of its own (day) comes in between them: nothing at the first and under, the row's shares from the second up.
  const reliefIn = relief?.day ? Math.min(1, Math.max(0, (state.sunAltitudeDeg - relief.day[0]) / (relief.day[1] - relief.day[0]))) : 1;
  const reliefDay = reliefIn * reliefIn * (3 - 2 * reliefIn) * (upShare > 0 ? upShare : 1);
  // A kind with its high sun's sheet has that sheet's own band, its fall and its lean where the row names them (DECK_SHEET.highByKind).
  const highRow = upShare > 0 ? DECK_SHEET.highByKind[kind] : undefined;
  put(u.uDeckRelief, relief && reliefDay > 0 ? (relief.day || upShare > 0 ? [1 + (relief.dark - 1) * reliefDay, 1 + (relief.light - 1) * reliefDay, highRow?.bandUp ?? relief.up] : [relief.dark, relief.light, relief.up]) : [0, 0, 0]);
  // The line band of a kind with a twilight row is the row's hour's (ice's warm line): it goes out as the day turns.
  const bandDay = (kind in DECK_SHEET.duskByKind ? 1 - dayTurn(state.sunAltitudeDeg) : 1) * (upShare > 0 ? upShare : 1);
  // A row's own sun heights for its band (bandSun, by channel by bandSunBy, toward bandLate) and its share on a layout (bandByLayout): 1 where it names none.
  const bandIn = relief?.bandSun ? Math.min(1, Math.max(0, (state.sunAltitudeDeg - relief.bandSun[0]) / (relief.bandSun[1] - relief.bandSun[0]))) : 1;
  const bandLevel = bandIn * bandIn * (3 - 2 * bandIn), bandOn = (state.layout ? relief?.bandByLayout?.[state.layout] : undefined) ?? 1;
  put(u.uDeckBand, relief ? (highRow?.band ?? relief.band).map((v, i) => bandDay * bandOn * (v * (relief.bandSunBy && bandLevel < 1 ? Math.pow(bandLevel, relief.bandSunBy[i]!) : bandLevel) + (relief.bandLate && bandLevel < 1 ? relief.bandLate[i]! * (1 - bandLevel) : 0))) : [0, 0, 0]);
  // The lit masses stand where no type stands, which only a frame with a shade can say (look.shade.kinds): a kind with its high sun's sheet has none of them.
  u.uDeckLit.value = relief && !(upShare > 0) ? relief.lit : 1;
  u.uDeckLean.value = highRow?.lean ?? relief?.lean ?? DECK_RELIEF.lean;
  // A heavy deck over its slot (DECK_RELIEF heavy): 0, 0, 0 and 1, 1, 1 in a kind with none.
  const heavy = relief?.heavy;
  put(u.uDeckHeavy, heavy ? [heavy.edge, heavy.finer, heavy.slot] : [0, 0, 0]);
  put(u.uDeckTint, heavy ? heavy.tint : [1, 1, 1]);
  // The far wall (DECK_WALL): its gains, lean and grain; a light gain of 0, 0, 0 in a kind with none, whose sky is then as it was to the bit.
  // A row may name its own gains on a layout (byLayout) and the sun's heights it stands between (sun): its gains go
  // to 1, 1, 1 from the second down to the first and from the third up to the fourth, and outside them it is not worked.
  const wall = DECK_WALL.byKind[kind], rows = (state.layout && wall?.byLayout?.[state.layout]) || wall;
  const at = wall?.sun, deg = state.sunAltitudeDeg;
  const low = at ? Math.max(Math.min((deg - at[0]!) / (at[1]! - at[0]!), (at[3]! - deg) / (at[3]! - at[2]!), 1), 0) : 1;
  const gain = (v: readonly number[]) => (low < 1 ? v.map((x) => 1 + (x - 1) * low) : v).map((x, i) => x * swallow.keep[i]!);
  put(u.uWallDark, rows ? gain(rows.dark) : [1, 1, 1]); put(u.uWallMid, rows ? gain(rows.mid) : [1, 1, 1]); put(u.uWallLight, rows && low ? gain(rows.light) : [0, 0, 0]); put(u.uWallLean, wall ? wall.lean : [0, 0, 0]); put(u.uWallGrain, wall ? wall.grain : [0, 0, 0]);
  // The wall's own light as the sun falls (air.ts wallOwnLight): 0, 0, 0 by the pictures' hour and in a kind with no row.
  // It is put before the wall's gains, which keep less with the sun low (swallow.keep, for the twilight's blue): that share is given back to it here.
  put(u.uWallOwn, wall ? wallOwnLight(kind, deg, heightM, visibilityKm).map((v, i) => v / swallow.keep[i]!) : [0, 0, 0]);
  // With the sun low, dust and smoke leave less of the blue of the light from above too (swallow.keep; 1, 1, 1 in every other kind and by day).
  const kept = (v: readonly number[]) => v.map((x, i) => x * swallow.keep[i]!) as [number, number, number];
  const day = fills(state.sunAltitudeDeg, heightM, clear ? cover : DECK.cover * deck, visibilityKm, ownLight, through, dusk);
  // The sheet's late light (DECK_SHEET.late): what an overcast lacks of its grey as the sun falls; 0, 0, 0 in a clear
  // kind, in a kind the row does not name and by the pictures' hour, whose sky and fills are then as they were to the bit.
  const late = clear ? ([0, 0, 0] as [number, number, number]) : deckLateLight(kind, state.sunAltitudeDeg, heightM, visibilityKm, day.zenith);
  put(u.uDeckLate, late);
  // The sheet at sunset loses its blue (DECK_SHEET.grey): the sheet where it is seen by the kind's share, and the light
  // from overhead and what the sea throws back of it by that share of the cover. 0 in a clear kind, in a kind the row
  // does not name and by the pictures' hours.
  const grey = clear ? 0 : deckGrey(kind, state.sunAltitudeDeg);
  u.uDeckGrey.value = grey;
  const lit = fillsWithLate(day, late, DECK.cover * deck), greyBy = grey * DECK.cover * deck;
  const whole = grey > 0 ? { zenith: greyed(lit.zenith, greyBy), horizon: lit.horizon, seaUp: greyed(lit.seaUp, greyBy) } : lit;
  const fill = { zenith: kept(whole.zenith), horizon: kept(whole.horizon), seaUp: kept(whole.seaUp) };
  put(u.uSunCol, (NEAR_SUN.afterAir ? sunAfterAir : sunDirect)(state.sunAltitudeDeg, heightM, visibilityKm));
  // The sun as it is seen, for what shows or mirrors it (D218): the same sun after the fitted low air, whatever the key takes.
  put(u.uSunSeen, sunDirect(state.sunAltitudeDeg, heightM, visibilityKm));
  // The same sun where it meets the sky's cloud: less air and less haze lie above the cloud's base than above the eye.
  put(u.uSunBand, sunDirect(state.sunAltitudeDeg, heightM, visibilityKm, DECK.baseKm));
  put(u.uHaze, hazeDepth(visibilityKm));
  // The ozone on a line of sight: the fitted share while the sun is low, none of it once the sun stands high (AIR.ozoneSeen).
  u.uOzoneSeen.value = ozoneSeen(state.sunAltitudeDeg);
  // The dusk's own ground (DUSK, fault 116): its share at this sun height, 0 by day and from 13.4 degrees under down.
  u.uDusk.value = duskShare(state.sunAltitudeDeg);
  // The frame's exposure, for the soft shade's amount by block (the last number of uSoftShadeCam): the last pass's own.
  const shadeCam = u.uSoftShadeCam?.value as number[] | undefined;
  if (shadeCam) shadeCam[3] = exposureOf(state.sunAltitudeDeg);
  // The haze's own many-times light (Q38): 0, 0, 0 in a kind that does not enter it, so its sky does not move.
  put(u.uHazeOwn, hazeLight(Math.sin((state.sunAltitudeDeg * Math.PI) / 180), heightM, visibilityKm, ownLight));
  // The break in the cloud for this kind, and with it the share of the sun's direct light that reaches the stage.
  const brk = breakOf(state.kind, sunRest);
  put(u.uBreakDir, brk.dir); put(u.uBreakShape, brk.shape);
  // A kind of broken cloud has its share of the cover before the sun too.
  const share = sunShare(sunRest, clear ? cover : cover * deck, state.kind);
  put(u.uSunShare, [share, share, share]);
  put(u.uZenithLight, fill.zenith); put(u.uHorizonLight, fill.horizon); put(u.uSeaUp, fill.seaUp);
  // The authored low glow of this layout (LOW_GLOW): its place, reach and height in degrees, then its gain.
  const glow = (state.layout && LOW_GLOW.byLayout[state.layout]) || null;
  put(u.uLowGlow, glow ? [glow.atDeg, glow.reachDeg, glow.heightDeg] : [0, 1, 1]);
  // It leaves as the sun climbs (LOW_GLOW.sunDeg): whole under the first height, to the bit, and 0 over the second.
  const glowT = Math.max(0, Math.min(1, (state.sunAltitudeDeg - LOW_GLOW.sunDeg[0]) / (LOW_GLOW.sunDeg[1] - LOW_GLOW.sunDeg[0])));
  const glowLow = 1 - glowT * glowT * (3 - 2 * glowT);
  // Where the layout names a height (levelDeg), the glow keeps that height's light while the sun stands higher (glowHeld).
  const glowKeep = glowHeld(glow ? glow.levelDeg : 0, state.sunAltitudeDeg, heightM, visibilityKm);
  put(u.uLowGlowGain, glow ? [glow.gain * glow.tint[0] * glowLow * glowKeep[0], glow.gain * glow.tint[1] * glowLow * glowKeep[1], glow.gain * glow.tint[2] * glowLow * glowKeep[2]] : [0, 0, 0]);
  // How much of the glow the bank's cloud on the line of sight hides (the first number), and its longer fall to the
  // left (the third); the second is how far the bands' warm under side is brought down, where the break stands.
  put(u.uLowGlowHide, glow ? [glow.behindCloud, glow.underDown * brk.shape[2]!, glow.leftReach] : [0, 0, 1]);
  // A kind's glow with a light of its own (LOW_GLOW.ownByKind, a stand-in named there): at the sun's own bearing, in
  // the dawn and the dusk; its mean over the horizon's ring joins the horizon's fill, so what the fill lights takes it.
  const own = ownGlow(kind, sunRest, state.sunAltitudeDeg);
  put(u.uLowGlowOwn, own.light); put(u.uLowGlowWide, own.wide);
  if (own.place) { put(u.uLowGlow, own.place); put(u.uLowGlowHide, [0, 0, 1]); put(u.uHorizonLight, fill.horizon.map((v, i) => v + own.ring[i]!)); }
  // The glow at the Places seat (LOW_GLOW.farByLayout): the row's place and gain there, and the two distances the
  // camera goes between (lowGlowSeatM). Where the layout names no such row the place and gain are the row's own, so
  // the glow is one at every seat, to the bit.
  const far = (glow && state.layout && LOW_GLOW.farByLayout[state.layout]) || null;
  const farKeep = glowHeld(far ? far.levelDeg : 0, state.sunAltitudeDeg, heightM, visibilityKm);
  put(u.uLowGlowFar, far && glow && !own.place ? [glow.atDeg, far.reachDeg, far.heightDeg] : (u.uLowGlow.value as number[]));
  put(u.uLowGlowFarGain, far && glow ? [glow.gain * far.tint[0] * glowLow * farKeep[0], glow.gain * far.tint[1] * glowLow * farKeep[1], glow.gain * far.tint[2] * glowLow * farKeep[2]] : (u.uLowGlowGain.value as number[]));
  // The air away from the sun at the Places seat (LOW_GLOW.farAirByLayout): what it keeps by channel and where the
  // fall runs; a layout with no row, or a kind whose glow has its own place, keeps all of it (farAirNone).
  const farAir = (far && glow && !own.place && state.layout && LOW_GLOW.farAirByLayout[state.layout]) || LOW_GLOW.farAirNone;
  put(u.uFarAir, farAir.floor); put(u.uFarAirAt, [farAir.acrossDeg[0], farAir.acrossDeg[1], farAir.upDeg]);
  // The distances stand for every layout, so a change of size mixes two true pairs; with one row they move nothing.
  const seatM = state.layout ? lowGlowSeatM(state.layout) : [0, 0], seatHeld = u.uLowGlowSeatM.value as number[];
  seatHeld[0] = seatM[0]!; seatHeld[1] = seatM[1]!;
  // The low sun's colour in the open sky (LOW_SUN): the sun's bearing and the kind's share at this sun height; its
  // mean over the ring joins the horizon's fill. 0 in a kind not named and at every other hour, to the bit.
  const warm = lowSunColour(kind, sunRest, state.sunAltitudeDeg);
  put(u.uLowSun, warm.at);
  if (warm.at[1] > 0) put(u.uHorizonLight, (u.uHorizonLight.value as number[]).map((v, i) => v + warm.ring[i]!));
  // The warm light in the middle of a kind's sky (SUN_GLOW): its light, 0, 0, 0 in every other kind (whose sky is as it was to the bit), and its place.
  const mid = sunGlow(kind, state.sunAltitudeDeg, state.layout, state.sunDirection);
  put(u.uSunGlow, mid.light); put(u.uSunGlowAt, mid.at);
  // How much of the sky's cloud this kind shows by night (the first number).
  const nightCloud = clear ? 0 : NIGHT.partKinds.includes(kind) ? NIGHT.partCloud : 1;
  // The second number: 1 in a kind whose deck is shut all round (DECK_SHUT), 0 in every other. The third: how much of
  // the deck the kind has at any hour, 0 in a clear kind (its sky is the clear air alone), the kind's share in a
  // kind of broken cloud (DECK_SHEET.shareByKind), 1 in every other.
  put(u.uNightCloud, [nightCloud, DECK_SHUT.kinds.includes(kind) ? 1 : 0, deck]);
  // The northern lights (AURORA) and the dark shoreline under them (SHORE): the curtains' strength and the sine of
  // the shore's highest top; both 0 in every other kind, whose sky is then as it was to the bit.
  // The third is the Milky Way's share (MILKY): 1 in its two kinds, 0 in every other.
  put(u.uAurora, [kind === AURORA.kind ? AURORA.level * auroraGain(state.aurora) : 0, kind === SHORE.kind ? Math.sin((SHORE.highDeg * Math.PI) / 180) : 0, MILKY.kinds.includes(kind) ? 1 : 0]);
  // The clear day's authored blue (CLEAR_DAY): a clear kind's seen air by channel, none of it while the sun is low.
  const high = Math.min(1, Math.max(0, (state.sunAltitudeDeg - CLEAR_DAY.sunDeg[0]) / (CLEAR_DAY.sunDeg[1] - CLEAR_DAY.sunDeg[0])));
  // A kind of broken cloud shows the same clear air between its cloud, so it takes the same blue there.
  const deep = deck < 1 ? high * high * (3 - 2 * high) : 0;
  // A kind with its own row (CLEAR_DAY.byKind) takes its own gains between its own sun heights.
  const ownDay = CLEAR_DAY.byKind[kind ?? ''];
  const ownHigh = ownDay ? Math.min(1, Math.max(0, (state.sunAltitudeDeg - ownDay.sunDeg[0]) / (ownDay.sunDeg[1] - ownDay.sunDeg[0]))) : high;
  const dayShare = ownDay ? (deck < 1 ? ownHigh * ownHigh * (3 - 2 * ownHigh) : 0) : deep;
  const dayGain = ownDay?.deepen ?? CLEAR_DAY.deepen, dayLow = ownDay?.deepenLow ?? CLEAR_DAY.deepenLow;
  // The high sky's blue comes in lower than the line's (CLEAR_DAY.topSunDeg): the last hour is blue over a warm line.
  const top = Math.min(1, Math.max(0, (state.sunAltitudeDeg - CLEAR_DAY.topSunDeg[0]) / (CLEAR_DAY.topSunDeg[1] - CLEAR_DAY.topSunDeg[0])));
  const topShare = ownDay ? dayShare : deck < 1 ? top * top * (3 - 2 * top) : 0;
  // Where the common day's blue stands the sky is the day's and not the dusk's rose and violet: the ozone a line of
  // sight crosses, which takes the green out, goes to the high sun's share with the high sky's blue (D608). A kind
  // with its own row and a kind with a whole deck keep the share of their sun's height, so every approved frame
  // stands to the bit.
  if (!ownDay) u.uOzoneSeen.value = (u.uOzoneSeen.value as number) + (AIR.ozoneSeen.high - (u.uOzoneSeen.value as number)) * topShare;
  // With the sun low the high sky's gain is the late one (CLEAR_DAY.deepenLate): the last hour keeps the day's hue.
  const lateAt = Math.min(1, Math.max(0, (state.sunAltitudeDeg - CLEAR_DAY.lateSunDeg[0]) / (CLEAR_DAY.lateSunDeg[1] - CLEAR_DAY.lateSunDeg[0])));
  const lateShare = ownDay ? 1 : lateAt * lateAt * (3 - 2 * lateAt);
  const topGain = lateShare >= 1 ? dayGain : dayGain.map((v, i) => CLEAR_DAY.deepenLate[i]! + (v - CLEAR_DAY.deepenLate[i]!) * lateShare);
  u.uClearDay.value = topGain.map((v) => v * topShare + (1 - topShare));
  // A layout's band comes in between its own sun heights (CLEAR_DAY.lowSunDegByLayout), where it names them.
  const bandSun = state.layout ? CLEAR_DAY.lowSunDegByLayout[state.layout] : undefined;
  const bandAt = bandSun ? Math.min(1, Math.max(0, (state.sunAltitudeDeg - bandSun[0]) / (bandSun[1] - bandSun[0]))) : 1;
  const band = ((state.layout ? CLEAR_DAY.lowByLayout[state.layout] : undefined) ?? 1) * bandAt * bandAt * (3 - 2 * bandAt);
  u.uClearDayLow.value = dayLow.map((v, i) => (dayGain[i]! + (v - dayGain[i]!) * band) * dayShare + (1 - dayShare));
  // The clear day's far banks (DAY_HEAPS): how much of them, then the layout's share of their height and its turn of the right bank.
  const heaps = (state.layout && DAY_HEAPS.byLayout[state.layout]) || [1, 0];
  put(u.uHeaps, [(DAY_HEAPS.byKind[kind ?? ''] ?? 0) * deep, heaps[0]!, heaps[1]!]);
  // The windy day's high cloud (CIRRUS): how much of its streaks, with the clear day's blue.
  u.uCirrus.value = (CIRRUS.byKind[kind ?? ''] ?? 0) * deep;
  // The night's broken cloud (NIGHT_BROKEN): how much of it the kind has; the night's own share brings it in.
  u.uNightBroken.value = NIGHT_BROKEN.byKind[kind ?? ''] ?? 0;
}

/** The exposure of the last pass for this sun height. */
export const exposureFor = exposureOf;

/** What the soft shade reads of the frame's camera: its turn and its projection, CSS px of the frame. */
export type ShadeCamera = Pick<WorldCamera, 'yawDeg' | 'pitchDeg' | 'focalPx' | 'axisX' | 'horizonY'> & Partial<Pick<WorldCamera, 'position'>>;

/**
 * The ray of a place of the frame (CSS px from its top left) by the frame's camera, unit, stage space: the camera's
 * own ray, pitched down and then turned. The amount's pass works the same lines (`shadeRay` of ./panorama.ts). Null
 * where the view has no horizon (the Map looking down): no sky stands behind its type.
 */
export function shadeRayOf(camera: ShadeCamera, x: number, y: number): [number, number, number] | null {
  if (camera.horizonY == null) return null;
  const yaw = (camera.yawDeg * Math.PI) / 180, pitch = (camera.pitchDeg * Math.PI) / 180;
  const axisY = camera.horizonY + camera.focalPx * Math.tan(pitch);
  const cx = x - camera.axisX, cy = axisY - y, cz = -camera.focalPx;
  const py = cy * Math.cos(pitch) + cz * Math.sin(pitch), pz = cz * Math.cos(pitch) - cy * Math.sin(pitch);
  const dx = cx * Math.cos(yaw) + pz * Math.sin(yaw), dz = pz * Math.cos(yaw) - cx * Math.sin(yaw);
  const l = Math.hypot(dx, py, dz) || 1;
  return [dx / l, py / l, dz / l];
}

/**
 * THE WARM LIGHT WITH THE CAMERA NEARER THAN A REST (SUN_GLOW.near; the film's fault of Dec 13, 2026): the close
 * form's share, how many times nearer than Desktop Now's rest the camera stands (`camera.now.desktop.distanceM` of
 * config/showcase.json over its own distance from the stage's upright), and the rest camera's height over the
 * camera's by the camera's distance (the tangent the stage's point at the rest camera's height is seen at). 0, 1, 0
 * with no camera place and with the ratio at or under the first value: every rest camera of the config, so the
 * light is as authored there to the bit. It is the frame's, as the shade is: `setSkyShade` fills it once a frame
 * and no end of a cross-over keeps it.
 */
/**
 * THE LOW GLOW'S TWO SEATS (LOW_GLOW.farByLayout; the lead's D1539): the two distances from the stage's upright the
 * glow goes between on a layout, metres, read from config/showcase.json: the farthest level seat of the layout but
 * Places (`camera.now` and every `camera.screens` row with a distance), and the Places seat's own. 0, 0 where the
 * Places seat is not the farther.
 */
export function lowGlowSeatM(layout: string): [number, number] {
  const held = SEAT_M.get(layout);
  if (held) return held;
  const cam = showcase.camera as unknown as { now: Record<string, { distanceM?: number | null } | undefined>; screens: Record<string, Record<string, { distanceM?: number | null } | undefined> | undefined> };
  const far = cam.screens.places?.[layout]?.distanceM ?? 0;
  let near = cam.now[layout]?.distanceM ?? 0;
  for (const name in cam.screens) if (name !== 'places') near = Math.max(near, cam.screens[name]?.[layout]?.distanceM ?? 0);
  const pair: [number, number] = far > near && near > 0 ? [near, far] : [0, 0];
  SEAT_M.set(layout, pair);
  return pair;
}
const SEAT_M = new Map<string, [number, number]>();

/**
 * The share of the Places seat's row in the low glow for a camera place and the two distances (lowGlowSeatM): 0 at
 * or nearer than the first, 1 at or past the second, evenly between; 0 with no camera place, on a view with no
 * horizon (the Map) and where the two distances are 0. It is the frame's, as the shade is: `setSkyShade` fills it
 * once a frame and no end of a cross-over keeps it.
 */
export function lowGlowSeat(position: readonly number[] | null | undefined, seatM: readonly number[], horizonY: number | null | undefined): number {
  const near = seatM[0] ?? 0, far = seatM[1] ?? 0;
  if (!position || horizonY == null || !(far > near)) return 0;
  const t = Math.max(0, Math.min(1, (Math.hypot(position[0] ?? 0, position[2] ?? 0) - near) / (far - near)));
  return t * t * (3 - 2 * t);
}

export function sunGlowNear(position?: readonly number[] | null): [number, number, number] {
  const rest = showcase.camera.now.desktop;
  const away = position ? Math.hypot(position[0] ?? 0, position[2] ?? 0) : 0;
  if (!(away > 0)) return [0, 1, 0];
  const times = rest.distanceM / away;
  const t = Math.max(0, Math.min(1, (times - SUN_GLOW.near[0]) / (SUN_GLOW.near[1] - SUN_GLOW.near[0])));
  const share = t * t * (3 - 2 * t);
  return share > 0 ? [share, times, (rest.heightM - (position![1] ?? 0)) / away] : [0, 1, 0];
}

/** What the field's share by kind reads of the frame's air: its kind, and in a move the two kinds and the move's share. */
export interface ShadeAir { kind?: unknown; kindFrom?: unknown; kindTo?: unknown; kindShare?: unknown }
/**
 * THE REST HEADING OF A FRAME (fault 180), degrees: the heading the frame's kind is laid out at, which the sky's turn
 * is counted from. In a move between two kinds it is eased between the two kinds' headings by the air's own share,
 * by the same function and the same short way round as the camera's heading (../../motion/stageMove.ts,
 * cameraBetween and airBetween share one place), so on Now the two are one number in every frame and the turn is 0.
 * It is never read from the air's kind alone in a move: that word changes hands in one frame. headingOf: a kind's
 * heading of config/showcase.json; a kind it does not know, or no air, leaves the camera's own heading (no turn).
 */
export function skyRestDeg(air: ShadeAir | null | undefined, headingOf: (kind: string) => number | undefined, cameraDeg: number): number {
  const of = (kind: unknown) => (typeof kind === 'string' ? headingOf(kind) : undefined);
  const from = of(air?.kindFrom), to = of(air?.kindTo);
  if (from !== undefined && to !== undefined && typeof air?.kindShare === 'number') return mixDeg(from, to, air.kindShare);
  return of(air?.kind) ?? cameraDeg;
}

/** The field's share for a frame's air (SHADE_KIND_SHARE): its kind's, and in a move from the one kind's to the other's by the move's share. No air: 1. */
export function shadeKindShare(air?: ShadeAir | null): number {
  if (!air) return 1;
  const of = (kind: unknown): number => (typeof kind === 'string' ? SHADE_KIND_SHARE.byKind[kind] : undefined) ?? SHADE_KIND_SHARE.other;
  if (typeof air.kindFrom === 'string' && typeof air.kindTo === 'string' && typeof air.kindShare === 'number') {
    const t = Math.min(Math.max(air.kindShare, 0), 1);
    return of(air.kindFrom) + (of(air.kindTo) - of(air.kindFrom)) * t;
  }
  return of(air.kind);
}

/**
 * The frame's soft shade (kit/spec/SCREENS.md 8; kit/03-METHOD.md part 15; the scene's field of ../shared/shade.ts):
 * where a bright kind stands behind type the scene gives up a share of its own light, in its own colour, with the
 * field's own wide fall, only as far as the limit asks: the field is one smooth form over the whole frame and the
 * blocks only fit its depths (SHADE_FORM, ./shade.ts); with no block over its limit nothing is touched (SHADE_NEED).
 * `widthCss` is the frame's width in CSS px: a frame wider than tall has the oval, a taller one the pool. Once a
 * frame, beside `setSky` and before the panorama is drawn: this fills the shared holders every layer behind type
 * reads, and the sky's own for the need picture. `heightPx` is the height in device px of the target the layers are
 * drawn into and `pxPerCss` its device px a CSS px: the field's pixel is `(gl_FragCoord.x, heightPx -
 * gl_FragCoord.y) / pxPerCss`, CSS px of the frame from its top left, as the frame's rectangles are. `camera` is the
 * frame's own: the blocks' rays are worked by it. The shade's `depth` is its word alone here: over 0 the shade
 * stands, and its amount is the limit's. No shade, a depth of 0, no camera or a view with no horizon: the scene is
 * drawn as it was, to the bit. No mirror, no blurred copy and no light reads it. `on` is the field's switch
 * (SHADE_FIELD_ON, the app's own word): off, this is the call with no shade. `air` is the frame's own: its kind's
 * share of the field (SHADE_KIND_SHARE, `shadeKindShare`) is laid on every block's share, so a kind at 0 is the call
 * with no shade, to the bit, and a kind at 1 the shade as it is given; no air: 1.
 */
export function setSkyShade(u: SkyUniforms, shade: WorldShade | null | undefined, heightPx: number, pxPerCss: number, camera?: ShadeCamera | null, widthCss: number = 0, on: boolean = SHADE_FIELD_ON, air?: ShadeAir | null): void {
  if (u.uSunGlowNear) put(u.uSunGlowNear, sunGlowNear(camera?.position)); // the warm light of a kind in a close view (SUN_GLOW.near): the frame's, as the shade is
  if (u.uLowGlowSeat && u.uLowGlowSeatM) u.uLowGlowSeat.value = lowGlowSeat(camera?.position, u.uLowGlowSeatM.value as number[], camera?.horizonY); // the low glow's share of its Places row (LOW_GLOW.farByLayout): the frame's, as the shade is
  const kindShare = shadeKindShare(air);
  const given = on && kindShare > 0 && shade && camera && camera.horizonY != null ? shade : null;
  const seen = given && kindShare < 1 ? { ...given, blocks: given.blocks.map((block) => ({ ...block, share: (block.share ?? 1) * kindShare })) } : given;
  // The oval where the frame is wider than tall; the pool's form where it is not, or where the width is not given.
  const sideFallPx = widthCss > heightPx / Math.max(pxPerCss, 1e-6) ? widthCss * SHADE_FORM.sideFallShare : 0;
  const sideOpenPx = sideFallPx > 0 ? widthCss * SHADE_FORM.sideOpenShare * 0.5 : 0;
  setShadeHolders(u, seen, heightPx, pxPerCss, seen && camera && camera.horizonY != null ? shadeFormOf(seen, camera.horizonY, sideFallPx, sideOpenPx) : null, SHADE_FORM.poolMost);
  const limits = new Array<number>(SHADE_BLOCKS_MOST).fill(0);
  seen?.blocks.forEach((block, i) => { limits[i] = block.limit; });
  u.uSoftShadeLimits.value = limits;
  if (seen && camera && camera.horizonY != null) {
    const yaw = (camera.yawDeg * Math.PI) / 180, pitch = (camera.pitchDeg * Math.PI) / 180;
    const cam = u.uSoftShadeCam.value as number[];
    cam[0] = camera.focalPx; cam[1] = camera.axisX; cam[2] = camera.horizonY + camera.focalPx * Math.tan(pitch);
    u.uSoftShadeTurn.value = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  }
}

/** The eleven numbers `light()` reads (the stage's list of Dec 8, 2:52 AM). */
const SKY_LIGHT_NAMES: readonly string[] = ['uSunCol', 'uSunSeen', 'uSunBand', 'uHaze', 'uHazeOwn', 'uSunShare', 'uZenithLight', 'uHorizonLight', 'uSeaUp', 'uLowGlowOwn', 'uLowGlowWide'];
/** One end's numbers: every holder of the sky but the soft shade's (`setSkyShade` fills those), by its own name. */
export type SkyEnd = Record<string, number | number[]>;
const skyKeep = (u: SkyUniforms): SkyEnd => {
  const end: SkyEnd = {};
  for (const name in u) if (!name.includes('Shade') && name !== 'uSunGlowNear' && name !== 'uLowGlowSeat') { const v = u[name]!.value as number | number[]; end[name] = typeof v === 'number' ? v : v.slice(); }
  return end;
};
/** One end's numbers, written back into the holders. */
export function skyGive(u: SkyUniforms, end: SkyEnd): void {
  for (const name in end) { const v = end[name]!, h = u[name]!; if (typeof v === 'number') h.value = v; else v.forEach((n, i) => { (h.value as number[])[i] = n; }); }
}
export interface SkyCross { to: SkyEnd; from: SkyEnd; light: SkyEnd; exposure: number; fromPart: number }
/**
 * The two ends of a cross-over and the light between them. `share` is the leaving sky's part (WorldFrame.skyEnds).
 * The frame's exposure is the two ends' mixed by `share`; the leaving picture's part under it is `fromPart`, share x
 * its own exposure over the frame's, so the picture after the exposure is the two exposed pictures mixed by `share`.
 * The eleven light numbers are mixed by the same part, each end's own to the bit where the part is 1 or 0 (the move's
 * first frame is the leaving end drawn alone). The holders are left with the arriving end's numbers and the mixed light.
 */
export function setSkyCross(u: SkyUniforms, to: SkyState, from: SkyState, share: number): SkyCross {
  setSky(u, from); const fromEnd = skyKeep(u);
  setSky(u, to); const toEnd = skyKeep(u);
  const eF = exposureOf(from.sunAltitudeDeg), eT = exposureOf(to.sunAltitudeDeg), s = Math.min(1, Math.max(0, share));
  const exposure = s * eF + (1 - s) * eT, fromPart = (s * eF) / exposure;
  const light: SkyEnd = { ...toEnd };
  for (const name of SKY_LIGHT_NAMES) { const a = fromEnd[name] as number[]; light[name] = (toEnd[name] as number[]).map((v, i) => a[i]! * fromPart + v * (1 - fromPart)); }
  skyGive(u, light);
  const shadeCam = u.uSoftShadeCam?.value as number[] | undefined;
  if (shadeCam) shadeCam[3] = exposure;
  return { to: toEnd, from: fromEnd, light, exposure, fromPart };
}
