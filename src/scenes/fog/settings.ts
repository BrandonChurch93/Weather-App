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
 * at about 700 (0.55 of the sculpture's height from its top) and its lower at about 1000 (0.91). Its depth was 1 about z -1; it is
 * 2 about z -1.5, deeper to the back alone, its front face where it stood (the vapour's ask of Dec 7, 2026, 12:07 PM MT, and the
 * lead's word of 12:09 PM MT: a mass of the bank is round in depth and stands whole in the box, and the picture's streak leaves
 * the frame at the left). No staged object's box stands in that depth. RECKONED from the staged camera on Desktop: the box's top
 * stands at 0.24 of the sculpture's height from its top at its front face, 0.53 in its middle plane and 0.70 at its back (iPad
 * 0.12, 0.29, 0.42; iPhone 0.10, 0.25, 0.35), so the streak's place is inside the box. The box is a limit, not the streak: the
 * vapour sets its shares inside it.
 */
export const FOG: AirShare = { x: 0, z: -1.5, w: 8, d: 2, top: 1 };

/**
 * The fog's heart: the vapour's body at the sculpture's own plane (z 0), across its lower glass (the vapour's lab of
 * Dec 13, 2026; a line of the vapour's in STAGE's ground, by STAGE's yes of 5:57 AM MT). READ on the picture `Showcase Fog`:
 * the streak crosses the sculpture from 0.55 to 0.91 of its height from its top; the shares here were then set by eye on
 * the built frame at Desktop, iPad and iPhone so that the body stays inside x 300 to 880 of 1200 and clear of the hours'
 * icons. The box is a limit: the body's masses are shares of it (src/world/vapour/settings.ts, HEART_FOG).
 */
export const HEART: InShare = { x: 0, y: -0.18, z: 0, w: 0.9, h: 0.6, d: 0.3 };
