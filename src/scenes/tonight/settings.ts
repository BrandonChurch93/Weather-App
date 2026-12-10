// Named settings of the `tonight` stand-in stage. Starting numbers; the
// figures marked MOTION are read off kit/spec/MOTION.md 12.6 and 7.3, which
// give them no config key.

import type { Layout } from '../../core/config';

/** The hours on the ribbon (MOTION 7.3: nine on desktop and iPad, five on iPhone: one a labelled point, SCREENS screen 2). */
export const HOURS: Readonly<Record<Layout, number>> = { desktop: 9, ipad: 9, iphone: 5 };

/**
 * Where each labelled point stands on the approved pictures 02, reference px: the centre column of its label and the row of the
 * label's top (the screens' own figures, `POINTS` of src/ui/screens/tonight.tsx, written here again because a scene reads nothing
 * of the page). An hour object stands on its label's column (the floor round R4 blockout, fault 10).
 */
export const HOUR_POINTS: Readonly<Record<Layout, readonly (readonly [number, number])[]>> = {
  desktop: [[116, 312], [287, 336], [457, 375.5], [608, 375.5], [747, 375.5], [890, 375.5], [1036, 359.5], [1173, 304], [1313, 251]],
  ipad: [[99.5, 317.5], [245.5, 338.5], [388, 374.5], [504.5, 362.5], [629.5, 362.5], [756.5, 362.5], [875.5, 357.5], [993, 310], [1112, 264.5]],
  iphone: [[55, 412.5], [128, 444.5], [206, 452.5], [276, 433.5], [343, 372.5]],
};

/**
 * How far under its label's top the line an hour object clears stands, reference px, so the object clears its label's two lines of type. MEASURED
 * on the approved pictures 02 with a grid, about 5 px either way: the NOW cloud's top at rows 355, 355 and 452 under label tops at 312,
 * 317.5 and 412.5 on Desktop, iPad and iPhone.
 */
export const TOP_UNDER_LABEL_PX: Readonly<Record<Layout, number>> = { desktop: 43, ipad: 38, iphone: 40 };

/**
 * The tube's centre line on the approved pictures 02, reference px: its row at the frame's left edge, under each labelled hour's column
 * and at the right edge. MEASURED with a grid, about 5 px either way (the lead's second order, Dec 5, 2026): the tube is about 30, 23 and
 * 17 px thick on Desktop, iPad and iPhone; it dips under 3 AM and 5 AM and climbs to the right edge. A stand-in for the curve of the
 * hours' temperatures (MOTION 7.3), which this line is on the showcase night. LAB (cell ribbon, turn 3, Dec 10, 2026): Desktop's row is
 * measured again on the picture at its own 2816 px, a column of five px at each point, the tube's upper and lower edge read off the
 * brightness, about 1 px either way (it was left 475, under 491, 518, 540, 554, 565, 568, 537, 470, 410, right 382). Turn 6: iPad's
 * and iPhone's the same way on their pictures at 2388 and 1179 px (they were left 461, under 476, 497, 516, 529, 537, 541, 515, 452,
 * 401, right 385, and left 515, under 531, 552, 562, 554, 498, right 462; iPhone's last two points are sure to about 2 px only).
 */
export const TUBE_ROWS: Readonly<Record<Layout, { left: number; right: number; under: readonly number[] }>> = {
  desktop: { left: 475, under: [495.5, 523, 539, 551.5, 563.5, 565, 530.5, 475, 419], right: 389 },
  ipad: { left: 461.75, under: [480.5, 502.75, 517.5, 526.75, 537, 540, 511.5, 463.5, 415.5], right: 389.25 },
  iphone: { left: 516.75, under: [534.5, 552.5, 560.5, 555.75, 497.25], right: 465 },
};

/**
 * The clear air between an hour object's foot and the tube's top on the approved pictures 02, reference px. MEASURED with a grid, about
 * 5 px either way: 14 to 41 px on Desktop, 2 to 23 on iPad, 5 to 20 on iPhone; one middle number each.
 */
export const HOUR_OVER_TUBE_PX: Readonly<Record<Layout, number>> = { desktop: 24, ipad: 18, iphone: 13 };

