// Named settings the instrument pages' stand-ins share. Starting numbers.

/** A stand-in ring's depth as a share of its width. */
export const RING_DEPTH_SHARE = 0.08;

/** The arch's legs and its beam, as shares of the arch's width, and its depth. */
export const ARCH_LEG_SHARE = 0.05;
export const ARCH_DEPTH_SHARE = 0.05;

// The objects of kit/spec/SCREENS.md section 4 staged as named stand-ins (kit/sheets/stage.md section 11). Starting numbers, none measured,
// but the three of R20, which are the ruling's own.

/** Sun: the glass sun's width as a share of the arch's width, and the share of the day it stands at when no value says (the arch's top). */
export const ARCH_SUN_SHARE = 0.1;
export const ARCH_SUN_NO_VALUE_SHARE = 0.5;

/** Wind: the arrow's length and thickness as shares of the ring's width; it lies in the ring's plane, north up and east to the right. */
export const ARROW_LENGTH_SHARE = 0.56;
export const ARROW_THICK_SHARE = 0.05;

/** Pressure (SCREENS R20): the needle stands straight up at this pressure, turns this many degrees an inch, and stops this far either way. */
export const NEEDLE_UP_INHG = 29.92;
export const NEEDLE_DEG_PER_INHG = 60;
export const NEEDLE_STOP_DEG = 75;
/** Pressure: the needle's length and thickness, the ticks' length and the radius of their middles, as shares of the ring's width; a tick each this many inches. */
export const NEEDLE_LENGTH_SHARE = 0.36;
export const NEEDLE_THICK_SHARE = 0.025;
export const TICK_LENGTH_SHARE = 0.05;
export const TICK_RADIUS_SHARE = 0.4;
export const TICK_STEP_INHG = 0.25;

/** Moon: the glass stars beside the ball, each by its middle (across and up from the ball's middle) and its width, as shares of the ball's width. */
export const MOON_STARS: readonly { across: number; up: number; width: number }[] = [
  { across: -0.82, up: 0.34, width: 0.14 },
  { across: 0.78, up: 0.5, width: 0.11 },
  { across: 0.94, up: -0.12, width: 0.08 },
];
