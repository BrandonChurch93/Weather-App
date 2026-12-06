// Named settings of the `map` stand-in stage. The figures marked MOTION are
// read off kit/spec/MOTION.md 12.7, which gives them no config key; the rest
// are starting numbers, none measured.

import type { Layout } from '../../core/config';

/**
 * The land's rim: the far points of the lower 48 the stand-in slab's box is sized and placed by, degrees, east and north positive, to
 * a hundredth of a degree (STATED from the map, not measured on the pictures): Cape Alava, Cape Mendocino, the Northwest Angle, Maine's north tip, West
 * Quoddy Head, Ballast Key, Texas' south tip and the border's west end at the Pacific. The box is the rectangle that holds the rim in
 * the slab's own turned frame: one rigid size on the three layouts (SP35), since the land is `camera.map.slabWidthM` coast to coast
 * on every one (the second reading, `LAND_ON_STAGE`); a layout only places it. The config's width is coast to coast, Cape Alava to
 * West Quoddy Head; Cape Mendocino stands west of Cape Alava in the turned frame, so the rim's rectangle is wider than coast to coast:
 * 3.213 by 1.401 m (MEASURED by `tests/map-slab.test.ts`). Until 7:03 PM MT on Dec 5, 2026 the box was the config's width with the
 * rim's shape (3.0 by 1.308 m) on a land each layout scaled; at the land's whole size that box leaves San Francisco's dot 20 px west
 * of it on Desktop and iPad and Miami's on its near edge.
 */
export const LAND_RIM_DEG: readonly { lat: number; lon: number }[] = [
  { lat: 48.16, lon: -124.73 },
  { lat: 40.44, lon: -124.41 },
  { lat: 49.38, lon: -95.15 },
  { lat: 47.46, lon: -69.22 },
  { lat: 44.81, lon: -66.95 },
  { lat: 24.52, lon: -81.96 },
  { lat: 25.84, lon: -97.39 },
  { lat: 32.53, lon: -117.12 },
];
/** The slab's thickness in metres: a near wall of 15 to 20 px on desktop (MOTION 12.7). It stands on the resting water's level. */
export const SLAB_THICK_M = 0.07;
/**
 * The stand-in box's turn about the vertical, degrees: FITTED, the turn at which the rectangle that holds the land's rim (`LAND_RIM_DEG`)
 * is smallest, to a tenth of a degree (`tests/map-slab.test.ts` holds it to that). It was -4, MOTION 12.7's "far edge falls to the right
 * by about 25 px in 400"; since the fit of D150 that fall is the land's own (the 49th parallel's curve under Albers, 32.5 px in 400 on
 * Desktop), and a box turned -4 about a land turned `LAND_TURN_DEG` the other way stood out past it at two corners.
 */
export const SLAB_TURN_DEG = -1.2;

/**
 * Where Denver stands on the slab: its share of the way from the west coast
 * to the east, and from the north edge to the south. With a depth of 0.47 of the width,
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
 * The storm cells (SCREENS section 4: one over each warned storm), named stand-ins. Each stands over its storm's point on the slab
 * (`STORM_POINTS_DEG`, the table of the showcase day's one, in the table's order; the floor round R4 blockout, fault 12) and carries
 * `placed` true; a storm past the table's end has no point yet and has no cell (it stood in a row east of Denver's cloud, which on a
 * day of many storms ran past the slab's east edge: the lead's find on recorded day two, Dec 5, 2026, 5:26 PM MT). A cell is as wide
 * as this share of the cloud and this share of the cloud's width higher than it. With no
 * values one cell stands, so the frame is never without one for the builder. They are the Rain layer's alone (`CELL_LAYERS`): the approved
 * pictures 10, 11 and 12 have no storm cell on Temperature, Wind or Cloud. Starting numbers, none measured.
 */
export const CELL_LAYERS: readonly string[] = ['rain'];

/** The layers Denver's glass cloud stands on: the approved pictures 10, 11 and 12 (Temperature, Wind, Cloud) have no glass cloud over Denver (SEEN). */
export const CLOUD_LAYERS: readonly string[] = ['rain'];
export const CELL_WIDTH_SHARE = 0.6;
export const CELL_HEIGHT_SHARE = 0.9;
export const CELL_OVER_CLOUD_SHARE = 0.1;
export const CELLS_WITH_NO_VALUES = 1;

/**
 * Denver's own point in degrees, east and north positive (the first place, `src/scenes/settings.ts`). The land's projection is
 * placed by it: `LAND_ON_STAGE` says where Denver stands on each layout's stage.
 */
export const DENVER_DEG = { lat: 39.7392, lon: -104.9903 } as const;

/** The widths a view can have, in degrees of longitude (kit/spec/SCREENS.md, R23: 3 to 62 degrees wide). The spec gives them no config key. */
export const VIEW_WIDTH_DEG = { least: 3, most: 62 } as const;

/**
 * The width of the opening view of each layout, in degrees of longitude: the width `address.view` would name for the rest camera of
 * MOTION 12.7. Desktop and iPad open on the lower 48 states, R23's widest view; iPhone opens on the region round the place, and its
 * 393 px at Denver's row cross 1.364 m, where the land's 57.78 degrees stand 3.0 m wide (0.985 of 2.17 m before the second reading, `LAND_ON_STAGE`): 26 degrees (worked from
 * `camera.map`, not measured on a picture). A view half as wide stands the camera half as far along the same line of sight.
 */
