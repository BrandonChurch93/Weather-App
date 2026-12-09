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
 * open item). The third: MEASURED on `Showcase Full Moon` at 1 to 1, its body's box px 1,910 to 1,967 by 991 to 1,068
 * of 2,816 by 1,584 (the pixels over the ground's median + 60; a mote of light up and right of it is not the star)
 * against the ball's box 987 to 1,815 by 296 to 1,116, so its middle stands at (0.65, -0.39) of the ball's box. It is
 * the smallest of the three. It takes the two motions the kit gives the others (`hover`, `twinkle`) and nothing new.
 * The left one: by a ruler at 4 to 1 on the picture and on the Desktop close view at frame 240 (Dec 8, 2026, the lead's
 * word of 10:27 PM MT) its body's middle stood at px (800.5, 813.5) against the picture's (809.5, 809.5) with the row at
 * (-0.73, -0.13); the ball is 825 px wide there, so the row is (-0.72, -0.125).
 */
export const SMALL_STARS: readonly InShare[] = [
  { x: 0.7, y: 0.3, z: 0, w: 0.08, h: 0.08, d: 0.02 },
  { x: -0.72, y: -0.125, z: 0, w: 0.08, h: 0.08, d: 0.02 },
  { x: 0.65, y: -0.39, z: 0, w: 0.08, h: 0.08, d: 0.02 },
];
/**
 * The name each star carries, seat by seat (`now.star.N`). A move pairs objects by name, and from partly cloudy night the stars
 * stay glass and travel (`KIND_BODIES.stays`, src/motion/travellers.ts): by these names each goes to the seat nearest its own
 * (upper left to left, middle right to upper right, lower right to lower right), so only one passes behind the ball. The seats'
 * order, and with it each star's size and its start in the hover, is untouched.
 */
export const SMALL_STAR_NAMES: readonly number[] = [1, 0, 2];
