// Named settings of the `tornado` stand-in stage (kit/spec/MOTION.md 3.19): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Tornado`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the wide flat cloud,
// 282 to 1139 by 99 to 485; horizon row 659.

import type { AirShare, InShare, UnderShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.45;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.5 };
export const SPIRAL: InShare = { x: 0, y: 0, z: 0.3, w: 0.3, h: 0.6, d: 0.1 };
export const FUNNEL: UnderShare = { x: 0, w: 0.15, d: 0.15 };
export const SPRAY: AirShare = { x: 0, z: 0, w: 0.4, d: 0.4, top: 0.06 };
/**
 * The fall's width as a share of the cloud's (the lead's rulings of Dec 8, 2026, 3:57 and 4:32 AM MT: "the fall stands under the
 * cloud's right edge at the picture's share of the cloud's width (0.14 by the rain's measure) by the cloud's whole depth").
 * MEASURED by the rain on the approved picture `Showcase Tornado`: its marks stand over 0.14 of the cloud's width. It was a box
 * of 0.2 by 0.2 of the width at 0.35 (0.12 by 0.12 m on Desktop), which the open fall did not read.
 */
export const RAIN_WIDTH_SHARE = 0.14;
/**
 * The fall's depth as a share of the cloud's width (the lead's ruling of Dec 8, 2026, 5:27 AM MT, on the rain's measure): 0.066 m
 * on Desktop. At the cloud's whole depth (0.3 m) the 15 mm/h row's density gave about 88 marks in the picture's band against
 * the picture's 29; at this depth it gives 32.
 */
export const RAIN_DEPTH_SHARE = 0.11;
/** The fall's box under the cloud: its right face is the cloud's, its middle at the cloud's own depth. */
export const RAIN: UnderShare = { x: SCULPTURE.x + SCULPTURE.w / 2 - RAIN_WIDTH_SHARE / 2, w: RAIN_WIDTH_SHARE, d: RAIN_DEPTH_SHARE };
