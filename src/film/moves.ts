// The moves of the app inside the film, for the entry the motion builder is
// making (`window.drawn.setMove(move, worldTime, motionTime)`): for a film
// frame, the two addresses of the move it stands in, the bar the move starts
// on and, for a size step, the beats to the next cue. Pure: frame in, move out.
//
// Two kinds, both read from the cut list's cues and the shots' addresses:
//   a size step runs from one cue to the next one (the widening, the narrowing);
//   any other move starts on a cue that is not a cut (a kind change on the desk).
// A cue the cut list marks `cut` is a cut: no move, the address jumps.

import { CUTLIST, shotAt, type FilmCue } from './timeline';
import { shotState } from './shots';

export interface FilmMove {
  /** The address the move leaves, as `setAddress` takes it. */
  from: string;
  /** The address the move arrives at. */
  to: string;
  /** The cue the move starts on. */
  cue: string;
  startedAtFrame: number;
  /** The bar the move starts on, as motion bars (see `motionBars`). */
  startedAtBars: number;
  /** For a size step: the beats between its two cues, never under 2. Null: the length the motion table writes. */
  lengthBeats: number | null;
  /** Beats from the move's cue to the next cue of the film; null where the music has no bar to count. */
  beatsToNextCue: number | null;
  what: 'size' | 'address';
  /**
   * A size step is handed to the app as a fitted move (the stage's seam of Dec 11, 2026, D537's second form:
   * `setMove`'s `fit`): where the ring arrives or leaves, the app makes the move in `lengthBeats`, its parts set for
   * that length, and not in its live 6 beats. Only the film's page says the word. False on every other move.
   */
  fit: boolean;
}

const cues: readonly FilmCue[] = [...CUTLIST.cues].sort((a, b) => a.frame - b.frame);
const BAR_FRAMES = CUTLIST.tail.from_frame / CUTLIST.totals.bars;

/**
 * Bars gone since frame 0 of the body, counted from 0, read bar by bar from the
 * cut list's own bar map; in the ring-out the count runs on at the mean bar length.
 */
export function motionBars(frame: number): number {
  if (frame >= CUTLIST.tail.from_frame) return CUTLIST.totals.bars + (frame - CUTLIST.tail.from_frame) / BAR_FRAMES;
  const row = CUTLIST.bars.find((b) => frame >= b.frame && frame < b.to_frame);
  if (!row) throw new Error(`No bar of cut/CUTLIST.json holds frame ${frame}.`);
  return row.bar - 1 + (frame - row.frame) / row.frames;
}

const beatsOf = (c: FilmCue): number | null => (c.bar == null || c.beat == null ? null : (c.bar - 1) * 4 + (c.beat - 1));

function beatsBetween(a: FilmCue, b: FilmCue | undefined): number | null {
  if (!b) return null;
  const from = beatsOf(a);
  const to = beatsOf(b);
  return from == null || to == null ? null : to - from;
}

function withoutSize(address: string): string {
  const [route, query = ''] = address.split('?');
  return `${route}?${query.split('&').filter((pair) => pair !== '' && !pair.startsWith('size=')).join('&')}`;
}

const onlySizeDiffers = (a: string, b: string) => a !== b && withoutSize(a) === withoutSize(b);

function withoutStep(address: string): string {
  const [route, query = ''] = address.split('?');
  return `${route}?${query.split('&').filter((pair) => pair !== '' && !pair.startsWith('step=')).join('&')}`;
}

/** True where two addresses are one screen at two steps of the Map's hours (or at none and at one). */
const onlyStepDiffers = (a: string, b: string) => a !== b && withoutStep(a) === withoutStep(b);

/**
 * A step of the Map's hours (the shot `tour:map` steps once a beat from `tour:play`, on a cue or between two): the
 * move from the step before, started on the step's own first frame and one beat long, the gap to the next step, so
 * the steps of the hours follow one another with no hold and no cut. Null where the address has stood since its
 * shot began, or changed by more than its step. The app's table says what such a move is; where it has none, the
 * step cuts.
 */
