// Named settings of the `tornado` stand-in stage (kit/spec/MOTION.md 3.19): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Tornado`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the wide flat cloud,
// 282 to 1139 by 99 to 485; horizon row 659.

import type { AirShare, InShare, UnderShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.45;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.5 };
export const SPIRAL: InShare = { x: 0, y: 0, z: 0.3, w: 0.3, h: 0.6, d: 0.1 };
export const FUNNEL: UnderShare = { x: 0, w: 0.15, d: 0.15 };
export const SPRAY: AirShare = { x: 0, z: 0, w: 0.4, d: 0.4, top: 0.06 };
export const RAIN: UnderShare = { x: 0.35, w: 0.2, d: 0.2 };