export const REST_VIEW_WIDTH_DEG: Readonly<Record<Layout, number>> = { desktop: 62, ipad: 62, iphone: 26 };

/**
 * The land's projection onto the slab's top face: Albers' equal-area conic with the two standard parallels the lower 48 are drawn by,
 * about a central meridian, FITTED (below). The country's builder draws the land by the same function, so a dot and the land agree by
 * construction.
 */
export const ALBERS = { southParallelDeg: 29.5, northParallelDeg: 45.5, meridianDeg: -84.76 } as const;
/** The land's two far points east and west, degrees (Cape Alava and West Quoddy Head): the span the land's width on the stage is told by. */
export const LAND_COASTS_DEG = { west: { lat: 48.16, lon: -124.73 }, east: { lat: 44.81, lon: -66.95 } } as const;
/** FITTED: the land's depth north to south as a share of the projection's own (the pictures draw the land shallower than the earth has it). */
export const LAND_DEPTH_SHARE = 0.7245;
/** FITTED: the land's turn about the vertical on the stage, degrees. With the central meridian east of the land's middle the far edge still falls to the right. */
export const LAND_TURN_DEG = 4.92;
/**
 * FITTED, per layout: the land's width coast to coast as a share of `camera.map.slabWidthM` as the picture draws it at the cloud's
 * scale, and where Denver stands at that scale, metres east (x) and toward the camera (z) of the origin under the cloud. On iPhone the
 * land is drawn smaller than its cloud's scale gives the slab (the lead's D149: the slab's scale and the sculptures' scale are two
 * numbers there).
 *
 * How the stage takes it (the second reading, the lead's order of Dec 5, 2026, 7:03 PM MT): the land is whole and rigid, the config's
 * width on every layout (SP35), and the camera stands `sightM` over this share from it: 3.21, 4.40 and 3.09 m on Desktop, iPad and
 * iPhone against `sightM` 3.06, 4.26 and 2.23. Denver's place is this one over the share. The sculptures keep `sightM`: each is raised
 * on the rest camera's line of sight (`mapRaised`), Denver's cloud about 0.13, 0.12 and 0.74 m higher than on the first reading. Every
 * point of the land, the cloud and the cells are drawn where the first reading drew them at the opening view; the slab's box alone is
 * drawn smaller, by the share.
 *
 * The fit (Dec 5, 2026, 8:05 AM MT): the chips' dots read by machine on approved Desktop 09, iPad 09 and iPhone 09 (the white discs'
 * centres, about 0.5 px; the table is in `tests/map-cities.test.ts`), least squares through the config's cameras with
 * `camera.map.pitchDeg` at 60. Desktop and iPad together give the meridian, the depth share and the turn; each layout its own share and
 * place. Atlanta is left out (its dot is the storm's). Worst: 4.2 px on Desktop and 5.2 on iPad (Miami on both), 5.9 on iPhone (Denver;
 * three dots nearly on one meridian, so the land's south tip at about 346, 691 was given a fifth of a dot's weight and lands 23 px off).
 */
export const LAND_ON_STAGE: Readonly<Record<Layout, { widthShare: number; denverX: number; denverZ: number }>> = {
  desktop: { widthShare: 0.952, denverX: 0.037, denverZ: 0.028 },
  ipad: { widthShare: 0.969, denverX: 0.033, denverZ: 0.074 },
  iphone: { widthShare: 0.722, denverX: 0.017, denverZ: 0.037 },
};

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

/**
 * The storm's point for a city that carries a storm, degrees: its chip is anchored there, not on the city (the lead's D150). A table of
 * the showcase day's one, until the values give a storm's place. MEASURED from the lilac dot on approved Desktop 09 (961.5, 502) and
 * iPad 09 (888, 536): the two pictures put it 0.6 degrees of longitude apart, so this is the point between, 6.6 px from the one and 6.7
 * from the other. It stands whatever the day, which is the stand-in's shortfall: on a day with no storm Atlanta's chip is 0.3 degrees east.
 */
/**
 * The storm's own place in the values (the lead's ruling B, Dec 5, 2026, 5:58 PM MT; names given to the values' builder the same hour):
 * `storm[<id>].lat` and `storm[<id>].lon`, degrees, east and north positive, and `storm[<id>].city`, the id of the city whose chip
 * carries the storm's words. A storm's cell stands at its lat and lon when both are finite numbers (`values.told` true); until the
 * values give them the table below stands in, and it goes when they do. The same three with no id (`storm.city`, `storm.lat`,
 * `storm.lon`) are the storm in view: that city's chip is anchored on the storm's point (`mapCityDeg`).
 */
export const STORM_PLACE_VALUES = { city: 'city', lat: 'lat', lon: 'lon' } as const;

export const STORM_POINTS_DEG: Readonly<Record<string, { lat: number; lon: number }>> = { 'atlanta-ga': { lat: 33.74, lon: -84.1 } };

/**
 * The seen box (`values.seen` on `map.slab`, for the values' builder): the frame's edge is walked in this many steps a side, each
 * point cast onto the slab's top face, and the box is the least and most longitude and latitude met, held to the slab's own box.
 */
export const SEEN_EDGE_STEPS = 8;
