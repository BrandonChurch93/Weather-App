// The ice's fall (kit/spec/MOTION.md 3.11): the drips of the icicles, the freezing rain's drops, the sleet's pellets
// and the beads that lie on the plate of ice. Every drip and pellet is a slot of one seeded list and a formula of the share of the loop: no
// state and no clock, so any frame asked alone finds each where it is. A drip swells, falls from rest and spreads
// into a star on the plate; a pellet falls, bounces lower each time, skitters, lies and melts. Each slot takes a
// whole number of its rounds a loop, so the loop closes and nothing piles up.
import { stream } from '../shared/seed';
import { MOTION } from '../shared/motion';
import { rateK } from './births';
import { ICE } from './settings';
import { fallShare, mix, smooth } from './snow';

const TURN = 2 * Math.PI;

/** One slot of the list, as the seed made it. Shares are 0 to 1. */
export interface IceSlot {
  /** A pellet of sleet, a drop of the freezing rain, or (neither) an icicle's drip. */
  pellet: boolean; rain: boolean;
  sizeM: number;
  /** Where in its round it is at the loop's start. */
  phase: number;
  /** A pellet's bounces, the beats it lies, and the way it skitters, radians about the upright. */
  bounces: number; lieBeats: number; wayRad: number;
  /** A drip's star, metres across. */
  starM: number;
  /** Its own whole number, from which each round's place is made. */
  own: number;
}

/** A bead that lies on the plate: its place as shares of the reach (a way round and a share of the radius), its size. */
export interface IceBead { roundRad: number; out01: number; sizeM: number }

/** How many drips and pellets together a rate keeps (MOTION 3.11, Numbers and Data): the named count at its own rate, by the rain's own count for any other. */
export function iceCount(rateMmH: number | null | undefined, countK = 1): number {
  return Math.round((ICE.fall.count * rateK(rateMmH ?? ICE.fall.atMmH) * countK) / rateK(ICE.fall.atMmH));
}

/**
 * The list. A slot's numbers go by its place in the list alone, so a lighter fall is the first slots of a heavier one;
 * the pellets and the drips are dealt evenly through it by their shares, and the rest are the rain's drops.
 */
export function buildIceFall(seed: number, count: number, pelletShare: number = ICE.pelletShare, dripShare: number = ICE.dripShare): IceSlot[] {
  const rnd = stream(seed, 'ice.fall'), out: IceSlot[] = [];
  let pellets = 0, drips = 0;
  for (let i = 0; i < count; i++) {
    // Each kind is owed its share of the slots so far (the drips half a step ahead, so the two do not ask for one slot at the list's end); a pellet is given first, then a drip, else the slot is a drop.
    const pellet = pellets < Math.floor((i + 1) * pelletShare + 1e-9), rain = !pellet && drips >= Math.floor((i + 1) * dripShare + 0.5);
    if (pellet) pellets++; else if (!rain) drips++;
    out.push({
      pellet, rain, sizeM: mix(pellet ? ICE.pellet.sizeM : rain ? ICE.rain.sizeM : ICE.drip.sizeM, rnd()), phase: rnd(),
      bounces: ICE.pellet.bounces[0] + Math.floor(rnd() * (ICE.pellet.bounces[1] - ICE.pellet.bounces[0] + 1)),
      lieBeats: mix(ICE.pellet.lieBeats, rnd()), wayRad: rnd() * TURN, starM: mix(ICE.drip.starM, rnd()),
      own: Math.floor(rnd() * 4294967296) >>> 0,
    });
  }
  return out;
}

/** The beads on the plate, from their own stream: even over the reach's area. */
export function buildIceBeads(seed: number, count: number = ICE.beads.count): IceBead[] {
  const rnd = stream(seed, 'ice.beads'), out: IceBead[] = [];
  for (let i = 0; i < count; i++) out.push({ roundRad: rnd() * TURN, out01: Math.sqrt(rnd()), sizeM: mix(ICE.beads.sizeM, rnd() * rnd()) });
  return out;
}

/**
 * The box the ice falls in (its middle across and in depth, its width and depth, its top over the resting water) and the plate under it (its middle, its radius and its top; a radius of 0: no plate). Metres.
 * `floor`: the height of the box's foot where the box stands under a cloud on the land (the Map); what falls with no plate under it is gone there. None said: the resting water, 0.
 */
