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
