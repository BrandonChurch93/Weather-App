// Named settings of the `cold` stand-in stage (kit/spec/MOTION.md 3.18): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Cold`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the snow crystal, without its ring of light and the thermometer,
// 482 to 904 by 92 to 578; horizon row 602.

import type { FarBox, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 1.15;

/** How far up its tube the thermometer's liquid stands (MOTION 3.18). */
export const LEVEL_SHARE = 0.2;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.06 };
export const HALO: InShare = { x: 0, y: 0.62, z: -0.2, w: 1.68, h: 0.04, d: 0.02 };
export const THERMOMETER: InShare = { x: 0.64, y: -0.35, z: 0, w: 0.07, h: 0.57, d: 0.07 };
export const SEA_SMOKE: FarBox = { bearingDeg: 0, lowDeg: 0, highDeg: 2, widthDeg: 100, distanceM: 60, depthShare: 0.02 };