/** The hours after the first whole hour (h0) each labelled point shows (kit/spec/SCREENS.md, screen 2): the sunrise stands between two of them by its time. */
export const HOURS_AHEAD: Readonly<Record<Layout, readonly number[]>> = {
  desktop: [0, 1, 3, 5, 7, 9, 11, 13, 15],
  ipad: [0, 1, 3, 5, 7, 9, 11, 13, 15],
  iphone: [0, 4, 7, 10, 13],
};

/**
 * The straight pieces the stand-in tube is made of, and how far past the frame's width it runs, as a share of that width. A piece is
 * rigid glass (SP35): one length on the three layouts, metres (it was the run in 48 parts, 0.044 to 0.050 m on Desktop and iPad and
 * 0.022 to 0.029 m on iPhone); a layout lays as many as fit in its run along its own line. `PIECE_HALVINGS` is how many times the step
 * to a piece's far end is halved (to under a millionth of a piece).
 */
export const PIECE_M = 0.045;
export const PIECE_HALVINGS = 24;
export const OVERRUN_SHARE = 1.2;

/**
 * The warm glow that stands on the ribbon at the time of sunrise (SCREENS section 4), a named stand-in: its width as a share of an hour
 * sculpture's, and the point of the ribbon it stands at when no value gives the sunrise (the last point shown, as a share of the points). Starting numbers, none measured.
 */
export const SUNRISE_GLOW_SHARE = 0.45;
export const SUNRISE_NO_VALUE_HOUR_SHARE = 1;

/**
 * The part that draws an hour's icon over the ribbon (LAB, cell ribbon, turn 3): the family's, as over a pillar on This week (MOTION 4.1:
 * "above the ribbon on Tonight (Desktop 2)" at medium size). It was the stand-in `hour-sculptures`.
 */
export const HOUR_ICON_PART = 'small-icons';

/**
 * LAB, cell ribbon, turn 5 (the lead's rulings of Dec 10, 2026, 4:17 PM MT). None of these is a head's.
 *
 * `LAB_TUBE_M` (ruling d): the tube's thickness, metres, one for the three layouts (rigid glass, SP35). The pictures' tubes are 27 to 30,
 * 22 to 24 and 15 to 17.5 px on Desktop, iPad and iPhone (read at 1 px), which at the three distances and focal lengths are 0.0356,
 * 0.034 and 0.0368 m. It stands against MOTION line 1417 and the config's `heroes.ribbon.tubeM` (0.04 m: 31.9, 27 and 17.7 px).
 *
 * `LAB_BORROWED` (ruling a): the body an hour seat shows for a code the family does not build. I16 Rainbow: the picture's NOW seat is
 * a clear rain cloud with three drops, no bow; I12 is borrowed until the family makes it.
 *
 * `LAB_HOUR_WIDTHS` (ruling b), THE FAMILY'S TO OWN: an hour icon's width by kind with no plate under it. `pictureM`: the width on
 * approved Desktop 02 (128.5, 116.5, 70, 98 and 90 px, read to about 3 px) in metres at the tube's depth (1.31 m over 1046 px).
 * `fill`: what the family's body filled of a 0.16 m box on turn 3's still, read by eye to about 4 px (the rain cloud's was not seen:
 * 1). The box handed to the family is `pictureM / fill`, so that what is drawn is the picture's width.
 *
 * `LAB_SUNRISE_GLOW_SEEN` (ruling c): the named stand-in ball on the tube is left out of the lab page.
 */
export const LAB_TUBE_M = 0.0355;
export const LAB_BORROWED: Readonly<Record<string, string>> = { I16: 'I12' };
export const LAB_HOUR_WIDTHS: readonly { kind: string; codes: readonly string[]; pictureM: number; fill: number }[] = [
  { kind: 'rain cloud', codes: ['I12'], pictureM: 0.161, fill: 1 },
  { kind: 'cloud with moon', codes: ['I08', 'I09', 'I10'], pictureM: 0.146, fill: 1.07 },
  { kind: 'moon', codes: ['I06'], pictureM: 0.088, fill: 0.81 },
  { kind: 'stars', codes: ['I07'], pictureM: 0.123, fill: 0.99 },
  { kind: 'sun', codes: ['I01'], pictureM: 0.113, fill: 0.955 },
];
export const LAB_SUNRISE_GLOW_SEEN = false;