export interface IceBox { x: number; z: number; w: number; d: number; top: number; floor?: number }
/** The height a body with no plate under it is gone at, and how far the box lets it fall to there. */
const footOf = (box: IceBox): number => Math.min(Math.max(box.floor ?? 0, 0), box.top);
const fallOf = (box: IceBox): number => box.top - footOf(box);
export interface IcePlate { x: number; z: number; r: number; top: number }

/** What a slot is doing. */
export type IceStage = 'swell' | 'fall' | 'bounce' | 'skitter' | 'lie' | 'melt' | 'gone';
/** A body to draw: its middle, its width, its height as a share of its width, how much of it is there, and whether it takes the frost. */
export interface IceBody { x: number; y: number; z: number; wideM: number; high: number; grown: number; frost: boolean; star: boolean }
export interface IceNow { stage: IceStage; ageS: number; bodies: IceBody[] }

const onPlate = (x: number, z: number, plate: IcePlate): boolean => plate.r > 0 && Math.hypot(x - plate.x, z - plate.z) < plate.r * ICE.onPlate;

/**
 * How much of a stopped fall is left, by the beats since its births stopped as the stage says them (the object's
 * bornStoppedBeats): whole until ICE.stop.meltBeats before the stage's hold ends, then melting out, none at the hold's
 * end, where the stage drops the fall. A fall that is not stopped is whole.
 */
export function iceLeft(stoppedBeats: unknown): number {
  if (typeof stoppedBeats !== 'number') return 1;
  return 1 - smooth((stoppedBeats - (ICE.stop.heldBeats - ICE.stop.meltBeats)) / ICE.stop.meltBeats);
}

/**
 * How many times its own size a body of the fall in a box under the Map's cloud is drawn (ICE.boxed), by the share of
 * the way into its box the stage says: none to `fromShare`, where the stage first says the box's gap, `size` at rest,
 * so the fall in the gap comes in with the carry and is not there whole in one frame. No share to read: at rest.
 */
export function iceBoxedSize(share: unknown): number {
  if (typeof share !== 'number') return ICE.boxed.size;
  return ICE.boxed.size * smooth((share - ICE.boxed.fromShare) / (1 - ICE.boxed.fromShare));
}

/**
 * How much of its own size a body of the open fall keeps as its cloud is carried into the Map's box (ICE.boxed), by
 * the share of the way the stage says: whole to `openFrom`, none at `fromShare`, where the fall in the gap begins
 * from none, so the open fall is not cut in the frame the stage first says the gap. No share to read: whole.
 */
export function iceOpenSize(share: unknown): number {
  if (typeof share !== 'number') return 1;
  return 1 - smooth((share - ICE.boxed.openFrom) / (ICE.boxed.fromShare - ICE.boxed.openFrom));
}

/**
 * How much of what lies is left as its fall leaves with its page, by the unform's own share (ICE.leave): whole to
 * fromShare, none at the unform's end. No share to read: whole.
 */
export function iceGoing(share: unknown): number {
  if (typeof share !== 'number') return 1;
  return 1 - smooth((share - ICE.leave.fromShare) / (1 - ICE.leave.fromShare));
}

/** A pellet's round, shown seconds: its fall, each bounce, the skitter, the lying and the melt, fitted into `roundS` by the lying. */
export function pelletTimes(slot: IceSlot, fallM: number, roundS: number, beatS: number, S: number, reduced: boolean): { fallS: number; bounceS: number[]; heightM: number[]; skitterS: number; lieS: number; meltS: number } {
  const g = ICE.gravityMS2 * S * S, fallS = fallM / (ICE.pellet.fallMS * S), bounceS: number[] = [], heightM: number[] = [];
  let h = ICE.pellet.bounce * fallM;
  for (let i = 0; i < (reduced ? ICE.pellet.reduced.bounces : slot.bounces); i++) { heightM.push(h); bounceS.push(2 * Math.sqrt((2 * h) / g)); h *= ICE.pellet.lower; }
  const before = fallS + bounceS.reduce((a, b) => a + b, 0) + ICE.pellet.skitterS;
  return { fallS, bounceS, heightM, skitterS: ICE.pellet.skitterS, lieS: Math.max(Math.min(slot.lieBeats * beatS, roundS - before - ICE.pellet.meltS), 0), meltS: ICE.pellet.meltS };
}

