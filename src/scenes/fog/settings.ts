// Named settings of the `fog` stand-in stage (kit/spec/MOTION.md 3.12): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Fog`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the cloud,
// 381 to 1065 by 120 to 535; horizon not seen (fog).

import type { AirShare, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.61;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.5 };
export const FOG: AirShare = { x: 0, z: -1, w: 8, d: 1, top: 0.6 };
