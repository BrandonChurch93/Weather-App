// The falling snow's model (kit/spec/MOTION.md 3.9; 3.10 for the driving snow): every flake is a slot of one seeded
// list and a formula of the share of the loop. No state and no clock: a flake is found again on any frame asked alone.
// Each flake falls at its own steady speed, sways, rocks and spins; each takes the whole number of falls, sways and
// turns a loop nearest its own (MOTION 2, Physical speed against the bar), so the loop closes.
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
      out.push({
        large: isLarge, size01, sizeM: mix(sizes, size01),
        // The speeds are dealt evenly through the list, each with its own jitter: no run of flakes falls alike.
        speed01: (((i * 0.618034) % 1) + rnd() * 0.05) % 1, phase: rnd(), lane: (0.5 + (i + 1) * SNOW.lay.across) % 1, start: (0.5 + (i + 1) * SNOW.lay.phase) % 1,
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
export interface SnowBox { x: number; z: number; w: number; d: number; top: number; /** Its height, metres, where it stands in the air (a driven snow in a box falls from the box's top to its floor): with none, down to the resting water. */ h?: number; /** The height of the box's foot where it stands under a cloud on the land (the Map): the plain fall runs from the top to there. None said: the resting water, 0. */ floor?: number }
/**
 * The air as the snow reads it: the across-screen share of the wind (signed, positive to screen right), the wind in
 * mph, and whether the snow drives. `eye`: where the eye stands, metres (x, y, z), for the driving snow's layers; with
 * none the stream stays in its box. `view`: what a level eye sees, as tangents: half the frame across, the frame's top
 * over the eye's level, and the view's turn about the upright; with none the stream fills its box's whole section.
 */
export interface SnowAir { across: number; windMph: number; driving: boolean; eye?: readonly [number, number, number]; view?: readonly [number, number, number]; /** The frame's gust or lull on the open driving snow (`snowWind`); absent: none. */ wind?: SnowWind }

/** What the frame's events do to the open driving snow: `speedK`, its speed times this now; `aheadS`: how far ahead of its own place a fleck is, in shown seconds of its own travel. */
export interface SnowWind { speedK: number; aheadS: number }

/**
 * The frame's gust and lull on the open driving snow (SNOW.gust, SNOW.lull; MOTION 3.10). Over an event's share `s` the
 * speed is 1 + (speedK - 1) * (cos(4 pi s) - cos(2 pi s)) / 2: the stream's own at both ends, the event's at its
 * middle, and the same travel in all as with no event. Undefined with none running, and under reduced motion.
 */
export function snowWind(events: readonly { name: string; startBars: number; waiting?: boolean }[] | undefined, at: { bars: number; loopSeconds: number; beatsPerBar: number; loopBars: number; reducedMotion?: boolean }): SnowWind | undefined {
  if (at.reducedMotion === true) return undefined;
  const beatS = at.loopSeconds / (at.loopBars * at.beatsPerBar);
  let speedK = 1, aheadS = 0, any = false;
  for (const event of events ?? []) {
    const set = event.name === SNOW.gust.name ? SNOW.gust : event.name === SNOW.lull.name ? SNOW.lull : null;
    if (!set || event.waiting) continue;
    const s = ((at.bars - event.startBars) * at.beatsPerBar) / set.beats;
    if (!(s > 0 && s < 1)) continue;
    any = true;
    speedK += (set.speedK - 1) * (Math.cos(2 * TURN * s) - Math.cos(TURN * s)) / 2;
    aheadS += (set.speedK - 1) * set.beats * beatS * (Math.sin(2 * TURN * s) / (2 * TURN) - Math.sin(TURN * s) / TURN) / 2;
  }
  return any ? { speedK, aheadS } : undefined;
}
/** A flake on one frame. `scale`: its size as a share of its mesh's (0: not there). `ageS`: shown seconds since this fall began. `falls`: how many times a loop it falls its box or, driven, crosses its stream, so one round of it is the loop over this. */
export interface FlakeNow { x: number; y: number; z: number; turn: number; rock: number; roll: number; sizeM: number; grown: number; ageS: number; falls: number; /** Its speed along its path, shown m/s (in a box under a cloud the stream's own, which its dash is drawn by), and the path's angle in the picture's plane, radians (0: level, to screen right). */ speedMS: number; pathRad: number; /** The driving snow's layer it is of (SNOW.driving.layers), nearest first; -1: a falling flake. */ layer: number }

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
  const falls = Math.max(1, Math.round((loopS * snowFallMS(flake, windMph)) / topM));
  return { falls, speedMS: (topM * falls) / loopS };
}

/**
 * Where a flake is at the loop's share `loop`, and how it is turned. Falling: from the box's top to the water, leaned
 * by the wind, swaying. Driving: across the box with the wind, dropping and scattering. Under reduced motion it does
 * not spin.
 */
export function flakeAt(flake: Flake, loop: number, loopS: number, box: SnowBox, air: SnowAir, S: number, reduced = false, inBox = false): FlakeNow {
  const sizeM = air.driving ? mix(SNOW.driving.sizeM, flake.size01) : flake.sizeM;
  const sway = SNOW.sway.perSize * sizeM * Math.sin(TURN * (flake.swayTurns * loop + flake.swayPhase));
  const turn = flake.turn0 + (reduced ? 0 : TURN * flake.spinTurns * loop);
  const rock = SNOW.rock.deg * RAD * Math.sin(TURN * (flake.rockTurns * loop + flake.rockPhase));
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
    return { x, y, z, turn, rock, roll: flake.roll, sizeM, grown: low, ageS: (u * loopS) / falls, falls, speedMS: (way * falls) / loopS / scale, pathRad: Math.atan2(-tanDrop, side), layer: drivingLayer(flake) };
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
    // A gust or a lull (air.wind): the fleck is ahead of or behind its own place by its own crossings; a whole round of them more keeps the count from under nothing.
    const ahead = air.wind ? falls + (air.wind.aheadS * falls) / loopS : 0, gustK = air.wind ? air.wind.speedK : 1;
    const total = loop * falls + flake.phase + ahead, n = Math.floor(total) % falls, u = total - Math.floor(total);
    const dropM = wide * tanDrop;
    x = midX + side * wide * (u - 0.5);
    // Down its path from its own row of this crossing; under the water it is the next flake in at the top, on the same path.
    const row = fallShare(flake.own, 2 * n) * top - dropM * u;
    y = row - Math.floor(row / top) * top;
    z = (eye ? eye[2] - atM : box.z + (fallShare(flake.own, 2 * n + 1) - 0.5) * box.d) + wide * Math.tan(SNOW.driving.scatterDeg * RAD * flake.scatter) * (u - 0.5);
    low = smooth(u / set.ends) * smooth((1 - u) / set.ends) * smooth(y / (set.ends * top)) * smooth((top - y) / (set.ends * top));
    return { x, y: y + sway, z, turn, rock, roll: flake.roll, sizeM, grown: low, ageS: (u * loopS) / falls, falls, speedMS: ((wide * falls) / loopS) * gustK, pathRad: Math.atan2(-tanDrop, side), layer };
  }
  // Under a cloud that stands on a box (the Map) the fall runs from the box's top to its foot, the land; else to the water.
  const foot = Math.min(Math.max(box.floor ?? 0, 0), box.top), high = box.top - foot;
  const fall = flakeFalls(flake, loopS, high, air.windMph);
  // In its box a few flakes lie on the land at the fall's foot for a short while and go (SNOW.gap.lie; kit/spec/MOTION.md
  // 3.9, landing: a flake "lies 0.5 to 2 s real"): such a flake's round is its fall and then its rest, so it falls fewer
  // times a loop at its own speed, and it does not sway. Its rest is the nearest the loop's whole rounds leave.
  const lies = inBox && !flake.large && fallShare(flake.own, SNOW.gap.lie.own) < SNOW.gap.lie.few;
  const round = lies ? Math.max(1, Math.round(loopS / (loopS / fall.falls + mix(SNOW.gap.lie.realS, fallShare(flake.own, SNOW.gap.lie.own + 1)) / S))) : fall.falls;
  const lie = lies ? Math.max(1 - round / fall.falls, 0) : 0;
  falls = round;
  const total = loop * falls + (flake.large ? flake.start : flake.phase), n = Math.floor(total) % falls, u = total - Math.floor(total), down = lie > 0 ? Math.min(u / (1 - lie), 1) : u;
  const depth = flake.large ? SNOW.large.depth : inBox ? SNOW.gap.depth : SNOW.small.depth;
  x = box.x + (flake.large ? flake.lane - 0.5 + (fallShare(flake.own, 2 * n) - 0.5) * SNOW.lay.jitter : fallShare(flake.own, 2 * n) - 0.5) * box.w + air.across * snowLeanTan(air.windMph, fall.speedMS / SNOW.tempo, S) * down * high + (lie > 0 ? 0 : sway);
  y = foot + high * (1 - down);
  z = box.z + mix(depth, fallShare(flake.own, 2 * n + 1)) * box.d;
  low = lie > 0 ? smooth(down / SNOW.ends.grow) * smooth((1 - u) / (lie * SNOW.gap.lie.go)) : smooth(u / SNOW.ends.grow) * smooth((1 - u) / SNOW.ends.melt);
  return { x, y, z, turn, rock, roll: flake.roll, sizeM, grown: low, ageS: (u * loopS) / falls, falls, speedMS: lie > 0 && down >= 1 ? 0 : fall.speedMS, pathRad: -Math.PI / 2, layer: -1 };
}

/**
 * How many times a loop a driven fleck crosses its stream (the open stream's seen section at its own layer) or, in a box
 * under a cloud, goes down its box: `flakeAt`'s own count, read from it, so the sum stands in one place. One round of the
 * fleck is the loop over this. `air` as the part gives it (the eye and the view with it, ./parts.ts). No draw reads it.
 */
export const drivenFalls = (flake: Flake, loopS: number, box: SnowBox, air: SnowAir, inBox = false): number => flakeAt(flake, 0, loopS, box, air, 1, true, inBox).falls;
