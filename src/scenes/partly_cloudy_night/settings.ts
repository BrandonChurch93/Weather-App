// Named settings of the `partly_cloudy_night` stand-in stage (kit/spec/MOTION.md 3.23): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Partly Cloudy Night`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the crescent with the small cloud in front,
// 471 to 954 by 94 to 604; horizon row 649.

import type { FarBox, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 1.05;

/**
 * The sculpture's width, metres (the lead's ruling D40, Dec 5, 2026: a sculpture taller than the cloud's shape is
 * narrower than `world.sculptureWidthM`, so that its whole height stands inside the Now box of MOTION 12.2 on every layout).
 * Starting number from the picture: 483 px against the cloud's about 660 px gives 0.44 m; at this height share the
 * Now box of desktop, the tightest of the three, has room for 0.348 m.
 */
export const SCULPTURE_WIDTH_M = 0.348;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.2 };
export const CLOUD: InShare = { x: -0.1, y: -0.28, z: 0.3, w: 0.7, h: 0.3, d: 0.3 };
export const NIGHT_CLOUD: FarBox = { bearingDeg: 0, lowDeg: 20, highDeg: 30, widthDeg: 80, distanceM: 60, depthShare: 0.02 };
/** The small stars beside the sculpture, one box a star. */
export const SMALL_STARS: readonly InShare[] = [
  { x: -0.56, y: 0.32, z: 0, w: 0.08, h: 0.08, d: 0.02 },
  { x: 0.32, y: 0.1, z: 0, w: 0.08, h: 0.08, d: 0.02 },
  { x: 0.59, y: -0.38, z: 0, w: 0.08, h: 0.08, d: 0.02 },
];
