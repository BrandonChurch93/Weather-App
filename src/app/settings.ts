// Named settings of src/app/: numbers no config key names.

/** Below these window widths, in CSS px, the whole-window frame takes the smaller layout. Scaffold starting numbers. */
export const LAYOUT_BREAKS = { iphoneBelow: 600, ipadBelow: 1300 } as const;

/**
 * STAND-IN (`place-clock` in parts/PARTS.json). Until src/data/ gives each
 * place its own clock, world time is turned into the local hour with the
 * offset of the first place, Denver, in summer.
 */
export const STAND_IN_PLACE_CLOCK = true;
export const PLACE_UTC_OFFSET_MINUTES = -360;

/** The flat colour of the `standins` view. */
export const STANDINS_COLOUR = 0xff00ff;

/**
 * The share of a move at which the interface goes from the address the move leaves to the one it arrives at:
 * the leaving parts go in beats 1 and 2 and the arriving parts come in beats 3 and 4 (MOTION 9.3, Screen to screen).
 */
export const MOVE_HALF = 0.5;
