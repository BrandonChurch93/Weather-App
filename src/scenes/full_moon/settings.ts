// Named settings of the `full_moon` stand-in stage (kit/spec/MOTION.md 3.24): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Full Moon`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the sphere,
// 494 to 904 by 149 to 554; horizon row 643.

import type { InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.98;

/**
 * The sculpture's width, metres (the lead's ruling D40, Dec 5, 2026: a sculpture taller than the cloud's shape is
 * narrower than `world.sculptureWidthM`, so that its whole height stands inside the Now box of MOTION 12.2 on every layout).
 * Starting number from the picture: 410 px against the cloud's about 660 px gives 0.37 m; at this height share the
 * Now box of desktop, the tightest of the three, has room for 0.373 m.
 */
export const SCULPTURE_WIDTH_M = 0.37;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 1 };
/**
 * The small stars beside the sculpture, one box a star. THREE, as the picture shows them (the lead's ruling of Dec 8,
 * 2026, 10:04 PM MT: the picture wins over kit/spec/MOTION.md lines 671 and 675, which say two; put to Brandon as an
 * open item). The third: MEASURED on `Showcase Full Moon` at 1 to 1, its bright box px 1,910 to 1,989 by 970 to 1,068
 * of 2,816 by 1,584 against the ball's box 987 to 1,815 by 296 to 1,116, so its middle stands at (0.66, -0.38) of the
 * ball's box. It takes the two motions the kit gives the others (`hover`, `twinkle`) and nothing new.
 */
export const SMALL_STARS: readonly InShare[] = [
  { x: 0.7, y: 0.3, z: 0, w: 0.08, h: 0.08, d: 0.02 },
  { x: -0.73, y: -0.13, z: 0, w: 0.08, h: 0.08, d: 0.02 },
  { x: 0.66, y: -0.38, z: 0, w: 0.08, h: 0.08, d: 0.02 },
];
