// A move in the staging (kit/spec/MOTION.md, 9.2, law M11). From the staging
// of the screen left and of the screen arrived at, both staged at the same
// motion time, and the state of the move: one staging for the frame. Pure.
//
// - The camera goes from one rest value to the other, every field, by the
//   camera's traveller (or by the move's own word where it names none).
// - An object only the old screen holds leaves by `unform`; one only the new
//   screen holds arrives by `form`. Each carries its share in `arrival`.
// - An object both hold under one id is one object through the move. It is
//   never unformed: where the two stagings give it the same staging it is
//   handed through untouched. That is M11 in the staging: the sky, the water
//   and the weather's box stay, and the weather reads motion time alone.
// - The air goes across with the move; the time scale S eases and never steps.

import type { ObjectValue, Vec3, WorldAir, WorldCamera, WorldObject, WorldPose } from '../core/frame';
import type { Staged } from '../scenes/contract';
import { clamp01, timeScaleAcross, type Share } from './clock';
import { form, unform } from './ease';
import { FORM_BEATS } from './settings';
import type { MoveState, TravellerState } from './moves';

/**
 * How much of an object is here while it arrives or leaves. The same shape
 * is asked of `WorldObject` in src/core/frame.ts as the named field
 * `arrival`. Absent: the object is whole.
 */
export interface ObjectArrival {
  /** `form` arriving, `unform` leaving, `cloud` one object changing under vapour, `fade` under reduced motion. */
  way: 'form' | 'unform' | 'cloud' | 'fade';
  /** The share of its way done, 0 to 1. */
  share: Share;
  /** How far the vapour stands in the object's outline, 0 to 1. */
  vapour: Share;
  /** How far the glass is clear, from its core outward, 0 to 1. */
  glass: Share;
  /** 1 but in a fade. */
  opacity: Share;
  /** Whether the object's own weather is being born. What is in the air finishes its fall. */
  weatherBorn: boolean;
}
export type MovedObject = WorldObject & { arrival?: ObjectArrival };
export interface StagedMove extends Staged { objects: MovedObject[] }

const HALF = 0.5;
const mix = (a: number, b: number, way: number): number => (a === b ? a : a + (b - a) * way);
const mixVec = (a: Vec3, b: Vec3, way: number): Vec3 => [mix(a[0], b[0], way), mix(a[1], b[1], way), mix(a[2], b[2], way)];
const firstNamed = (travels: readonly TravellerState[], names: readonly string[]): TravellerState | undefined =>
  names.map((name) => travels.find((one) => one.name === name)).find((one) => one !== undefined);

/** The share of the way the camera and every shared object have gone. */
export function travelPlace(state: MoveState): Share {
  return firstNamed(state.travels, ['camera'])?.place ?? state.place;
}
/** The share of leaving done by what only the old screen holds: the move's own `unform` window, else its first half. */
export function leaveShare(state: MoveState): Share {
  const named = firstNamed(state.travels, ['old-rest', 'showcase', 'old-glass-clouds-over', 'old-clouds-over', 'old-sculpture-slides-off']);
  return named ? named.share : clamp01(state.share / HALF);
}
/** The share of arriving done by what only the new screen holds: the move's own `form` window, else its second half. */
export function arriveShare(state: MoveState): Share {
  const named = firstNamed(state.travels, ['new-rest', 'instrument', 'new-glass-clears', 'new-clears', 'new-sculpture-gathers']);
  return named ? named.share : clamp01((state.share - HALF) / HALF);
}

/** Every field of the camera between its two rest values. A row that one end does not have (the Map has no horizon) changes hands at the half. */
export function cameraBetween(from: WorldCamera, to: WorldCamera, place: Share): WorldCamera {
  return {
    position: mixVec(from.position, to.position, place),
    yawDeg: mix(from.yawDeg, to.yawDeg, place),
    pitchDeg: mix(from.pitchDeg, to.pitchDeg, place),
    headingDeg: mix(from.headingDeg, to.headingDeg, place),
    focalPx: mix(from.focalPx, to.focalPx, place),
    axisX: mix(from.axisX, to.axisX, place),
    horizonY: from.horizonY !== null && to.horizonY !== null ? mix(from.horizonY, to.horizonY, place) : place < HALF ? from.horizonY : to.horizonY,
    near: mix(from.near, to.near, place),
    far: mix(from.far, to.far, place),
    farSoftPx: mix(from.farSoftPx, to.farSoftPx, place),
  };
}

/**
 * Whether what cannot ease (a word, a part's name) is the new screen's yet:
 * from the beat the new weather starts, or from the half of a move that
 * changes no weather, or from the half of the fade under reduced motion.
 */
