// The hour ring as the layout places it (ruling D153): its centre and its radius in CSS px of the frame, from
// the frame alone. Now's iPad and iPhone layouts lay the ring's band, its control and its type from this one
// function, and the world's ring is staged from the same, so the two cannot part on a window that is not a
// reference frame.

import { frameLayout, type FrameLayout } from '../../layout/layout';

export interface RingSeen {
  /** The ring's centre, CSS px of the frame from its top left. */
  x: number;
  y: number;
  /** The radius of the ring's centre line, CSS px of the frame. */
  radiusPx: number;
}

/** iPad: the ring on the reference frame, px (approved iPad 01). */
export const IPAD_RING = { x: 598, y: 370, radius: 183 } as const;
/**
 * iPhone: the ring stands in the ring's band of the frame (R02), its radius the band's own. Its centre is this
 * far left of the frame's middle and this far above the band's middle, px of the reference frame: (195, 456)
 * there, where the band's middle is y 462.
 * LAB (the lead's D1946, road (a); lab only): on the reference frame the ring's foot (its centre plus its radius)
 * stands 74 px over the week band's top (650 - 456 - 120). Where the ring's band has slack (a tall
 * window: the ring at its largest and the band taller than the ring needs), the ring keeps that distance over the week
 * band and the slack sits between the hero words and the ring: the world's platforms hang from the ring, so they stay
 * over the day words. With no slack the two places are one and nothing moves.
 * LAB 2 (a short phone, lab only, the lead's D1964 (4)): the platforms hang from the ring by its radius, their foot
 * `platformFoot` px under its centre at a radius of `atRadius` (the reference frame's), so under a smaller ring they
 * end higher and the gap over the day words grows (50 px at 360 by 740). The ring is therefore held by the
 * platforms' foot and not by its own: `platformFootUnderWeek` is how far that foot stands under the week band's top
 * on the reference frame, px (456 + 254 - 650). At the reference radius this is the 74 px above to the px
 * (60 - 254 = -(120 + 74)), so no window whose ring is at its largest moves.
 */
export const PHONE_RING = { leftOfMiddle: 1.5, aboveBandMiddle: 6, platformFoot: 254, atRadius: 120, platformFootUnderWeek: 60 } as const;

/** The ring of a laid-out frame, or null where the layout has no ring (Desktop, Short, Glance). */
export function ringSeen(frame: FrameLayout): RingSeen | null {
  if (frame.layout === 'ipad') return { x: frame.x(IPAD_RING.x), y: frame.y(IPAD_RING.y), radiusPx: frame.px(IPAD_RING.radius) };
  const bands = frame.bands;
  if (frame.layout !== 'iphone' || bands === null) return null;
  return {
    x: frame.W / 2 - PHONE_RING.leftOfMiddle * frame.s,
    // Where the week row has lost its platforms (`weekIcons` false, the shortest phones) nothing hangs from the ring and it keeps its band's middle.
    y: Math.max(bands.ringTop + bands.ringHeight / 2 - PHONE_RING.aboveBandMiddle * frame.s, bands.weekIcons ? bands.weekTop + PHONE_RING.platformFootUnderWeek * frame.s - (bands.ringRadius * PHONE_RING.platformFoot) / PHONE_RING.atRadius : -Infinity),
    radiusPx: bands.ringRadius,
  };
}

/**
 * The same for a window: its width and height in CSS px and its four insets. The layout is the one the frame
 * takes for that size; a caller that holds the frame's own `FrameLayout` hands it to `ringSeen` instead.
 */
export function ringSeenIn(width: number, height: number, insets?: Parameters<typeof frameLayout>[2]): RingSeen | null {
  return ringSeen(frameLayout(width, height, insets));
}
