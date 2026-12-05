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
 * The stand-in for the stage's `openingCloud(input)` (the shape agreed with the stage's builder, Dec 5, 2026, 5:13 AM MT;
 * the function is not on `agent/stage` yet): the opening's glass cloud stands at the sculpture's own place and box, so
 * that on `rainbow` the turn moves nothing. The ids and the part are the stage's words; the values are the ones it
 * writes on the rainbow's own glass cloud today (`src/scenes/rainbow/index.ts`).
 */
export const OPENING_CLOUD_ID = 'opening.cloud';
export const OPENING_CLOUD_PART = 'glass';
export const OPENING_SCULPTURE_ID = 'now.sculpture';
export const OPENING_CLOUD_VALUES = { phase: 0 } as const;
