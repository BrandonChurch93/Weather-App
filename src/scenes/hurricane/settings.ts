// Named settings of the `hurricane` stand-in stage (kit/spec/MOTION.md 3.20): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Hurricane`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the spiral with its two trailing arms,
// 237 to 1135 by 60 to 647; horizon row 643.

import type { InShare, UnderShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.65;

/**
 * The sculpture's width, metres (the lead's ruling D40, Dec 5, 2026: a sculpture taller than the cloud's shape is
 * narrower than `world.sculptureWidthM`, so that its whole height stands inside the Now box of MOTION 12.2 on every layout).
 * Starting number from the picture: 898 px against the cloud's about 660 px gives 0.6 m; at this height share the
 * Now box of desktop, the tightest of the three, has room for 0.562 m.
 */
export const SCULPTURE_WIDTH_M = 0.562;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.5 };
export const EYE: InShare = { x: 0, y: 0, z: 0.3, w: 0.17, h: 0.26, d: 0.1 };
export const RAIN: UnderShare = { x: 0, w: 0.8, d: 0.4 };
