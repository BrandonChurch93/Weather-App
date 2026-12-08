// Named settings of src/app/: numbers no config key names.
import type { FrameGate } from './frameGate';

/** Below these window widths, in CSS px, the whole-window frame takes the smaller layout. Scaffold starting numbers. */
export const LAYOUT_BREAKS = { iphoneBelow: 600, ipadBelow: 1300 } as const;

/** The flat colour of the `standins` view. */
export const STANDINS_COLOUR = 0xff00ff;

/**
 * The share of a move at which the interface goes from the address the move leaves to the one it arrives at:
 * the leaving parts go in beats 1 and 2 and the arriving parts come in beats 3 and 4 (MOTION 9.3, Screen to screen).
 */
export const MOVE_HALF = 0.5;

/**
 * The frame gate of a live page (src/app/frameGate.ts): `off`, `wait` or `auto`. The lead's ruling of Dec 5, 2026,
 * 7:17 AM MT: `auto`. An address may name another with `gate=` (a builder's word, as `debug=shaders` is).
 */
export const FRAME_GATE: FrameGate = 'auto';
/**
 * `auto` holds a tick back while the card took longer than this for its last frame: more than two frames of a
 * 60 Hz display, by the ruling. A fence is read at a tick, so a frame's time comes in whole display frames; the
 * number stands between two and three of them. START; the display's own rate is not read.
 */
export const FRAME_GATE_SLOW_SECONDS = 2.5 / 60;

/**
 * The longest a page holds its first picture for what the scene in view asked (src/app/hold.ts), in beats of the
 * live clock. 4: SCREENS R36 keeps `first-open` and `loading` without a word for 4 beats before "Reading the sky."
 * is said, so the page says nothing with its picture for no longer than the kit lets it say nothing with its words.
 * Past it the page goes on without the part, and what stands on the land follows the land (src/ui/frame/land.ts). START.
 */
export const HOLD_MOST_BEATS = 4;

/** The Map's view is written into the address when it has stood still this many beats (SCREENS, "Moving the map": half a beat). */
export const MAP_REST_BEATS = 0.5;
/** The wheel on the Map: this much of `deltaY` towards the visitor is one step of zoom out, away from the visitor one step in. START. */
export const MAP_WHEEL_PX_PER_STEP = 100;
