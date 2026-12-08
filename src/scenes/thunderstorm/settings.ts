// Named settings of the `thunderstorm` stage (kit/spec/MOTION.md 3.8): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Thunderstorm`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the storm cloud,
// 410 to 1033 by 116 to 473; horizon row 647.

import type { InShare, UnderShare } from '../now/boxes';

/**
 * The storm's vessel is the part `glass`, the form `rainbow` stands in, with the cloud `glass-cloud` inside it: no form of its own
 * (the lead's order of Dec 6, 2026, 6:33 AM MT, on the world's builder's reading of the two approved pictures). STATED by that
 * reading, half-size px on the same camera: the storm's vessel 630 by 360, the glass of `rainbow` 667 by 398. The glass of
 * `rainbow` is `world.sculptureWidthM` wide, so the box here is these shares of that width.
 */
export const VESSEL_PX = { wide: 630, high: 360 } as const;
export const GLASS_PX_WIDE = 667;
/** The box's height as a share of `world.sculptureWidthM` (the shared Now staging's `sculptureHeightShare`). */
export const SCULPTURE_HEIGHT_SHARE = VESSEL_PX.high / GLASS_PX_WIDE;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: VESSEL_PX.wide / GLASS_PX_WIDE, h: 1, d: 0.5 };
export const LIGHTNING: InShare = { x: 0, y: 0, z: 0.3, w: 0.4, h: 0.5, d: 0.2 };
export const BOLT: UnderShare = { x: 0.05, w: 0.04, d: 0.04 };
export const RAIN: UnderShare = { x: 0, w: 0.8, d: 0.4 };
