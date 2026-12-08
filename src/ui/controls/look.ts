// The look of a control under the pointer and while pressed, read from motion time (D24, D74; kit/spec/MOTION.md
// 9.6 and the table of touches): hover comes in half a beat with `settle`; pressed stands within one frame;
// the release goes back in 1 beat with `spring`. Under the pointer the type goes to full white; pressed it dims
// to 80% of the white it has, whatever that is (SCREENS.md 4: "a pressed control dims to 80%"), so a dimmer second
// line never brightens under a press and a hovered word goes from full white to 80%. The type inside the control reads two properties the control
// writes on itself each frame (`--look-white`, the share of white the look goes to, and `--look`, how far it has
// gone): src/ui/type/css.ts. Nothing here reads a clock: the same state at the same motion time is the same look.

import { BEATS_PER_BAR } from '../../core/settings';
import { settle, spring } from '../../motion/ease';
import { PRESSED_WHITE } from '../frame/settings';

export type PressState = 'rest' | 'hover' | 'pressed';

/** Beats the hover takes to come in, and the release to go back (MOTION 9.6). */
export const LOOK_BEATS = { hover: 0.5, release: 1 } as const;
/** Under the pointer the type goes to full white; pressed it keeps this share of the white it has. */
export const LOOK_WHITE = { hover: 1, pressed: PRESSED_WHITE } as const;

/** What the type reads: its white is `own + (white - own) * share` (src/ui/type/css.ts). */
export interface Look {
  /** The share of white the look goes to. */
  white: number;
  /** How far the look has gone: 0 at rest. A `spring` passes its mark by no more than 5%. */
  share: number;
}

/** What a control wears: how far its hover has come, 0 to 1, and how far its press dims it, 0 to `1 - LOOK_WHITE.pressed`. */
export interface Worn {
  hover: number;
  dim: number;
}

export interface LookMove {
  from: Worn;
  to: Worn;
  /** Motion time, in bars, of the frame the state changed in. */
  startBars: number;
  beats: number;
  ease: 'settle' | 'spring';
}

const AT_REST: Worn = { hover: 0, dim: 0 };
/** How far a press dims: to 80%. */
const PRESSED_DIM = Math.round((1 - LOOK_WHITE.pressed) * 1e6) / 1e6;

export const LOOK_AT_REST: LookMove = { from: AT_REST, to: AT_REST, startBars: 0, beats: 0, ease: 'settle' };

/**
 * The two properties for what is worn. The white wanted is the hovered white, `own + (1 - own) * hover`, dimmed by
 * `1 - dim`; written as `own * (1 - share) + white * share` that is `share = 1 - (1 - hover) * (1 - dim)` and
 * `white * share = hover * (1 - dim)`, for any white of the type's own.
 */
export function lookOf(worn: Worn): Look {
  const share = worn.hover + worn.dim - worn.hover * worn.dim;
  if (Math.abs(share) < 1e-12) return { white: LOOK_WHITE.hover, share: 0 };
  return { white: (worn.hover * (1 - worn.dim)) / share + 0, share };
}

/**
 * What a glass control's own glass wears where the page lays the glass (the named fallback): how far its hover has
 * come while it is not pressed and how far it is pressed, each 0 to 1. The canvas's pressed look is a look of its
 * own, brighter than its hover (MEASURED, src/ui/frame/settings.ts), so the two shares are told apart; a press
 * takes the hover's place as it comes, as the canvas goes from `hover` to `pressed`.
 */
export interface GlassLook {
  hover: number;
  press: number;
}

/** The names of the two properties a glass control writes on itself (controls.module.css reads them). */
export const GLASS_LOOK_HOVER_VARIABLE = '--look-glass-hover';
export const GLASS_LOOK_PRESS_VARIABLE = '--look-glass-press';

export function glassLookOf(worn: Worn): GlassLook {
  const press = Math.min(1, Math.max(0, worn.dim / PRESSED_DIM));
  return { hover: Math.max(0, worn.hover) * (1 - press), press };
}

/** The glass's look at a motion time. */
export function glassLookAt(move: LookMove, bars: number): GlassLook {
  return glassLookOf(wornAt(move, bars));
}

/** The hover look and the pressed look, each whole and alone (a capture frame's `look=`). */
export const HOVER_LOOK: Look = lookOf({ hover: 1, dim: 0 });
export const PRESSED_LOOK: Look = lookOf({ hover: 0, dim: PRESSED_DIM });
export const HOVER_GLASS_LOOK: GlassLook = glassLookOf({ hover: 1, dim: 0 });
export const PRESSED_GLASS_LOOK: GlassLook = glassLookOf({ hover: 0, dim: PRESSED_DIM });

/** What is worn at a motion time. */
export function wornAt(move: LookMove, bars: number): Worn {
  const through = move.beats <= 0 ? 1 : Math.max(0, bars - move.startBars) / (move.beats / BEATS_PER_BAR);
  if (through >= 1) return move.to;
  const way = move.ease === 'spring' ? spring(through) : settle(through);
  return { hover: move.from.hover + (move.to.hover - move.from.hover) * way, dim: move.from.dim + (move.to.dim - move.from.dim) * way };
}

/**
 * What a control wears with the touch of a thing it is one with (the staged plate under a day's label,
 * src/ui/frame/touched.ts): the larger hover of the two, and the deeper dim of its own and the shared press's
 * (`pressShared` 0 to 1 of `PRESSED_DIM`, whole while the thing is held; D295). With nothing shared (0, 0) it is the
 * control's own to the last figure, also where a release has carried its own a hair past rest, so a part that
 * wears the control's look (`ScreenPart.wears`) reads the same two numbers in the same frame.
 */
export function wornWith(own: Worn, hoverShared: number, pressShared = 0): Worn {
  const hover = hoverShared > 0 && hoverShared > own.hover ? hoverShared : own.hover;
  const pressed = pressShared > 0 ? Math.min(1, pressShared) * PRESSED_DIM : 0;
  const dim = pressed > 0 && pressed > own.dim ? pressed : own.dim;
  return hover === own.hover && dim === own.dim ? own : { hover, dim };
}

/** The look at a motion time. */
export function lookAt(move: LookMove, bars: number): Look {
  return lookOf(wornAt(move, bars));
}

/** The move that starts when the control's state changes at `bars`, from what it wears at that instant. */
export function lookTo(move: LookMove, bars: number, state: PressState): LookMove {
  const now = wornAt(move, bars);
  if (state === 'pressed') {
    // Within one frame; the hover stands where it stood.
    const to = { hover: now.hover, dim: PRESSED_DIM };
    return { from: to, to, startBars: bars, beats: 0, ease: 'settle' };
  }
  if (state === 'hover') {
    // From pressed (the mouse lifts over the control) it is the release, toward the hover look.
    const released = now.dim !== 0;
    return { from: now, to: { hover: 1, dim: 0 }, startBars: bars, beats: released ? LOOK_BEATS.release : LOOK_BEATS.hover, ease: released ? 'spring' : 'settle' };
  }
  const resting = now.hover === 0 && now.dim === 0;
  return { from: now, to: AT_REST, startBars: bars, beats: resting ? 0 : LOOK_BEATS.release, ease: 'spring' };
}
