// Named settings of the `sunny` stand-in stage (kit/spec/MOTION.md 3.1): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Sunny`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the orb with its 12 rays,
// 439 to 963 by 126 to 620; horizon row 652.

import type { FarBox, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.94;

/**
 * The sculpture's width, metres (the lead's ruling D40, Dec 5, 2026: a sculpture taller than the cloud's shape is
 * narrower than `world.sculptureWidthM`, so that its whole height stands inside the Now box of MOTION 12.2 on every layout).
 * Starting number from the picture: 524 px against the cloud's about 660 px gives 0.48 m; at this height share the
 * Now box of desktop, the tightest of the three, has room for 0.389 m.
 */
export const SCULPTURE_WIDTH_M = 0.389;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.08 };
export const ORB: InShare = { x: 0, y: 0, z: 0, w: 0.5, h: 0.5, d: 0.5 };
export const CORE: InShare = { x: 0, y: 0, z: 0.3, w: 0.3, h: 0.3, d: 0.3 };
export const HORIZON_CLOUD: FarBox = { bearingDeg: 0, lowDeg: 0, highDeg: 3, widthDeg: 60, distanceM: 60, depthShare: 0.02 };
