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
 * hours' temperatures (MOTION 7.3), which this line is on the showcase night.
 */
export const TUBE_ROWS: Readonly<Record<Layout, { left: number; right: number; under: readonly number[] }>> = {
  desktop: { left: 475, under: [491, 518, 540, 554, 565, 568, 537, 470, 410], right: 382 },
  ipad: { left: 461, under: [476, 497, 516, 529, 537, 541, 515, 452, 401], right: 385 },
  iphone: { left: 515, under: [531, 552, 562, 554, 498], right: 462 },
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
 * LAB (Dec 15, 2026, the stage's builder; lab only, not passed): the least a window sees past the picture's side, px of the picture,
 * for the tube's run to be made longer on that side (./index.ts, CUT BY THE WINDOW'S OWN SIDES). Under it the run is as it was.
 */
export const RUN_PAST_LEAST_PX = 1;
/**
 * LAB (Dec 15, 2026, the stage's builder; lab only, not passed): past a side of the picture that the window sees past, the tube's line
 * keeps the side's slope and loses it over this share of the picture's width (the slope falls to 1/e of itself in it), so it comes
 * level with no corner in the frame (./index.ts, EASES LEVEL PAST A SEEN SIDE).
 */
export const PAST_LEVEL_SHARE = 1 / 6;

/**
 * The warm glow that stands on the ribbon at the time of sunrise (SCREENS section 4), a named stand-in: its width as a share of an hour
 * sculpture's, and the point of the ribbon it stands at when no value gives the sunrise (the last point shown, as a share of the points). Starting numbers, none measured.
 */
export const SUNRISE_GLOW_SHARE = 0.45;
export const SUNRISE_NO_VALUE_HOUR_SHARE = 1;

/**
 * THE TUBE ON THE NIGHT'S TEMPERATURE LINE (./line.ts; kit/spec/MOTION.md 7.3, Numbers and data: "The tube's height above the water at
 * each hour follows that hour's temperature"; Tests: "The tube is lowest at the hour with the lowest temperature and its heights keep
 * the order of the temperatures"). A first form, Dec 12, 2026, by the small things' builder (the lead on hold, the stage's builder idle:
 * DECIDED BY SMALL). Until then every night stood on the showcase night's line, whatever its own temperatures were.
 *
 * `TUBE_TEMPS`: the degrees Fahrenheit the approved pictures 02 write over their labelled points (READ on the pictures and in the
 * showcase day's values: NOW and the hours of `HOURS_AHEAD`). A night that writes these same degrees stands on the pictures' own
 * measured line (`TUBE_ROWS`), as before; the pictures' hand is not a straight rule (61 degrees stands at rows 518 and 537 on Desktop).
 * Any other night: its coolest hour stands at the pictures' lowest row and each degree over it lifts the tube by the pictures' own
 * rise a degree (their rows from lowest to highest over their degrees from coolest to warmest), or by less where an hour's label
 * would climb past its ceiling. An hour's label rides with its tube (the room between them stays the pictures'), and its ceiling is
 * the pictures' highest label top; the first `TITLE_HOURS` labels stand under the title block and never climb over the pictures' own.
 */
export const TUBE_TEMPS: Readonly<Record<Layout, readonly number[]>> = {
  desktop: [64, 61, 59, 58, 57, 57, 61, 68, 74],
  ipad: [64, 61, 59, 58, 57, 57, 61, 68, 74],
  iphone: [64, 59, 57, 58, 68],
};
export const TITLE_HOURS: Readonly<Record<Layout, number>> = { desktop: 2, ipad: 2, iphone: 0 };