/**
 * How many rounds a loop a slot takes: a pellet one, a drip `ICE.drip.falls`, a drop of the rain the whole number nearest its own speed through the box.
 * In a box that says its foot (the Map) no plate holds a pellet for the rest of its round, so it falls again and again as the drops do, by its own speed.
 */
const roundsOf = (slot: IceSlot, loopS: number, box: IceBox, S: number): number => {
  if (slot.pellet && box.floor == null) return 1;
  return slot.pellet || slot.rain ? Math.max(1, Math.round((loopS * (slot.pellet ? ICE.pellet.fallMS : ICE.rain.fallMS) * S) / fallOf(box))) : ICE.drip.falls;
};
/** Where a slot's round `k` comes down: across and in depth, metres. */
const placeOf = (slot: IceSlot, k: number, box: IceBox): [number, number] => [box.x + (fallShare(slot.own, 2 * k) - 0.5) * box.w, box.z + (fallShare(slot.own, 2 * k + 1) - 0.5) * box.d];

/**
 * A slot's round, by the lines `iceAt` reads: how many it takes a loop, the round in shown seconds, and `lastS`, the age in
 * its round after which it has no body in the picture (a drip's star is not its body). A drop and a drip: the round's end.
 * A pellet on the plate: its fall, its bounces, the skitter, the lying and the melt; with no plate under it, its fall alone.
 * No draw reads it: it is for whoever asks how long after a stop or a start the fall is still not the fall at rest.
 */
export function iceRound(slot: IceSlot, loopS: number, box: IceBox, plate: IcePlate, S: number, reduced = false): { rounds: number; roundS: number; lastS: number } {
  const rounds = roundsOf(slot, loopS, box, S), roundS = loopS / rounds;
  if (!slot.pellet) return { rounds, roundS, lastS: roundS };
  const [x, z] = placeOf(slot, 0, box), lands = box.floor == null && onPlate(x, z, plate);
  const times = pelletTimes(slot, Math.max(box.top - (lands ? plate.top : footOf(box)), 0), roundS, loopS / (MOTION.loopBars * MOTION.beatsPerBar), S, reduced);
  return { rounds, roundS, lastS: lands ? times.fallS + times.bounceS.reduce((a, b) => a + b, 0) + times.skitterS + times.lieS + times.meltS : times.fallS };
}

/**
 * Where a slot is at the loop's share `loop`. A pellet takes one round a loop; a drip `ICE.drip.falls`, and the star
 * of its last fall dulls while its next bead swells; a drop of the rain falls again and again. With no plate under it a body is gone where it meets the water.
 */
