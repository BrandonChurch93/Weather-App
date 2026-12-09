// The falling snow's model (kit/spec/MOTION.md 3.9; 3.10 for the driving snow): every flake is a slot of one seeded
// list and a formula of the share of the loop. No state and no clock: a flake is found again on any frame asked alone.
// Each flake falls at its own steady speed, sways, rocks and spins; each takes the whole number of falls, sways and
// turns a loop nearest its own (MOTION 2, Physical speed against the bar), so the loop closes.
import { labList, labNum } from './lab';
const LAB_LANES = labList('lablanes'), LAB_BEATS = labList('labbeats'), LAB_SIZES = labList('labsizes'); // LAB: a deal by list
import type { Landing } from './hits';
import { stream } from '../shared/seed';
import { RAIN, SNOW } from './settings';

const TURN = 2 * Math.PI, RAD = Math.PI / 180, MPH = 0.44704;

/** One flake of the list, as the seed made it. Shares are 0 to 1. */
export interface Flake {
  large: boolean;
  /** Tip to tip, metres, in the fall; and as a share of the driving snow's sizes. */
  sizeM: number; size01: number;
  /** Its own speed as a share of the fall's speeds, and where in its fall it is at the loop's start. */
  speed01: number; phase: number;
  /** LAB (lablay): a large flake of the near layer. */
  near?: boolean;
  /** LAB (lablay=2, labspread): how much faster than the lattice's own speed this flake falls, a share (0: the lattice's). It is born on the lattice's beat, reaches the water early and is gone until its next birth. */
  quick?: number;
  swayTurns: number; swayPhase: number;
  rockTurns: number; rockPhase: number;
  /** Whole turns a loop about its upright, signed. */
  spinTurns: number;
  /** Radians: the turn it has with no spin, and the turn of its arms in its own plane. */
  turn0: number; roll: number;
  /** Its own whole number, from which each fall's place is made. */
  own: number;
  /** Its lane across the open fall, a share of the width, and where in a fall it starts there (SNOW.lay: a large flake's; the driven fleck keeps `phase`). */
  lane: number;
  start: number;
  /** Shares for the driving snow: its speed's own part (-1 to 1), its scatter about the wind (-1 to 1) and its drop under the level. */
  vary: number; scatter: number; drop01: number;
}

/** How many large flakes a word of snow keeps in the air (MOTION 3.9). */
export function snowCount(word: string | null | undefined): number {
  return SNOW.count[word ?? SNOW.word] ?? SNOW.count[SNOW.word]!;
}
/** The most large flakes any word asks. */
export const snowCountMost = (): number => Math.max(...Object.values(SNOW.count));

const whole = (loopS: number, periodS: number): number => Math.max(1, Math.round(loopS / periodS));
export const mix = (range: readonly [number, number], share: number): number => range[0] + (range[1] - range[0]) * share;
const middleOf = (range: readonly [number, number]): number => (range[0] + range[1]) / 2;

/**
 * The list: `large` large flakes, then `SNOW.smallPer` small ones for each. A flake's numbers go by its place in the
 * list alone, so a lighter snow is the first flakes of a heavier one.
 */
