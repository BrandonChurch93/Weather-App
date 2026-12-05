// Named settings of the `haze` stand-in stage (kit/spec/MOTION.md 3.13): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Haze`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the orb with its rays,
// 504 to 928 by 145 to 564; horizon row 655.

import type { FarBox, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.99;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.08 };
export const ORB: InShare = { x: 0, y: 0, z: 0, w: 0.5, h: 0.5, d: 0.5 };
export const BAND: FarBox = { bearingDeg: 0, lowDeg: 2, highDeg: 6, widthDeg: 100, distanceM: 60, depthShare: 0.02 };
