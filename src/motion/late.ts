// Values that come late (kit/PROGRESS.md O20, ruling D222): on a live page a state may be asked for before its
// values are on hand. The move to it never waits. What lands late must not step in inside one frame: it is taken
// up on the next beat of the page's clock and arrives as a move gives it, the numbers crossing over in 1 beat and
// the objects by `form` (kit/spec/MOTION.md, 9.1 and 9.3). In capture nothing is late: the runtime never asks here.
// Pure: every function is of what it is handed.

import type { MotionBars } from '../core/time';
import { barsOfBeats, beatsOfBars, clamp01, type Beats, type Share } from './clock';
import type { Staged } from '../scenes/contract';
import { MOVES, NEAR_A_BEAT, moveState, reducedMove, type MoveSpec, type MoveState, type Traveller } from './moves';
import { LATE_NUMBERS_BEATS, LATE_OBJECTS_BEATS } from './settings';
import { changedHands, sameStaging, stageMove, type MovedObject, type StagedMove } from './stageMove';

/** One state's values as the page's clock has met them: missing still (`takenAtBars` null), or taken up on that bar. */
export interface Late { takenAtBars: MotionBars | null }

/** The whole beat at or next after `bars`. */
export function nextBeat(bars: MotionBars): MotionBars {
  return barsOfBeats(Math.ceil(beatsOfBars(bars) - NEAR_A_BEAT));
}

/**
 * What is known of a state's values after one more frame. Never missing: undefined, the values are simply the
 * state's. Missing: an entry with no bar. On hand after having been missing: the bar they are taken up on, the next
 * beat, set once and kept.
 */
export function lateMet(entry: Late | undefined, onHand: boolean, nowBars: MotionBars): Late | undefined {
  if (!onHand) return { takenAtBars: null };
  if (entry === undefined) return undefined;
  return entry.takenAtBars === null ? { takenAtBars: nextBeat(nowBars) } : entry;
}

const t = (name: string, word: Traveller['word'], fromBeat: Beats, toBeat: Beats): Traveller => ({ name, word, fromBeat, toBeat });
/** The two travellers of an object both stagings hold whose word changes: it clouds over in the numbers' beat and clears in the rest. */
const CLOUDS_OVER = 'word-clouds-over';
const CLEARS = 'word-clears';
/**
 * The move late values arrive by. Where they bring another kind of weather it is the kind's own move (9.3, Kind to
 * kind). Otherwise what only the valued state holds arrives by `form` and what only the state without values held
 * leaves by `unform`, over the two beats `form` takes (9.1); the weather stays and never stops; a word changes hands
 * at the end of the numbers' beat, under the cloud of the thing that carries it. Under reduced motion it is the fade.
 * Its place in the kit: kit/PROGRESS.md, O20 (D222); kit/spec/MOTION.md, 9.1.
 */
export function lateMove(kindWithout: string | null, kindWith: string | null, reducedMotion = false): MoveSpec {
  const move: MoveSpec = kindWithout !== kindWith
    ? { ...MOVES['kind-to-kind'], from: kindWithout ?? 'none', to: kindWith ?? 'none' }
    : {
      name: 'place-to-place', from: 'no values', to: 'values', lengthBeats: LATE_OBJECTS_BEATS, word: 'settle', cameraMoves: false,
      travels: [
        t('old-rest', 'unform', 0, LATE_OBJECTS_BEATS), t('new-rest', 'form', 0, LATE_OBJECTS_BEATS), t('numbers', 'steady', 0, LATE_NUMBERS_BEATS),
        t(CLOUDS_OVER, 'swell', 0, LATE_NUMBERS_BEATS), t(CLEARS, 'swell', LATE_NUMBERS_BEATS, LATE_OBJECTS_BEATS),
      ],
      oldWeatherEndsBeat: null, newWeatherStartsBeat: null, // kit/PROGRESS.md, O20 (D222); kit/spec/MOTION.md, 9.1
    };
  return reducedMotion ? reducedMove(move) : move;
}

/** Whether two stagings of one object differ in something that cannot ease: a word, or a value one of them does not have. */
function wordChanges(a: MovedObject, b: MovedObject): boolean {
  for (const key of new Set([...Object.keys(a.values), ...Object.keys(b.values)])) {
    const x = a.values[key];
    const y = b.values[key];
    if (typeof x === 'number' && typeof y === 'number') continue;
    if (Array.isArray(x) && Array.isArray(y) && x.length === y.length) continue;
    if (x !== y) return true;
  }
  return false;
}

/**
 * The staging of one frame while late values arrive: the two stagings of the one state, without its values and with
 * them, folded as a move folds two states (src/motion/stageMove.ts). One thing more than a move does: an object both
 * hold, of one part, whose word changes (an icon's code) clouds over, changes hands under the cloud and clears, so
 * that no word steps in on clear glass.
 */
export function lateStaged(without: Staged, withValues: Staged, state: MoveState): StagedMove {
  const folded = stageMove(without, withValues, state);
  const cloudsOver = state.travels.find((one) => one.name === CLOUDS_OVER);
  const clears = state.travels.find((one) => one.name === CLEARS);
  if (!state.running || !cloudsOver || !clears) return folded;
  const before = new Map<string, MovedObject>(without.objects.map((object) => [object.id, object]));
  const after = new Map<string, MovedObject>(withValues.objects.map((object) => [object.id, object]));
  const clouded = changedHands(state) ? 1 - clears.place : cloudsOver.place;
  return {
    ...folded,
    objects: folded.objects.map((object) => {
      const a = before.get(object.id);
      const b = after.get(object.id);
      if (!a || !b || a.part !== b.part || object.arrival || sameStaging(a, b) || !wordChanges(a, b)) return object;
      return { ...object, arrival: { way: 'cloud', share: state.share, vapour: 1, glass: 1 - clouded, opacity: 1, weatherBorn: true } };
    }),
  };
}

/** Where the arrival of late values stands; null while they are missing or their beat has not come. */
export function lateState(entry: Late | undefined, kindWithout: string | null, kindWith: string | null, nowBars: MotionBars, reducedMotion = false): MoveState | null {
  if (!entry || entry.takenAtBars === null || nowBars < entry.takenAtBars) return null;
  return moveState(lateMove(kindWithout, kindWith, reducedMotion), entry.takenAtBars, nowBars);
}

/** For the interface's numbers: whether the state's values are shown yet, and how far the new numbers have crossed over the old (1 beat from the bar they were taken up on). */
export interface LateNumbers { late: boolean; taken: boolean; takenAtBars: MotionBars | null; share: Share }
export function lateNumbers(entry: Late | undefined, nowBars: MotionBars): LateNumbers {
  if (entry === undefined) return { late: false, taken: true, takenAtBars: null, share: 1 };
  if (entry.takenAtBars === null || nowBars < entry.takenAtBars) return { late: true, taken: false, takenAtBars: entry.takenAtBars, share: 0 };
  return { late: true, taken: true, takenAtBars: entry.takenAtBars, share: clamp01(beatsOfBars(nowBars - entry.takenAtBars) / LATE_NUMBERS_BEATS) };
}
