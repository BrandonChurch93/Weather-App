// The moves of the app inside the film, for the entry the motion builder is
// making (`window.drawn.setMove(move, worldTime, motionTime)`): for a film
// frame, the two addresses of the move it stands in, the bar the move starts
// on and, for a size step, the beats to the next cue. Pure: frame in, move out.
//
// Two kinds, both read from the cut list's cues and the shots' addresses:
//   a size step runs from one cue to the next one (the widening, the narrowing);
//   any other move starts on a cue that is not a cut (a kind change on the desk).
// A cue the cut list marks `cut` is a cut: no move, the address jumps.

import { CUTLIST, type FilmCue } from './timeline';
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

/** The move film frame `frame` stands in or last finished, or null where the app was last cut to (or is not on the page). */
export function moveAt(frame: number): FilmMove | null {
  let i = -1;
  for (let k = 0; k < cues.length; k += 1) if (cues[k].frame <= frame) i = k;
  if (i < 0) return null;
  const here = cues[i];
  const next = cues[i + 1];
  if (next && !next.cut) {
    const from = shotState(here.frame).address;
    const to = shotState(next.frame).address;
    if (from && to && onlySizeDiffers(from, to)) {
      const beats = beatsBetween(here, next);
      return { from, to, cue: here.id, startedAtFrame: here.frame, startedAtBars: motionBars(here.frame), lengthBeats: beats == null ? null : Math.max(2, beats), beatsToNextCue: beats, what: 'size' };
    }
  }
  for (let j = i; j >= 0; j -= 1) {
    const c = cues[j];
    if (c.frame === 0) return null;
    const from = shotState(c.frame - 1).address;
    const to = shotState(c.frame).address;
    if (from === to) continue;
    if (c.cut || !from || !to || onlySizeDiffers(from, to)) return null;
    return { from, to, cue: c.id, startedAtFrame: c.frame, startedAtBars: motionBars(c.frame), lengthBeats: null, beatsToNextCue: beatsBetween(c, cues[j + 1]), what: 'address' };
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