export function buildFlakes(seed: number, loopS: number, large: number = Math.max(snowCountMost(), Math.ceil(Math.max(...Object.values(SNOW.driving.count)) / (1 + SNOW.smallPer)))): Flake[] {
  const out: Flake[] = [];
  for (const [name, count, isLarge] of [['snow.large', large, true], ['snow.small', large * SNOW.smallPer, false]] as const) {
    const rnd = stream(seed, name), sizes = isLarge ? SNOW.large.sizeM : SNOW.small.sizeM;
    for (let i = 0; i < count; i++) {
      const size01 = rnd(), spin = whole(loopS, 1 / mix(SNOW.spinPerS, rnd()));
      // LAB, lablay=1: the large flakes shown stand in two layers, the near (every other one, larger, nearer, faster) and
      // the far; in a layer every flake falls at the layer's one speed in its own lane, its neighbour 0.382 of a fall
      // behind, so no two of a layer can meet; a near one passes a far one as depth does.
      // lablay=2: all of them at ONE speed, each in its own lane, the next lane `labstep` of a fall behind (a lattice: no two can meet); every other one is the larger, nearer kind.
      const lay = isLarge && labNum('lablay', 0) > 0, one = labNum('lablay', 0) > 1, step = labNum('labstep', 0.381966), shownN = Math.round(SNOW.count[SNOW.word]! * labNum('labflakes')), isNear = i % 2 === 0, j = i >> 1, inLayer = Math.max(1, isNear ? Math.ceil(shownN / 2) : Math.floor(shownN / 2));
      out.push({
        ...(lay ? { near: isNear } : {}), ...(one ? { quick: labNum('labspread', 0) * ((i * labNum('labmul', 0.618034)) % 1) } : {}),
        large: isLarge, size01, sizeM: isLarge && LAB_SIZES[i] ? LAB_SIZES[i]! / 1000 : mix(sizes, size01),
        // The speeds are dealt evenly through the list, each with its own jitter: no run of flakes falls alike.
        speed01: lay ? (rnd(), one ? 0.5 : isNear ? 0.75 : 0.25) : (((i * 0.618034) % 1) + rnd() * 0.05) % 1, phase: rnd(), lane: one ? LAB_LANES[i] ?? (((i * labNum('labstride')) % Math.max(shownN, 1)) + 0.5) / Math.max(shownN, 1) % 1 : lay ? ((j + (isNear ? 0.5 : 1)) / inLayer) % 1 : (0.5 + (i + 1) * SNOW.lay.across) % 1, start: one ? LAB_BEATS[i] ?? (i * step) % 1 : lay ? (j * 0.381966 + (isNear ? 0 : 0.19)) % 1 : (0.5 + (i + 1) * SNOW.lay.phase) % 1,
        swayTurns: whole(loopS, mix(SNOW.sway.periodS, rnd())), swayPhase: rnd(),
        rockTurns: whole(loopS, mix(SNOW.rock.periodS, rnd())), rockPhase: rnd(),
        spinTurns: rnd() < 0.5 ? -spin : spin,
        turn0: (rnd() * 2 - 1) * SNOW.restTurnDeg * RAD, roll: rnd() * (TURN / SNOW.shape.arms),
        own: Math.floor(rnd() * 4294967296) >>> 0,
        vary: rnd() * 2 - 1, scatter: rnd() * 2 - 1, drop01: rnd(),
      });
    }
  }
  return out;
}

