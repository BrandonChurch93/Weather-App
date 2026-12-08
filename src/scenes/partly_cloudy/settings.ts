// Named settings of the `partly_cloudy` stand-in stage (kit/spec/MOTION.md 3.2): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Partly Cloudy`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the cloud with the sun behind its upper right,
// 333 to 1002 by 89 to 541; horizon row 649.

import type { BehindShare, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.67;

/**
 * The sculpture's width, metres (the lead's ruling D40, Dec 5, 2026: a sculpture taller than the cloud's shape is
 * narrower than `world.sculptureWidthM`, so that its whole height stands inside the Now box of MOTION 12.2 on every layout).
 * Starting number from the picture: 669 px against the cloud's about 660 px gives 0.6 m; at this height share the
 * Now box of desktop, the tightest of the three, has room for 0.546 m.
 */
export const SCULPTURE_WIDTH_M = 0.546;

export const SCULPTURE: InShare = { x: -0.08, y: -0.14, z: 0, w: 0.84, h: 0.72, d: 0.5 };
/**
 * The sun behind the cloud, placed AS SEEN on the sculpture's plane (`behindSculpture`; the lead's order of Dec 6, 2026, 7:24 PM MT: "set
 * the sun's box by the approved pictures, measured"). MEASURED on the picture at 1408 wide with a 25 px grid, about 4 px either way,
 * in shares of the whole sculpture's box (669 by 452 px): the sun's ball is 227 px across (0.34 of the width), its rays 334 px tip to
 * tip (0.50), its middle 0.228 right of and 0.137 over the box's middle, and about a third of the ball is behind the cloud's upper
 * right lobe with its right edge on the cloud's right edge.
 *   - `w` 0.502, `h` 0.655, the REAL size (one on every layout, SP35): seen 0.45 of the width on Desktop, 0.476 on iPad and 0.474
 *     on iPhone, whose cameras stand farther off. The family's sun is 1.22 of its box from tip to tip and its ball 0.6 of that
 *     (its own shape), so on Desktop the ball is seen 0.33 of the width and the tips 0.55: between the picture's two. It was
 *     0.46 (0.41 as seen on Desktop).
 *   - `x`, `y`: NOT the picture's own shares. The glass cloud's high lobe stands 0.16 of the width farther left than the picture's
 *     (its top at -0.13 of the width against +0.03), so a sun at the picture's shares stands clear of the cloud, as it did. It is
 *     set where the picture's RELATION holds on our cloud, as near as its lobes let it: up and to the right, the ball's lower left
 *     two fifths behind the cloud's upper right lobe (the picture's ball is a third to two fifths behind, by a count of its disc
 *     left of the lobe's rim and under the right lobe's top), its right edge 0.05 of the width inside the cloud's right edge (the
 *     picture's is on it). Three places were looked at on Desktop (0.175, 0.05; 0.12, 0.09; 0.067, 0.146: the last has the sun
 *     over the cloud's middle). A decision; it goes back to the picture's shares when the cloud's lobes are the picture's.
 *   - `behind` 0.3, `d` 0.1: as they were (the ball's near side is behind the plane the glass counts from, `GLASS.behindShare`).
 * The picture's sun is twice ours in px of the frame because the whole picture is: its sculpture is 669 px wide where the Now box of
 * MOTION 12.2 gives ours 405 (D40). In shares of the sculpture ours was the picture's size to a tenth.
 */
export const SUN: BehindShare = { x: 0.12, y: 0.09, w: 0.502, h: 0.655, behind: 0.3, d: 0.1 };

/** The sun's `hover` starts a quarter loop from the cloud's, in loops (kit/spec/MOTION.md 3.2, line 344: "cloud and sun `hover` a quarter loop apart"). */
export const SUN_HOVER_START = 0.25;
