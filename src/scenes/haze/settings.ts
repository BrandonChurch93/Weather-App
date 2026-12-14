// Named settings of the `haze` stand-in stage (kit/spec/MOTION.md 3.13): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Haze`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the orb with its rays,
// 504 to 928 by 145 to 564; horizon row 655.

import type { FarBox, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.98;

/**
 * The sculpture's width, metres (the lead's ruling D40, Dec 5, 2026: a sculpture taller than the cloud's shape is
 * narrower than `world.sculptureWidthM`, so that its whole height stands inside the Now box of MOTION 12.2 on every layout).
 * Starting number from the picture: 424 px against the cloud's about 660 px gives 0.39 m; at this height share the
 * Now box of desktop, the tightest of the three, has room for 0.373 m.
 */
export const SCULPTURE_WIDTH_M = 0.373;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.08 };
export const ORB: InShare = { x: 0, y: 0, z: 0, w: 0.5, h: 0.5, d: 0.5 };
/**
 * The band, far off. Its height in the sky is not a number of its own any more but the orb's (LAB, D1675, Dec 14, 2026,
 * 4:54 AM MT). MEASURED on the approved picture: the band's middle lies 0.63 of the glass's radius under the orb's
 * middle and it is 210 to 300 px deep at half its dark, a quarter to a third of the sculpture's width (the box is a little taller than what reads dark). At 6 to 10 degrees
 * for every layout it lay 1.1 radii under the orb on Desktop and over the orb's head on iPad and iPhone, whose
 * cameras stand farther off and see the orb lower. `under`: how far under the sculpture's middle the band's middle
 * is seen from the rest camera, a share of the sculpture's height. `tall`: the box's height as it is seen at the
 * sculpture, a share of the sculpture's width.
 * Cell F2 (5:42 AM MT the same day): `under` 0.16 to 0.1. MEASURED on Desktop at 1 PM with the band's head made firm
 * (../../world/haze/settings.ts, cell F1): the band's line across the disc stood 0.27 of the ball's radius under its
 * middle, the picture's 0.11; at 0.1 it stands at 0.06 to 0.13.
 * Cell H2 (6:16 AM MT): with the head softened (cell H1) the line rose to the ball's middle; `under` 0.1 to 0.13
 * brings it back to 0.10 of the radius under (MEASURED, Desktop, 1 PM).
 * `ring` (the lead's D1736, 2: on iPad and iPhone the band ran across the hour ring's icons): `under` and `tall`
 * where the hour ring is seen. Cell K3 kept the band inside the ring by its reach; SEEN at 8:50 PM on iPad it read
 * as a dark stain behind the Moon. Cells R1 to R5 (7:08 to 7:24 AM MT): by its own height instead, the whole
 * width, lower and thinner, so it runs between the ring's three o'clock seats and its four o'clock seats and
 * crosses none. The seats' icons reach 0.12 of the ring's radius either side of their rows, which stand at the
 * ring's middle and half a radius under it; the ball's middle stands 0.17 of a radius over the ring's (iPad; iPhone
 * 0.15). The cut across the disc is given up on these layouts: the band passes under the ball's foot.
 * Cells B1 to B5 (7:50 to 8:00 AM MT, the lead's D1756 and D1760: R5 read as a straight ruled stripe across the
 * ring, and stood as a pale stripe under the Moon at 10 PM). `ring` is now by layout, four numbers: `under`,
 * `tall`, `fine` (how many times finer the bank's lumps run across the width, so both edges break into lumps
 * instead of one level line) and `share` (of the bank's thickness, so it reads as haze lying low and not as a
 * drawn bar). On these layouts the band goes with the day: ../../world/haze/index.ts takes its thickness to
 * nothing at full night, so nothing of it stands under the Moon. MEASURED at 1 PM as above: iPad, the three
 * o'clock seats' lower edge 0.97 and 1.00, the darkest 0.78 and 0.86 at 0.25 of a radius under; iPhone 0.92 and
 * 0.98, the darkest 0.82 and 0.64 at 0.30 under, the four o'clock seats' upper edge 0.83 and 0.71 (the ground's
 * line stands there). At 10 PM on iPad the sky under the Moon reads level with main, 10 to 11 of 255.
 * Cells B6 and B7 (8:08 AM MT, iPad only): 2.5 times finer drew one firmer streak (dropped); 6 times finer with
 * 0.75 of the thickness and `tall` 0.17 parts the bank into separate patches with clear sky between (MEASURED at
 * 1 PM: the three o'clock seats' lower edge 0.93 and 0.98, the darkest 0.87 and 0.79).
 */
export const BAND: Omit<FarBox, 'lowDeg' | 'highDeg'> & { under: number; tall: number; ring: Readonly<Record<string, readonly [number, number, number, number]>> } = { bearingDeg: 0, under: 0.13, tall: 0.42, widthDeg: 140, distanceM: 60, depthShare: 0.02, ring: { ipad: [0.44, 0.17, 6, 0.75], iphone: [0.41, 0.14, 4, 0.7] } };
