// Named settings of the `partly_cloudy` stand-in stage (kit/spec/MOTION.md 3.2): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Partly Cloudy`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the cloud with the sun behind its upper right,
// 333 to 1002 by 89 to 541; horizon row 649.

import type { InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.67;

/**
 * The sculpture's width, metres (the lead's ruling D40, Dec 5, 2026: a sculpture taller than the cloud's shape is
 * narrower than `world.sculptureWidthM`, so that its whole height stands inside the Now box of MOTION 12.2 on every layout).
 * Starting number from the picture: 669 px against the cloud's about 660 px gives 0.6 m; at this height share the
 * Now box of desktop, the tightest of the three, has room for 0.546 m.
 */
export const SCULPTURE_WIDTH_M = 0.546;

export const SCULPTURE: InShare = { x: -0.08, y: -0.14, z: 0, w: 0.84, h: 0.72, d: 0.5 };
export const SUN: InShare = { x: 0.27, y: 0.2, z: -0.3, w: 0.46, h: 0.6, d: 0.1 };