export function iceAt(slot: IceSlot, loop: number, loopS: number, box: IceBox, plate: IcePlate, S: number, reduced = false): IceNow {
  const beatS = loopS / (MOTION.loopBars * MOTION.beatsPerBar), g = ICE.gravityMS2 * S * S;
  // A drop of the rain falls the whole number of times a loop nearest its own speed, each time at a new place.
  const rounds = roundsOf(slot, loopS, box, S), roundS = loopS / rounds;
  const total = loop * rounds + slot.phase, n = Math.floor(total) % rounds, t = (total - Math.floor(total)) * roundS;
  const place = (k: number): [number, number] => placeOf(slot, k, box);
  const [x, z] = place(n), lands = box.floor == null && onPlate(x, z, plate), foot = footOf(box), floor = lands ? plate.top : foot, fallM = Math.max(box.top - floor, 0), half = slot.sizeM / 2;
  if (slot.rain) {
    const y = foot + fallOf(box) * (1 - t / roundS), long = 1 + Math.max((fallOf(box) / roundS) * MOTION.shutterS, mix(ICE.rain.lenM, slot.wayRad / TURN)) / slot.sizeM; // the stroke: ICE.rain.lenM by the slot's own seed (a drop has no other use of `wayRad`), never under the shutter's
    if (y - (slot.sizeM * long) / 2 < floor) return { stage: 'gone', ageS: t, bodies: [] };
    return { stage: 'fall', ageS: t, bodies: [{ x, y, z, wideM: slot.sizeM, high: long, grown: smooth(t / roundS / ICE.pellet.grow), frost: true, star: false }] };
  }
  if (slot.pellet) {
    const times = pelletTimes(slot, fallM, roundS, beatS, S, reduced);
    const body = (bx: number, by: number, bz: number, high: number, grown: number): IceBody => ({ x: bx, y: by, z: bz, wideM: slot.sizeM, high, grown, frost: true, star: false });
    if (t < times.fallS) {
      // In the fall it is the fleck the shutter leaves of it: its own width, and long by the way it goes in the shutter's time.
      // The fleck is about the pellet's own middle and never reaches under what it comes down on: it shortens to the pellet as it lands.
      const u = t / times.fallS, up = fallM * (1 - u) + half, long = Math.max(1, Math.min(1 + (ICE.pellet.fallMS * S * MOTION.shutterS) / slot.sizeM, (2 * up) / slot.sizeM));
      return { stage: 'fall', ageS: t, bodies: [body(x, floor + up, z, long, smooth(u / ICE.pellet.grow))] };
    }
    if (!lands) return { stage: 'gone', ageS: t, bodies: [] };
    let at = t - times.fallS, gone = 0;
    const wx = Math.cos(slot.wayRad), wz = Math.sin(slot.wayRad);
    for (let i = 0; i < times.bounceS.length; i++) {
      if (at < times.bounceS[i]!) {
        const u = at / times.bounceS[i]!, way = ICE.pellet.driftMS * (gone + at);
        return { stage: 'bounce', ageS: t, bodies: [body(x + wx * way, floor + half + 4 * times.heightM[i]! * u * (1 - u), z + wz * way, 1, 1)] };
      }
      at -= times.bounceS[i]!; gone += times.bounceS[i]!;
    }
    // The skitter: it slides on at the speed it came down with and slows to rest.
    const slide = (s: number): number => ICE.pellet.driftMS * (gone + s - (s * s) / (2 * times.skitterS));
    if (at < times.skitterS) { const way = slide(at); return { stage: 'skitter', ageS: t, bodies: [body(x + wx * way, floor + half, z + wz * way, 1, 1)] }; }
    at -= times.skitterS;
    const rest = slide(times.skitterS), rx = x + wx * rest, rz = z + wz * rest;
    if (at < times.lieS) return { stage: 'lie', ageS: t, bodies: [body(rx, floor + half, rz, 1, 1)] };
    at -= times.lieS;
    if (at < times.meltS) { const left = 1 - smooth(at / times.meltS); return { stage: 'melt', ageS: t, bodies: [body(rx, floor + half * left, rz, 1, left)] }; }
    return { stage: 'gone', ageS: t, bodies: [] };
  }
  // A drip: the bead swells at the top, falls from rest; its star lies where the fall before it came down.
  const fallS = Math.sqrt((2 * fallM) / g), swellS = Math.max(roundS - fallS, 0), bodies: IceBody[] = [];
  const [px, pz] = place((n + rounds - 1) % rounds), starS = ICE.drip.starBeats * beatS;
  if (onPlate(px, pz, plate) && t < starS) bodies.push({ x: px, y: plate.top + (slot.starM * ICE.drip.starFlat) / 2, z: pz, wideM: slot.starM, high: ICE.drip.starFlat, grown: 1 - smooth(t / starS), frost: false, star: true });
  if (t < swellS) {
    const grown = smooth(t / swellS);
    bodies.push({ x, y: box.top - half * grown, z, wideM: slot.sizeM, high: 1, grown, frost: false, star: false });
    return { stage: 'swell', ageS: t, bodies };
  }
  const s = t - swellS;
  bodies.push({ x, y: Math.max(box.top - half - 0.5 * g * s * s, floor + half * ICE.drip.long), z, wideM: slot.sizeM, high: ICE.drip.long, grown: 1, frost: false, star: false });
  return { stage: 'fall', ageS: t, bodies };
}

/** Where a bead lies on the plate. */
export function beadAt(bead: IceBead, plate: IcePlate): IceBody {
  const out = bead.out01 * ICE.beads.reach * plate.r;
  return { x: plate.x + Math.cos(bead.roundRad) * out, y: plate.top + (bead.sizeM * ICE.beads.flat) / 2, z: plate.z + Math.sin(bead.roundRad) * out, wideM: bead.sizeM, high: ICE.beads.flat, grown: 1, frost: false, star: false };
}
