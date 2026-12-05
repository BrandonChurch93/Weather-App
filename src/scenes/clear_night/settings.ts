// Named settings of the `clear_night` stand-in stage (kit/spec/MOTION.md 3.21): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Clear Night`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the crescent,
// 535 to 945 by 133 to 578; horizon row 607.

import type { FarBox, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 1.08;

/**
 * The sculpture's width, metres (the lead's ruling D40, Dec 5, 2026: a sculpture taller than the cloud's shape is
 * narrower than `world.sculptureWidthM`, so that its whole height stands inside the Now box of MOTION 12.2 on every layout).
 * Starting number from the picture: 410 px against the cloud's about 660 px gives 0.37 m; at this height share the
 * Now box of desktop, the tightest of the three, has room for 0.338 m.
 */
export const SCULPTURE_WIDTH_M = 0.338;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.2 };
export const MIST: InShare = { x: 0, y: -0.25, z: 0.2, w: 1.1, h: 0.3, d: 0.1 };
export const MILKY_WAY: FarBox = { bearingDeg: 14, lowDeg: 6, highDeg: 24, widthDeg: 8, distanceM: 60, depthShare: 0.02 };
/** The small stars beside the sculpture, one box a star. */
export const SMALL_STARS: readonly InShare[] = [
  { x: -0.57, y: 0.3, z: 0, w: 0.08, h: 0.08, d: 0.02 },
  { x: 0.71, y: 0.35, z: 0, w: 0.08, h: 0.08, d: 0.02 },
  { x: 0.32, y: 0.09, z: 0, w: 0.08, h: 0.08, d: 0.02 },
  { x: 0.57, y: -0.37, z: 0, w: 0.08, h: 0.08, d: 0.02 },
];
