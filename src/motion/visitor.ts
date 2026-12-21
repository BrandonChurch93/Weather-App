// Interactive navigation only. The caller supplies monotonic elapsed milliseconds,
// never frame counts, as well as the independent, possibly throttled ambient clock.
import type { MotionBars } from '../core/time';
import { barsOfBeats, clamp01, liveMotionBars } from './clock';
import { mapStepAlone, moveBetween, moverAt, moverSettle, sameShown, type Leg, type Mover, type Shown } from './mover';
import { type MoveSpec } from './moves';
import { SIZE_RING } from './settings';

export const VISITOR_MS = {
  tab: 240, hour: 300, routine: 420, complex: 740,
  // The authored six beats are room (2), clockwise glass (2), seats (2).
  // Both the 3D bodies and the DOM labels already consume this same score.
  room: 420, ring: 840,
} as const;

export function visitorDurationMs(move: MoveSpec): number {
  if (move.name === 'size-to-size' && move.lengthBeats === SIZE_RING.beats) return VISITOR_MS.room + VISITOR_MS.ring;
  if (move.name === 'hour-to-hour') return VISITOR_MS.hour;
  if (move.name === 'tab-to-tab') return VISITOR_MS.tab;
  if (move.name === 'kind-to-kind' || move.name === 'place-to-place'
    || (move.name === 'screen-to-screen' && [move.from, move.to].some(route => ['map', 'storm', 'week', 'tonight'].includes(route)))) {
    return VISITOR_MS.complex;
  }
  return VISITOR_MS.routine;
}

interface VisitorTick { elapsedMs: number; first?: boolean; underFinger?: boolean }

/** One visible handoff, never an animation queue. An input replaces the target
 * before sampling time: a slow or hidden frame cannot promote an unseen screen.
 * Dragging and reduced motion go straight to the requested state. */
export function followVisitor(mover: Mover, next: Shown, nowBars: MotionBars, tick: VisitorTick): Mover {
  const { elapsedMs, first, underFinger } = tick;
  if (first || mover.reducedMotion || underFinger) return moverAt(next, mover.reducedMotion);
  const last = mover.legs[0];
  const timing = last?.visitor;
  let from = mover.shown;
  let share = 0;
  let turned: MoveSpec | undefined;
  if (last && timing) {
    if (sameShown(last.to, next) || !moveBetween(last.to, next)) {
      // Query text, map camera and other non-moving edits update in place.
      const progress = Math.max(timing.share, clamp01((elapsedMs - timing.startMs) / timing.durationMs));
      if (progress < 1) {
        return { ...mover, legs: [{ ...last, to: next, visitor: { ...timing, share: progress } }] };
      }
      // Keep the most recent weather tail on ambient time after the handoff.
      if (!last.turned && (last.from.address.kind !== next.address.kind || last.from.address.place !== next.address.place)) {
        const landed: Leg = { from: last.from, to: next, move: last.move, film: true,
          startedAtBars: nowBars - barsOfBeats(last.move.lengthBeats) };
        return { ...moverAt(next), landed: [landed] };
      }
      return moverAt(next);
    }
    if (sameShown(last.from, next)) {
      // Mirror the last presented frame, including traveller poses, not the
      // nominal position the interrupted move might have reached by now.
      from = last.to;
      share = 1 - timing.share;
      if (share >= 1) return moverAt(next);
      if (!last.turned && last.move.name !== 'size-to-size') turned = last.move;
    } else {
      // A third destination inherits the visible side's departure phase, not
      // the previous target. A resize clock cannot be reused as a route clock.
      const handed = timing.share >= 0.5 || mapStepAlone(last.from.address, last.to.address);
      from = handed ? last.to : last.from;
      if (last.move.name === 'screen-to-screen' && from.address.route !== next.address.route) {
        share = Math.min(timing.share, 1 - timing.share);
      }
    }
  } else if (sameShown(from, next)) {
    return mover.landed ? moverSettle(mover, nowBars) : mover;
  }
  const move = moveBetween(from, next);
  if (!move) return moverAt(next);
  const durationMs = visitorDurationMs(move);
  const leg: Leg = {
    from, to: next, move, film: false, startedAtBars: nowBars - liveMotionBars(share * durationMs / 1000),
    visitor: { startMs: elapsedMs - share * durationMs, share, durationMs },
    ...(turned ? { turned } : {}),
  };
  return { ...moverAt(from), legs: [leg] };
}
