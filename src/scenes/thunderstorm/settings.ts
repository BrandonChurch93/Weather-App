// Named settings of the `thunderstorm` stand-in stage (kit/spec/MOTION.md 3.8): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Thunderstorm`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the storm cloud,
// 410 to 1033 by 116 to 473; horizon row 647.

import type { InShare, UnderShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.57;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.5 };
export const LIGHTNING: InShare = { x: 0, y: 0, z: 0.3, w: 0.4, h: 0.5, d: 0.2 };
export const BOLT: UnderShare = { x: 0.05, w: 0.04, d: 0.04 };
export const RAIN: UnderShare = { x: 0, w: 0.8, d: 0.4 };
