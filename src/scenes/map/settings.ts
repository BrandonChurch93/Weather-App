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

/**
 * Denver's own point in degrees, east and north positive (the first place, `src/scenes/settings.ts`). The slab's stand-in projection is
 * pinned on it: Denver stands at the stage's origin, under the cloud, where `DENVER_ON_SLAB` puts it.
 */
export const DENVER_DEG = { lat: 39.7392, lon: -104.9903 } as const;

/** The widths a view can have, in degrees of longitude (kit/spec/SCREENS.md, R23: 3 to 62 degrees wide). The spec gives them no config key. */
export const VIEW_WIDTH_DEG = { least: 3, most: 62 } as const;

/**
 * The width of the opening view of each layout, in degrees of longitude: the width `address.view` would name for the rest camera of
 * MOTION 12.7. Desktop and iPad open on the lower 48 states, R23's widest view; iPhone opens on the region round the place, and its
 * 393 px at Denver's row cross 0.985 m of the 3.0 m slab, 19 degrees of its 57.78 (worked from `camera.map`, not measured on a picture).
 * A view half as wide stands the camera half as far along the same line of sight.
 */
export const REST_VIEW_WIDTH_DEG: Readonly<Record<Layout, number>> = { desktop: 62, ipad: 62, iphone: 19 };

/** The staging a frame of the interface's two small layouts uses: the narrow one. STATED, a choice: no picture shows the Map on either. */
export const STAGING_OF_SMALL: Layout = 'iphone';

/** How near a depth may come to the camera's own plane before a point is not projected at all, metres. */
export const LEAST_DEPTH_M = 0.001;

/**
 * Where the eleven anchor cities are (kit/spec/DATA.md 7.6), by the values' ids, degrees, east and north positive, to a hundredth of a
 * degree (about 0.3 px on the widest view). A fixture: the values name a city's words and readings but not its point, so these stand
 * until `city[<id>].lat` and `city[<id>].lon` do; a value wins over this table.
 */
export const ANCHOR_POINTS_DEG: Readonly<Record<string, { lat: number; lon: number }>> = {
  'denver-co': { lat: DENVER_DEG.lat, lon: DENVER_DEG.lon },
  'atlanta-ga': { lat: 33.75, lon: -84.39 },
  'phoenix-az': { lat: 33.45, lon: -112.07 },
  'chicago-il': { lat: 41.88, lon: -87.63 },
  'new-york-ny': { lat: 40.71, lon: -74.01 },
  'seattle-wa': { lat: 47.61, lon: -122.33 },
  'miami-fl': { lat: 25.76, lon: -80.19 },
  'dallas-tx': { lat: 32.78, lon: -96.8 },
  'los-angeles-ca': { lat: 34.05, lon: -118.24 },
  'san-francisco-ca': { lat: 37.77, lon: -122.42 },
  'minneapolis-mn': { lat: 44.98, lon: -93.27 },
};
