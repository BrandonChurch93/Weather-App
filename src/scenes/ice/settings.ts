// Named settings of the `ice` stand-in stage (kit/spec/MOTION.md 3.11): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Freezing Rain and Sleet`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the cloud, without its icicles,
// 407 to 1029 by 101 to 446; horizon row 646.

import type { AirShare, InShare, UnderShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.55;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.5 };
export const ICICLES: InShare = { x: 0, y: -0.69, z: 0, w: 0.7, h: 0.38, d: 0.3 };
export const SLEET: UnderShare = { x: 0, w: 0.7, d: 0.35 };
/**
 * The round plate of ice on the water. Fitted to the approved picture on the close-up (Desktop, 2816 by 1584; the lead's
 * order of 3:58 PM MT, Dec 6, 2026): the picture's plate stands from column 322 to 2478 (half its width 1,078 px) and
 * the foot of its near edge on row 1548. A round plate of this width, this far behind the axis and this far left of it,
 * is seen by the close-up's camera from column 322 to 2478 with the foot of its near edge on row 1548. Its far edge
 * stands on row 1336 where the picture's stands near 1400: the picture's horizon is 30 px lower than the close-up
 * camera's, which is one camera for every kind and is not moved for one. Before: 0, 0, 1.4, 1.4 (columns 450 to 2494,
 * the foot of the near edge on row 1604, off the frame's foot).
 */
export const PLATE: AirShare = { x: -0.053, z: -0.349, w: 1.78, d: 1.78, top: 0.02 };
