// Named settings of the `rainbow` stand-in stage: the sizes of boxes no config
// key gives. Starting numbers, chosen by eye on the three Now pictures; none
// is measured. They go when the built parts bring their own shapes.

import type { Layout } from '../../core/config';

/** The sculpture's depth as a share of its width. */
export const SCULPTURE_DEPTH_SHARE = 0.5;

/** The rain's box under the sculpture: its width and depth as shares of the sculpture's. */
export const RAIN_WIDTH_SHARE = 0.5;
export const RAIN_DEPTH_SHARE = 0.25;

/** The hours marked on the ring, one box each, at their clock positions. */
export const RING_HOURS = 12;
/** An hour's box: across the ring, along it and through it, as shares of the ring's radius. */
export const RING_HOUR_BOX = [0.07, 0.16, 0.07] as const;

/** The plates in the row. */
export const PLATE_COUNT: Readonly<Record<Layout, number>> = { desktop: 7, ipad: 7, iphone: 5 };
/** A plate's thickness as a share of its width. */
export const PLATE_THICK_SHARE = 0.12;
/** The icon over a plate: its side and the gap under it, as shares of the plate's width. */
export const ICON_SIDE_SHARE = 0.42;
export const ICON_GAP_SHARE = 0.18;
