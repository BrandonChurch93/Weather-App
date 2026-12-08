// Named settings of the `cold` stand-in stage (kit/spec/MOTION.md 3.18): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Cold`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the snow crystal, without its ring of light and the thermometer,
// 482 to 904 by 92 to 578; horizon row 602.

import type { FarBox, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 1.15;

/**
 * The sculpture's width, metres (the lead's ruling D40, Dec 5, 2026: a sculpture taller than the cloud's shape is
 * narrower than `world.sculptureWidthM`, so that its whole height stands inside the Now box of MOTION 12.2 on every layout).
 * Starting number from the picture: 422 px against the cloud's about 660 px gives 0.38 m; at this height share the
 * Now box of desktop, the tightest of the three, has room for 0.318 m.
 */
export const SCULPTURE_WIDTH_M = 0.318;

/** How far up its tube the thermometer's liquid stands (MOTION 3.18). */
export const LEVEL_SHARE = 0.2;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.06 };
/** The ring of light's width as a share of the sculpture's (read on the picture: the ring stands out past the crystal on both sides). */
export const HALO_WIDTH_SHARE = 1.68;
/**
 * The ring's box: a SQUARE centred on the sculpture (the lead's order of Dec 6, 2026, 5:35 PM MT: the ring is the world's bow
 * drawer in a round pale setting, which asks a square), as tall in metres as it is wide, a little behind the crystal.
 */
export const HALO: InShare = { x: 0, y: 0, z: -0.2, w: HALO_WIDTH_SHARE, h: HALO_WIDTH_SHARE / SCULPTURE_HEIGHT_SHARE, d: 0.02 };
export const THERMOMETER: InShare = { x: 0.64, y: -0.35, z: 0, w: 0.07, h: 0.57, d: 0.07 };
export const SEA_SMOKE: FarBox = { bearingDeg: 0, lowDeg: 0, highDeg: 2, widthDeg: 100, distanceM: 60, depthShare: 0.02 };
