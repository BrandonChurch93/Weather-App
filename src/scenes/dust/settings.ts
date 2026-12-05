// Named settings of the `dust` stand-in stage (kit/spec/MOTION.md 3.15): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Dust`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the wind sculpture: three streams,
// 282 to 1101 by 133 to 542; horizon row 685.

import type { AirShare, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.49;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.3 };
export const HEAP: InShare = { x: 0.35, y: 0.4, z: 0.2, w: 0.15, h: 0.12, d: 0.1 };
export const DUST: AirShare = { x: 0, z: -1, w: 8, d: 1, top: 0.8 };
