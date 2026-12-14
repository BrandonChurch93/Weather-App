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
 * The icon over a pillar: its side and the gap under it, as shares of the pillar's width. MEASURED with a grid, about 5 px either way
 * (fault 16): on Desktop 03 icons 95 to 120 px wide over pillars 70 px wide, 25 px over the pillar's top; on iPhone 03 icons 40 to 45 px
 * wide over a pitch of 51 px (this stand-in's pillar is 42 px wide there). One share on every layout: the glass is one real size (SP35,
 * `tests/camera-rigid-glass.test.ts`), and the iPhone pitch leaves room for no more than this, so Desktop's icons are smaller than its picture's.
 */
export const ICON_SIDE_SHARE = 1.15;
/**
 * LAB CELL (the lead's D1318, Dec 13, 2026; lands nowhere): iPad's own share. READ with a 10 px grid on approved iPad 03, about 3 px
 * either way: the sun's rays 89 px over a pillar 60 px wide (1.48), TODAY's cloud 97 over 64 (1.52), MON's storm 98 over 60 (1.63);
 * ours on main 5bde33d2: 0.94, 1.12 and 1.16. iPad's pitch is 138 px, so an icon of 96 px leaves 42 px between two. iPhone keeps its
 * share (its pitch of 51 px leaves room for no more) and Desktop is not asked here.
 */
/**
 * LAB CELL (the lead's D1440 item 2, Dec 13, 2026; lands nowhere): Desktop's own share. READ on main 14579702b with the pillar's true 149 px:
 * the five days that are not a lone sun stand at 1.15, 1.21, 1.12, 1.13 and 1.07 of the pillar at share 1.15; at 1.5 they come to 1.50, 1.57,
 * 1.46, 1.47 and 1.39, all inside 1.37 to 1.60 (approved Desktop 03 reads 1.47, 1.57, 1.56, 1.34 and 1.55 the same way).
 */
export const ICON_SIDE_SHARES: Readonly<Record<Layout, number>> = { desktop: 1.5, ipad: 1.5, iphone: ICON_SIDE_SHARE };
export const ICON_GAP_SHARE = 0.35;
