// Named settings of the `stars` stand-in stage (kit/spec/MOTION.md 3.22): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Clear Night Moon Down`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the large eight-pointed star,
// 470 to 872 by 145 to 602; horizon row 602.

import type { FarBox, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 1.14;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.1 };
export const MILKY_WAY: FarBox = { bearingDeg: 14, lowDeg: 6, highDeg: 24, widthDeg: 8, distanceM: 60, depthShare: 0.02 };
/** The small stars beside the sculpture, one box a star. */
export const SMALL_STARS: readonly InShare[] = [
  { x: 0.34, y: 0.36, z: 0, w: 0.15, h: 0.15, d: 0.02 },
  { x: 0.46, y: 0.23, z: 0, w: 0.15, h: 0.15, d: 0.02 },
  { x: -0.68, y: -0.16, z: 0, w: 0.15, h: 0.15, d: 0.02 },
  { x: 0.43, y: -0.27, z: 0, w: 0.15, h: 0.15, d: 0.02 },
];
