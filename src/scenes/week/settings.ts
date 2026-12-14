// Named settings of the `week` stand-in stage. The pitch is MOTION 12.6
// (SP30), which gives it no config key; the rest are starting numbers.

import type { Layout } from '../../core/config';

/** The pitch of the row of pillars, metres: an arrangement, not glass (MOTION 12.6, SP30). */
export const PITCH_M: Readonly<Record<Layout, number>> = { desktop: 0.218, ipad: 0.218, iphone: 0.123 };

/**
 * Each day's pillar as a share of the tallest. Stand-in: not yet the heights of kit/spec/SCREENS.md. MEASURED on Desktop 03 with a grid,
 * about 5 px either way (the floor round R4 blockout, fault 16): the pillars' tops at rows 415, 388, 370, 337, 400, 525 and 468 over a
 * foot at row 622, so 207, 234, 252, 285, 222, 97 and 154 px.
 */
export const HEIGHT_SHARES = [0.73, 0.82, 0.88, 1, 0.78, 0.34, 0.54] as const;

/**
 * The rounding of a pillar's top as a share of its radius: 1, a whole dome (approved Desktop 03: every pillar ends in a round dome,
 * read beside the built pillar's flat top on one cell, Dec 7, 2026). Handed on the pillar as `values.round`, which the stage's drawer of
 * rods reads.
 */
export const PILLAR_TOP_ROUND_SHARE = 1;

/**
 * LAB CELL (the lead's D1453 item e, Dec 13, 2026; lands nowhere): the pillar's across as a share of the iPhone pitch. READ on approved
 * iPhone 03 (kit/spec/MOTION.md, the iPhone table): each pillar 34.5 px wide at a pitch of 51.3 px, 0.67; the kit's 0.10 m over the
 * 0.123 m pitch is 0.81. On iPad and Desktop the kit's 0.10 m over 0.218 m is 0.46 where their pictures read 0.47, so there this cell
 * leaves the picture: 0.38.
 */
export const PILLAR_ACROSS_OF_PHONE_PITCH = 0.67;

/**
 * The icon over a pillar: its side and the gap under it, as shares of the pillar's width. MEASURED with a grid, about 5 px either way
 * (fault 16): on Desktop 03 icons 95 to 120 px wide over pillars 70 px wide, 25 px over the pillar's top; on iPhone 03 icons 40 to 45 px
 * wide over a pitch of 51 px (this stand-in's pillar is 42 px wide there). One share on every layout: the glass is one real size (SP35,
 * `tests/camera-rigid-glass.test.ts`), and the iPhone pitch leaves room for no more than this, so Desktop's icons are smaller than its picture's.
 */
export const ICON_SIDE_SHARE = 1.15;
export const ICON_GAP_SHARE = 0.35;
