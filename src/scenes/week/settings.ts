// Named settings of the `week` stand-in stage. The pitch is MOTION 12.6
// (SP30), which gives it no config key; the rest are starting numbers.

import type { Layout } from '../../core/config';

/** The pitch of the row of pillars, metres: an arrangement, not glass (MOTION 12.6, SP30). */
export const PITCH_M: Readonly<Record<Layout, number>> = { desktop: 0.218, ipad: 0.218, iphone: 0.123 };

/** Each day's pillar as a share of the tallest. Stand-in: the order of the showcase highs (84, 86, 88, 91, 85, 74, 79), not the heights of kit/spec/SCREENS.md. */
export const HEIGHT_SHARES = [0.8, 0.86, 0.92, 1, 0.83, 0.52, 0.66] as const;

/** The icon over a pillar: its side and the gap under it, as shares of the pillar's width. */
export const ICON_SIDE_SHARE = 0.6;
export const ICON_GAP_SHARE = 0.3;
