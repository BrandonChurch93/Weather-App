// The rain's own set-up: every uniform of the rain's material that is the rain's alone, behind one call, so that a
// new named setting of the rain never needs a line of the pipeline.
import type { WorldObject } from '../../core/frame';
import { MORE_NONE, gustNow, num, rainBirths, rainMore, sheetNow, sweepNow, veilShare, type RainBirths, type RainMore } from './births';
import { sayBoxedAir, sayListsFalling } from './flight';
import * as THREE from 'three';
import { leanTan, rainLean, type LeanAir } from './lean';
import { MOTION } from '../shared/motion';
import { RAIN } from './settings';

/**
 * What the pipeline hands the rain: the shutter in shown seconds, the floor in CSS px, the lens in px, and the
 * holder of the lean that the slots of the rain, the rings and the crowns all read (`uLeanK`). `pixelRatio` is the
 * device px in one CSS px of the drawing: the floor is never more than `RAIN.floorDevicePx` device px of the layout (D96).
 * `bornM` is the middle height the list's drops are born at (`bornMidM` of ./slots.ts): the veil's lean is counted
 * down from it; with none said, from the veil's own top.
 */
export interface RainSetup { shutterS: number; minDrawPx: number; focalPx: number; pixelRatio?: number; layout?: keyof typeof RAIN.floorDevicePx; level?: keyof typeof RAIN.levelCount; lean?: { value: THREE.Vector2 }; bornM?: number }

/**
 * The veil by level (RAIN.veil.lost; kit/spec/MOTION.md 2.1): how many times the veil's thickness a metre is taken
 * where a level keeps only a share of the drops. 1 at a level that keeps them all, and with no level named.
 */
