// Named settings of the `snow` stand-in stage (kit/spec/MOTION.md 3.9): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Snow`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the cloud,
// 391 to 1043 by 109 to 488; horizon row 596.

import type { InShare, UnderShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.58;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.5 };
export const CAP: InShare = { x: 0, y: 0.45, z: 0, w: 0.6, h: 0.1, d: 0.4 };
export const SNOW: UnderShare = { x: 0, w: 0.6, d: 0.3 };
