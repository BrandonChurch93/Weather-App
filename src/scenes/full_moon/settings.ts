// Named settings of the `full_moon` stand-in stage (kit/spec/MOTION.md 3.24): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Full Moon`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the sphere,
// 494 to 904 by 149 to 554; horizon row 643.

import type { InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.99;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 1 };
/** The small stars beside the sculpture, one box a star. */
export const SMALL_STARS: readonly InShare[] = [
  { x: 0.7, y: 0.3, z: 0, w: 0.08, h: 0.08, d: 0.02 },
  { x: -0.73, y: -0.13, z: 0, w: 0.08, h: 0.08, d: 0.02 },
];
