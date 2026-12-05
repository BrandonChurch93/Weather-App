// Named settings of the `places` stand-in stage. The pitches are read off
// kit/spec/MOTION.md 12.6, which gives them no config key; the rest are
// starting numbers.

import type { Layout } from '../../core/config';

/** The domes in view: five in a row on desktop and iPad, two rows of two on iPhone (MOTION 12.6, SP32). */
export const COLUMNS: Readonly<Record<Layout, number>> = { desktop: 5, ipad: 5, iphone: 2 };
export const ROWS: Readonly<Record<Layout, number>> = { desktop: 1, ipad: 1, iphone: 2 };

/** The pitch of the plates across the row, metres: 280 and 236.5 CSS px seen on desktop and iPad, and the two columns of iPhone's near row. */
export const PITCH_M: Readonly<Record<Layout, number>> = { desktop: 1.084, ipad: 1.106, iphone: 1.126 };

/** The far row stands this many times as far from the camera as the near row (MOTION 12.6, SP32). */
export const FAR_ROW_TIMES = 2;

/** A plate's thickness, and a dome's height as a share of its width. */
export const PLATE_THICK_M = 0.05;
export const DOME_HEIGHT_SHARE = 1.55;
