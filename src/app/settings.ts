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