export const veilByLevel = (level?: keyof typeof RAIN.levelCount): number => (level ? 1 + RAIN.veil.lost * (1 / RAIN.levelCount[level] - 1) : 1);
// The level a set of uniforms was made for, as the veil's multiple: set once where they are made, read each frame.
const VEIL_BY_LEVEL = new WeakMap<object, number>();
// The share of the drops that level keeps, for a column leaned out from under its cloud (RAIN.veil.out).
const VEIL_KEPT = new WeakMap<object, number>();
const keptByLevel = (level?: keyof typeof RAIN.levelCount): number => (level ? RAIN.levelCount[level] : 1);
/** The share by which a veil leaning `leanTan` stands out from under its cloud (RAIN.veil.out): 0 upright, 1 leaned far. */
export function veilOut(leanTan: number): number {
  const [from, to] = RAIN.veil.out, t = Math.min(Math.max((Math.abs(leanTan) - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
}

// The floor of a mark in CSS px: the setting's, and never more than the layout's device px over the pixel ratio in force (D96).
const minPx = (o: Pick<RainSetup, 'minDrawPx' | 'pixelRatio' | 'layout'>): number => (o.pixelRatio && o.layout ? Math.min(o.minDrawPx, RAIN.floorDevicePx[o.layout] / o.pixelRatio) : o.minDrawPx);

/**
 * A step of level on a standing set of the rain's uniforms (the world's ask of Dec 7, 2026, 12:43 AM MT: one
 * pipeline through a step of level, nothing made anew): the two things `rainUniforms` fixes by the level and the
 * pixel ratio, the floor of a mark and the veil's multiple, set again on the same object. Called once at a step.
 */
export function relevelRain(u: ReturnType<typeof rainUniforms>, o: Pick<RainSetup, 'minDrawPx' | 'pixelRatio' | 'layout' | 'level'>): void {
  u.uMinPx.value = minPx(o);
  VEIL_BY_LEVEL.set(u, veilByLevel(o.level)); VEIL_KEPT.set(u, keptByLevel(o.level));
}

/**
 * The coats one draw of the rain stands for in a pass: 1 everywhere, but where every mark is drawn once the picture
 * behind takes none (0: the pass draws no mark) and the front's one coat counts for two. Once: a rain boxed whole, on
 * every page and in every capture (uBox.z at 1, fault 184: it is a body of the scene, drawn after the glass at its
 * own depth, and it stands before the land, so it has no place in the picture behind the land's glass); and a rain
 * on the live page RAIN.oneCoat names (fault 185), read at each draw by the level in force, so a step of level
 * takes it and gives it back. It sets the coat every mark and the veil read (uCoat: the coats past the first)
 * whenever the pass draws. Through a move (uBox.z between) the passes stay and only the marks that have turned to
 * their own depth are drawn once (uOwn: their coats past the first, none behind and two in front; the shader takes
 * the mark by its seed).
 */
export function rainCoats(u: Pick<ReturnType<typeof rainUniforms>, 'uCoat' | 'uOwn' | 'uBox' | 'uBoxOwn'>, pass: string, layout: string, level: string, capture: boolean): number {
  const share = u.uBox.value.z, once = share >= 1 || (!capture && `${layout} ${level}` === RAIN.oneCoat);
  const coats = !once ? 1 : pass === 'behind' || (pass === 'mirror' && u.uBoxOwn.value.z > 1) ? 0 : pass === 'front' ? 2 : 1; // a miniature's one run has no mirror
  if (coats > 0) { u.uCoat.value = coats - 1; u.uOwn.value = once || share <= 0 ? 0 : pass === 'behind' ? -1 : pass === 'front' ? 1 : 0; }
  return coats;
}

// A boxed rain's share of the sun (RAIN.box.layoutSun), kept by the set its layout made: `rainDress` reads it.
const BOX_SUN = new WeakMap<object, readonly [number, number, number]>(); // the long streaks' share, and the rim's two
/** The rain's own uniforms. The pipeline adds the light's and the slots' beside them. */
export function rainUniforms(o: RainSetup) {
  const sunK = o.layout ? RAIN.layoutSun[o.layout] : 1, lightK = o.layout ? RAIN.layoutLight[o.layout] : 1, zenith = RAIN.streak.zenith + (o.layout ? RAIN.layoutZenith[o.layout] : 0);
  const u = {
    uShutter: { value: o.shutterS }, uMinPx: { value: minPx(o) }, uFocal: { value: o.focalPx },
    uEdge: { value: RAIN.edgeShare },
    uHair: { value: new THREE.Vector4(RAIN.hair.widthShare, RAIN.hair.backS, RAIN.hair.low, RAIN.hair.fade) },
    uHairLen: { value: new THREE.Vector4(RAIN.hair.lenShare[0], RAIN.hair.lenShare[1], RAIN.hair.lenFullMm, RAIN.hair.lenVary) },
    uBead: { value: new THREE.Vector4(RAIN.bead.fromMm, RAIN.bead.draw, RAIN.bead.dark, RAIN.bead.cover) },
    uHead: { value: new THREE.Vector2(RAIN.head, RAIN.streak.shutterShare) },
    uRim: { value: new THREE.Vector2(RAIN.sunRim[0] * sunK, RAIN.sunRim[1] * sunK) }, uLeadEdge: { value: new THREE.Vector4(RAIN.lead.edge.sky, RAIN.lead.edge.from, RAIN.lead.edge.to, RAIN.hair.belly) }, uBeadMark: { value: new THREE.Vector4(RAIN.bead.mark.at[0], RAIN.bead.mark.at[1], RAIN.bead.mark.size[0], RAIN.bead.mark.size[1]) }, uGain: { value: new THREE.Vector3(RAIN.gain * lightK, RAIN.skyShare, RAIN.hair.light) },
    uShade: { value: new THREE.Vector4(RAIN.shade[0] * RAIN.areaM[0] / 2, RAIN.shade[0] * RAIN.areaM[1] / 2, RAIN.shade[1], RAIN.shade[2]) },
    uTail: { value: new THREE.Vector3(RAIN.hair.tail, RAIN.hair.hang, RAIN.hair.share) },
    uFine: { value: new THREE.Vector3(RAIN.streak.light, zenith, RAIN.streak.wide) },
    uStreak: { value: new THREE.Vector4(RAIN.streak.grow, RAIN.streak.atMm, RAIN.streak.most, RAIN.streak.lenM * (o.layout ? RAIN.streak.layoutLen[o.layout] : 1)) },
    uLead: { value: new THREE.Vector4(RAIN.lead.fromMm, RAIN.lead.fullMm, RAIN.lead.wide * (o.layout ? RAIN.lead.layoutWide[o.layout] : 1), RAIN.lead.card) },
    uLeadLight: { value: new THREE.Vector4(RAIN.lead.sun * sunK, RAIN.lead.top[0], RAIN.lead.top[1], RAIN.streak.speck * (o.layout ? RAIN.streak.layoutSpeck[o.layout] : 1)) },
    uTake: { value: new THREE.Vector3(RAIN.take.k, RAIN.take.at, RAIN.take.most) },
    // What a driven rain keeps of this layout's dress (RAIN.driven): a thread's length, a lead's width and a lead's
    // cover. No shader reads it: `rainDress` mixes the three toward it by the frame's wind.
    uDriven: { value: new THREE.Vector3(RAIN.streak.lenM * (o.layout ? RAIN.driven.len[o.layout] : 1), RAIN.lead.wide * (o.layout ? RAIN.driven.wide[o.layout] : 1), RAIN.lead.cover * (o.layout ? RAIN.driven.cover[o.layout] : 1)) },
    // The driven share of the frame (RAIN.driven.mph), by the frame's own wind whole: the air's writer sets it, `rainDress` reads it.
    uDrivenBy: { value: 0 },
    uLand: { value: 1 }, uCoat: { value: 0 }, uOwn: { value: 0 }, uSeen: { value: RAIN.hangSeen }, uBeadOwn: { value: RAIN.bead.apart }, uLeadSky: { value: new THREE.Vector4(RAIN.lead.sky, RAIN.lead.cover * (o.layout ? RAIN.lead.layoutCover[o.layout] : 1), RAIN.bead.white, RAIN.bead.round) },
    uBreak: { value: new THREE.Vector4(RAIN.lead.parts.cellFloors, RAIN.lead.parts.most, RAIN.lead.parts.gapLight, RAIN.lead.parts.softFloors) },
    uAdd: { value: new THREE.Vector2(RAIN.hide, RAIN.streak.horizon) },
    uSunFill: { value: RAIN.sunFill },
    uLenBy: { value: new THREE.Vector3(RAIN.streak.lenBy.share[0], RAIN.streak.lenBy.share[1], RAIN.streak.lenBy.skew) },
    uFoot: { value: new THREE.Vector4(RAIN.lead.foot.share, RAIN.lead.foot.wide[0], RAIN.lead.foot.wide[1], RAIN.lead.lightBy) }, uFootLens: { value: new THREE.Vector4(RAIN.lead.foot.lens.core, RAIN.lead.foot.lens.coreAt, RAIN.lead.foot.lens.glint, RAIN.lead.foot.lens.sun) }, uLensB: { value: new THREE.Vector4(RAIN.lead.foot.lens.brown, RAIN.lead.foot.lens.sky, RAIN.lead.core.floorPx, RAIN.bead.lens) }, uSpeckShut: { value: o.layout ? RAIN.streak.layoutSpeckShutter[o.layout] : RAIN.streak.speckShutter }, uSpeckRound: { value: new THREE.Vector2(o.layout ? RAIN.streak.layoutSpeckRound[o.layout] : RAIN.streak.speckRound, RAIN.streak.speckTail) },
    uSpeck: { value: new THREE.Vector4(RAIN.streak.speckSize[0], RAIN.streak.speckSize[1], RAIN.streak.speckLight[0], RAIN.streak.speckLight[1]) }, uSpeckSkew: { value: new THREE.Vector3(RAIN.streak.speckSkew, RAIN.streak.speckDark.share, RAIN.streak.speckDark.keep) }, uCore: { value: new THREE.Vector3(RAIN.lead.core.soft, RAIN.lead.core.narrow, RAIN.lead.foot.rim) },
    uFleck: { value: new THREE.Vector4(RAIN.bead.fleck.hide, RAIN.bead.fleck.at, RAIN.bead.fleck.up, RAIN.bead.fleck.wide) }, uFleckB: { value: new THREE.Vector3(RAIN.bead.fleck.tall, RAIN.bead.fleck.rag, RAIN.lead.foot.swell) }, uBeadB: { value: new THREE.Vector4(RAIN.bead.light, RAIN.bead.point, RAIN.bead.low, RAIN.bead.sun) },
    uPartShape: { value: new THREE.Vector3(RAIN.lead.parts.shape.round, RAIN.lead.parts.shape.tip, RAIN.lead.parts.shape.light) },
    uPartBend: { value: new THREE.Vector2(RAIN.lead.parts.bend[0], RAIN.lead.parts.bend[1]) },
    uPart: { value: new THREE.Vector4(RAIN.lead.parts.share[0], RAIN.lead.parts.share[1], RAIN.lead.parts.wide[0], RAIN.lead.parts.wide[1]) },
    uOpen: { value: new THREE.Vector2(...RAIN.skyOpen) },
    uDrop: { value: new THREE.Vector4(RAIN.drop.horizon, RAIN.drop.sea, RAIN.drop.hide, RAIN.drop.rim.light) },
    uDropRim: { value: new THREE.Vector4(RAIN.drop.rim.from, RAIN.drop.rim.to, RAIN.drop.rim.side[0], RAIN.drop.rim.side[1]) },
    uDropWedge: { value: new THREE.Vector4(RAIN.drop.wedge.at[0], RAIN.drop.wedge.at[1], RAIN.drop.wedge.wide, RAIN.drop.wedge.tall) },
    uDropSeen: { value: new THREE.Vector2(RAIN.drop.seen[0], RAIN.drop.seen[1]) },
    uDropPx: { value: new THREE.Vector2(RAIN.drop.bodyPx[0], RAIN.drop.bodyPx[1]).multiplyScalar(o.layout ? RAIN.drop.layoutBody[o.layout] : 1) },
    uCardBare: { value: new THREE.Vector2(RAIN.lead.cardBare, RAIN.lead.cardBareFloors) },
    uNight: { value: new THREE.Vector4(RAIN.lead.night.wide, RAIN.lead.night.taper, RAIN.lead.night.fade, RAIN.lead.night.shown) },
    uNightC: { value: new THREE.Vector4(RAIN.lead.night.top, RAIN.lead.night.end, RAIN.lead.night.soft, RAIN.lead.night.long[0]) },
    uNightB: { value: new THREE.Vector4(RAIN.lead.night.lightBy[0], RAIN.lead.night.lightBy[1], RAIN.lead.night.light, RAIN.lead.night.long[1]) },
    uDropEdge: { value: new THREE.Vector4(RAIN.drop.edge.far, RAIN.drop.edge.soft, RAIN.drop.edge.slim, RAIN.drop.wedge.ends) },
    uBeadDraw: { value: new THREE.Vector3(RAIN.bead.drawSmall, RAIN.bead.drawMm[0], RAIN.bead.drawMm[1]) },
    uDropWedgeB: { value: new THREE.Vector4(RAIN.drop.wedge.soft, RAIN.drop.wedge.taper, RAIN.drop.wedge.dark, RAIN.drop.far) },
    uDropB: { value: new THREE.Vector4(RAIN.drop.swellOwn, RAIN.drop.on, RAIN.drop.swell[0], RAIN.drop.swell[1]) },
    uDropDir: { value: new THREE.Vector4(RAIN.drop.rim.dir[0] / Math.hypot(RAIN.drop.rim.dir[0], RAIN.drop.rim.dir[1]), RAIN.drop.rim.dir[1] / Math.hypot(RAIN.drop.rim.dir[0], RAIN.drop.rim.dir[1]), RAIN.drop.brown, RAIN.drop.warm) },
    uSwell: { value: new THREE.Vector4(RAIN.lead.foot.swellPow, RAIN.hair.swell.share, RAIN.hair.swell.wide, RAIN.lead.edge.sun) },
    uBeadGlint: { value: new THREE.Vector4(RAIN.bead.glint.at[0], RAIN.bead.glint.at[1], RAIN.bead.glint.size, RAIN.bead.glint.light) }, uBeadGlass: { value: new THREE.Vector2(RAIN.bead.glass, RAIN.lead.foot.swellLight) },
    uVeil: { value: new THREE.Vector4(veilPerM(null), RAIN.veil.topM, RAIN.veil.sky * (o.layout ? RAIN.veil.layoutSky[o.layout] : 1), RAIN.veil.most) }, uVeilOval: { value: new THREE.Vector3(RAIN.areaM[0] / 2, RAIN.areaM[1] / 2, RAIN.veil.zenith) }, uVeilSoft: { value: new THREE.Vector4(RAIN.veil.soft.side, RAIN.veil.soft.foot, RAIN.veil.soft.top, RAIN.veil.hide) },
    uVeilStreak: { value: new THREE.Vector4(0, 1 / RAIN.blown.streak.acrossOpenM, 1 / RAIN.blown.streak.alongM, RAIN.blown.streak.falls) },
    uVeilLean: { value: new THREE.Vector2(0, o.bornM && o.bornM > 0 ? o.bornM : RAIN.veil.topM) }, // the tangent the veil's column leans by (written each frame) and the height it is counted down from
    uBehindAll: { value: RAIN.behindAll }, uAreaMid: { value: new THREE.Vector2(...RAIN.areaMidM) },
    uLeanK: o.lean ?? { value: new THREE.Vector2() },
    uLeanTop: { value: 0 }, // in a gust, how much more than the holder's (the foot's) the wind at the cloud's belly is, as a share of it (RAIN.gust.lagBeats); 0: one wind at every height
    // The births (./births.ts): seconds since they stopped, the loop less the seconds since they began, the share of
    // the slots the rate drops, the rate's multiple. All 0 is the whole rain.
    uBirths: { value: new THREE.Vector4(0, 0, 0, 1) },
    // The sheets (./births.ts, `sheetNow`): the event's beat, the beats a drop may be born on, the curtain's half width, the draw. A draw of 0 is no
    // sheet. Two, the earliest begun first: a schedule may run two at once.
    uSheet: { value: new THREE.Vector4(0, 1, RAIN.sheet.wide * RAIN.areaM[1], 0) }, uSheetB: { value: new THREE.Vector4(0, 1, RAIN.sheet.wide * RAIN.areaM[1], 0) },
    uSwing: { value: new THREE.Vector2(...MORE_NONE.swing) }, uBurst: { value: new THREE.Vector4(...MORE_NONE.burst) }, // the showers' rate (./births.ts, `rainMore`): nothing added but there
    uSweep: { value: new THREE.Vector3(...sweepNow(null)) }, // the kind's sweep (./births.ts, `sweepNow`): the draw, the shaft's half width, the crossings a loop
    // Where the rain stands, metres from the sculpture's axis across and in depth (x, z). The pipeline writes it from
    // the frame's rain object; 0 is the axis. The rain, its mirror and the veil read it; the rings and crowns are the water's.
    uPlace: { value: new THREE.Vector2(0, 0) },
    // The span (RAIN.box.spans): one over half the box's width and depth, times the share said; 0 keeps every drop.
    uKept: { value: new THREE.Vector2(0, 0) },
    // The boxed rain (RAIN.box): the fall's height in metres, the floor's height, the share it is boxed by (1 for a
    // boxed rain whole, between 0 and 1 through a move), half the box's
    // width; and the share of the slots' oval the drops are born across (x, z) with the box's place (x, z). All 0
    // is a rain with no box: it draws as it always did.
    uBox: { value: new THREE.Vector4(0, 0, 0, 0) }, uBoxFoot: { value: new THREE.Vector4(1, 1, 0, 0) },
    // The boxed rain's own (RAIN.box.run, RAIN.box.drops): the longer run behind every drop, metres; a miniature's one size of drop, mm (0: the slots' own);
    // and how many times a slot's birth is taken (1: as it is).
    uBoxOwn: { value: new THREE.Vector3(0, 0, 1) },
    uJarRim: { value: new THREE.Vector4(RAIN.box.rim.from, RAIN.box.rim.to, 0, 1) }, uJarLine: { value: 0 }, // a miniature's dark rim: from, to, how much (0 but in a miniature), and its middle's share (1 but in a miniature; LAB, row 625)
    // A miniature's form (LAB, row 625; RAIN.box.layoutBeads, RAIN.box.layoutStreak): its layout's share of beads, and the share of its length a streak is drawn at.
    uBoxLay: { value: o.layout ? new THREE.Vector4(RAIN.box.layoutMore[o.layout], RAIN.box.layoutSize[o.layout], RAIN.box.layoutLine[o.layout], RAIN.box.layoutVary[o.layout]) : new THREE.Vector4(1, 1, 1, 0) }, // a miniature's count, size and line by layout, and how much its dashes vary in length (LAB, row 625)
    uJarLook: { value: o.layout ? new THREE.Vector4(RAIN.box.layoutLight[o.layout][0], RAIN.box.layoutLight[o.layout][1], RAIN.box.layoutFoot[o.layout], RAIN.box.layoutPlain[o.layout]) : new THREE.Vector4(1, 0, 1, 1) }, // a miniature's lines' share of the sun and of the sky, and its foot's width, by layout (RAIN.box.layoutLight, layoutFoot; LAB, D1833)
    uBoxForm: { value: new THREE.Vector4(o.layout ? RAIN.box.layoutBeads[o.layout] : 1, RAIN.box.layoutStreak[o.layout ?? 'desktop'], ...RAIN.box.layoutGone[o.layout ?? 'desktop']) },
  };
  VEIL_BY_LEVEL.set(u, veilByLevel(o.level)); VEIL_KEPT.set(u, keptByLevel(o.level)); u.uVeil.value.x *= veilByLevel(o.level);
  { const boxK = o.layout ? RAIN.box.layoutSun[o.layout] : 1; BOX_SUN.set(u, [RAIN.lead.sun * boxK, RAIN.sunRim[0] * boxK, RAIN.sunRim[1] * boxK]); }
  return u;
}

/** The frame's air, as the rain reads it each frame. No clock: the same frame gives the same numbers. */
export interface RainAir extends LeanAir { visibilityM?: number | null; objects?: readonly WorldObject[] }

// The frame's boxed rain, handed from the air's writer to the births' reader of the same frame: written every frame
// before it is read, so it is this frame's and never an earlier one's. Not a clock and not a memory.
const HELD = new WeakMap<object, RainHeld | null>();
/** Whether the frame's fall stands under a funnel with the hour ring over its foot (RAIN.funnel.ringed). */
const RINGED = new WeakMap<object, boolean>();

// The frame's boxed rain by the frame's own list of objects: so whoever knows the land's share of a frame finds that
// frame's rain and no other. Written every frame before it is read; not a clock and not a memory.
const ON_LAND = new WeakMap<object, ReturnType<typeof rainUniforms>>();

/** How much of a boxed rain is drawn beside a thing still kept in its place (RAIN.box.kept; LAB): 1 less the stage's number, 1 where none is said. */
const keptLeft = (held: RainHeld | null | undefined): number => 1 - Math.min(Math.max(num(held?.rain.values[RAIN.box.kept]) ?? 0, 0), 1);

/** How much of a boxed rain stands over a land that has come by `share` (RAIN.land): 0 under `from`, 1 at 1, a smooth step between. */
export function rainLandAmount(share: number): number {
  const t = Math.min(Math.max((share - RAIN.land.from) / (1 - RAIN.land.from), 0), 1);
  return t * t * (3 - 2 * t);
}

/**
 * The land's word to the rain (fault 132): the share of the land that has come in the frame whose objects these are,
 * said by whoever hears it from the land (`LandGiven.came`), after the frame's `updateRainUniforms` and before the
 * rain's draws of the passes that follow. Answers whether that frame holds a boxed rain to tell.
 */
export function rainLandCame(objects: readonly WorldObject[], share: number): boolean {
  const u = ON_LAND.get(objects);
  if (!u) return false;
  u.uLand.value = rainLandAmount(share) * keptLeft(HELD.get(u));
  return true;
}

/** The share by which a fall is blown to spray by a wind of `windMph` (RAIN.blown): 0 under `fromMph`, 1 from `fullMph`. */
export function rainBlown(windMph: number | null | undefined): number {
  return Math.min(Math.max(((windMph ?? 0) - RAIN.blown.fromMph) / (RAIN.blown.fullMph - RAIN.blown.fromMph), 0), 1);
}

/**
 * The wind a blown fall leans by where no ring stands (RAIN.blown.leanMph; D764, the lead's ruling of Dec 12, 2026, 8:01 PM MT,
 * on the lab beside the picture). Not blown: the frame's own. Blown whole: the cap's. Between the two the SEEN lean goes
 * evenly: the tangent of the veil's column (one size of drop over `fallM`, the law's own lines) lies by the blown share
 * between the law's at the frame's wind and the law's at the cap, and the wind handed on is the one whose tangent that is,
 * found by halving (RAIN.blown.leanSteps). By the wind read alone the fall held the law's most to about 58 mph and then
 * righted itself all at once. The law is read here and not changed; the side stays the wind's.
 */
export function blownLeanMph(air: LeanAir & { windMph: number }, blown: number, fallM: number): number {
  const cap = Math.min(air.windMph, RAIN.blown.leanMph);
  if (!(blown > 0)) return air.windMph;
  if (blown >= 1) return cap;
  const tanAt = (windMph: number): number => Math.abs(leanTan(RAIN.veil.leanMm, fallM, rainLean({ ...air, windMph }), MOTION.g));
  const want = tanAt(air.windMph) + blown * (tanAt(cap) - tanAt(air.windMph));
  let low = cap, high = air.windMph;
  for (let step = 0; step < RAIN.blown.leanSteps; step += 1) { const mid = (low + high) / 2; if (tanAt(mid) < want) low = mid; else high = mid; }
  return (low + high) / 2;
}

/** Writes the frame's air into the rain's uniforms: the lean, from the wind and the heading (MOTION 2.3, M7). */
// A miniature's line (RAIN.box.linePlain; LAB, D1792): by this share the string of parts goes to one plain line: the
// gaps' light goes to 1 (RAIN.box.layoutPlain, the layout's); the parts' widths, their tips and their own light are 1
// in every miniature (LAB, D1833: the picture's small dashes are of one width). Not a miniature: the open rain's values to the bit.
function jarLine(u: Pick<ReturnType<typeof rainUniforms>, 'uBreak' | 'uPart' | 'uPartShape' | 'uPartBend'>, by: number, jar: boolean): void {
  const parts = RAIN.lead.parts, own = jar ? RAIN.box.string : parts, to = (open: number): number => (jar ? 1 : open);
  u.uBreak.value.y = own.most; u.uPart.value.x = own.share[0]; u.uPart.value.y = own.share[1]; u.uPartBend.value.set(own.bend[0], own.bend[1]); // a miniature's string is its own (RAIN.box.string; LAB, D1833)
  u.uBreak.value.z = !jar ? parts.gapLight : by >= 1 ? 1 : own.gapLight + (1 - own.gapLight) * by; u.uPart.value.z = to(parts.wide[0]); u.uPart.value.w = to(parts.wide[1]); u.uPartShape.value.y = to(parts.shape.tip); u.uPartShape.value.z = to(parts.shape.light);
}
export function updateRainUniforms(u: ReturnType<typeof rainUniforms>, air: RainAir): void {
  // Under a funnel (RAIN.funnel) the wind's speed sets the size of the lean and its direction is in toward the funnel
  // (the lead's ruling of Dec 8, 2026, 3:57 AM MT; MOTION line 600): the across-screen share is the funnel's side of
  // the rain's place. The marks there are the threads alone: no bead, no speck, no wedge at a thread's foot.
  // Inside the hour ring the lean reads no more wind than RAIN.ringedMostMph: the fall stays in the ring's disc.
  // Where no ring stands a blown fall (RAIN.blown.leanMph) leans by no more wind than that, by its blown share: upright under its cloud.
  const blown = rainBlown(air.windMph), inRing = !!air.objects?.some((o) => o.part === RAIN.funnel.ringed.part);
  const windMph = air.windMph === null ? null : inRing ? Math.min(air.windMph, RAIN.ringedMostMph) : blownLeanMph({ ...air, windMph: air.windMph }, blown, u.uVeilLean.value.y);
  const open = air.objects?.find((o) => o.part === 'rain'), funnel = air.objects?.find((o) => o.part === RAIN.funnel.part), lean = rainLean({ ...air, windMph });
  if (open && funnel) { const dx = funnel.at.position[0] - open.at.position[0]; lean[0] = dx / (Math.hypot(dx, funnel.at.position[2] - open.at.position[2]) || 1); }
  u.uLeanK.value.set(lean[0], lean[1]);
  u.uDrivenBy.value = THREE.MathUtils.smoothstep(air.windMph ?? 0, RAIN.driven.mph[0], RAIN.driven.mph[1]); // the frame's wind itself: no gust and no hold on the lean is heard here
  // The veil leans with its fall (RAIN.veil.leanMm): the same law, for one size of drop over the births' middle height.
  u.uVeilLean.value.x = leanTan(RAIN.veil.leanMm, u.uVeilLean.value.y, lean, MOTION.g);
  // By the level: thicker where drops are left out (RAIN.veil.lost), and by the drops kept where it leans out (RAIN.veil.out).
  const byLevel = VEIL_BY_LEVEL.get(u) ?? 1, kept = VEIL_KEPT.get(u) ?? 1, out = veilOut(u.uVeilLean.value.x);
  // The blown fall (RAIN.blown): by the frame's own wind, whole, the marks give light up to the haze (its thickness and its most).
  // The haze's threads (RAIN.blown.streak): by the blown share, finer under the hour ring than where none stands. A fall not blown hears no ring here.
  u.uVeilStreak.value.x = blown * RAIN.blown.streak.share; u.uVeilStreak.value.y = 1 / (inRing && blown > 0 ? RAIN.blown.streak.acrossM : RAIN.blown.streak.acrossOpenM);
  u.uVeil.value.x = veilPerM(air.visibilityM) * (byLevel + (kept - byLevel) * out) * (1 + blown * (RAIN.blown.veil - 1));
  // Leaned out, a column thicker than its most is taken by the drops kept too (its most), and thins faster to its rim (RAIN.veil.soft.sideOut).
  u.uVeil.value.w = (RAIN.veil.most + blown * (RAIN.blown.most - RAIN.veil.most)) * (1 + (kept - 1) * out);
  u.uVeilSoft.value.x = RAIN.veil.soft.side + (RAIN.veil.soft.sideOut - RAIN.veil.soft.side) * out;
  const [speck, foot] = funnel ? [RAIN.funnel.speck, RAIN.funnel.foot] : [RAIN.streak.speckLight, RAIN.lead.foot.wide];
  u.uBeadOwn.value = funnel ? RAIN.funnel.beads : RAIN.bead.apart;
  u.uSpeck.value.z = speck[0]; u.uSpeck.value.w = speck[1]; u.uFoot.value.y = foot[0]; u.uFoot.value.z = foot[1];
  // An open rain kept across its box (RAIN.box.spans): the drops born outside the box's width and depth are not drawn.
  const spanned = 2 * (num(open?.values[RAIN.box.spans]) ?? 0), box = open?.box ?? [1, 1, 1];
  u.uKept.value.set(spanned / box[0], spanned / box[2]);
  // The boxed rain (RAIN.box), from the frame's objects where the caller hands them: its box and what it hangs from.
  const held = air.objects ? rainHeld(air.objects) : null;
  HELD.set(u, held);
  // Whole until the land says otherwise in this frame (`rainLandCame`): a frame whose land says nothing draws as it always did.
  const ringed = !!funnel && inRing;
  RINGED.set(u, ringed);
  u.uLand.value = (funnel ? (ringed ? RAIN.funnel.ringed.light : RAIN.funnel.light) : 1) * (1 + blown * (RAIN.blown.mark - 1)) * keptLeft(held);
  if (held && air.objects) ON_LAND.set(air.objects, u);
  if (held) {
    const [w, h, deep] = held.rain.box, [x, y, z] = held.rain.at.position, over = held.over?.box ?? held.rain.box;
    u.uBox.value.set(h, y - h / 2, held.share, w / 2);
    const drop = num(held.rain.values[RAIN.box.drops]) ?? 0;
    // A miniature's fall, boxed whole, is ONE draw of strokes (the lead's order of Dec 9, 2026, 2:22 AM MT): the list's first run alone (./flight.ts), its births
    // taken as many times as a list may be cut into runs, so the one run's births fill the loop.
    u.uBoxOwn.value.set(drop > 0 ? 0 : Math.max(h - RAIN.box.run[0], 0) * RAIN.box.run[1], drop * u.uBoxLay.value.y, drop > 0 && held.share >= 1 ? RAIN.flight.parts : 1);
    if (drop > 0) u.uBeadOwn.value = u.uBoxForm.value.x; // a miniature's drops: its layout's share are beads, the rest streaks (LAB, row 625)
    u.uJarRim.value.z = drop > 0 ? RAIN.box.rim.dark : 0; u.uJarRim.value.w = drop > 0 ? RAIN.box.rim.clear : 1; // a miniature's bead is a clear body with a dark rim (RAIN.box.rim; LAB, row 625)
    u.uDropRim.value.x = drop > 0 ? RAIN.box.rim.lit[0] : RAIN.drop.rim.from; u.uDropRim.value.y = drop > 0 ? RAIN.box.rim.lit[1] : RAIN.drop.rim.to; // its sun's rim is a thin line at its outline (RAIN.box.rim.lit; LAB, D1792)
    u.uDropRim.value.z = drop > 0 ? RAIN.box.rim.side[0] : RAIN.drop.rim.side[0]; u.uDropRim.value.w = drop > 0 ? RAIN.box.rim.side[1] : RAIN.drop.rim.side[1]; // on the sun's side only (RAIN.box.rim.side; LAB, D1792)
    u.uBeadGlint.value.x = drop > 0 ? RAIN.box.rim.glintAt[0] : RAIN.bead.glint.at[0]; u.uBeadGlint.value.y = drop > 0 ? RAIN.box.rim.glintAt[1] : RAIN.bead.glint.at[1]; // its glint nearer its middle (RAIN.box.rim.glintAt; LAB, row 625)
    u.uBeadGlint.value.z = drop > 0 ? RAIN.box.rim.glint[0] : RAIN.bead.glint.size; u.uBeadGlint.value.w = drop > 0 ? RAIN.box.rim.glint[1] : RAIN.bead.glint.light; // with one larger glint (RAIN.box.rim.glint; LAB, D1792)
    u.uDrop.value.z = drop > 0 ? RAIN.box.rim.hide : RAIN.drop.hide; // and it hides less of the ground behind it (RAIN.box.rim.hide; LAB, row 625)
    jarLine(u, drop > 0 ? u.uJarLook.value.w : 0, drop > 0); // and its line is plain by its layout's share (RAIN.box.layoutPlain; LAB, D1833)
    u.uSeen.value = drop > 0 ? RAIN.box.seen : RAIN.hangSeen; // and its hanging marks are seen late (RAIN.box.seen; LAB, row 625)
    u.uJarLine.value = drop > 0 ? RAIN.box.lineSun : 0; // and its lines take more of the one sun (RAIN.box.lineSun; LAB, row 625)
    u.uFoot.value.x = drop > 0 ? RAIN.box.foot : RAIN.lead.foot.share; // a miniature's streaks end plain (RAIN.box.foot; LAB, row 625)
    if (u.uBoxOwn.value.z > 1) u.uLeanK.value.x = u.uLeanK.value.x * RAIN.box.lean || 0; // and it leans by its one number, RAIN.box.lean: at 0 it falls plumb, a jar holds no wind (the lead's ruling of Dec 9, 2026, 3:33 AM MT)
    // The depth the drops are born across (the lead's rulings of Dec 7, 2026, 3:48 PM and 5:56 PM MT, on the stage's
    // measure of the Map): the fall's own box's where a stage gives it one less deep than the share under what it
    // hangs from, as the side's clip keeps a drop in the box's own width; a box as deep or deeper, or a fall with
    // nothing over it, is born as it was.
    u.uBoxFoot.value.set((RAIN.box.under * over[0] * (u.uBoxOwn.value.x > 0 ? RAIN.box.far.wide : 1)) / RAIN.areaM[0], Math.min(deep, RAIN.box.under * over[2]) / RAIN.areaM[1], x, z);
    u.uVeil.value.x *= 1 - held.share; // no column of haze stands in a box a few centimetres high: it thins by the share and is none in the box whole
  } else { u.uBox.value.set(0, 0, 0, 0); u.uBoxFoot.value.set(1, 1, 0, 0); u.uBoxOwn.value.set(0, 0, 1); u.uJarRim.value.z = 0; u.uJarRim.value.w = 1; u.uJarLine.value = 0; jarLine(u, 0, false); u.uBeadGlint.value.x = RAIN.bead.glint.at[0]; u.uBeadGlint.value.y = RAIN.bead.glint.at[1]; u.uBeadGlint.value.z = RAIN.bead.glint.size; u.uBeadGlint.value.w = RAIN.bead.glint.light; u.uDropRim.value.set(RAIN.drop.rim.from, RAIN.drop.rim.to, RAIN.drop.rim.side[0], RAIN.drop.rim.side[1]); u.uSeen.value = RAIN.hangSeen; u.uFoot.value.x = RAIN.lead.foot.share; u.uDrop.value.z = RAIN.drop.hide; }
}

/**
 * Writes the frame's rain object into the rain's uniforms: when its drops are born, and how many (./births.ts).
 * Called once a frame after `updateRainUniforms`, with the frame's object of part `rain` as the frame gives it, or
 * undefined where the frame holds none; `at.reducedMotion` is the frame's `reducedMotion` (law M10: half the count).
 * Returns the births, for whoever draws the rings by `slotBorn` and the crowns by `reduced`.
 */
export function updateRainWeather(u: ReturnType<typeof rainUniforms>, rain: WorldObject | undefined, at: { bars: number; loopSeconds: number; kind?: string | null; reducedMotion?: boolean; events?: readonly { name: string; startBars: number; waiting?: boolean }[] }): RainBirths {
  u.uSheet.value.set(...sheetNow(at.events, at)); u.uSheetB.value.set(...sheetNow(at.events, at, 1)); // the frame's sheets, where the event runs (RAIN.sheet)
  u.uSweep.value.set(...sweepNow(at.kind)); // the frame's sweep, where the kind carries one (RAIN.sweep)
  // A rain that states its box is the frame's rain, whichever rain object the caller found first (RAIN.box): the
  // births are its own, and boxed whole none of its drops lands at the sea.
  const held = HELD.get(u) ?? null;
  const say = (more: RainMore | undefined): void => { u.uSwing.value.set(...(more ?? MORE_NONE).swing); u.uBurst.value.set(...(more ?? MORE_NONE).burst); };
  if (held) {
    u.uLeanTop.value = 0; // and no gust: a jar holds no wind
    say(undefined); // a boxed rain keeps its own rate: no swing and no burst in a box
    const boxed = rainBirths(held.rain, at);
    // A miniature whole takes its share of its one run by turn (the shaders' jarFalls, RAIN.box.spread): the share is said below 0, so no rank cuts a drop.
    u.uBirths.value.set(Math.min(boxed.stoppedS, at.loopSeconds), Math.max(at.loopSeconds - boxed.startedS, 0), u.uBoxOwn.value.z > 1 ? -Math.min(boxed.countK * u.uBoxLay.value.x, 1) : 1 - boxed.countK, boxed.rateK);
    sayListsFalling(boxed.countK);
    sayBoxedAir(boxedAirShare(held.rain.box[1], at.loopSeconds), u.uBoxOwn.value.z > 1);
    return held.share < 1 ? boxed : { ...boxed, atSea: false }; // through a move the landings at the sea stand until the rain is boxed whole
  }
  const first = rainBirths(rain, at), more = rainMore(rain, first.countK, at), whole = more ? { ...first, more } : first, births = u.uKept.value.x > 0 ? { ...whole, kept: u.uKept.value } : whole;
  u.uBirths.value.set(Math.min(births.stoppedS, at.loopSeconds), Math.max(at.loopSeconds - births.startedS, 0), 1 - births.countK, births.rateK);
  say(more);
  sayListsFalling(births.countK + (more ? Math.max(more.swing[1], more.burst[2], 0) : 0)); // every list the swing's high or a burst's full may reach
  sayBoxedAir(0);
  // The gust (RAIN.gust): the wind the law reads stands higher while it runs, for the drops, the rings and the crowns
  // (they read this holder) and for the veil, which streams along the fall.
  // By height (RAIN.gust.lagBeats): the holder carries the foot's wind, which comes late, and `uLeanTop` says how many
  // more than it the wind at the belly stands, as a share of it; the veil's one column leans by the middle of the two.
  const top = gustNow(at.events, at), gust = gustNow(at.events, at, RAIN.gust.lagBeats);
  u.uLeanTop.value = top / gust - 1;
  if (top !== 1) { const still = u.uLeanK.value.y; u.uLeanK.value.y = still * gust; u.uVeilLean.value.x = leanTan(RAIN.veil.leanMm, u.uVeilLean.value.y, [u.uLeanK.value.x, (still * (top + gust)) / 2], MOTION.g); }
  const still = births.reduced ? 1 + (RAIN.reduced.countK - 1) * veilOut(u.uVeilLean.value.x) : 1;
  u.uVeil.value.x *= veilShare(births) * still; u.uVeil.value.w *= still;
  return RINGED.get(u) ? { ...births, atSea: false } : births;
}

/**
 * A turn of layout (the lead's order of Dec 9, 2026, 8:40 PM MT): each layout's list is dealt by its own length, so the
 * strings of the list left and of the list in hand are not the same strings. `sinceS` shown seconds after the turn the
 * list left keeps the drops born before it (its births stopped then, `left`) and the list in hand the drops born after
 * (its births began then, `own`): no string leaves the air but by landing and none comes into it but by its birth.
 * Both are the live mask's own numbers (`uBirths`); the rate's share stays the frame's.
 */
export function rainTurn(own: THREE.Vector4, left: THREE.Vector4, sinceS: number, loopSeconds: number, leaving = false): void {
  left.copy(own);
  const stops = leaving ? own : left, begins = leaving ? left : own;
  stops.x = Math.max(stops.x, sinceS);
  begins.y = Math.max(begins.y, loopSeconds - sinceS);
}

/**
 * When the two lists change hands in a size move (D1184), by the move's own clock alone: shown seconds since the
 * births changed lists, where `ran` of the move's `whole` beats are run. The change stands `holdS` (the air's time and
 * a crown's life) before the move's end, so the turn is over on the move's last frame; 0 before it (the list of the
 * layout left still falls whole), `holdS` at the end.
 * The change is never older than the move itself (D1391, Dec 13, 2026): a move shorter than the hold begins it at its
 * own first instant, 0 there, so that instant is the layout left drawn alone, beads and crowns as well as strings, and
 * from there it runs a shown second a second, no bead changing lists but by its birth. Such a move ends before the hold
 * is run: on its last instant the turn is over all the same (`holdS`), and what the list left still holds then, the
 * late crowns of its longest falls, goes with the move.
 */
export function rainTurnAt(ran: number, whole: number, holdS: number, loopSeconds: number): number {
  const beatS = loopSeconds / (MOTION.loopBars * MOTION.beatsPerBar);
  return ran >= whole ? holdS : Math.max(0, Math.min(holdS - (whole - ran) * beatS, ran * beatS));
}

/**
 * How long ago the layout turned and which layout was left, as the stage says it on the fall's object (`RAIN.turn`):
 * shown seconds and the layout's name, or null where the object carries neither (the stage does not write them yet).
 */
export function rainTurnSaid(rain: WorldObject | undefined, loopSeconds: number): { sinceS: number; from: (typeof RAIN.turn.layouts)[number] } | null {
  const beats = num(rain?.values[RAIN.turn.saidBeats]), from = num(rain?.values[RAIN.turn.saidFrom]);
  if (beats === null || from === null || beats < 0 || RAIN.turn.layouts[from] === undefined) return null;
  return { sinceS: (beats * loopSeconds) / (MOTION.loopBars * MOTION.beatsPerBar), from: RAIN.turn.layouts[from] };
}

/**
 * The dress through a turn of layout: the numbers the rain keeps by a layout's name (the floor of a mark and the focal
 * length it is reckoned by, the sun's and the light's share, the zenith's fill, a thread's length, a lead's width, a
 * speck's light and its dash, the veil's light, the size a drop's body shows from) mixed by the move's own share from the layout left's to the layout arrived at's, so
 * none steps in the frame the layout's word turns. `from` and `to` are whole sets made once by `rainUniforms`; share 0
 * is `from` exactly and share 1 is `to` exactly.
 */
const DRESS = ['uRim', 'uGain', 'uFine', 'uStreak', 'uDriven', 'uLead', 'uLeadLight', 'uLeadSky'] as const;
export function rainDress(u: ReturnType<typeof rainUniforms>, from: ReturnType<typeof rainUniforms>, to: ReturnType<typeof rainUniforms>, share: number): void {
  for (const k of DRESS) (u[k].value as THREE.Vector4).lerpVectors(from[k].value as THREE.Vector4, to[k].value as THREE.Vector4, share);
  // A boxed rain takes the sun by its own share on each layout (RAIN.box.layoutSun), by the share it is boxed. (Each
  // end times its own share: unboxed it is the layout's number to the last bit, boxed whole the box's.)
  const boxed = HELD.get(u)?.share ?? 0, boxA = BOX_SUN.get(from), boxB = BOX_SUN.get(to);
  if (boxed > 0 && boxA && boxB) {
    const by = (now: number, i: 0 | 1 | 2): number => now * (1 - boxed) + (boxA[i] * (1 - share) + boxB[i] * share) * boxed;
    u.uLeadLight.value.x = by(u.uLeadLight.value.x, 0); u.uRim.value.set(by(u.uRim.value.x, 1), by(u.uRim.value.y, 2));
  }
  u.uDropPx.value.lerpVectors(from.uDropPx.value, to.uDropPx.value, share); // the body's size on the screen is the layout's (RAIN.drop.layoutBody)
  u.uBoxLay.value.lerpVectors(from.uBoxLay.value, to.uBoxLay.value, share); // a miniature's count, size and line are the layout's (RAIN.box.layoutMore, layoutSize, layoutLine; LAB, row 625)
  u.uJarLook.value.lerpVectors(from.uJarLook.value, to.uJarLook.value, share); // a miniature's lines' light and its foot's width are the layout's (RAIN.box.layoutLight, layoutFoot; LAB, D1833)
  u.uBoxForm.value.lerpVectors(from.uBoxForm.value, to.uBoxForm.value, share); // a miniature's share of beads and its streak's length are the layout's (RAIN.box.layoutBeads, layoutStreak; LAB, row 625)
  u.uMinPx.value = from.uMinPx.value + (to.uMinPx.value - from.uMinPx.value) * share;
  u.uFocal.value = from.uFocal.value + (to.uFocal.value - from.uFocal.value) * share;
  u.uVeil.value.z = from.uVeil.value.z + (to.uVeil.value.z - from.uVeil.value.z) * share;
  // A speck's dash (RAIN.streak.layoutSpeckShutter, layoutSpeckRound): the shutter's share and the widths above its ball.
  // (Each end times its own share, so share 0 and share 1 are the two layouts' numbers to the last bit.)
  u.uSpeckShut.value = from.uSpeckShut.value * (1 - share) + to.uSpeckShut.value * share;
  u.uSpeckRound.value.set(from.uSpeckRound.value.x * (1 - share) + to.uSpeckRound.value.x * share, from.uSpeckRound.value.y * (1 - share) + to.uSpeckRound.value.y * share);
  // A driven rain (RAIN.driven): by the frame's own wind (`uDrivenBy`, the air's writer's) the three give way to
  // what the layout keeps for it. With no wind over the first speed, and where the two are one number, none moves.
  const give = u.uDrivenBy.value, d = u.uDriven.value;
  const toward = (now: number, driven: number): number => (give <= 0 || now === driven ? now : now * (1 - give) + driven * give);
  u.uStreak.value.w = toward(u.uStreak.value.w, d.x); u.uLead.value.z = toward(u.uLead.value.z, d.y); u.uLeadSky.value.y = toward(u.uLeadSky.value.y, d.z);
  // A driven rain's specks keep the dash they had on every layout: the settings' own two, Desktop's.
  u.uSpeckShut.value = toward(u.uSpeckShut.value, RAIN.streak.speckShutter); u.uSpeckRound.value.x = toward(u.uSpeckRound.value.x, RAIN.streak.speckRound);
}

/**
 * How long a drop of a boxed rain is in the air, as a share of the loop: its hang under what it hangs from and its
 * fall through the box's height `highM` (the shaders' own fall: half of g times the square of the shown time at
 * RAIN.S), with the runs' margin (./flight.ts, fault 175).
 */
export const boxedAirShare = (highM: number, loopSeconds: number): number =>
  (RAIN.hangShownS + Math.sqrt((2 * Math.max(highM, 0)) / MOTION.g) / RAIN.S) / loopSeconds + RAIN.flight.marginShare;

/** The veil's dimming a metre of the sculpture's rain, from the frame's visibility (D78): 3.912 * scale / visibility. */
export function veilPerM(visibilityM: number | null | undefined): number {
  const seen = visibilityM == null || !(visibilityM > 0) ? RAIN.veil.clearM : visibilityM;
  return (3.912 * RAIN.veil.scale) / seen;
}

/** A rain object that states its box, and the object it hangs from. */
export interface RainHeld { rain: WorldObject; over: WorldObject | null; share: number }

/**
 * The frame's boxed rain (RAIN.box), or null where the frame holds none. A rain object states its box by carrying
 * the stage's value named `RAIN.box.states`. It hangs from the object that stands on its box: the one whose under
 * face meets the box's top and whose middle is over the box. No id and no size is read: the rule is the two faces.
 */
export function rainHeld(objects: readonly WorldObject[]): RainHeld | null {
  // By how much a rain is boxed: the share it says, or whole where it states its gap and says no share.
  const shareOf = (o: WorldObject): number => { const said = o.values[RAIN.box.share]; return typeof said === 'number' ? Math.min(Math.max(said, 0), 1) : typeof o.values[RAIN.box.states] === 'number' ? 1 : 0; };
  const rain = objects.find((o) => o.part === 'rain' && shareOf(o) > 0);
  if (!rain) return null;
  const top = rain.at.position[1] + rain.box[1] / 2;
  const over = objects.find((o) => o !== rain && o.part !== 'rain' && Math.abs(o.at.position[1] - o.box[1] / 2 - top) <= RAIN.box.meetM
    && Math.abs(o.at.position[0] - rain.at.position[0]) <= rain.box[0] / 2 && Math.abs(o.at.position[2] - rain.at.position[2]) <= rain.box[2] / 2) ?? null;
  return { rain, over, share: shareOf(rain) };
}
