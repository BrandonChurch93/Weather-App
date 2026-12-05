// Named settings of the shared Now stand-in stage (every kind's Now): the sizes
// of boxes no config key gives. Starting numbers, chosen by eye on the three Now pictures; none
// is measured but the plates' middles and the icon's two. They go when the built parts bring their own shapes.

import type { Layout } from '../../core/config';

/** The sculpture's depth as a share of its width. */
export const SCULPTURE_DEPTH_SHARE = 0.5;

/** The hours marked on the ring, one box each, at their clock positions. */
export const RING_HOURS = 12;
/** An hour's box: across the ring, along it and through it, as shares of the ring's radius. */
export const RING_HOUR_BOX = [0.07, 0.16, 0.07] as const;

/**
 * The mark on the ring (kit/spec/SCREENS.md screen 1: the point of light, the ring's hand): its box across the ring, along it and through
 * it, as shares of the ring's radius. It stands on the ring's centre line at the clock position of the hour touched, or of the time now
 * when no hour is touched. A starting number; the ring's builder brings the light.
 */
export const RING_MARK_BOX = [0.1, 0.1, 0.04] as const;
/** The id of the mark; it is staged after the twelve hours, under the ring's own part. */
export const RING_MARK_ID = 'now.ring.mark';

/** The plates in the row. */
export const PLATE_COUNT: Readonly<Record<Layout, number>> = { desktop: 7, ipad: 7, iphone: 7 };
/**
 * Where the plates' middles are seen on the reference frame, CSS px across, one under each day's word (TODAY to the sixth day after).
 * MEASURED on the three approved Now pictures (Dec 5, 2026) by one method: the columns where the picture, smoothed over 9 px, is
 * brighter than 70 of 255 on at least three rows of the plates' top faces (Desktop 01 rows 1270 to 1300 of the 2816 px picture, iPad 01
 * rows 1414 to 1442 of the 2388 px one, iPhone 01 rows 2085 to 2115 of the 1179 px one), each plate's middle being the middle of its
 * run; iPad's seventh plate is darker and is read at 45 of 255. iPhone's are even to a third of a px (pitch 53.8). Desktop's and iPad's
 * are not: the best even row misses Desktop's by up to 3.4 px (pitch 164.1) and iPad's by up to 1.2 px (pitch 137.4).
 * The staged row is even: it stands about the mean of the seven, at the config's pitch.
 */
export const PLATES_SEEN_X: Readonly<Record<Layout, readonly number[]>> = {
  desktop: [209.0, 376.8, 543.0, 703.2, 865.5, 1031.2, 1197.2],
  ipad: [188.8, 326.8, 463.0, 600.2, 736.2, 874.0, 1014.2],
  iphone: [38.8, 93.0, 146.3, 200.3, 254.3, 307.3, 361.5],
};
/** A plate's thickness as a share of its width. */
export const PLATE_THICK_SHARE = 0.12;
/**
 * How deep the built plate floats, as a share of its thickness: the same number as `PLATE.draughtShare` in
 * `src/world/family/settings.ts`, whose builder lowers the plate by it from the staged box (a test holds the two equal). The staged box
 * stands with its foot on the resting water; the plate's top face is seen `1 - PLATE_DRAUGHT_SHARE` of the thickness over the water.
 * It is here because the row's place is solved from the top face: `kit/spec/MOTION.md` 2.5 reads the plates on the rows 643, 715 and
 * 698, which are the rows of the top faces' middles (MEASURED on the three pictures, Dec 5, 2026: the widest rows of the rims are
 * 642 to 644, 712 to 718 and 697 to 704), and 12.3 solves width, pitch and distance as if that row lay in the water's plane. A plate
 * staged so stood its top face 16, 14 and 10 px over the picture's row (the built plate, lowered by its draught, about 8 on Desktop).
 * `stage.ts` carries the solve up the line of sight to the top face: every one of the three lengths times one share, a little under 1.
 */
export const PLATE_DRAUGHT_SHARE = 0.33;
/**
 * The box of the icon over a plate: its side and the gap under it, as shares of the plate's width. The built icon's
 * size has one source, `ICON.spanShare` in `src/world/family/settings.ts` (D77: 0.68 of its plate's width, read off
 * Desktop 01 by the builder of the plates and small icons, which sizes the icon from its plate and places it from the
 * plate too); the side here is the same number, for the stand-in of a code not built yet. The gap is the one at which
 * this box and the built icon coincide (the lead's word, Dec 5, 2026, 3:59 AM MT): that builder stands the icon's foot
 * 0.06 of the width over the plate's top face, which it draws 0.04 of the width (the draught) under the staged box's top.
 */
export const ICON_SIDE_SHARE = 0.68;
export const ICON_GAP_SHARE = 0.02;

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