/** A share from a flake's own number and a whole number (which fall it is in): the same on every machine. */
export function fallShare(own: number, n: number): number {
  let h = (own ^ Math.imul(n + 1, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** The box the snow falls in: its middle across and in depth, its width and depth, and its top over the resting water, metres. */
export interface SnowBox { x: number; z: number; w: number; d: number; top: number; /** Its height, metres, where it stands in the air (a driven snow in a box falls from the box's top to its floor): with none, down to the resting water. */ h?: number }
/**
 * The air as the snow reads it: the across-screen share of the wind (signed, positive to screen right), the wind in
 * mph, and whether the snow drives. `eye`: where the eye stands, metres (x, y, z), for the driving snow's layers; with
 * none the stream stays in its box. `view`: what a level eye sees, as tangents: half the frame across, the frame's top
 * over the eye's level, and the view's turn about the upright; with none the stream fills its box's whole section.
 */
export interface SnowAir { across: number; windMph: number; driving: boolean; eye?: readonly [number, number, number]; view?: readonly [number, number, number] }
/** A flake on one frame. `scale`: its size as a share of its mesh's (0: not there). `ageS`: shown seconds since this fall began. */
export interface FlakeNow { x: number; y: number; z: number; turn: number; rock: number; roll: number; sizeM: number; grown: number; ageS: number; /** Its speed along its path, shown m/s (in a box under a cloud the stream's own, which its dash is drawn by), and the path's angle in the picture's plane, radians (0: level, to screen right). */ speedMS: number; pathRad: number; /** The driving snow's layer it is of (SNOW.driving.layers), nearest first; -1: a falling flake. */ layer: number }

export const smooth = (x: number): number => { const t = Math.min(Math.max(x, 0), 1); return t * t * (3 - 2 * t); };

/** The air of a frame for the snow: the wind's own across-screen share as the rain's lean has it (./lean.ts), and the driving snow by the object's own wind. */
export function snowAir(air: { windFromDeg: number | null; windMph: number | null }, headingDeg: number | null, ownWindMph: number | null): SnowAir {
  if (air.windMph === null || air.windFromDeg === null || headingDeg === null) return { across: 0, windMph: 0, driving: false };
  const across = -Math.sin((air.windFromDeg - headingDeg) * RAD);
  return { across, windMph: air.windMph, driving: ownWindMph !== null && ownWindMph >= SNOW.driving.fromMph };
}

/**
 * The tangent of a falling flake's lean. Up to `SNOW.lean.calmMph` it is the wind at the sculpture over the fall's speed
 * (both real), never over the cap, times the share the path takes (the lead's ruling of Dec 6, 2026, 4:27 PM MT: the
 * share stands, by the picture). From there to the driving snow's wind the angle goes smoothly to the driving snow's own
 * path (the middle of its drop under the level), so the lean meets the driving snow with no jump.
 */
export function snowLeanTan(windMph: number, fallShownMS: number, S: number): number {
  if (!(windMph > 0)) return 0;
  const wind = windMph * MPH * RAIN.windAtSculpture, fall = fallShownMS / S;
  const calm = Math.atan(Math.min(Math.tan(SNOW.lean.mostDeg * RAD), wind / fall) * SNOW.lean.share);
  const driven = (90 - (SNOW.driving.dropDeg[0] + SNOW.driving.dropDeg[1]) / 2) * RAD;
  return Math.tan(calm + (driven - calm) * smooth((windMph - SNOW.lean.calmMph) / (SNOW.driving.fromMph - SNOW.lean.calmMph)));
}

/** The driving snow's layer a flake is of (SNOW.driving.layers, nearest first): by its own even share of the list, so each layer holds its share of any count. */
export function drivingLayer(flake: Flake): number {
  const shares = SNOW.driving.layers.share;
  let sum = 0;
  for (let k = 0; k < shares.length; k++) { sum += shares[k]!; if (flake.speed01 < sum) return k; }
  return shares.length - 1;
}

/**
 * A falling flake's speed down, shown m/s, by the wind (the lead's order of Dec 6, 2026, 5:34 PM MT: the speed joins as
 * the angle did). Up to `SNOW.lean.calmMph` it is the flake's own; from there to the driving snow's wind it goes smoothly
 * to the way down of the driving snow's path at that wind (its speed by the sine of the middle of its drop), by the
 * same share the lean goes by, so at 35 mph a flake comes down as fast as the stream does.
 */
export function snowFallMS(flake: Flake, windMph: number): number {
  const own = mix(SNOW.fallMS, flake.speed01);
  if (!(windMph > SNOW.lean.calmMph)) return own;
  const driven = SNOW.driving.speedMS * (windMph / SNOW.driving.atMph) * (1 + SNOW.driving.vary * flake.vary) * Math.sin(middleOf(SNOW.driving.dropDeg) * RAD);
  return own + (driven - own) * smooth((windMph - SNOW.lean.calmMph) / (SNOW.driving.fromMph - SNOW.lean.calmMph));
}

/** How many times a loop a falling flake falls its box, and its speed by that, shown m/s. */
export function flakeFalls(flake: Flake, loopS: number, topM: number, windMph = 0): { falls: number; speedMS: number } {
  const falls = Math.max(1, Math.round((loopS * snowFallMS(flake, windMph) * labNum('labfall')) / topM)); // LAB: the fall's tempo alone
  return { falls, speedMS: (topM * falls) / loopS };
}

/**
 * Where a flake is at the loop's share `loop`, and how it is turned. Falling: from the box's top to the water, leaned
 * by the wind, swaying. Driving: across the box with the wind, dropping and scattering. Under reduced motion it does
 * not spin.
 */
export function flakeAt(flake: Flake, loop: number, loopS: number, box: SnowBox, air: SnowAir, S: number, reduced = false, inBox = false): FlakeNow {
  const sizeM = air.driving ? mix(SNOW.driving.sizeM, flake.size01) : flake.sizeM * (flake.large ? (flake.near !== false ? labNum('labsize') : labNum('labfar')) : 1); // LAB: the large flakes larger (with lablay the near layer's alone, the far layer's by labfar)
  const sway = SNOW.sway.perSize * sizeM * (flake.large && !air.driving ? labNum('labsway') : 1) * Math.sin(TURN * (flake.swayTurns * loop + flake.swayPhase));
  // LAB, labswing=<degrees>: the turn about its upright is a slow swing of that many degrees each way about facing the eye (never edge on), by its own spin's count of the loop.
  const swing = labNum('labswing', 0), swingAt = Math.sin(TURN * (flake.spinTurns * loop + flake.rockPhase)), turn = swing > 0 && !air.driving ? (reduced ? 0 : swing * RAD * (labNum('labdwell', 0) > 0 ? swingAt * swingAt * swingAt : swingAt)) : flake.turn0 + (reduced ? 0 : TURN * flake.spinTurns * loop); // labdwell=1: it dwells facing the eye and turns to its edge briefly
  const rock = SNOW.rock.deg * RAD * Math.sin(TURN * (Math.max(1, Math.round(flake.rockTurns / labNum('labrock'))) * loop + flake.rockPhase)); // LAB, labrock=<k>: the rock's period so many times longer
  let falls: number, x: number, y: number, z: number, low: number;
  const speed = SNOW.driving.speedMS * (air.windMph / SNOW.driving.atMph) * (1 + SNOW.driving.vary * flake.vary), side = air.across < 0 ? -1 : 1;
  if (air.driving && inBox) {
    // The driven snow in a box under a cloud (SNOW.driving.boxed): born across the upwind share of the box's top, it goes
    // down its path at the box's own drop to the box's floor, so no fleck passes the box's downwind end.
    const set = SNOW.driving.boxed, high = box.h ?? box.top, tanDrop = Math.tan(set.dropDeg * RAD), run = Math.min(high / tanDrop, box.w), way = Math.hypot(run, high);
    // By the box's scale (set.streamM): the fleck travels the box as it would the stream, its dash the world's length.
    const scale = box.w / set.streamM;
    falls = Math.max(1, Math.round((loopS * speed * scale) / way));
    const total = loop * falls + flake.phase, n = Math.floor(total) % falls, u = total - Math.floor(total);
    x = box.x + side * ((fallShare(flake.own, 2 * n) - 0.5) * (box.w - run) + run * (u - 0.5));
    y = box.top - high * u;
    z = box.z + (fallShare(flake.own, 2 * n + 1) - 0.5) * box.d + run * Math.tan(SNOW.driving.scatterDeg * RAD * flake.scatter) * (u - 0.5);
    low = smooth(u / SNOW.driving.view.ends) * smooth((1 - u) / SNOW.driving.view.ends);
    return { x, y, z, turn, rock, roll: flake.roll, sizeM, grown: low, ageS: (u * loopS) / falls, speedMS: (way * falls) / loopS / scale, pathRad: Math.atan2(-tanDrop, side), layer: drivingLayer(flake) };
  }
  if (air.driving) {
    // Its layer: how far from the eye it flies, and what share that is of the box's own distance (1 with no eye: the box's own section and depth).
    const layer = drivingLayer(flake), layers = SNOW.driving.layers, eye = air.eye, view = air.view, set = SNOW.driving.view;
    const boxM = eye ? Math.max(eye[2] - box.z, 1e-6) : 1, atM = eye ? layers.atM[layer]! * (1 + layers.deep * (2 * fallShare(flake.own, 0x51ed) - 1)) : boxM;
    const far = atM / boxM, eyeY = eye ? eye[1] : 0, tanDrop = Math.tan(mix(SNOW.driving.dropDeg, flake.drop01) * RAD);
    // The stream's section at that distance: the box's, carried along the sight's lines, with the way the stream drops
    // across it over its top (it enters over the box's top); and no more of it than the eye sees, so every flake counts.
    let wide = box.w * far, midX = box.x, top = eyeY + (box.top - eyeY) * far + wide * Math.tan(middleOf(SNOW.driving.dropDeg) * RAD);
    if (eye && view) {
      const seen = 2 * atM * view[0] * set.margin, room = Math.max(wide - seen, 0) / 2;
      midX += Math.min(Math.max(eye[0] - atM * view[2] - box.x, -room), room);
      wide = Math.min(wide, seen); top = Math.min(top, eyeY + atM * view[1] * set.margin);
    }
    falls = Math.max(1, Math.round((loopS * speed) / wide));
    const total = loop * falls + flake.phase, n = Math.floor(total) % falls, u = total - Math.floor(total);
    const dropM = wide * tanDrop;
    x = midX + side * wide * (u - 0.5);
    // Down its path from its own row of this crossing; under the water it is the next flake in at the top, on the same path.
    const row = fallShare(flake.own, 2 * n) * top - dropM * u;
    y = row - Math.floor(row / top) * top;
    z = (eye ? eye[2] - atM : box.z + (fallShare(flake.own, 2 * n + 1) - 0.5) * box.d) + wide * Math.tan(SNOW.driving.scatterDeg * RAD * flake.scatter) * (u - 0.5);
    low = smooth(u / set.ends) * smooth((1 - u) / set.ends) * smooth(y / (set.ends * top)) * smooth((top - y) / (set.ends * top));
    return { x, y: y + sway, z, turn, rock, roll: flake.roll, sizeM, grown: low, ageS: (u * loopS) / falls, speedMS: (wide * falls) / loopS, pathRad: Math.atan2(-tanDrop, side), layer };
  }
  const fall = flakeFalls(flake, loopS, box.top, air.windMph);
  falls = fall.falls;
  const total = loop * falls + (flake.large ? flake.start : flake.phase), n = Math.floor(total) % falls, beat = total - Math.floor(total), quick = 1 + (flake.quick ?? 0), u = Math.min(beat * quick, 1); // LAB: a quick flake's fall is over before its beat is
  const depth = flake.large ? SNOW.large.depth : SNOW.small.depth;
  x = box.x + (flake.large ? flake.lane - 0.5 + (fallShare(flake.own, 2 * n) - 0.5) * SNOW.lay.jitter : fallShare(flake.own, 2 * n) - 0.5) * box.w + air.across * snowLeanTan(air.windMph, fall.speedMS / labNum('labfall'), S) * u * box.top + sway;
  y = box.top * (1 - u);
  z = box.z + mix(depth, flake.near === undefined ? fallShare(flake.own, 2 * n + 1) : flake.near ? 0.7 + 0.3 * fallShare(flake.own, 2 * n + 1) : 0.4 * fallShare(flake.own, 2 * n + 1)) * box.d; // LAB: the layers' depths
  low = smooth(u / (SNOW.ends.grow * labNum('labgrow'))) * smooth((1 - u) / SNOW.ends.melt);
  return { x, y, z, turn, rock, roll: flake.roll, sizeM, grown: low, ageS: (u * loopS) / falls / quick, speedMS: fall.speedMS * quick, pathRad: -Math.PI / 2, layer: -1 };
}

/**
 * LAB (the seam to the water, MOTION 3.9 "A flake settles on the water with one faint dimple and ring"): every landing
 * of the loop's large flakes on the resting water, in the list's order, in the rain's own shape (./hits.ts), so the
 * water's `ringStamps` reads it as it reads the rain's. The place is the flake's own at the end of that fall (its
 * lane, its lean, its sway of that instant), the second is the shown second of the loop it reaches the water, the
 * size its width in mm, the number its place in `flakes`. A driven snow lands none here.
 */
export function flakeLandings(flakes: readonly Flake[], loopS: number, box: SnowBox, air: SnowAir, S: number): Landing[] {
  const out: Landing[] = [];
  if (air.driving) return out;
  flakes.forEach((flake, id) => {
    if (!flake.large) return;
    const falls = flakeFalls(flake, loopS, box.top, air.windMph).falls;
    for (let k = 1; k <= falls; k++) {
      const share = (k - 1 - flake.start + 1 / (1 + (flake.quick ?? 0))) / falls, last = flakeAt(flake, share - 1e-7, loopS, box, air, S);
      out.push({ x: last.x, z: last.z, landS: (share - Math.floor(share)) * loopS, sizeMm: last.sizeM * 1000, id });
    }
  });
  return out;
}
