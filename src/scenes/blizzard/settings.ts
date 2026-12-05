// Named settings of the `blizzard` stand-in stage (kit/spec/MOTION.md 3.10): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Blizzard`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the cloud,
// 400 to 1040 by 110 to 500; horizon row 595.

import type { AirShare, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.61;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.5 };
export const PLUME: InShare = { x: 0.7, y: 0, z: 0, w: 0.4, h: 0.5, d: 0.3 };
export const SNOW: AirShare = { x: 0, z: -1, w: 6, d: 1, top: 1.3 };
