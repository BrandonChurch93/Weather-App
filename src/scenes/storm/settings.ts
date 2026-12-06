// Named settings of the `storm` stand-in stage. The slab's height and turn
// and the rod's width are read off kit/spec/MOTION.md 12.8 and the table of
// 12.6, which give them no config key; the rest are starting numbers.

import type { Layout } from '../../core/config';

/** The slab's top face over the resting water, metres (MOTION 12.8). */
export const SLAB_TOP_M = 0.03;
/**
 * The slab is a piece of the map and is not square to the frame (MOTION 12.8): "its near edge falls to the right by about 4 degrees
 * on desktop and on iPad (93 px across the frame on desktop, 80 on iPad)". That is the fall SEEN, in px across the frame; it is not
 * the turn in the world. (Until Dec 6, 2026 this file turned the slab 4 degrees in the world, which is seen as about 30 px across
 * the Desktop frame: a misreading, mended under the lead's ruling a of 6:14 AM MT.) The turn in the world is worked out from it on
 * the layout of `SLAB_READ_ON`, since the slab is rigid glass (SP35) and is one box on the three layouts.
 * The kit's 93 px is a starting number read by eye; the figure fitted is the picture's (the lead's order of Dec 6, 2026, 6:33 AM
 * MT): the four rows MEASURED on Desktop 13 at full size, the near edge 649 at the frame's left edge and 748 at its right, the
 * far edge about 447 and about 482. One flat box seen by the camera of MOTION 12.8 has three numbers to give (the turn, and the
 * row each edge crosses the axis on), and its two edges are parallel in the world, so the far edge falls less than the picture's
 * (24 px across the frame for the picture's 35). Fitted by least squares on the four rows: a near fall of 101.6 px (a turn of
 * 13.5 degrees in the world), the near edge on row 710.0 at the axis and the far on 468.2; the four misses are 1.5 px high and
 * 1.1 low on the near edge, 6.6 low and 4.7 high on the far.
 */
export const SLAB_READ_ON: Layout = 'desktop';
export const SLAB_NEAR_FALL_PX = 101.6;
/**
 * The slab's two long edges on the frame of `SLAB_READ_ON`, the rows they cross the sculpture's axis on, CSS px. MEASURED on
 * Desktop 13 at full size with a grid, about 3 px either way (the lead's ruling a): the near edge of the top face runs from row 649
 * at the frame's left edge to 748 at its right, so 710 at the axis (column 867); the far edge from about 447 to about 482, so 468.
 * The two rows here are the fit's (the note above). With the camera of MOTION 12.8 that is a slab from about 0.33 m in front of
 * the axis to about 2.08 m behind it.
 */
export const SLAB_EDGE_ROWS = { near: 710, far: 468.2 } as const;
/**
 * The slab's width as a multiple of the widest frame at its far edge on the axis, so both side edges cut it on every layout of
 * `SLAB_LAYOUTS` however it is turned (the sculpture's axis is not the frame's middle column on Desktop and iPad).
 */
export const SLAB_OVERRUN = 2;
export const SLAB_LAYOUTS: readonly Layout[] = ['desktop', 'ipad', 'iphone'];

/** The rod's width in metres: 27 CSS px seen on desktop at 1.06 m (MOTION 12.6). */
export const ROD_WIDTH_M = 0.027;

/**
 * The sculpture, a named stand-in in three boxes of the one part (the lead's ruling c of 6:14 AM MT, Dec 6, 2026): the anvil top,
 * the tower under it and the base disc, by the footprint of the approved picture, so that air shows where the picture has air.
 * Each box's width is a share of the sculpture's width and its height a share of the sculpture's height, top to bottom; the three
 * heights add to 1. MEASURED on Desktop 13 at full size with a grid, about 4 px either way: the whole 592 px wide (571 to 1163) and
 * 444 tall (133 to 577); the top its whole width over rows 133 to 258; the tower about 180 px wide (742 to 925 at its head, 770 to
 * 905 at its waist) over rows 258 to 535; the base disc about 240 px wide (720 to 960) over rows 535 to 577.
 */
export const SCULPTURE_BOXES = [
  { name: 'top', widthShare: 1, heightShare: 0.28 },
  { name: 'tower', widthShare: 0.3, heightShare: 0.625 },
  { name: 'base', widthShare: 0.405, heightShare: 0.095 },
] as const;

/** A sculpture box's depth, and the rain curtain's width and depth, as shares of the sculpture's width (the box's own for its depth). */
export const SCULPTURE_DEPTH_SHARE = 0.5;
export const CURTAIN_WIDTH_SHARE = 0.5;
export const CURTAIN_DEPTH_SHARE = 0.25;
