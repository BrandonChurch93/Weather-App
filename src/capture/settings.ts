// Named settings of src/capture/: numbers no config key names.

/** The flat deep colour of the `interface` view (D19): the canvas with no world behind the interface. */
export const INTERFACE_VIEW_COLOUR = 0x0b1026;

/** The views of the canvas an address can ask for in capture with `diag=`, beside the world's own diagnostic views. */
export const HEAVY_VIEW = 'heavy';
export const INTERFACE_VIEW = 'interface';

/** The hours of one local day: the hour touched is told inside it (the stage's `hourTouched`, 0 to 24). */
export const HOURS_PER_DAY = 24;

/** The id of the Map's slab in a staging: its `values.box` is the Map's box in degrees (agreed with the stage's builder). */
export const MAP_SLAB = 'map.slab';
/** The order of the four numbers of the slab's `values.box`, degrees: the stage's own (`SLAB_BOX_ORDER`, src/scenes/map/settings.ts; told by the stage's builder, a list since `ObjectValue` holds no record). */
export const MAP_BOX_ORDER = ['west', 'south', 'east', 'north'] as const;

/**
 * The one pixel read back after a draw, so that a frame's promise resolves when its pixels exist (05-ARCHITECTURE:
 * "resolves when it is drawn"). `gl.finish()` does not wait for the draw in software drawing (P3 in kit/PROGRESS.md;
 * MEASURED Dec 5: `finish` 0 ms, the whole cost at the next read). The left bottom corner, one pixel, RGBA.
 */
export const PROOF_PIXEL = { x: 0, y: 0, width: 1, height: 1, bytes: 4 } as const;

/**
 * The share of a move at which the interface's face turns from the leaving address to the arriving one (D120; kit/spec/SCREENS.md, R05:
 * a part with no place on the other side goes in the first half of the move and a new one comes in the second).
 */
export const FACE_TURNS_AT_SHARE = 0.5;

/**
 * The live opening's count (kit/spec/MOTION.md, 9.3: "from the first frame"): the opening counts from the first live frame that
 * starts after this many were drawn, so the cost of the page before its first picture, and of that first picture, is no beat
 * of the opening. One: the first frame is on the glass when the second starts (in software drawing a draw is paid at the next
 * read, see `PROOF_PIXEL`), and the blue of beat 1 stands on both.
 */
export const OPENING_COUNTS_AFTER_FRAMES = 1;

/**
 * The Map's hand asks the stage's projection with its view as text, as an address names one (`lat,lon,span`, src/scenes/map/chips.ts):
 * this many decimals there, so the slopes the hand takes are of the view and not of its rounding (the address itself carries
 * `MAP_VIEW_DECIMALS` of src/motion/settings.ts).
 */
export const MAP_LENS_DECIMALS = 10;
