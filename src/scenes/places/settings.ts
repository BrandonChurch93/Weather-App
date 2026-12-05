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

/**
 * SP32, not ruled yet: the far row of iPhone staged as the approved picture has it (iPhone 16 Places), so one still
 * can be judged against the picture. True: the far row is read off the picture below. False: the same glass
 * `FAR_ROW_TIMES` as far, in true perspective.
 */
export const FAR_ROW_AS_PICTURED = true;

/**
 * The far row on the picture iPhone 16 Places, CSS px, read by eye off the picture to about 3 px: the row of the
 * plates' middle on the water, a plate's width, the pitch of the two plates and the column midway between them.
 * A plate that small on that row stands on the water only if it is larger glass farther off; the stage solves both.
 */
export const FAR_ROW_SEEN = { plateMiddleY: 394, plateWidthPx: 132, pitchPx: 175, middleX: 195.5 } as const;

/** A plate's thickness, and a dome's height as a share of its width: 1.39 m on a dome 0.84 m wide (the lead's ruling D56, the camera solver's figure). */
export const PLATE_THICK_M = 0.05;
export const DOME_HEIGHT_SHARE = 1.655;
