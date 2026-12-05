// Named settings of the `tonight` stand-in stage. Starting numbers; the
// figures marked MOTION are read off kit/spec/MOTION.md 12.6 and 7.3, which
// give them no config key.

import type { Layout } from '../../core/config';

/** The hours on the ribbon (MOTION 7.3: nine on desktop and iPad, five on iPhone: one a labelled point, SCREENS screen 2). */
export const HOURS: Readonly<Record<Layout, number>> = { desktop: 9, ipad: 9, iphone: 5 };

/** The column of the ribbon's lowest point on the reference frame, CSS px (MOTION 12.6). */
export const LOWEST_X: Readonly<Record<Layout, number>> = { desktop: 840, ipad: 720, iphone: 241 };

/** The straight pieces the stand-in tube is made of, and how far past the frame's width it runs, as a share of that width. */
export const SEGMENTS = 24;
export const OVERRUN_SHARE = 1.2;

/**
 * The warm glow that stands on the ribbon at the time of sunrise (SCREENS section 4), a named stand-in: its width as a share of an hour
 * sculpture's, and the hour of the ribbon it stands at when no value gives the sunrise (the last hour shown). Starting numbers, none measured.
 */
export const SUNRISE_GLOW_SHARE = 0.7;
export const SUNRISE_NO_VALUE_HOUR_SHARE = 1;
