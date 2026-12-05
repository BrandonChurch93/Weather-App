// Named settings of the `windy` stand-in stage (kit/spec/MOTION.md 3.16): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Windy`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the wind sculpture: three streams,
// 253 to 1098 by 109 to 572; horizon row 652.

import type { FarBox, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.55;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.3 };
export const VAPOUR: InShare = { x: 0.3, y: 0.2, z: 0.25, w: 0.5, h: 0.4, d: 0.1 };
export const HIGH_CLOUD: FarBox = { bearingDeg: 0, lowDeg: 20, highDeg: 30, widthDeg: 80, distanceM: 60, depthShare: 0.02 };
