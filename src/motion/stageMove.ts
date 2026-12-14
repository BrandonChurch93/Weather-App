// A move in the staging (kit/spec/MOTION.md, 9.2, law M11). From the staging
// of the screen left and of the screen arrived at, both staged at the same
// motion time, and the state of the move: one staging for the frame. Pure.
//
// - The camera goes from one rest value to the other, every field, by the
//   camera's traveller (or by the move's own word where it names none).
// - An object only the old screen holds leaves by `unform`; one only the new
//   screen holds arrives by `form`. Each carries its share in `arrival`.
// - What 9.4 says travels (travellers.ts) is one object through the move, whole: a pair
//   carried from its place on the old screen to its place on the new, a thing
//   of the sea rising out of it or sinking under it as a rigid whole. Of the
//   place chosen (Places to Now): the weather inside its dome is Now's
//   sculpture, one object handed on every frame, and the dome's glass lifts
//   off its plate and clears away. The place is the address's, handed in.
// - An object both hold under one id is one object through the move. It is
//   never unformed: where the two stagings give it the same staging it is
//   handed through untouched. That is M11 in the staging: the sky, the water
//   and the weather's box stay, and the weather reads motion time alone.
// - The air goes across with the move; the time scale S eases and never steps.
// - Going back (9.4: "The same move run the other way."; the lead's ruling,
//   Dec 5, 2026): at share s the staging is the forward move's at 1 - s,
//   object for object, so the side left unforms first and the side arrived at
//   forms after, never both whole at the middle. Only an arrival's word and
//   share are the way back's own. Where the fall stops in the move, or the
//   side left is itself still arriving, the move is staged as any other.

import type { ObjectValue, Vec3, WorldAir, WorldArrival, WorldCamera, WorldObject, WorldPose } from '../core/frame';
import type { Staged } from '../scenes/contract';
import { clamp01, timeScaleAcross, type Share } from './clock';
import { ease, form, unform } from './ease';
import { clearShare, crossShare, handOver, handedShare, heldLift, keptInJar, keptInsideBy, riseInJar, CROSSING_SHARE, HANDED_SHARE, KEPT_SHARE, RISE_SHARE } from './kept';
import { BEARING_KEYS, FORM_BEATS, HALF_TURN_DEG, HANDED, KEPT, LIFT_HEIGHT_SHARE, LIFT_OVER_CHOSEN, NOTHING_WHEN_ABSENT_KEYS, OVER_BOX_KEY, SKY_CROSSES_OVER, SKY_CROSS_MOVES, UNDER_SEA_M, UNDER_SEA_SHARE, WHOLE_TURN_DEG } from './settings';
import { CELL_HANDED, CARRIED, CHOSEN, GROUND_CARRIED, KIND_BODIES, LIFTED, MAKES, MAKES_GLASS_LEAST, OF_THE_SEA, idOf, numberIn, pieceIn, pieceOf } from './travellers';
import { MOVES, type MoveState, type TravellerState } from './moves';

/** How much of an object is here while it arrives or leaves: the seam's own `WorldArrival` (src/core/frame.ts). Absent: the object is whole. */
export type ObjectArrival = WorldArrival;
export type MovedObject = WorldObject;
export interface StagedMove extends Staged { objects: MovedObject[] }

const HALF = 0.5;
const mix = (a: number, b: number, way: number): number => (a === b ? a : a + (b - a) * way);
const mixVec = (a: Vec3, b: Vec3, way: number): Vec3 => [mix(a[0], b[0], way), mix(a[1], b[1], way), mix(a[2], b[2], way)];
const turned = (deg: number): number => ((deg % WHOLE_TURN_DEG) + WHOLE_TURN_DEG) % WHOLE_TURN_DEG;
/**
 * An angle between two, by the short arc: 332 to 0 degrees is 28 degrees on, never 332 back. Two ends half a turn apart
 * go the way the numbers run. Where both ends are bearings of 0 to under 360 the angle between is one too; else it is
 * left as it runs (a yaw of -10 to 10 passes 0). At either end it is that end's own number.
 */
export function mixDeg(a: number, b: number, way: number): number {
  if (a === b || way <= 0) return a;
  if (way >= 1) return b;
  const apart = turned(b - a);
  const arc = apart === HALF_TURN_DEG ? b - a : apart > HALF_TURN_DEG ? apart - WHOLE_TURN_DEG : apart;
  const at = a + arc * way;
  return a >= 0 && a < WHOLE_TURN_DEG && b >= 0 && b < WHOLE_TURN_DEG ? turned(at) : at;
}
const mixDegVec = (a: Vec3, b: Vec3, way: number): Vec3 => [mixDeg(a[0], b[0], way), mixDeg(a[1], b[1], way), mixDeg(a[2], b[2], way)];
const between = (key: string, a: number, b: number, way: number): number => (BEARING_KEYS.includes(key) ? mixDeg(a, b, way) : mix(a, b, way));
const firstNamed = (travels: readonly TravellerState[], names: readonly string[]): TravellerState | undefined =>
  names.map((name) => travels.find((one) => one.name === name)).find((one) => one !== undefined);

/** The share of the way the camera and every shared object have gone. */
export function travelPlace(state: MoveState): Share {
  return firstNamed(state.travels, ['camera'])?.place ?? state.place;
}
/** The travellers that carry a screen's rest: by name the forward move's (9.4 as written); going back they keep their names and swap their words (`reverseMove`). */
const REST_NAMES = ['old-rest', 'new-rest', 'showcase', 'instrument'] as const;
/** The first of the rest's travellers that bears that word: the one that leaves (`unform`) or the one that arrives (`form`), whichever way the move runs. */
const restBy = (travels: readonly TravellerState[], word: 'form' | 'unform'): TravellerState | undefined =>
  REST_NAMES.map((name) => travels.find((one) => one.name === name && one.word === word)).find((one) => one !== undefined);
/**
 * The share of leaving done by what only the old screen holds: the move's own `unform` window (9.3: "leaves by `unform` in
 * beats 1 and 2"), read by its word so that a move run the other way leaves in its first beats too; else its first half.
 */
export function leaveShare(state: MoveState): Share {
  const named = restBy(state.travels, 'unform') ?? firstNamed(state.travels, ['old-glass-clouds-over', 'old-clouds-over', 'old-sculpture-slides-off']);
  return named ? named.share : clamp01(state.share / HALF);
}
/** The share of arriving done by what only the new screen holds: the move's own `form` window (9.3: "arrives by `form` in beats 3 and 4"), read by its word; else its second half. */
export function arriveShare(state: MoveState): Share {
  const named = restBy(state.travels, 'form') ?? firstNamed(state.travels, ['new-glass-clears', 'new-clears', 'new-sculpture-gathers']);
  return named ? named.share : clamp01((state.share - HALF) / HALF);
}

/**
 * The row of the camera between two ends of which one has no horizon (the Map). Where that end names the row its axis meets
 * the frame at (`midRowY`, the stage's line of Dec 11, 2026), the row glides between the two, so the picture does not step by
 * the rows between them in the one frame of the half; the ends keep their own word (null on the Map). Where it names none,
 * the row changes hands at the half, as it did.
 */
