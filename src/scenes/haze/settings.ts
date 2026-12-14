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
 * Cells B1 to B7 (7:50 to 8:10 AM MT, the lead's D1756 and D1760: R5 read as a straight ruled stripe across the
 * ring and stood as a pale stripe under the Moon at 10 PM): the low band broken into finer lumps and thinner. The
 * lead at 8:10 AM MT: still level across the ring, and no band across the disc.
 * Cells G1 to G5 (8:14 to 8:24 AM MT): the band stands where the open frame's does, behind the ball, right across
 * the frame; it is left out in a round clearing about each of the ring's two side seats (three and nine o'clock,
 * the only seats at the band's height), so it passes behind the ring and crosses no seat, by its own reach, and
 * no icon is dimmed. Cells G1 to G3 left it out in an upright slot either side: SEEN on iPhone, the slot's edges
 * stood as walls (G2), and widened they left a blob behind the ball (G3).
 * Cells H1 to H3 (8:38 to 8:43 AM MT, the lead's D1782: G5's band darkened the ball's lower half and read as a
 * shadow across the disc; the clearings read as halos with an edge). `ring` is by layout [`under`, `tall`, reach,
 * share, disc]: the clearing reaches `reach` of the ring's radius about the seat's middle and comes in from
 * ../../world/haze/settings.ts `seat` of that outward, eased at both ends, so no edge of it can be followed; the
 * band outside the ball takes `share` of what it takes on the open frame, and the draw across the body keeps
 * `disc` of its own, so the disc is seen through the band (MEASURED at 1 PM, cell H2 with 0.35: the body's lower
 * half 0.93 of its upper in light; the approved picture's is 0.63, G5's was 0.65). On these layouts the band goes
 * with the day (../../world/haze/index.ts): nothing of it at full night, and none of the night's own light, so
 * nothing stands under the Moon.
 * Cell L1 (9:00 AM MT, bytes given back): both layouts' rows had come to the open frame's `under` and `tall` and to
 * one set of shares, so `ring` is ONE row for wherever the hour ring is seen: [reach, share, disc].
 * Cells T1 to T5 (9:08 to 9:17 AM MT, the lead's D1788: nearer the picture's disc, the lower half a level haze band
 * seen through the disc and not the glass darkened like a shadow): `disc` 0.45 to 1, with the line through the disc
 * made level and the glass about the body keeping a share of its own (../../world/haze/, `ringGlass`). MEASURED at
 * 1 PM, the body's lower half over its upper in light: 0.90 at 0.45, 0.76 at 0.82, 0.63 at 1 (iPad; iPhone 0.89, 0.75,
 * 0.63); the approved picture 0.58 on the same box.
 * Cell Y2 (10:20 AM MT, the lead's D1806, 4: the level veil beside the ball was wider than the disc and read as a
 * shadow across the ring; keep it inside the disc's width or drop it): `ring` is gone. Where the hour ring is seen
 * the band is drawn across the ball alone, glass and body; nothing of it outside the ball, so no clearing either.
 */
export const BAND: Omit<FarBox, 'lowDeg' | 'highDeg'> & { under: number; tall: number } = { bearingDeg: 0, under: 0.13, tall: 0.42, widthDeg: 140, distanceM: 60, depthShare: 0.02 };