export function changedHands(state: MoveState): boolean {
  if (state.move === 'reduced-fade' || state.oldWeatherBorn) return state.share >= HALF;
  return state.newWeatherBorn;
}

/**
 * The air across a move. Numbers ease by the move's place; a word, and a
 * number one end does not have, changes hands on the beat the new weather
 * starts. `timeScale` is S, eased across the two kinds; `kindFrom`, `kindTo`
 * and `kindShare` say what the air is between.
 */
export function airBetween(from: WorldAir, to: WorldAir, state: MoveState, late: boolean = changedHands(state)): WorldAir {
  const place = state.place;
  const air: Record<string, WorldAir[string]> = {};
  for (const key of new Set([...Object.keys(from), ...Object.keys(to)])) {
    const a = from[key];
    const b = to[key];
    air[key] = typeof a === 'number' && typeof b === 'number' ? mix(a, b, place) : late ? b ?? null : a ?? null;
  }
  return { ...(air as WorldAir), kindFrom: from.kind, kindTo: to.kind, kindShare: place, timeScale: timeScaleAcross(from.kind, to.kind, place) };
}

function sameValue(a: ObjectValue | undefined, b: ObjectValue | undefined): boolean {
  if (a === b) return true;
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  return a.every((value, i) => value === b[i]);
}
const sameVec = (a: Vec3, b: Vec3): boolean => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
/** Whether two stagings give one object the same staging: the part, the pose, the box and every value. */
export function sameStaging(a: WorldObject, b: WorldObject): boolean {
  if (a.part !== b.part || a.unit !== b.unit || !sameVec(a.box, b.box)) return false;
  if (!sameVec(a.at.position, b.at.position) || !sameVec(a.at.rotation, b.at.rotation) || !sameVec(a.at.scale, b.at.scale)) return false;
  const keys = new Set([...Object.keys(a.values), ...Object.keys(b.values)]);
  for (const key of keys) if (!sameValue(a.values[key], b.values[key])) return false;
  return true;
}

function poseBetween(from: WorldPose, to: WorldPose, place: Share): WorldPose {
  return { position: mixVec(from.position, to.position, place), rotation: mixVec(from.rotation, to.rotation, place), scale: mixVec(from.scale, to.scale, place) };
}
/** One object between its two stagings: the pose, the box and every number ease; a word changes hands when `late` says so. */
function objectBetween(from: MovedObject, to: MovedObject, place: Share, late: boolean): MovedObject {
  const values: Record<string, ObjectValue> = {};
  for (const key of new Set([...Object.keys(from.values), ...Object.keys(to.values)])) {
    const a = from.values[key];
    const b = to.values[key];
    if (typeof a === 'number' && typeof b === 'number') values[key] = mix(a, b, place);
    else if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) values[key] = a.map((value, i) => mix(value, b[i], place));
    else values[key] = (late ? b : a) ?? null;
  }
  return { id: to.id, part: late ? to.part : from.part, unit: late ? to.unit : from.unit, at: poseBetween(from.at, to.at, place), box: mixVec(from.box, to.box, place), values };
}

/**
 * The one value every falling part reads for how much is being born (D48;
 * kit/spec/MOTION.md, 9.3, Kind to kind): the share of the part's own full
 * birth rate, 0 to 1. The stager writes 1 on every falling part, in every
 * kind that holds it, and that is the mark of a falling part. The mover alone
 * writes anything else, and only here.
 */
export const BORN = 'born';
/** The ids of the world's own objects, the same on every screen of one kind (D47). */
export const WORLDS = 'world.';
const fallsIn = (object: WorldObject): boolean => object.id.startsWith(WORLDS) && typeof object.values[BORN] === 'number';
/** What a staging holds that is not the world's own: its sculpture and its screen's things, by name and part. */
const ownOf = (staged: Staged): string => staged.objects.filter((one) => !one.id.startsWith(WORLDS)).map((one) => `${one.id} ${one.part}`).sort().join('|');
/**
 * Whether the fall stops and starts in this move: the kind changes and the
 * sculpture is another one (something not the world's leaves, arrives or
 * changes its part). With one sculpture at both ends the glass stays, the
 * values ease across the whole move and the fall never stops.
 */
export function fallStops(from: Staged, to: Staged): boolean {
  return from.air.kind !== to.air.kind && ownOf(from) !== ownOf(to);
}
/**
 * A falling part of the world through a move in which the fall stops: the
 * old kind's values hold with nothing born while what is in the air lands,
 * and the new kind's hold from the beat the new weather starts. No arrival:
 * the stop and the start are in the value `born`.
 */
