// Named settings of the `storm` stand-in stage. The slab's height and turn
// and the rod's width are read off kit/spec/MOTION.md 12.8 and the table of
// 12.6, which give them no config key; the rest are starting numbers.

import type { Layout } from '../../core/config';

/** The slab's top face over the resting water, metres (MOTION 12.8). */
export const SLAB_TOP_M = 0.03;
/** The slab is a piece of the map and is not square to the frame: its near edge falls to the right by about 4 degrees (MOTION 12.8). */
export const SLAB_TURN_DEG = -4;
/**
 * The slab's depth in metres, and its width as a multiple of the frame's width at the sculpture, so both side edges cut it. The slab is
 * rigid glass (SP35): one width on the layouts of `SLAB_LAYOUTS`, the widest of their frames at the sculpture times the overrun.
 */
export const SLAB_DEPTH_M = 1.2;
export const SLAB_OVERRUN = 3;
export const SLAB_LAYOUTS: readonly Layout[] = ['desktop', 'ipad', 'iphone'];

/** The rod's width in metres: 27 CSS px seen on desktop at 1.06 m (MOTION 12.6). */
export const ROD_WIDTH_M = 0.027;

/** The sculpture's depth and the rain curtain's width and depth, as shares of the sculpture's width. */
export const SCULPTURE_DEPTH_SHARE = 0.5;
export const CURTAIN_WIDTH_SHARE = 0.5;
export const CURTAIN_DEPTH_SHARE = 0.25;
