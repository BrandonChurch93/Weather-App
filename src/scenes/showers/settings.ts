// Named settings of the `showers` stand-in stage (kit/spec/MOTION.md 3.5): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Showers`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the cloud with the sun behind its upper right,
// 321 to 978 by 92 to 536; horizon row 652.

import type { InShare, UnderShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.68;

export const SCULPTURE: InShare = { x: -0.08, y: -0.14, z: 0, w: 0.84, h: 0.72, d: 0.5 };
export const SUN: InShare = { x: 0.25, y: 0.2, z: -0.3, w: 0.46, h: 0.6, d: 0.1 };
export const RAIN: UnderShare = { x: -0.08, w: 0.6, d: 0.3 };
