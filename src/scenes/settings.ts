// Named settings of src/scenes/: numbers and names no config key holds.

import type { Route } from '../app/address';
import type { Layout } from '../core/config';

/** The kind on show when the address names none: the showcase moment's own. */
export const SHOWCASE_KIND = 'rainbow';

/** The scene that stages a unit with no scene of its own yet. */
export const FALLBACK_UNIT = 'rainbow';

/**
 * The unit whose world a route shows; null is Now's own, the kind's unit.
 * Warning lies over the Storm page and Search over Now and move nothing
 * (kit/spec/MOTION.md 12.6); behind Sources are the sky and the water of
 * Places with no domes (kit/spec/SCREENS.md 4, the Sources page).
 */
export const ROUTE_UNITS: Readonly<Record<Route, string | null>> = {
  now: null,
  tonight: 'tonight',
  week: 'week',
  wind: 'wind',
  humidity: 'humidity',
  pressure: 'pressure',
  sun: 'sun',
  moon: 'moon',
  map: 'map',
  storm: 'storm',
  warning: 'storm',
  search: null,
  places: 'places',
  sources: 'places',
};

/** The camera's near and far planes in metres, as the heavy test scene has them. */
export const CAMERA_NEAR_M = 0.05;
export const CAMERA_FAR_M = 400;

/** The three stagings. A window that is none of them takes the one whose shape is nearest. */
export const STAGINGS: readonly Layout[] = ['desktop', 'ipad', 'iphone'];

/**
 * STAND-IN (`place-at` in parts/PARTS.json). Until src/data/ gives each place
 * its own latitude, longitude and height, every place stands where the first
 * place does: Denver, Colorado.
 */
export const STAND_IN_PLACE_AT = true;
export const FIRST_PLACE_AT = { latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609 } as const;

/**
 * The ids of the world's own objects (D47). What is the place's world and
 * weather is the same object on every screen: its id begins with this and
 * carries no screen's name, so a move between two screens holds it as one
 * object and never forms or unforms it (MOTION M11).
 */
export const WORLD_ID_PREFIX = 'world.';
export const WORLD_SKY_ID = 'world.sky';
export const WORLD_WATER_ID = 'world.water';
export const WORLD_LIGHT_ID = 'world.light';
