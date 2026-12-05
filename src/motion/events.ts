// 2b. Events in the runtime (kit/spec/MOTION.md, M6; 2.1 Natural schedule;
// 3.0; 9.2 Laws for every move; the ruling after 9.7 for `bow.shoot`).
// One pure function gives the events running at a motion time: the kind's
// natural schedule, held off by the moves it is told of, or the film's cues
// in its place; and `bow.shoot` as part of a move that brings `rainbow`.

import type { MotionBars } from '../core/time';
import { barsOfBeats, cuedEventsAt, eventSchedule, eventsAt, type EventCue, type EventLine, type EventName, type EventState, type Share } from './clock';
import { bowLaunchBeat, type MoveSpec } from './moves';
import {
  BOW_FADE_BEATS, DRIP_BEATS, GUST_BEATS, MOVE_MEMORY_BARS, RAINBOW_DRIPS, RAINBOW_GUSTS, RAINBOW_SUNBREAKS, REDUCED_COUNT_SHARE, REDUCED_STRENGTH, SUNBREAK_BEATS,
} from './settings';

/**
 * The event lines of a kind's showcase, from its block in section 3. Only
 * the blocks written out here fire: a kind with no line has no natural
 * events yet (its cues still fire).
 */
export const KIND_EVENT_LINES: Readonly<Record<string, readonly EventLine[]>> = {
  rainbow: [
    { name: 'gust', timesPerSchedule: RAINBOW_GUSTS, lengthBeats: GUST_BEATS },
    { name: 'drip', timesPerSchedule: RAINBOW_DRIPS, lengthBeats: DRIP_BEATS },
    { name: 'sunbreak', timesPerSchedule: RAINBOW_SUNBREAKS, lengthBeats: SUNBREAK_BEATS },
  ],
};

/** A move the events are told of: its span, its spec and the kinds at its two ends. */
export interface EventMove { startBars: MotionBars; endBars: MotionBars; spec: MoveSpec; fromKind: string | null; toKind: string | null; reduced: boolean }
/** One event running in a frame. */
export interface RunningEvent extends EventState {
  /** 1, or less where reduced motion asks for less (`sunbreak` at half strength). */
  strength: number;
  /** Where it comes from: the natural schedule, a cue of the film, or a move. */
  by: 'schedule' | 'cue' | 'move';
  /** `bow.shoot` under reduced motion is a fade where the bow stands, with no run and no head. */
  fade: boolean;
}
export interface EventsInput {
  seed: number;
  /** The kind in view. */
  kind: string | null;
  motionBars: MotionBars;
  /** The moves running or lately ended. */
  moves: readonly EventMove[];
  /** The film's cues. Not null: the natural schedule is held off and only these fire (M6). */
  cues: readonly EventCue[] | null;
  reducedMotion: boolean;
}

/** The lines of a kind as reduced motion leaves them: no `gust`, half the count of the rest but `sunbreak`, which stays. */
export function linesFor(kind: string | null, reducedMotion: boolean): readonly EventLine[] {
  const lines = kind === null ? [] : KIND_EVENT_LINES[kind] ?? [];
  if (!reducedMotion) return lines;
  return lines
    .filter((line) => line.name !== 'gust')
    .map((line) => (line.name === 'sunbreak' ? line : { ...line, timesPerSchedule: Math.floor(line.timesPerSchedule * REDUCED_COUNT_SHARE) }));
}
const strengthOf = (name: EventName, reducedMotion: boolean): number => (reducedMotion && name === 'sunbreak' ? REDUCED_STRENGTH : 1);

/**
 * `bow.shoot` in a move that brings `rainbow`: it launches so that it lands
 * on the move's last beat (2 beats before the end of a move of 4 beats or
 * more, on the last beat of a shorter one). Under reduced motion it is a
 * fade of 2 beats that starts when the move's own fade ends. Null: the move
 * brings no bow, or the bow is not on its way at this time.
 */
export function bowShootAt(move: EventMove, motionBars: MotionBars): RunningEvent | null {
  if (move.toKind !== 'rainbow' || move.fromKind === 'rainbow') return null;
  const lengthBeats = move.reduced ? BOW_FADE_BEATS : move.spec.lengthBeats - bowLaunchBeat(move.spec);
  const startBars = move.reduced ? move.endBars : move.endBars - barsOfBeats(lengthBeats);
  const share: Share = (motionBars - startBars) / barsOfBeats(lengthBeats);
  if (share < 0 || share >= 1) return null;
  return { name: 'bow.shoot', share, startBars, strength: 1, by: 'move', fade: move.reduced };
}

/** The moves the events still need at `motionBars`: those begun, and ended less than one schedule ago. */
export function movesRemembered(moves: readonly EventMove[], motionBars: MotionBars): EventMove[] {
  return moves.filter((one) => one.endBars + MOVE_MEMORY_BARS > motionBars && one.startBars <= motionBars);
}

/** The events running at one motion time, in the order: the schedule or the cues, then the bow. */
export function eventsOfFrame(input: EventsInput): RunningEvent[] {
  const running: RunningEvent[] = [];
  if (input.cues !== null) {
    for (const one of cuedEventsAt(input.cues, input.motionBars)) running.push({ ...one, strength: strengthOf(one.name, input.reducedMotion), by: 'cue', fade: false });
  } else if (input.kind !== null) {
    const lines = linesFor(input.kind, input.reducedMotion);
    if (lines.length > 0) {
      const schedule = eventSchedule(input.seed, `showcase:${input.kind}`, lines);
      for (const one of eventsAt(schedule, input.motionBars, input.moves)) running.push({ ...one, strength: strengthOf(one.name, input.reducedMotion), by: 'schedule', fade: false });
    }
  }
  for (const move of input.moves) {
    const bow = bowShootAt(move, input.motionBars);
    if (bow) running.push(bow);
  }
  return running;
}