function fallBetween(old: MovedObject, next: MovedObject, state: MoveState): MovedObject {
  const held = state.newWeatherBorn ? next : old;
  const born = state.newWeatherBorn || state.oldWeatherBorn ? (held.values[BORN] as number) : 0;
  return { ...held, values: { ...held.values, [BORN]: born } };
}

const WHOLE: ObjectArrival = { way: 'form', share: 1, vapour: 1, glass: 1, opacity: 1, weatherBorn: true };
/** An arrival carried in from an earlier move that still runs, taken on toward whole by this move's place, so that it never steps. */
function carriedOn(arrival: ObjectArrival | undefined, place: Share): ObjectArrival | undefined {
  if (!arrival) return undefined;
  return { ...arrival, vapour: mix(arrival.vapour, WHOLE.vapour, place), glass: mix(arrival.glass, WHOLE.glass, place), opacity: mix(arrival.opacity, WHOLE.opacity, place) };
}
const withArrival = (object: MovedObject, arrival: ObjectArrival | undefined): MovedObject => {
  const { arrival: _dropped, ...rest } = object;
  return arrival ? { ...rest, arrival } : rest;
};

/** The staging of one frame of a move. Before the move it is the old screen's staging itself; when the move is done it is the new screen's, object for object. */
export function stageMove(from: Staged, to: Staged, state: MoveState): StagedMove {
  if (state.done) return to;
  if (!state.running && state.share <= 0) return from;
  const reduced = state.move === 'reduced-fade';
  const place = travelPlace(state);
  const late = changedHands(state);
  const leaving = leaveShare(state);
  const arriving = arriveShare(state);
  const toById = new Map<string, MovedObject>(to.objects.map((object) => [object.id, object]));
  const fromIds = new Set(from.objects.map((object) => object.id));
  const objects: MovedObject[] = [];
  const stops = !reduced && fallStops(from, to);

  for (const old of from.objects as MovedObject[]) {
    const next = toById.get(old.id);
    if (next) {
      // One object through the move.
      if (stops && old.part === next.part && fallsIn(old) && fallsIn(next)) objects.push(withArrival(fallBetween(old, next, state), carriedOn(old.arrival, place)));
      else if (sameStaging(old, next)) objects.push(withArrival(next, carriedOn(old.arrival, place)));
      else if (reduced) objects.push(late ? next : old);
      else if (old.part !== next.part) {
        // One name, two different things: the old one clouds over and the new one clears, with no frame between them empty.
        const clouded = late ? 1 - arriving : leaving;
        objects.push(withArrival(objectBetween(old, next, place, late), { way: 'cloud', share: state.share, vapour: 1, glass: 1 - clouded, opacity: 1, weatherBorn: true }));
      } else objects.push(withArrival(objectBetween(old, next, place, late), carriedOn(old.arrival, place)));
      continue;
    }
    if (reduced) {
      const opacity = 1 - clamp01(state.share / HALF);
      if (opacity > 0) objects.push(withArrival(old, { way: 'fade', share: state.share, vapour: 1, glass: 1, opacity: opacity * (old.arrival?.opacity ?? 1), weatherBorn: false }));
      continue;
    }
    if (leaving >= 1) continue;
    const glass = unform(leaving * FORM_BEATS);
    const carried = old.arrival;
    objects.push(withArrival(old, {
      way: 'unform', share: leaving, vapour: glass.vapour * (carried?.vapour ?? 1), glass: glass.glass * (carried?.glass ?? 1), opacity: carried?.opacity ?? 1, weatherBorn: false,
    }));
  }
  for (const next of to.objects as MovedObject[]) {
    if (fromIds.has(next.id)) continue;
    if (reduced) {
      const opacity = clamp01((state.share - HALF) / HALF);
      if (opacity > 0) objects.push(withArrival(next, { way: 'fade', share: state.share, vapour: 1, glass: 1, opacity, weatherBorn: true }));
      continue;
    }
    if (arriving <= 0) continue;
    const glass = form(arriving * FORM_BEATS);
    objects.push(withArrival(next, { way: 'form', share: arriving, vapour: glass.vapour, glass: glass.glass, opacity: 1, weatherBorn: glass.weatherBorn }));
  }
  return {
    // Reduced motion: the camera does not travel. It stands at the old rest values for the first half of the fade and at the new for the second.
    camera: reduced ? (late ? to.camera : from.camera) : cameraBetween(from.camera, to.camera, place),
    air: airBetween(from.air, to.air, state, late),
    objects,
  };
}
