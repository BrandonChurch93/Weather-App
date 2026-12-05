// Named settings of the `northern_lights` stand-in stage (kit/spec/MOTION.md 3.25): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Northern Lights`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the crescent,
// 464 to 983 by 109 to 604; horizon row 632.

import type { FarBox, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.95;

/**
 * The sculpture's width, metres (the lead's ruling D40, Dec 5, 2026: a sculpture taller than the cloud's shape is
 * narrower than `world.sculptureWidthM`, so that its whole height stands inside the Now box of MOTION 12.2 on every layout).
 * Starting number from the picture: 519 px against the cloud's about 660 px gives 0.47 m; at this height share the
 * Now box of desktop, the tightest of the three, has room for 0.385 m.
 */
export const SCULPTURE_WIDTH_M = 0.385;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.2 };
export const ICE_CRYSTALS: InShare = { x: 0, y: -0.42, z: 0.2, w: 0.6, h: 0.12, d: 0.1 };
export const CURTAINS: FarBox = { bearingDeg: 0, lowDeg: 20, highDeg: 30, widthDeg: 80, distanceM: 60, depthShare: 0.02 };
export const SHORELINE: FarBox = { bearingDeg: 0, lowDeg: 0, highDeg: 0.6, widthDeg: 100, distanceM: 60, depthShare: 0.02 };
