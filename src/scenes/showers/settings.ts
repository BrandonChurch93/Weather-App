// Named settings of the `showers` stand-in stage (kit/spec/MOTION.md 3.5): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Showers`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the cloud with the sun behind its upper right,
// 321 to 978 by 92 to 536; horizon row 652.

import type { BehindShare, InShare, UnderShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.67;

/**
 * The sculpture's width, metres (the lead's ruling D40, Dec 5, 2026: a sculpture taller than the cloud's shape is
 * narrower than `world.sculptureWidthM`, so that its whole height stands inside the Now box of MOTION 12.2 on every layout).
 * Starting number from the picture: 657 px against the cloud's about 660 px gives 0.6 m; at this height share the
 * Now box of desktop, the tightest of the three, has room for 0.546 m.
 */
export const SCULPTURE_WIDTH_M = 0.546;

/** The top of the showers' rate over the loop, mm per hour (MOTION 3.5: it moves between the config's figure and this, one cycle a loop). */
export const RATE_HIGH_MMH = 5;

export const SCULPTURE: InShare = { x: -0.08, y: -0.14, z: 0, w: 0.84, h: 0.72, d: 0.5 };
/**
 * The sun behind the cloud, placed AS SEEN on the sculpture's plane (`behindSculpture`): Partly Cloudy's own, by the same measures and the
 * same decision (../partly_cloudy/settings.ts says them; the lead's order of Dec 6, 2026, 7:24 PM MT names both kinds). MEASURED on
 * `Showcase Showers` at 1408 wide: the ball is 225 px across with its middle at 801, 253 where Partly Cloudy's is at 820, 253, and
 * the cloud stands 11 to 20 px farther left with it, so the shares are the same to the grid's 4 px.
 */
export const SUN: BehindShare = { x: 0.12, y: 0.09, w: 0.502, h: 0.655, behind: 0.3, d: 0.1 };
export const RAIN: UnderShare = { x: -0.08, w: 0.6, d: 0.3 };
