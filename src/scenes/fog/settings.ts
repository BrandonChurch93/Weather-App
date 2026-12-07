// Named settings of the `fog` stand-in stage (kit/spec/MOTION.md 3.12): the shares of its own
// boxes that no config key gives. Starting numbers, read by eye on the approved
// picture `Showcase Fog`; none is exact. They go when the built parts bring their own shapes.
// Read on a 100 px grid laid over the picture, within about 12 CSS px: the cloud,
// 381 to 1065 by 120 to 535; horizon not seen (fog).

import type { AirShare, InShare } from '../now/boxes';

/** The sculpture's height as a share of its width, from the box read on the picture. */
export const SCULPTURE_HEIGHT_SHARE = 0.6;

export const SCULPTURE: InShare = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 0.5 };
/**
 * The bank's box of air, up to the sculpture's top. Its top was 0.6 and stood under the sculpture's foot on the frame (the vapour's
 * cell of Dec 7, 2026, 10:51 AM MT, by the lead's word of 10:40 AM MT), where the picture's streak crosses the sculpture's lower
 * middle. READ on the picture on a 100 px grid, within about 25 px of 1584: the sculpture from 240 to 1075, the streak's upper edge
 * at about 700 (0.55 of the sculpture's height from its top) and its lower at about 1000 (0.91). RECKONED from the staged camera on
 * Desktop: at 1 the box's top stands at 0.41 of the sculpture's height from its top in the box's middle plane (at 0.6 it stood at
 * 0.87), so the streak's place is inside the box. The box is a limit, not the streak: the vapour sets its shares inside it.
 */
export const FOG: AirShare = { x: 0, z: -1, w: 8, d: 1, top: 1 };