function stepMoveSince(frame: number): FilmMove | null {
  const address = shotState(frame).address;
  if (!address || !/[?&]step=/.test(address)) return null;
  const floor = shotAt(frame).from_frame;
  let since = frame;
  while (since > floor && shotState(since - 1).address === address) since -= 1;
  if (since <= floor) return null;
  const from = shotState(since - 1).address;
  if (!from || !onlyStepDiffers(from, address)) return null;
  let i = 0;
  for (let k = 0; k < cues.length; k += 1) if (cues[k].frame <= since) i = k;
  return { from, to: address, cue: cues[i].id, startedAtFrame: since, startedAtBars: motionBars(since), lengthBeats: STEP_BEATS, beatsToNextCue: beatsBetween(cues[i], cues[i + 1]), what: 'address', fit: false };
}

/** Beats a step of the Map's hours takes in the film: the beat between two steps. */
export const STEP_BEATS = 1;

/** The move film frame `frame` stands in or last finished, or null where the app was last cut to (or is not on the page). */
export function moveAt(frame: number): FilmMove | null {
  let i = -1;
  for (let k = 0; k < cues.length; k += 1) if (cues[k].frame <= frame) i = k;
  if (i < 0) return null;
  const here = cues[i];
  const next = cues[i + 1];
  const step = stepMoveSince(frame);
  if (step) return step;
  if (next && !next.cut) {
    const from = shotState(here.frame).address;
    const to = shotState(next.frame).address;
    if (from && to && onlySizeDiffers(from, to)) {
      const beats = beatsBetween(here, next);
      return { from, to, cue: here.id, startedAtFrame: here.frame, startedAtBars: motionBars(here.frame), lengthBeats: beats == null ? null : Math.max(2, beats), beatsToNextCue: beats, what: 'size', fit: beats != null };
    }
  }
  for (let j = i; j >= 0; j -= 1) {
    const c = cues[j];
    if (c.frame === 0) return null;
    const from = shotState(c.frame - 1).address;
    const to = shotState(c.frame).address;
    if (from === to) continue;
    if (c.cut || !from || !to || onlySizeDiffers(from, to)) return null;
    return { from, to, cue: c.id, startedAtFrame: c.frame, startedAtBars: motionBars(c.frame), lengthBeats: null, beatsToNextCue: beatsBetween(c, cues[j + 1]), what: 'address', fit: false };
  }
  return null;
}

/**
 * The motion bars a move is over at, where the film itself wrote its length: `startedAtBars + lengthBeats / 4`.
 * Null where the motion table writes the length; the app then says when the move has ended (`info().move`).
 */
export function moveEndBars(move: Pick<FilmMove, 'startedAtBars' | 'lengthBeats'>): number | null {
  return move.lengthBeats === null ? null : move.startedAtBars + move.lengthBeats / 4;
}

/**
 * The start to hand the app so that a move the app makes `appBeats` long is over where the film's is, `lengthBeats`
 * after `startedAtBars`: at the film's start the app's move is at its start, at the film's end at its end, and between
 * the two it runs at the pace of the two lengths. Where the app's move is no longer than the film's, the start itself.
 * (Dec 11, 2026, MEASURED in Preview 08: the app's move from iPad to desktop is 6 beats since the ring leaves in it,
 * the cues give it 2, so the pane stood at iPad size for the 2 beats and jumped to desktop on the drop, frame 2194.)
 */
export function pacedStart(startedAtBars: number, lengthBeats: number, bars: number, appBeats: number): number {
  if (!(appBeats > lengthBeats) || lengthBeats <= 0) return startedAtBars;
  return bars - (bars - startedAtBars) * (appBeats / lengthBeats);
}

/** The beats of the app's own move, read from the share it says one beat in (`info().move.share`), to a thousandth. Null when it says none. */
export function beatsFromShare(shareOneBeatIn: number | null | undefined): number | null {
  if (shareOneBeatIn == null || !(shareOneBeatIn > 0)) return null;
  return Math.round(1000 / shareOneBeatIn) / 1000;
}
