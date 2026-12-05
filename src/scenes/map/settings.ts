// Named settings of the `map` stand-in stage. The figures marked MOTION are
// read off kit/spec/MOTION.md 12.7, which gives them no config key; the rest
// are starting numbers, none measured.

import type { Layout } from '../../core/config';

/** The slab's depth, north to south, as a share of its width coast to coast (MOTION 12.7: a top face about 415 px deep under a camera looking down 45 degrees). */
export const SLAB_DEPTH_SHARE = 0.47;
/** The slab's thickness in metres: a near wall of 15 to 20 px on desktop (MOTION 12.7). It stands on the resting water's level. */
export const SLAB_THICK_M = 0.07;
/** The slab's far edge falls to the right by about 25 px in 400 (MOTION 12.7): the map's own turn, not a roll of the camera. */
export const SLAB_TURN_DEG = -4;

/**
 * Where Denver stands on the slab: its share of the way from the west coast
 * to the east, and from the north edge to the south. With the depth above,
 * fitted to the rows of the slab's box on the desktop and iPad pictures
 * together; the two pictures do not agree on one slab closer than about 20 px.
 */
export const DENVER_ON_SLAB = { east: 0.34, south: 0.42 } as const;

/**
 * The slab's box in degrees (D71; the values' `source.values(address, worldMs, view)` asks the box the Map shows): the lower 48 states
 * edge to edge, east and north positive. The mainland's far points, to a hundredth of a degree: Cape Alava in the west, Ballast Key in
 * the south, West Quoddy Head in the east, the Northwest Angle in the north. STATED from the map, not measured on the pictures. The slab
 * is one rigid body, so the box is the same on the three layouts; what a layout shows is the camera's cut of it. The slab is a plain box,
 * even in longitude and latitude: a box of these four puts Denver 0.34 of the way east, as `DENVER_ON_SLAB` has it, and 0.39 south where
 * `DENVER_ON_SLAB` (fitted to the pictures) has 0.42; that gap is the country's builder's, with its projection.
 */
export const SLAB_BOX_DEG = { west: -124.73, south: 24.52, east: -66.95, north: 49.38 } as const;
/** The order of the four on the slab's object: `values.box` is a list of numbers (an object's value cannot be a record), in this order. */
export const SLAB_BOX_ORDER = ['west', 'south', 'east', 'north'] as const;

/** The column where Denver is seen on the reference frame, CSS px: read on iPhone (MOTION 12.7); on the others it follows from the slab's seen box. */
export const DENVER_SEEN_X: Readonly<Record<Layout, number | null>> = { desktop: null, ipad: null, iphone: 196 };

/** The glass cloud over Denver: how high its box hangs over the slab, and its height and depth as shares of its width. */
export const CLOUD_OVER_SLAB_M = 0.12;
export const CLOUD_HEIGHT_SHARE = 0.45;
export const CLOUD_DEPTH_SHARE = 0.5;

/**
 * The storm cells (SCREENS section 4: one over each warned storm), named stand-ins. No value gives a storm's point on the ground and the slab
 * has no projection yet (the country's builder's), so each stands in a row east of Denver's cloud, this share of the slab's width apart, as wide
 * as this share of the cloud, and this share of the cloud's width higher than it. With no values one cell stands, so the frame is never without
 * one for the builder. Starting numbers, none measured.
 */
export const CELL_STEP_SHARE = 0.12;
export const CELL_WIDTH_SHARE = 0.6;
export const CELL_HEIGHT_SHARE = 0.9;
export const CELL_OVER_CLOUD_SHARE = 0.1;
export const CELLS_WITH_NO_VALUES = 1;
