// Named settings of the `hot` stand-in stage (kit/spec/MOTION.md 3.17): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Hot`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the orb with its 12 rays, without the thermometer,
// 402 to 986 by 31 to 586; horizon row 646.

import type { FarBox, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.95;

/**
 * The sculpture's width, metres (the lead's ruling D40, Dec 5, 2026: a sculpture taller than the cloud's shape is
 * narrower than `world.sculptureWidthM`, so that its whole height stands inside the Now box of MOTION 12.2 on every layout).
 * Starting number from the picture: 584 px against the cloud's about 660 px gives 0.53 m; at this height share the
 * Now box of desktop, the tightest of the three, has room for 0.385 m.
 */
export const SCULPTURE_WIDTH_M = 0.385;

/** How far up its tube the thermometer's liquid stands (MOTION 3.17). */
export const LEVEL_SHARE = 0.7;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.08 };
export const ORB: InShare = { x: 0, y: 0, z: 0, w: 0.5, h: 0.5, d: 0.5 };
export const THERMOMETER: InShare = { x: 0.68, y: -0.14, z: 0, w: 0.07, h: 0.7, d: 0.07 };
/**
 * The haze off the water, a far box as Cold's sea smoke is (the lead's ruling of Dec 8, 2026, 5:23 and 5:26 AM MT, the vapour's
 * fitted box): 20 m away, from 0.28 degrees under the horizon to 2.2 over it. It was a box of air 4 sculptures wide on the near
 * water, 1 sculpture behind the orb: as handed the streak lay on the near water left of centre and on iPhone crossed the hour
 * ring's lower left. highDeg 5 (was 2.2), Dec 11, 2026, the vapour's line under order 278 (the lead's fault row D545, Hot has no rising
 * columns): at 2.2 the haze was a strip about 30 px high on Desktop; the picture's steam stands about 4 degrees over the line.
 * lowDeg -3 and highDeg 3 (were -0.28 and 5), Dec 11, 2026, 11:03 PM MT, the vapour's line under order 278: over the line the
 * steam was a ribbon in the sky; the picture's stands on the sea, its foot on the near water and its top a little over the line.
 * lowDeg -4.5 and highDeg 1.8 (were -3 and 3), Dec 12, 2026, 3:27 AM MT, the vapour's line under order 278: at -3 to 3 the steam
 * still read as a row of pale lumps lying across the line, half of each in the sky; here it lies on the water under the line and
 * its foot ends over the day row on Desktop (at -6 to 1.5 it stood behind the day row's small figures). By stills, frame 240.
 */
export const HAZE: FarBox = { bearingDeg: 0, lowDeg: -4.5, highDeg: 1.8, widthDeg: 100, distanceM: 20, depthShare: 0.06 };
