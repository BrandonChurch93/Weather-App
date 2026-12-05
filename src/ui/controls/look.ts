// The look of a control under the pointer and while pressed, read from motion time (D24, D74; kit/spec/MOTION.md
// 9.6 and the table of touches): hover comes in half a beat with `settle`; pressed stands within one frame;
// the release goes back in 1 beat with `spring`. The type inside the control reads two properties the control
// writes on itself each frame (`--look-white`, the share of white the look goes to, and `--look`, how far it has
// gone): src/ui/type/css.ts. Nothing here reads a clock: the same state at the same motion time is the same look.

import { BEATS_PER_BAR } from '../../core/settings';
import { settle, spring } from '../../motion/ease';
import { PRESSED_WHITE } from '../frame/settings';

export type PressState = 'rest' | 'hover' | 'pressed';

/** Beats the hover takes to come in, and the release to go back (MOTION 9.6). */
export const LOOK_BEATS = { hover: 0.5, release: 1 } as const;
/** The share of white the type goes to: full white under the pointer, 80% while pressed. */
export const LOOK_WHITE = { hover: 1, pressed: PRESSED_WHITE } as const;

export interface Look {
  /** The share of white the look goes to. */
  white: number;
  /** How far the look has gone: 0 at rest, 1 when it stands. A `spring` passes its mark by no more than 5%. */
  share: number;
}

export interface LookMove {
  from: Look;
  to: Look;
  /** Motion time, in bars, of the frame the state changed in. */
  startBars: number;
  beats: number;
  ease: 'settle' | 'spring';
}

export const LOOK_AT_REST: LookMove = { from: { white: 1, share: 0 }, to: { white: 1, share: 0 }, startBars: 0, beats: 0, ease: 'settle' };

/** The look at a motion time. */
export function lookAt(move: LookMove, bars: number): Look {
  const through = move.beats <= 0 ? 1 : Math.max(0, bars - move.startBars) / (move.beats / BEATS_PER_BAR);
  if (through >= 1) return move.to;
  const way = move.ease === 'spring' ? spring(through) : settle(through);
  return { white: move.from.white + (move.to.white - move.from.white) * way, share: move.from.share + (move.to.share - move.from.share) * way };
}

/** The move that starts when the control's state changes at `bars`, from the look it has at that instant. */
export function lookTo(move: LookMove, bars: number, state: PressState): LookMove {
  const now = lookAt(move, bars);
  if (state === 'pressed') {
    // Within one frame.
    const to = { white: LOOK_WHITE.pressed, share: 1 };
    return { from: to, to, startBars: bars, beats: 0, ease: 'settle' };
  }
  if (state === 'hover') {
    // From rest the look has no white of its own yet: it starts at hover's. From pressed (the mouse lifts over
    // the control) it is the release, toward hover's look.
    const from = now.share === 0 ? { white: LOOK_WHITE.hover, share: 0 } : now;
    const released = move.to.white === LOOK_WHITE.pressed && move.to.share === 1;
    return { from, to: { white: LOOK_WHITE.hover, share: 1 }, startBars: bars, beats: released ? LOOK_BEATS.release : LOOK_BEATS.hover, ease: released ? 'spring' : 'settle' };
  }
  return { from: now, to: { white: now.white, share: 0 }, startBars: bars, beats: now.share === 0 ? 0 : LOOK_BEATS.release, ease: 'spring' };
}
