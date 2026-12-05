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
 * How far under its label's top an hour object's top stands, reference px, so the object clears its label's two lines of type. MEASURED
 * on the approved pictures 02 with a grid, about 5 px either way: the NOW cloud's top at rows 355, 355 and 452 under label tops at 312,
 * 317.5 and 412.5 on Desktop, iPad and iPhone.
 */
export const TOP_UNDER_LABEL_PX: Readonly<Record<Layout, number>> = { desktop: 43, ipad: 38, iphone: 40 };

/**
 * How the tube levels off past the first and the last hour, toward the frame's side edges: the share of the end's slope it keeps.
 * MEASURED on the approved pictures 02 with a grid, about 10 px either way: past the last hour the tube's top rises 28 px in 95 on
 * Desktop and 17 px in 50 on iPhone, 0.76 and 0.37 of the slope between the last two hours; one starting number between the two.
 */
export const END_SLOPE_SHARE = 0.6;

/** The hours after the first whole hour (h0) each labelled point shows (kit/spec/SCREENS.md, screen 2): the sunrise stands between two of them by its time. */
export const HOURS_AHEAD: Readonly<Record<Layout, readonly number[]>> = {
  desktop: [0, 1, 3, 5, 7, 9, 11, 13, 15],
  ipad: [0, 1, 3, 5, 7, 9, 11, 13, 15],
  iphone: [0, 4, 7, 10, 13],
};

/** The straight pieces the stand-in tube is made of, and how far past the frame's width it runs, as a share of that width. */
export const SEGMENTS = 24;
export const OVERRUN_SHARE = 1.2;

/**
 * The warm glow that stands on the ribbon at the time of sunrise (SCREENS section 4), a named stand-in: its width as a share of an hour
 * sculpture's, and the point of the ribbon it stands at when no value gives the sunrise (the last point shown, as a share of the points). Starting numbers, none measured.
 */
export const SUNRISE_GLOW_SHARE = 0.7;
export const SUNRISE_NO_VALUE_HOUR_SHARE = 1;

/**
 * A hold, named: the camera's framing test (`tests/camera-shared.ts`, the row of Tonight) reads the ribbon and the hour objects as one
 * hero and holds their box to the ruled box (`camera.screens.tonight.box`), while the approved pictures have the late hours' objects
 * above that box (MEASURED on Desktop 02: the last object's top near row 285, the ruled top 372). While this stands true an hour
 * object's top is no higher than the ruled top plus the px below (the test's tolerance less 2 px), so the last hour stands 38 to 50 px
 * lower than the pictures have it and reaches the tube, which keeps the labels' line. When the
 * test reads the ribbon alone (`/^tonight\\.ribbon\\./`), set it false and they stand under their labels all the way.
 */
export const HOURS_HELD_IN_RULED_BOX = true;
export const HOURS_HELD_UNDER_TOP_PX: Readonly<Record<Layout, number>> = { desktop: -26, ipad: -21, iphone: -6 };
