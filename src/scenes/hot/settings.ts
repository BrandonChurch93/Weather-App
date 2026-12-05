// Named settings of the `hot` stand-in stage (kit/spec/MOTION.md 3.17): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Hot`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the orb with its 12 rays, without the thermometer,
// 402 to 986 by 31 to 586; horizon row 646.

import type { AirShare, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.95;

/**
 * The sculpture's width, metres (the lead's ruling D40, Dec 5, 2026: a sculpture taller than the cloud's shape is
 * narrower than `world.sculptureWidthM`, so that its whole height stands inside the Now box of MOTION 12.2 on every layout).
 * Starting number from the picture: 584 px against the cloud's about 660 px gives 0.53 m; at this height share the
 * Now box of desktop, the tightest of the three, has room for 0.385 m.
 */
export const SCULPTURE_WIDTH_M = 0.385;

/** How far up its tube the thermometer's liquid stands (MOTION 3.17). */
export const LEVEL_SHARE = 0.7;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.08 };
export const ORB: InShare = { x: 0, y: 0, z: 0, w: 0.5, h: 0.5, d: 0.5 };
export const THERMOMETER: InShare = { x: 0.68, y: -0.14, z: 0, w: 0.07, h: 0.7, d: 0.07 };
export const HAZE: AirShare = { x: 0, z: -1, w: 4, d: 1, top: 0.1 };
