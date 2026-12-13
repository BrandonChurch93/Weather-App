// Named settings of the sun and moon module. Each number is the kit's own
// (kit/spec/DATA.md, the heading given on its line), held here once.

/** 2000-01-01T12:00:00Z in milliseconds since the Unix epoch: the library's day zero. */
export const J2000_MS = 946728000000;
export const MS_PER_DAY = 86400000;

/** 4.2 (D10): it is day when the sun's centre stands higher than this, in degrees. Also the map's line between day and night (5.6). */
export const DAY_SUN_ALTITUDE_DEG = -0.833;

/** 5.2: first light and last light are where the sun's centre is this far from the level horizon, in degrees, no refraction. */
export const LIGHT_EDGE_ALTITUDE_DEG = -6.0;

/** 3.7: a sun or moon event is looked for in the next 24 hours; beyond that its slot is hidden. */
export const EVENT_SEARCH_DAYS = 1;

/** 3.7 (fault row 534): the next moonrise and moonset are looked for in the next 36 hours, so each stays on the page through the gap after it. */
export const MOON_SEARCH_DAYS = 1.5;

/** The next full moon is never further off than one turn of the phases (29.53 days); the search looks this far. */
export const FULL_MOON_SEARCH_DAYS = 40;

/**
 * One answer for one event (5.1: the minute shown never flips between two
 * answers). The library finds an event to a tenth of a second, and the last
 * hundredths depend on where the search began. So each event found is looked
 * for once more from a start that depends on the event alone: the whole hour
 * that lies at least this lead before it. The second answer is kept when it is
 * the same event, which is when the two lie closer than the last number here.
 */
export const SETTLE_LEAD_MS = 3 * 3600000;
export const SETTLE_GRID_MS = 3600000;
export const SETTLE_REACH_DAYS = 0.25;
export const SETTLE_SAME_EVENT_MS = 1000;

/** 5.5: the moon's phase angle at full moon, in degrees. */
export const FULL_MOON_PHASE_DEG = 180;

/** 5.2: the height of the ground when a place carries none, in metres. */
export const DEFAULT_HEIGHT_M = 0;

/** 5.5: the phase names, each from its first phase angle (degrees) up to the next row's. Under the first row and from the last row's end it is the new moon. */
export const PHASE_NAME_STARTS = [
  { fromDeg: 0, name: 'New moon' },
  { fromDeg: 6, name: 'Waxing crescent' },
  { fromDeg: 84, name: 'First quarter' },
  { fromDeg: 96, name: 'Waxing gibbous' },
  { fromDeg: 174, name: 'Full moon' },
  { fromDeg: 186, name: 'Waning gibbous' },
  { fromDeg: 264, name: 'Last quarter' },
  { fromDeg: 276, name: 'Waning crescent' },
  { fromDeg: 354, name: 'New moon' },
] as const;

/** 4.5: the true bow's radius in degrees, at its outer (red) edge and its inner (violet) edge. */
export const BOW_OUTER_RADIUS_DEG = 42;
export const BOW_INNER_RADIUS_DEG = 40;
