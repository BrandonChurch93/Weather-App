// Named settings of the `cloudy` stand-in stage (kit/spec/MOTION.md 3.3): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Cloudy`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the two clouds,
// 366 to 1058 by 113 to 528; horizon row 602.

import type { BehindShare, FarBox, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.59;

export const SCULPTURE: InShare = { x: -0.1, y: -0.1, z: 0, w: 0.8, h: 0.8, d: 0.5 };
/**
 * The back cloud, placed AS SEEN on the sculpture's plane (`behindSculpture`; the lead's orders of Dec 6, 2026, 7:24 PM and 8:27 PM
 * MT: "as large as the front cloud, behind it and to its right, its right half in view"). MEASURED on the picture at 1408 wide
 * with a 100 px grid, about 8 px either way, in shares of the two clouds' box (692 by 415 px): the front cloud is 525 px wide (0.76);
 * the back cloud's right edge is the box's right edge and its top the box's top, 87 px over the front cloud's top; its left edge is
 * hidden, and its lobes are the front cloud's size; its middle stands 70 px over the front cloud's middle (0.21 of the front
 * cloud's height).
 *   - `x` 0.12, `y` 0.07: its middle as seen, 0.12 of the width right of the box's middle and 0.07 of the height over it, which is
 *     the picture's 0.21 of the front cloud's height over the front cloud's middle.
 *   - `w` 0.82, `h` 0.82, the REAL size (one on every layout, SP35; the body is the cloud's own shape, 0.59 as high as wide): seen
 *     0.70 of the width on Desktop, 0.76 on iPad and iPhone, whose cameras stand farther off. It is the largest whose right edge
 *     is seen inside the sculpture's box on all three (D40; `tests/kinds.test.ts`): on it on iPad and iPhone, 0.03 of the width
 *     inside it on Desktop, where the picture's 0.76 would be 0.89 real and 9 px outside the box on iPad.
 * It was 0.6 real (0.51 as seen on Desktop) and 0.17 right. `behind` 0.4 as it was; `d` 0.5 is the front cloud's own depth.
 * The picture's back cloud is a tenth taller than its front one; ours is the front cloud's own shape.
 */
export const BACK_CLOUD: BehindShare = { x: 0.12, y: 0.07, w: 0.82, h: 0.82, behind: 0.4, d: 0.5 };
export const OVERCAST: FarBox = { bearingDeg: 0, lowDeg: 20, highDeg: 30, widthDeg: 80, distanceM: 60, depthShare: 0.02 };