function rowBetween(from: WorldCamera, to: WorldCamera, place: Share): number | null {
  const a = from.horizonY ?? from.midRowY, b = to.horizonY ?? to.midRowY;
  if (a === undefined || b === undefined || (from.horizonY === null && to.horizonY === null)) return place < HALF ? from.horizonY : to.horizonY;
  return place <= 0 ? from.horizonY : place >= 1 ? to.horizonY : mix(a, b, place);
}

/** Every field of the camera between its two rest values; its heading and its yaw go the short way round (`mixDeg`). A row that one end does not have (the Map has no horizon) glides to the row that end's axis meets the frame at (`rowBetween`). */
export function cameraBetween(from: WorldCamera, to: WorldCamera, place: Share): WorldCamera {
  const midRowY = place < HALF ? from.midRowY : to.midRowY;
  return {
    ...(midRowY !== undefined && from.horizonY === null && to.horizonY === null ? { midRowY } : {}),
    position: mixVec(from.position, to.position, place),
    yawDeg: mixDeg(from.yawDeg, to.yawDeg, place),
    pitchDeg: mix(from.pitchDeg, to.pitchDeg, place),
    headingDeg: mixDeg(from.headingDeg, to.headingDeg, place),
    focalPx: mix(from.focalPx, to.focalPx, place),
    axisX: mix(from.axisX, to.axisX, place),
    horizonY: from.horizonY !== null && to.horizonY !== null ? mix(from.horizonY, to.horizonY, place) : rowBetween(from, to, place),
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
 * LAB (the lead's D1662 d; LAND's line): the beats from the frame the move's words change hands (`changedHands`): under 0 before it, 0 on it, over 0 after. Null where the
 * words change at the half (no beat of the move's own is named for it).
 */
export function beatsFromHands(state: MoveState): number | null {
  if (state.move === 'reduced-fade' || state.oldWeatherBorn) return null;
  const starts = MOVES[state.move]?.newWeatherStartsBeat ?? null;
  return starts === null ? null : state.beat - starts;
}

/**
 * How far the move is from the frame its words change hands (`changedHands`) to its end, 0 to 1: what a carried thing
 * whose part changes there arrives by (the lead's order of Dec 7, 2026, 12:22 AM MT, for the land's carried cloud).
 */
export function sinceHands(state: MoveState): Share {
  if (!changedHands(state)) return 0;
  if (state.move === 'reduced-fade' || state.oldWeatherBorn) return clamp01((state.share - HALF) / (1 - HALF));
  const started = state.newWeatherStartedBeats;
  if (started === null || state.share <= 0) return state.share;
  // The beats from the new weather's start to the move's end: the move's length less the beat it started on.
  const left = state.beat / state.share - (state.beat - started);
  return left > 0 ? clamp01(started / left) : 1;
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
    air[key] = typeof a === 'number' && typeof b === 'number' ? between(key, a, b, place) : late ? b ?? null : a ?? null;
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
  return { position: mixVec(from.position, to.position, place), rotation: mixDegVec(from.rotation, to.rotation, place), scale: mixVec(from.scale, to.scale, place) };
}
/** One object between its two stagings: the pose, the box and every number ease; a word changes hands when `late` says so. */
export function objectBetween(from: MovedObject, to: MovedObject, place: Share, late: boolean): MovedObject {
  const values: Record<string, ObjectValue> = {};
  for (const key of new Set([...Object.keys(from.values), ...Object.keys(to.values)])) {
    const a = from.values[key];
    const b = to.values[key];
    if (typeof a === 'number' && typeof b === 'number') values[key] = between(key, a, b, place);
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
/** The stage's word for the beats since a fall's births stopped (`BORN_STOPPED_VALUE`, src/scenes/settings.ts; the same word, proved in tests/motion-stage.test.ts). */
export const BORN_STOPPED = 'bornStoppedBeats';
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
  if (state.newWeatherBorn) return next;
  if (state.oldWeatherBorn) return old;
  return fallStopped(old, state);
}
/** A fall whose weather has ended in this move: nothing is born, and it says how long ago the births stopped, so what is in the air lands. */
function fallStopped(old: MovedObject, state: MoveState): MovedObject {
  return { ...old, values: { ...old.values, [BORN]: 0, ...(state.oldWeatherEndedBeats === null ? {} : { [BORN_STOPPED]: state.oldWeatherEndedBeats }) } };
}

/**
 * One thing with two names between its two stagings (9.4, a pair carried; travellers.ts): as `objectBetween`, its name the
 * old screen's until the words change hands, its values those of the screen whose name it bears, and a number that is
 * nothing where it is absent eases to nothing.
 */
function carriedBetween(from: MovedObject, to: MovedObject, way: Share, late: boolean): MovedObject {
  const between = objectBetween(from, to, way, late);
  // It holds the words and numbers of the screen whose name it bears, and no key of the other.
  const values: Record<string, ObjectValue> = {};
  for (const key of Object.keys((late ? to : from).values)) values[key] = between.values[key];
  for (const key of NOTHING_WHEN_ABSENT_KEYS) {
    const a = from.values[key];
    const b = to.values[key];
    if ((typeof a === 'number') === (typeof b === 'number')) continue;
    const eased = mix(typeof a === 'number' ? a : 0, typeof b === 'number' ? b : 0, way);
    // Nothing is no key: at the end that does not have it the object is that end's own, key for key.
    if (eased !== 0 || key in (late ? to : from).values) values[key] = eased;
    else delete values[key];
  }
  return { ...between, id: late ? to.id : from.id, values };
}

/**
 * One thing with two names whose two ends are two different parts (9.4, Places to Now: the stand-in inside the dome and the kind's
 * sculpture): it goes all the way as one object, and it changes hands under its own vapour at the half of its way, the old part
 * clouding over to there and the new one clearing from there, so no frame is without it and none steps. Two ends of one part go whole.
 */
function chosenBetween(from: MovedObject, to: MovedObject, way: Share, share: Share, jar?: { one: MovedObject; old: boolean; cloud: boolean }): MovedObject {
  const late = way >= HALF;
  const clouded = late ? clamp01((1 - way) / HALF) : clamp01(way / HALF);
  // LAB (the lead's D1556, row 610; LAND's line, not for main): on the jar's side of the half the thing keeps the other end's name and part (Now's sculpture, its
  // own draw) until the jars' own share says it is gone (./kept.ts, numbers only): all vapour, its opacity falling, and standing where that share
  // says, short of the jar's wall. From there it is the jar's body as before. `jar.old`: the jar is the leaving screen's (Places to Now), its side the early one.
  if (jar && from.part !== to.part && jar.old !== late) {
    const half = poseBetween(from.at, to.at, HALF), wide = mix(from.box[0] * from.at.scale[0], to.box[0] * to.at.scale[0], HALF);
    const seat = jar.old ? from : to, handed = handOver(1 - clouded, Math.hypot(half.position[0] - jar.one.at.position[0], half.position[2] - jar.one.at.position[2]), jar.one.box[0], wide, jar.cloud, seat.box[0] * seat.at.scale[0]);
    // `kept` is its own word (KEEPER's term, D1590): the back reads the move's share as of any thing, and the field's keep of its box reads the word (src/scenes/shade.ts).
    const stood = late ? HALF + handed.stands * HALF : HALF - handed.stands * HALF;
    // LAB (the lead's D1834, the kept body of vapour gone by frame 214): in a jar with a body of vapour the kept thing's cover ends before the jar's other names begin (`KEPT.iconBy`).
    // It stays in the list at no cover until they do, so the jar's other names keep their own number to the end and none of them steps in on the frame the cover ends.
    if (handed.cover > 0 || (jar.cloud && keptInJar(1 - clouded, false) > 0)) {
      // LAB (the lead's D1686): the seat it goes to is the jar's seat at rest, on the straight way, and it is never raised to a lifted glass (MEASURED on b77d447a: raised with
      // the jar it climbed 0.46 m past its seat). The glass alone lifts and comes down over it, and what the jar holds forms on the slab in its place (`withJars` passes such a jar over).
      return withArrival(carriedBetween(from, to, stood, jar.old), { way: 'cloud', share, vapour: 1, glass: 0, opacity: handed.cover, weatherBorn: jar.old, kept: true });
    }
    // LAB (KEEPER's word of Dec 14, 2026 on tests/motion-chosen.test.ts line 115): when the kept thing is gone the jar's own body is handed where that thing stood, on
    // the same way, so the handed thing gets to the seat over frames and does not step back out to the stage's plain share of the way (SEEN in de9c5eae: 0.2 of the way in one frame).
    return withArrival(carriedBetween(from, to, stood, late), { way: 'cloud', share, vapour: 1, glass: 1 - clouded, opacity: 1, weatherBorn: late });
  }
  const carried = carriedBetween(from, to, way, late);
  if (from.part === to.part) return withArrival(carried, carriedOn(from.arrival, way));
  return withArrival(carried, { way: 'cloud', share, vapour: 1, glass: 1 - clouded, opacity: 1, weatherBorn: late });
}

/**
 * LAB (the lead's D1713 item 2, LAND's D1686 c; LAND's line): the jar's own body under its own name while the thing kept in the jar thins, where that thing stands: there at 1 less
 * the kept share (./kept.ts, `keptInJar`), its glass share with it, so neither name steps when the kept one is gone (MEASURED on 5667444e: 1.0000 and 0.6093 in one frame). Null
 * where the thing is whole (the jar comes empty), where it is gone (`chosenBetween` hands the body alone), and off the jar's side. `share`: how much of the kept thing is there.
 */
function ownBetween(from: MovedObject, to: MovedObject, way: Share, share: Share, jar: { one: MovedObject; old: boolean; cloud: boolean }): { body: MovedObject | null; kept: number; rise: number; others: number } | null {
  const late = way >= HALF;
  if (from.part === to.part || jar.old === late) return null;
  const clouded = late ? clamp01((1 - way) / HALF) : clamp01(way / HALF);
  const half = poseBetween(from.at, to.at, HALF), wide = mix(from.box[0] * from.at.scale[0], to.box[0] * to.at.scale[0], HALF), seat = jar.old ? from : to;
  const handed = handOver(1 - clouded, Math.hypot(half.position[0] - jar.one.at.position[0], half.position[2] - jar.one.at.position[2]), jar.one.box[0], wide, jar.cloud, seat.box[0] * seat.at.scale[0]);
  if (handed.cover <= 0 && !(jar.cloud && keptInJar(1 - clouded, false) > 0)) return null; // LAB (D1834): see `chosenBetween`, the same frames.
  const kept = keptInJar(1 - clouded, jar.cloud), stood = late ? HALF + handed.stands * HALF : HALF - handed.stands * HALF;
  // LAB (the lead's D1758): the jar's body of vapour rises from before the thing thins (./kept.ts, `riseInJar`).
  const rise = jar.cloud ? riseInJar(1 - clouded) : 0;
  // LAB (the vapour seat's ask of Dec 14, 2026, 10:33 AM MT, and LAND's yes): in a jar with a body of vapour the kept thing falls with that body's rise (`KEPT.cloudBy`), under a glass
  // still coming down. Every OTHER name of the jar keeps the number of a jar with none (`KEPT.iconBy`, from the glass at rest): `others`. The jar comes empty of them (D1713 item 2).
  const others = jar.cloud ? keptInJar(1 - clouded, false) : kept;
  if (others >= 1) return { body: null, kept, rise, others };
  return { body: withArrival(carriedBetween(from, to, stood, late), { way: 'cloud', share, vapour: 1, glass: (1 - clouded) * (1 - others), opacity: 1 - others, weatherBorn: late }), kept, rise, others };
}

/** The places the two ends of a move are of (the address's `place`), for what travels of the place chosen (9.4, Places to Now). */
export interface MovePlaces { from: string; to: string }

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

/** Whether the sky crosses over in this move (O27; `SKY_CROSS_MOVES`): two whole skies mixed, with no travel and no turn drawn. */
export function skyCrosses(move: string): boolean {
  return SKY_CROSS_MOVES.includes(move);
}
/** The leaving sky's part of the mix in a move whose sky crosses over: 1 on its first frame, 0 at its end, by the sky's own traveller (`swell` over the whole move). */
export function skyFromShare(state: MoveState): Share {
  const sky = state.travels.find((one) => one.name === 'sky' || one.name === 'sky-light-water');
  return 1 - (state.done ? 1 : sky?.place ?? travelPlace(state));
}

/** The part whose objects cloud over where their word changes in a move, and the word's key (the family's row icons and their code). */
// `least`: how thin the icon is where its code changes (its opacity; the family's number, Dec 12, 2026). SEEN on Desktop, cold to clear night, at the hero's own least (0.2): the vapour still stood at
// 0.45 of its whole contrast against the sea (35.7 of 79.7 levels) and the change of form was as plain a cut as before (17.6 a frame against 7 to 9 beside it); the picture is not linear in the opacity.
// So the row's icon goes far thinner than the hero, and by the square of its way so that the picture, not the number, thins evenly.
const WORD_CLOUDS = { part: 'small-icons', key: 'code', least: 0.03 } as const;

/**
 * The staging of one frame of a move. Before the move it is the old screen's staging itself; when the move is done it is the new
 * screen's, object for object. With `crossOver`, in a move whose sky crosses over the camera's heading and the air's own numbers
 * and words are the arriving end's from the first frame (the leaving end's go whole on `WorldFrame.skyFrom`); what the air says of
 * the move itself (`kindFrom`, `kindTo`, `kindShare`, and S, which never steps: M11) stays as in any move.
 */
export function stageMove(from: Staged, to: Staged, state: MoveState, crossOver: boolean = SKY_CROSSES_OVER, places: MovePlaces | null = null): StagedMove {
  if (state.done) return to;
  if (!state.running && state.share <= 0) return from;
  // Reduced motion (9.2, D53): no travel and no pose between. The frame is the new one whole, its camera at the new rest at once;
  // the runtime holds the last picture as a still and fades this one in over it (src/capture/still.ts).
  if (state.move === 'reduced-fade') return state.share <= 0 ? from : to;
  const staged = state.forward !== null && runsBack(from, to) ? goingBack(from, to, state, state.forward, places) : movedBetween(from, to, state, places);
  if (crossOver && skyCrosses(state.move)) {
    return {
      camera: { ...staged.camera, headingDeg: to.camera.headingDeg },
      air: { ...to.air, kindFrom: staged.air.kindFrom, kindTo: staged.air.kindTo, kindShare: staged.air.kindShare, timeScale: staged.air.timeScale },
      objects: staged.objects,
    };
  }
  return staged;
}

/**
 * Whether a move going back is staged as its forward move run the other way: the fall does not stop in it (a fall runs one way in
 * time only) and nothing of the side it leaves is itself still arriving from an earlier move. Else it is staged as any move, the
 * side it leaves unforming first and the side it arrives at forming after (`leaveShare`, `arriveShare`, by the travellers' words).
 */
function runsBack(from: Staged, to: Staged): boolean {
  return !fallStops(from, to) && (from.objects as MovedObject[]).every((one) => !one.arrival);
}

/** An arrival of the forward move, said of the move going back: what unforms there forms here and what forms there unforms here, with the same glass, vapour and opacity. */
function arrivalBack(arrival: ObjectArrival, share: Share): ObjectArrival {
  if (arrival.way === 'cloud') return { ...arrival, share };
  const done = 1 - arrival.share;
  // Glass that only lifts and clears (no vapour) holds no weather; else the weather starts as the glass clears (`form`).
  if (arrival.way === 'unform') return { ...arrival, way: 'form', share: done, weatherBorn: arrival.vapour > 0 && form(done * FORM_BEATS).weatherBorn };
  return { ...arrival, way: 'unform', share: done, weatherBorn: false };
}

/**
 * Going back (9.4: "The same move run the other way."): at share s the staging is the forward move's at 1 - s, object for
 * object: the same names, parts, places, boxes, values, glass and vapour, and the same camera and air. Only what the frame
 * says of the way it runs is this move's own: an arrival's word and share (what unforms on the way there forms on the way
 * back), and the air's `kindFrom`, `kindTo`, `kindShare` and S.
 */
function goingBack(from: Staged, to: Staged, state: MoveState, forward: MoveState, places: MovePlaces | null): StagedMove {
  const whole = (staged: Staged): StagedMove => ({ ...staged, objects: [...staged.objects] });
  const there: StagedMove = forward.done ? whole(from) : !forward.running && forward.share <= 0 ? whole(to) : movedBetween(to, from, forward, places ? { from: places.to, to: places.from } : null);
  const objects = (there.objects as MovedObject[]).map((one) => (one.arrival ? withArrival(one, arrivalBack(one.arrival, state.share)) : one));
  return { camera: there.camera, air: { ...there.air, kindFrom: from.air.kind, kindTo: to.air.kind, kindShare: state.place, timeScale: timeScaleAcross(from.air.kind, to.air.kind, state.place) }, objects };
}

/** The staging of one frame of a running move, from its state: what leaves, what arrives, what travels, the camera and the air between. */
function movedBetween(from: Staged, to: Staged, state: MoveState, places: MovePlaces | null): StagedMove {
  const place = travelPlace(state);
  const late = changedHands(state);
  const leaving = leaveShare(state);
  const arriving = arriveShare(state);
  const toById = new Map<string, MovedObject>(to.objects.map((object) => [object.id, object]));
  const fromIds = new Set(from.objects.map((object) => object.id));
  const objects: MovedObject[] = [];
  // LAB ONLY (the lead's D1635, Dec 14, 2026; LAND's ask under D1611): the metres each lifted glass stands up by on this frame, by the
  // glass's name, and the names handed between two screens (those travel by their own line). What a lifted jar holds is handed up
  // with its glass below (`withJars`), so every drawer that reads a box of the jar reads it where the jar is. Not a jar that keeps a thing (`held`, the lead's D1686): that
  // glass lifts alone, off what stands on the slab, and comes down over it.
  const jarUps = new Map<string, number>(), handedNames = new Set<string>();
  const upOf = (glass: MovedObject, gone: Share): Share => { jarUps.set(glass.id, glass.box[1] * glass.at.scale[1] * LIFT_HEIGHT_SHARE * gone); return gone; };
  const withJars = (all: MovedObject[]): MovedObject[] => ([...jarUps.values()].some((up) => up > 0) ? all.map((one) => {
    if (handedNames.has(one.id)) return one;
    for (const [glass, up] of jarUps) if (up > 0 && !held.has(glass) && one.id.startsWith(`${glass}.`)) return { ...one, at: { ...one.at, position: [one.at.position[0], one.at.position[1] + up, one.at.position[2]] } };
    return one;
  }) : all);
  // LAB (the lead's D1662 a; LAND's line): ONE number a jar, the kept share, handed to every object of the jar under the word `KEPT_SHARE` (./kept.ts): how much of the thing kept in
  // that jar is there this frame, 1 whole, falling to 0 as it thins; not written where nothing is kept. The jar's drawers draw their own at 1 less it.
  // LAB (the lead's D1713 item 2): the jar comes EMPTY and holds ONE body. While the kept thing is whole (the number 1) nothing of the jar's own is staged; from the frame it
  // begins to thin in the jar its own things are staged with the number, and its own body (`ownBetween`) at 1 less it. `keptNow`: by a jar's name, this frame's number.
  // LAB (the lead's D1758, over D1713 item 2 for this one thing): the jar's body of vapour (`.cloud`) is in the list from where its own number is over 0 (`riseNow`, under `RISE_SHARE`), before the thing thins.
  const keptNow = new Map<string, number>(), riseNow = new Map<string, number>(), othersNow = new Map<string, number>();
  const withKept = (all: MovedObject[]): MovedObject[] => {
    let out = all;
    for (const [jar, share] of keptNow) {
      // The fall under the body (`.fall`) alone stays in the list while the number is 1: it reads the number and draws nothing at 1, and it leaves and comes by the stage's own law.
      // `others`: the number of every name of the jar but its body of vapour (`ownBetween`); that body alone bears the kept thing's own.
      const rise = riseNow.get(jar) ?? 0, others = othersNow.get(jar) ?? share;
      if (others >= 1) out = out.filter((each) => !each.id.startsWith(`${jar}.`) || each.id === `${jar}.fall` || (rise > 0 && each.id === `${jar}.cloud`));
      if (rise > 0) out = out.map((each) => (each.id === `${jar}.cloud` ? { ...each, values: { ...each.values, [RISE_SHARE]: Math.min(1, rise) } } : each));
      out = out.map((each) => (each.id.startsWith(`${jar}.`) && !handedNames.has(each.id) ? { ...each, values: { ...each.values, [KEPT_SHARE]: Math.min(1, each.id === `${jar}.cloud` ? share : others) } } : each));
    }
    return out;
  };
  const stops = fallStops(from, to);
  const fromById = new Map<string, MovedObject>((from.objects as MovedObject[]).map((object) => [object.id, object]));
  const wayOf = (name: string): Share | null => state.travels.find((one) => one.name === name)?.place ?? null;
  // The move's own beat for the vapour between two outlines (9.3, beat 2), where it names one.
  const moves = firstNamed(state.travels, KIND_BODIES.beats);
  // The ground carried (9.4, Map to Storm; travellers.ts, `GROUND_CARRIED`): the two slabs, where the move names their traveller and
  // each end stages one. `toward` is the way to the Storm's rest, whichever way the move runs.
  const groundWay = wayOf(GROUND_CARRIED.traveller);
  const groundEnds = (() => {
    if (groundWay === null) return null;
    const there = (staged: Staged, id: string): MovedObject | undefined => (staged.objects as MovedObject[]).find((object) => object.id === id);
    const toStorm = there(from, GROUND_CARRIED.map) !== undefined;
    const map = there(toStorm ? from : to, GROUND_CARRIED.map), storm = there(toStorm ? to : from, GROUND_CARRIED.storm);
    return map && storm ? { old: toStorm ? map : storm, next: toStorm ? storm : map, storm, toward: toStorm ? groundWay : 1 - groundWay } : null;
  })();
  const grounded = (object: MovedObject): MovedObject => withArrival({
    ...object,
    values: { ...object.values, [GROUND_CARRIED.shareKey]: groundEnds!.toward, [GROUND_CARRIED.latKey]: groundEnds!.storm.values[GROUND_CARRIED.placeKeys[0]], [GROUND_CARRIED.lonKey]: groundEnds!.storm.values[GROUND_CARRIED.placeKeys[1]] },
  }, undefined);
  // What travels (9.4; travellers.ts). A pair carried: the old screen's object and the new screen's are one, by the traveller.
  const pairs = new Map<string, { next: MovedObject; way: Share }>();
  const carriedTo = new Set<string>();
  for (const pair of CARRIED) {
    const way = wayOf(pair.traveller);
    if (way === null) continue;
    for (const old of from.objects as MovedObject[]) {
      if (toById.has(old.id)) continue;
      for (const [here, there] of [[pair.one, pair.other], [pair.other, pair.one]]) {
        const number = numberIn(here, old.id);
        const next = number === null ? undefined : toById.get(idOf(there, number));
        if (next && !fromIds.has(next.id) && !carriedTo.has(next.id)) {
          pairs.set(old.id, { next, way });
          carriedTo.add(next.id);
          break;
        }
      }
    }
  }
  // A pair of makes (12.8 SP33; travellers.ts, `MAKES`): the old screen's piece and the new screen's are two makes of one thing.
  const makes = new Map<string, MovedObject>();
  const madeTo = new Set<string>();
  for (const pair of MAKES) {
    for (const old of from.objects as MovedObject[]) {
      if (toById.has(old.id) || pairs.has(old.id)) continue;
      for (const [here, there] of [[pair.one, pair.other], [pair.other, pair.one]]) {
        const piece = pieceIn(here, old.id);
        const next = piece === null ? undefined : toById.get(pieceOf(there, piece));
        if (next && !fromIds.has(next.id) && !carriedTo.has(next.id) && !madeTo.has(next.id)) {
          makes.set(old.id, next);
          madeTo.add(next.id);
          break;
        }
      }
    }
  }
  // A pair carried of the place chosen (9.4, Places to Now): the one dome of the place the other screen is of, its weather Now's sculpture.
  const chosen = new Map<string, { next: MovedObject; way: Share; jar?: { one: MovedObject; old: boolean; cloud: boolean } }>();
  // LAB (the lead's D1662 b; LAND's line in the joint cell): by a jar's name, the share of the jar's side of the way (0 at the half, 1 on the seat) by which the thing kept in
  // it is inside its width (./kept.ts, `keptInsideBy`, by the same numbers `chosenBetween` hands `handOver`). The jar stays up and clear to there (`heldOver`).
  const held = new Map<string, { by: Share; at: Share }>();
  // The number of the object of that name, on that side, whose value is the place the other side is of.
  const numberChosen = (side: readonly MovedObject[], name: string, key: string, place: string): string | null => {
    for (const object of side) {
      const number = numberIn(name, object.id);
      if (number !== null && object.values[key] === place) return number;
    }
    return null;
  };
  if (places) {
    for (const pair of CHOSEN) {
      const way = wayOf(pair.traveller);
      if (way === null) continue;
      const leaves = numberChosen(from.objects as MovedObject[], pair.holder, pair.key, places.to);
      const number = leaves ?? numberChosen(to.objects as MovedObject[], pair.holder, pair.key, places.from);
      if (number === null) continue;
      const [here, there] = leaves !== null ? [pair.one, pair.other] : [pair.other, pair.one];
      const old = fromById.get(idOf(here, number));
      const next = toById.get(idOf(there, number));
      if (!old || !next || toById.has(old.id) || fromIds.has(next.id) || pairs.has(old.id) || carriedTo.has(next.id)) continue;
      // LAB (D1556): the jar the thing is of, on which side it stands, and whether its own weather is a body of vapour (the id ending `cloud`).
      const side = leaves !== null ? fromById : toById, holder = side.get(idOf(pair.holder, number));
      chosen.set(old.id, { next, way, jar: holder ? { one: holder, old: leaves !== null, cloud: side.has(idOf(pair.holder, number) + '.cloud') } : undefined });
      if (holder && old.part !== next.part) {
        const half = poseBetween(old.at, next.at, HALF), seat = leaves !== null ? old : next;
        const away = Math.hypot(half.position[0] - holder.at.position[0], half.position[2] - holder.at.position[2]), wide = mix(old.box[0] * old.at.scale[0], next.box[0] * next.at.scale[0], HALF), seatWide = seat.box[0] * seat.at.scale[0];
        // The same in the jar's side of the move's TIME (frames are even in it): the traveller's own word turned about, by halving, 40 times.
        const by = keptInsideBy(away, holder.box[0], wide, seatWide), word = state.travels.find((one) => one.name === pair.traveller)?.word ?? 'steady';
        const eased = (x: Share): Share => (word === 'form' || word === 'unform' ? x : ease(word, x)), toward = (time: Share): Share => (leaves !== null ? 1 - eased(1 - time) : eased(time));
        let lo = HALF, hi = 1;
        if (by > 0) for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (toward(mid) < HALF + by * (1 - HALF)) lo = mid; else hi = mid; }
        let at = by > 0 ? clamp01((hi - HALF) / (1 - HALF)) : 0;
        // And up long enough that its floor is still `KEPT.clearM` over the thing's top at the frame the thing comes to its seat (the stage's law: the glass comes down over a seated thing).
        // Never so long that the way down left is under `KEPT.downLeast` of the time: the glass's step stays inside the stage's bound, and there the bound comes first.
        let low = HALF, high = 1;
        for (let i = 0; i < 40; i++) { const mid = (low + high) / 2; if (toward(mid) < HALF + KEPT.seatBy * (1 - HALF)) low = mid; else high = mid; }
        const seatedAt = clamp01((high - HALF) / (1 - HALF)), tall = holder.box[1] * holder.at.scale[1], floor = holder.at.position[1] - tall / 2;
        const least = clamp01((seat.at.position[1] + (seat.box[1] * seat.at.scale[1]) / 2 + KEPT.clearM - floor) / (tall * LIFT_HEIGHT_SHARE));
        if (heldLift(seatedAt, at) < least) { let a = at, b = seatedAt; for (let i = 0; i < 40; i++) { const mid = (a + b) / 2; if (heldLift(seatedAt, mid) < least) a = mid; else b = mid; } at = Math.max(at, Math.min(b, KEPT.downBy - KEPT.downLeast)); }
        held.set(holder.id, { by, at });
      }
      carriedTo.add(next.id);
    }
  }
  // Glass of the place chosen that lifts off what it stands on and clears away (9.4, Places to Now), and comes back the same way:
  // the traveller's way where the object is such glass, else null.
  const liftWay = (object: MovedObject, place: string | undefined): Share | null => {
    for (const thing of LIFTED) {
      if (place === undefined || numberIn(thing.id, object.id) === null || object.values[thing.key] !== place) continue;
      const way = wayOf(thing.traveller);
      if (way !== null) return way;
    }
    return null;
  };
  /**
   * LAB ONLY (D1598, D1605): whether that glass is lifted over a thing of the place chosen that travels into it from a seat so close
   * that the two boxes meet in the plan (`LIFT_OVER_CHOSEN`), so that the thing starts with the glass's wall over its own box. `inside`: the
   * side the glass and the thing in it are staged on; `outside`: the side the thing's other name is staged on.
   */
  const liftsOver = (glass: MovedObject, inside: ReadonlyMap<string, MovedObject>, outside: ReadonlyMap<string, MovedObject>): boolean => {
    for (const pair of CHOSEN) {
      const number = numberIn(pair.holder, glass.id);
      if (number === null) continue;
      const within = inside.get(idOf(pair.one, number)), without = outside.get(idOf(pair.other, number));
      if (!within || !without || !(chosen.has(within.id) || chosen.has(without.id))) continue;
      // In the plan (across and in depth): the thing's box at its far seat meets the glass's and is not inside it.
      const half = (object: MovedObject, axis: 0 | 2): number => (object.box[axis] * object.at.scale[axis]) / 2;
      const apart = (axis: 0 | 2): number => Math.abs(without.at.position[axis] - glass.at.position[axis]);
      const thing = (axis: 0 | 2): number => Math.max(half(within, axis), half(without, axis));
      const meets = (axis: 0 | 2): boolean => apart(axis) < half(glass, axis) + thing(axis), holds = (axis: 0 | 2): boolean => apart(axis) <= half(glass, axis) - thing(axis);
      if (meets(0) && meets(2) && !(holds(0) && holds(2))) return true;
    }
    return false;
  };
  /** LAB ONLY (D1605): the lift of such glass at that share of the thing's way to it: whole to the half, then what is left of the half after it, to the power named. */
  const goneOver = (toIt: Share): Share => (toIt <= HALF ? 1 : (1 - (toIt - HALF) / (1 - HALF)) ** LIFT_OVER_CHOSEN.power);
  /**
   * LAB (the lead's D1662 b and D1713 items 2 and 5; LAND's line, the stage's law above untouched): the lift of a jar that a kept thing travels into, by the share of the move's
   * TIME gone toward its rest (`liftTime`). Whole (up and clear) until the kept thing is inside the jar's width (`held`), then down and at rest before that thing begins to thin
   * (./kept.ts, `heldLift`): no wall is seen while the thing is across it, and the jar is at rest and empty but for the thing when its own things come. `law`: the stage's lift
   * there, which stands for every jar that keeps nothing.
   */
  const heldOver = (glass: MovedObject, time: Share, law: Share): Share => {
    const one = held.get(glass.id);
    return one ? heldLift(clamp01((time - HALF) / (1 - HALF)), one.at) : law;
  };
  /** The share of the move's TIME gone toward such glass's rest on its plate, by its traveller's own share (even in frames); 0 where it has none. */
  const liftTime = (object: MovedObject, place: string | undefined, lands: boolean): Share => {
    for (const thing of LIFTED) {
      if (place === undefined || numberIn(thing.id, object.id) === null || object.values[thing.key] !== place) continue;
      const one = state.travels.find((each) => each.name === thing.traveller);
      if (one) return lands ? one.share : 1 - one.share;
    }
    return 0;
  };
  /** The glass at that share of its lift: risen by that share of its own height (`LIFT_HEIGHT_SHARE`) and cleared by as much. Clear glass, no vapour: it does not cloud over. */
  const liftedBy = (object: MovedObject, gone: Share, way: 'form' | 'unform'): MovedObject => {
    const up = object.box[1] * object.at.scale[1] * LIFT_HEIGHT_SHARE * gone;
    const carried = way === 'unform' ? object.arrival : undefined;
    return withArrival({ ...object, at: { ...object.at, position: [object.at.position[0], object.at.position[1] + up, object.at.position[2]] } }, {
      way, share: way === 'unform' ? gone : 1 - gone, vapour: 0, glass: carried?.glass ?? 1, opacity: (1 - gone) * (carried?.opacity ?? 1), weatherBorn: false,
    });
  };
  // A thing of the sea: where it stands at this share of its way, between its place and the sea beneath (or beneath the thing it is said to stand under on the other screen).
  const ofTheSea = (object: MovedObject, other: ReadonlyMap<string, MovedObject>, taken: boolean): { way: Share; under: Vec3 } | null => {
    if (taken) return null;
    for (const thing of OF_THE_SEA) {
      const number = numberIn(thing.id, object.id);
      const way = number === null ? null : wayOf(thing.traveller);
      if (number === null || way === null) continue;
      const beneath = thing.beneath === null ? undefined : other.get(idOf(thing.beneath, number));
      const at = beneath ? beneath.at.position : object.at.position;
      const over = object.values[OVER_BOX_KEY];
      // A thing that rises beneath another starts a share of its own height under the sea, so every crown breaks the water at one share of the way whatever its height.
      const tall = object.box[1] * object.at.scale[1], deep = thing.beneath === null ? UNDER_SEA_M : tall * UNDER_SEA_SHARE;
      return { way, under: [at[0], -tall / 2 - deep - (typeof over === 'number' ? over : 0), at[2]] };
    }
    return null;
  };
  const posed = (object: MovedObject, position: Vec3): MovedObject => ({ ...object, at: { ...object.at, position } });
  // The cell handed on (9.4, Map to Storm; travellers.ts, `CELL_HANDED`): how far its clearing has gone where the move names it, and whether an object is that cell.
  const clears = wayOf(CELL_HANDED.traveller);
  const stormAt = clears === null ? undefined : [...(from.objects as MovedObject[]), ...(to.objects as MovedObject[])].find((object) => object.id === CELL_HANDED.slab);
  const handed = (object: MovedObject): boolean => stormAt !== undefined && object.part === CELL_HANDED.part
    && CELL_HANDED.placeKeys.every((key) => typeof object.values[key] === 'number' && object.values[key] === stormAt.values[key]);

  for (const old of from.objects as MovedObject[]) {
    // The ground carried: the leaving slab stands whole, with no arrival, until the arriving one has taken its place under it.
    if (groundEnds && old === groundEnds.old) { if (groundWay! < GROUND_CARRIED.bothTo) objects.push(grounded(old)); continue; }
    const next = toById.get(old.id);
    const far = next ? undefined : pairs.get(old.id);
    if (far) {
      // One thing with two names: whole all the way, its name the old screen's until the words change hands.
      // Where its part changes with its name, it arrives in the new part from that frame to the end, its glass whole.
      const arrives: ObjectArrival | undefined = late && old.part !== far.next.part ? { ...WHOLE, share: sinceHands(state) } : carriedOn(old.arrival, far.way);
      // LAB (the lead's D1662 d; LAND's line): where its part changes with its name it carries how far it is handed on (`HANDED_SHARE`), so no body changes whole in one frame.
      const carried = carriedBetween(old, far.next, far.way, late), fromHands = old.part !== far.next.part ? beatsFromHands(state) : null, handed = fromHands === null ? 0 : handedShare(fromHands);
      // LAB (the lead's D1794, way B for the pair; LAND's line): `HANDED.cross` beats each side of that frame BOTH names stand in the list on the one pose, the leaving
      // name's body at 1 less the arriving one's opacity (`crossShare`), so the two glasses cross and neither is swapped whole in one frame.
      // SECOND TRY (D1794, 2): at the crossing both are vapour. Each glass is clear by `clearShare`, 0 while the two cross; `handed` goes on the land's body alone.
      const cross = fromHands === null ? (late ? 1 : 0) : crossShare(fromHands), clear = fromHands === null ? 1 : clearShare(fromHands);
      if (clear < 1) {
        const worded = (one: MovedObject): MovedObject => (one.part === HANDED.sculpture ? { ...one, values: { ...one.values, [CROSSING_SHARE]: cross } } : handed <= 0 ? one : { ...one, values: { ...one.values, [HANDED_SHARE]: handed } });
        // How much of each is there: the sculpture's by its opacity, the land's body by its vapour (SEEN Dec 14, 2026: the land's body at an opacity under 1 is a flat grey
        // shape, at any glass; its own way to come is its vapour gathering). The two shares sum to 1 on every frame.
        const there = (one: MovedObject, share: number): { vapour: number; opacity: number } => (one.part === HANDED.sculpture ? { vapour: 1, opacity: share } : { vapour: share, opacity: share > 0 ? 1 : 0 });
        // The land's body stands in the list all the window through, not there (opacity 0) while its share is 0: it bears `handed` from the window's first frame, by which what
        // stands round the sculpture leaves evenly (SEEN Dec 14, 2026, iPhone Fog: with the word first borne at F174 the bank went in that one frame, a step of 9.2 against 4.6).
        const stands = (one: MovedObject, share: number): boolean => share > 0 || one.part !== HANDED.sculpture;
        const leaving = worded(carriedBetween(old, far.next, far.way, false)), arriving = worded(carriedBetween(old, far.next, far.way, true));
        if (stands(leaving, 1 - cross)) objects.push(withArrival(leaving, { way: 'cloud', share: state.share, glass: clear, ...there(leaving, 1 - cross), weatherBorn: true }));
        if (stands(arriving, cross)) objects.push(withArrival(arriving, { ...WHOLE, share: sinceHands(state), glass: clear, ...there(arriving, cross) }));
        continue;
      }
      objects.push(withArrival(carried, arrives));
      continue;
    }
    const made = next ? undefined : makes.get(old.id);
    if (made) {
      // Two makes of one thing: it clouds over and clears as one name with two things does below, the old make whole in its own
      // box until the words change hands and the new make whole in its own from then, with no frame between them empty. Its
      // glass is held at the makes' least (`MAKES_GLASS_LEAST`), so the two forms meet as bodies and not as flat vapour.
      const clouded = late ? 1 - arriving : leaving;
      objects.push(withArrival(late ? made : old, { way: 'cloud', share: state.share, vapour: 1, glass: Math.max(MAKES_GLASS_LEAST, 1 - clouded), opacity: 1, weatherBorn: true }));
      continue;
    }
    const one = next ? undefined : chosen.get(old.id);
    if (one) {
      // One thing with two names, of the place chosen: handed on every frame of the move.
      objects.push(chosenBetween(old, one.next, one.way, state.share, one.jar));
      handedNames.add(old.id).add(one.next.id);
      const own = one.jar ? ownBetween(old, one.next, one.way, state.share, one.jar) : null;
      if (own) { keptNow.set(one.jar!.one.id, own.kept); riseNow.set(one.jar!.one.id, own.rise); othersNow.set(one.jar!.one.id, own.others); if (own.body) objects.push(own.body); }
      continue;
    }
    const lifts = next ? null : liftWay(old, places?.to);
    if (lifts !== null) {
      // LAB ONLY (D1605): over the thing that leaves it the glass is up and clear by the half (`liftsOver`); else the lift as it was.
      const gone = upOf(old, heldOver(old, liftTime(old, places?.to, false), liftsOver(old, fromById, toById) ? goneOver(1 - lifts) : lifts));
      if (lifts < 1) objects.push(liftedBy(old, gone, 'unform'));
      continue;
    }
    const sinks = next ? null : ofTheSea(old, toById, false);
    if (sinks) {
      if (sinks.way < 1) objects.push(withArrival(posed(old, mixVec(old.at.position, sinks.under, sinks.way)), carriedOn(old.arrival, sinks.way)));
      continue;
    }
    if (next) {
      // One object through the move.
      if (stops && old.part === next.part && fallsIn(old) && fallsIn(next)) objects.push(withArrival(fallBetween(old, next, state), carriedOn(old.arrival, place)));
      else if (sameStaging(old, next)) objects.push(withArrival(next, carriedOn(old.arrival, place)));
      else if (old.part !== next.part) {
        // One name, two different things: the old one clouds over and the new one clears, with no frame between them empty.
        const clouded = late ? 1 - arriving : leaving, glass = 1 - clouded;
        if (moves && KIND_BODIES.stays.some(([was, will]) => was === old.part && will === next.part)) {
          // One form under two parts' names (`KIND_BODIES.stays`; 9.3, "the glass stays"): whole glass on its way from the old seat to the new through the vapour's own beat.
          objects.push(withArrival(objectBetween(old, next, moves.place, late), carriedOn(old.arrival, moves.place)));
          continue;
        }
        if (moves && KIND_BODIES.pairs.some(([was, will]) => was === old.part && will === next.part)) {
          // Through the vapour's own beat BOTH bodies of a seen pair stand in the one travelling box (`KIND_BODIES`): the old one's share runs down from the
          // beat's start and the new one's rises to its rest, so no frame swaps the whole hero. No frame is without the name: the old body
          // keeps it while it stands and the words have not changed hands (or the new one does not stand yet); from then it is the new one's.
          const way = moves.place, was = Math.max(0, 1 - moves.share / KIND_BODIES.wasGone), will = Math.min(1, moves.share / KIND_BODIES.willRest);
          const wasStands = way < 1 && was > 0, willStands = way > 0, wasNamed = wasStands && !(late && willStands);
          if (wasStands) objects.push(withArrival({ ...objectBetween(old, next, way, false), id: wasNamed ? old.id : `${old.id}${KIND_BODIES.was}` }, { way: 'cloud', share: state.share, vapour: was, glass: late ? 0 : glass, opacity: 1, weatherBorn: true }));
          if (willStands) objects.push(withArrival({ ...objectBetween(old, next, way, true), id: wasNamed ? `${next.id}${KIND_BODIES.will}` : next.id }, { way: 'cloud', share: state.share, vapour: will, glass: late ? glass : 0, opacity: 1, weatherBorn: true }));
          continue;
        }
        if (moves) {
          // EVERY OTHER change of part under one name, a first form (the world's builder, Dec 11, 2026, on the lead's order of 2:25 PM MT: on main the
          // old body held whole through the vapour's beat and the whole hero was swapped in one frame at the half; MEASURED on f271c298, rainbow to
          // sunny). Through the vapour's own beat the two bodies take turns, EACH IN ITS OWN BOX at its own rest (no travelling box: a sun in a
          // cloud's box stood larger than its rest and shrank): the old one, all vapour by then, thins to its least (`KIND_BODIES.least`, its opacity) over the beat's first half and the new one
          // gathers from that least over its second, so no frame swaps a whole body for another and no frame is empty. NOT YET the kit's one vapour
          // moving between two outlines: at the beat's middle one thin body is changed for the other. The two do not stand together because the arriving one was not seen while the
          // leaving one stood (MEASURED the same day; cause UNKNOWN).
          // THE THINNING SPREAD over three beats (the same day, the lead's order of 3:12 PM MT: at 0.25-beat steps the two half-beat fades still read as
          // pops, the largest 0.061): the old body thins to `KIND_BODIES.thin` of itself while its glass clouds over and from there to its least in its
          // turn; the new one gathers from the least to `thin` in its turn and is whole when its glass has cleared.
          const turn = KIND_BODIES.turn, thin = KIND_BODIES.thin, low = KIND_BODIES.least / thin, leaves = moves.share < turn;
          const opacity = leaves ? (1 - (1 - thin) * leaving) * (1 - (1 - low) * (moves.share / turn)) : (thin + (1 - thin) * arriving) * (low + (1 - low) * ((moves.share - turn) / (1 - turn)));
          objects.push(withArrival(leaves ? old : next, { way: 'cloud', share: state.share, vapour: 1, glass: leaves === late ? 0 : glass, opacity, weatherBorn: true }));
          continue;
        }
        objects.push(withArrival(objectBetween(old, next, place, late), { way: 'cloud', share: state.share, vapour: 1, glass, opacity: 1, weatherBorn: true }));
      } else if (!old.arrival && old.part === WORD_CLOUDS.part && typeof old.values[WORD_CLOUDS.key] === 'string' && typeof next.values[WORD_CLOUDS.key] === 'string' && old.values[WORD_CLOUDS.key] !== next.values[WORD_CLOUDS.key]) {
        // The family's line (Dec 11, 2026; the lead's order of 3:10 PM MT): one icon whose code changes (the row's TODAY in a change of kind, any day in a change of place) clouds over, changes its
        // code under whole vapour where the move's words change hands, and clears, as two parts under one name do above. Before, the new icon stood whole on clear glass in that one frame.
        // THE CODE CHANGES ON A THIN BODY (the family's line, Dec 12, 2026; the lead's queue of Dec 11, 3:03 PM MT, 1: "every move in your rows that still cuts in one frame"). MEASURED on Desktop, cold to
        // clear night: the old icon stood as whole vapour through the vapour's own beat and was changed for the new one, whole vapour too, in the one frame of the beat's end. As the hero's bodies do
        // above (`KIND_BODIES.turn`): through the vapour's own beat the old icon thins to its own least (`WORD_CLOUDS.least`) over the beat's first part, the code changes there, and the new one gathers from that least
        // over the rest; where the move names no such beat the icon thins as its glass clouds over and gathers as it clears, and the code changes where the words do.
        const turned = moves ? moves.share >= KIND_BODIES.turn : late, low = WORD_CLOUDS.least;
        // How far the icon is from the change, 1 to 0 to 1: whole at the beat's two ends.
        const off = moves ? (turned ? (moves.share - KIND_BODIES.turn) / (1 - KIND_BODIES.turn) : 1 - moves.share / KIND_BODIES.turn) : late ? arriving : 1 - leaving;
        const opacity = low + (1 - low) * off * off;
        objects.push(withArrival(objectBetween(old, next, place, turned), { way: 'cloud', share: state.share, vapour: 1, glass: turned === late ? 1 - (late ? 1 - arriving : leaving) : 0, opacity, weatherBorn: true }));
      } else objects.push(withArrival(objectBetween(old, next, place, late), carriedOn(old.arrival, place)));
      continue;
    }
    if (stops && fallsIn(old)) {
      // A fall only the old weather holds, in a move that stops it (9.1, M11): it falls whole while its weather is born and is gone
      // once the stage holds it no more (the stage keeps what is in the air, under this id, while its hold runs: the branch above).
      // It never leaves as vapour: a fall is no glass.
      if (state.oldWeatherBorn) objects.push(withArrival(old, carriedOn(old.arrival, place)));
      continue;
    }
    if (handed(old)) {
      // The cell handed on, leaving: its glass clouds over with the rest's and its vapour stands until it clears into the tower.
      if (clears! < 1) objects.push(withArrival(old, { way: 'unform', share: leaving, vapour: (1 - clears!) * (old.arrival?.vapour ?? 1), glass: unform(leaving * FORM_BEATS).glass * (old.arrival?.glass ?? 1), opacity: old.arrival?.opacity ?? 1, weatherBorn: false }));
      continue;
    }
    // LAB (the ring's entrance): an object whose staging brings its own arrival for this move is handed on as staged, on its own clock.
    if (old.arrival?.own) { objects.push(old); continue; }
    if (leaving >= 1) continue;
    const glass = unform(leaving * FORM_BEATS);
    const carried = old.arrival;
    objects.push(withArrival(old, {
      way: 'unform', share: leaving, vapour: glass.vapour * (carried?.vapour ?? 1), glass: glass.glass * (carried?.glass ?? 1), opacity: carried?.opacity ?? 1, weatherBorn: false,
    }));
  }
  for (const next of to.objects as MovedObject[]) {
    if (fromIds.has(next.id) || carriedTo.has(next.id) || madeTo.has(next.id)) continue;
    if (groundEnds && next === groundEnds.next) { if (groundWay! > GROUND_CARRIED.bothFrom) objects.push(grounded(next)); continue; }
    const lands = liftWay(next, places?.from);
    if (lands !== null) {
      // LAB ONLY (D1605): over the thing that travels into it the glass comes down in the half after the thing changes hands (`liftsOver`); else the lift as it was.
      const gone = upOf(next, heldOver(next, liftTime(next, places?.from, true), liftsOver(next, toById, fromById) ? goneOver(lands) : 1 - lands));
      if (lands > 0) objects.push(liftedBy(next, gone, 'form'));
      continue;
    }
    const rises = ofTheSea(next, fromById, false);
    if (rises) {
      if (rises.way > 0) objects.push(withArrival(posed(next, mixVec(rises.under, next.at.position, rises.way)), undefined));
      continue;
    }
    if (stops && fallsIn(next)) {
      // A fall only the new weather holds: there from the beat the new weather starts, with no arrival; it fills by its own births.
      if (state.newWeatherBorn) objects.push(withArrival(next, undefined));
      continue;
    }
    if (handed(next)) {
      // The cell handed on, arriving: its vapour gathers as the tower's thins, and its glass clears with the rest's.
      if (clears! > 0) objects.push(withArrival(next, { way: 'form', share: arriving, vapour: clears!, glass: form(arriving * FORM_BEATS).glass, opacity: next.arrival?.opacity ?? 1, weatherBorn: false }));
      continue;
    }
    if (next.arrival?.own) { objects.push(next); continue; }
    if (arriving <= 0) continue;
    const glass = form(arriving * FORM_BEATS);
    objects.push(withArrival(next, { way: 'form', share: arriving, vapour: glass.vapour, glass: glass.glass, opacity: next.arrival?.opacity ?? 1, weatherBorn: glass.weatherBorn }));
  }
  return { camera: cameraBetween(from.camera, to.camera, place), air: airBetween(from.air, to.air, state, late), objects: withKept(withJars(objects)) };
}
