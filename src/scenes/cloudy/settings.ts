// Named settings of the `cloudy` stand-in stage (kit/spec/MOTION.md 3.3): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Cloudy`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the two clouds,
// 366 to 1058 by 113 to 528; horizon row 602.

import type { FarBox, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.59;

export const SCULPTURE: InShare = { x: -0.1, y: -0.1, z: 0, w: 0.8, h: 0.8, d: 0.5 };
export const BACK_CLOUD: InShare = { x: 0.2, y: 0.1, z: -0.4, w: 0.6, h: 0.8, d: 0.3 };
export const OVERCAST: FarBox = { bearingDeg: 0, lowDeg: 20, highDeg: 30, widthDeg: 80, distanceM: 60, depthShare: 0.02 };
