// Named settings of the `rain` stand-in stage (kit/spec/MOTION.md 3.4): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Rain`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the cloud,
// 386 to 1079 by 123 to 502; horizon row 616.

import type { FarBox, InShare, UnderShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.54;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.5 };
export const RAIN: UnderShare = { x: 0, w: 0.8, d: 0.4 };
export const OVERCAST: FarBox = { bearingDeg: 0, lowDeg: 20, highDeg: 30, widthDeg: 80, distanceM: 60, depthShare: 0.02 };
