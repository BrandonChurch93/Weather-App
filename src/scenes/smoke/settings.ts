// Named settings of the `smoke` stand-in stage (kit/spec/MOTION.md 3.14): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Smoke`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the orb with its rays,
// 500 to 929 by 121 to 536; horizon row 690.

import type { AirShare, FarBox, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.96;

/**
 * The sculpture's width, metres (the lead's ruling D40, Dec 5, 2026: a sculpture taller than the cloud's shape is
 * narrower than `world.sculptureWidthM`, so that its whole height stands inside the Now box of MOTION 12.2 on every layout).
 * Starting number from the picture: 429 px against the cloud's about 660 px gives 0.39 m; at this height share the
 * Now box of desktop, the tightest of the three, has room for 0.381 m.
 */
export const SCULPTURE_WIDTH_M = 0.381;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.08 };
export const ORB: InShare = { x: 0, y: 0, z: 0, w: 0.5, h: 0.5, d: 0.5 };
// The billows' box (src/world/smoke/): the cards of smoke stand in it, from the horizon up past the frame's top on every
// layout and wider than the frame, so no card's edge is in the frame at rest. Starting numbers.
export const BILLOWS: FarBox = { bearingDeg: 0, lowDeg: 0, highDeg: 40, widthDeg: 110, distanceM: 60, depthShare: 0.02 };
export const EMBERS: AirShare = { x: 0, z: -1, w: 3, d: 1, top: 0.3 };
