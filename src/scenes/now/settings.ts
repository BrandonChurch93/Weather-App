// Named settings of the shared Now stand-in stage (every kind's Now): the sizes
// of boxes no config key gives. Starting numbers, chosen by eye on the three Now pictures; none
// is measured but the icon's two. They go when the built parts bring their own shapes.

import type { Layout } from '../../core/config';

/** The sculpture's depth as a share of its width. */
export const SCULPTURE_DEPTH_SHARE = 0.5;

/** The hours marked on the ring, one box each, at their clock positions. */
export const RING_HOURS = 12;
/** An hour's box: across the ring, along it and through it, as shares of the ring's radius. */
export const RING_HOUR_BOX = [0.07, 0.16, 0.07] as const;

/** The plates in the row. */
export const PLATE_COUNT: Readonly<Record<Layout, number>> = { desktop: 7, ipad: 7, iphone: 7 };
/**
 * Where the plates' middles are seen on the reference frame, CSS px across, one under each day's word (TODAY to the sixth day after).
 * MEASURED on approved iPhone 01 Now (Dec 5, 2026): the middle of each plate's bright rim on the rows 2092 to 2112 of the 1179 px picture,
 * to about a third of a CSS px. The row stands about the mean of them, at the config's pitch (their own pitch is 53.8 CSS px).
 * Null: not measured, and the row stands about the axis.
 */
export const PLATES_SEEN_X: Readonly<Record<Layout, readonly number[] | null>> = {
  desktop: null,
  ipad: null,
  iphone: [38.8, 93.0, 146.3, 200.3, 254.3, 307.3, 361.5],
};
/** A plate's thickness as a share of its width. */
export const PLATE_THICK_SHARE = 0.12;
/**
 * The box of the icon over a plate: its side and the gap under it, as shares of the plate's width. The built icon's
 * size has one source, `ICON.spanShare` in `src/world/family/settings.ts` (D77: 0.68 of its plate's width, read off
 * Desktop 01 by the builder of the plates and small icons, which sizes the icon from its plate and takes only its
 * middle from this box); the side here is the same number, for the stand-in of a code not built yet. The gap holds the
 * box's middle 0.53 of the width over the water (the plate's thickness, the gap and half the side), MEASURED by that
 * builder on the three Now pictures (Dec 5, 2026).
 */
export const ICON_SIDE_SHARE = 0.68;
export const ICON_GAP_SHARE = 0.07;

/**
 * The air's fields the value map carries and the value names of each, the
 * first that is there winning (kit/spec/DATA.md 3.12 and the scene-only names
 * of src/data/README.md; units as the value map's keeper gave them, Dec 5,
 * 2026: degrees F, mph, compass degrees the wind comes from, percent, miles,
 * inches an hour, the snow's word).
 */
export const AIR_FROM_VALUES = {
  temperatureF: ['now.temp'],
  windMph: ['wind.speed'],
  gustMph: ['wind.gust'],
  windFromDeg: ['wind.dir'],
  humidityPct: ['hum.value'],
  cloudCoverPct: ['air.cover'],
  visibilityM: ['air.visibility', 'hum.visibility'],
  rateMmH: ['air.rain'],
  snowWord: ['air.snow'],
} as const;

/**
 * The value every falling part reads for how much is being born: a share, 0 to
 * 1, of the part's own full birth rate (the lead's ruling D48; the name agreed
 * with the runtime's keeper, `BORN` in src/motion/stageMove.ts). A staging
 * always writes the full share; only the mover writes anything else, and the
 * value's presence is the mark by which the mover knows a falling part.
 */
export const BORN = 'born';
export const BORN_FULL = 1;
