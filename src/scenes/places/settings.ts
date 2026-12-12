// Named settings of the `places` stand-in stage. The pitches are read off
// kit/spec/MOTION.md 12.6, which gives them no config key; the rest are
// starting numbers.

import type { Layout } from '../../core/config';

/**
 * The domes in view: five in a row on desktop and iPad; on iPhone one row of two at the near row's size and place, paged sideways two
 * at a time (the lead's ruling D79, Dec 5, 2026: the fallback of MOTION 12.6 and SCREENS R33 stands, judged on a drawn still with its type).
 */
export const COLUMNS: Readonly<Record<Layout, number>> = { desktop: 5, ipad: 5, iphone: 2 };
export const ROWS: Readonly<Record<Layout, number>> = { desktop: 1, ipad: 1, iphone: 1 };

/** The pitch of the plates across the row, metres: 280 and 236.5 CSS px seen on desktop and iPad, and the two columns of iPhone's near row. */
export const PITCH_M: Readonly<Record<Layout, number>> = { desktop: 1.084, ipad: 1.106, iphone: 1.126 };

/**
 * A record of the trial, read by nothing: until D79 iPhone staged a far row of two more domes. In true perspective (SP32) it was the same
 * glass `times` as far, and its domes stood hidden behind the near ones with the far cells' words over glass; as the picture iPhone 16 Places
 * has it (`seen`, CSS px read by eye to about 3 px: the row of the plates' middle on the water, a plate's width, the pitch of the two plates
 * and the column midway between them) it was glass 4.58 times the size 4.58 times as far, which breaks the one real size of a glass object.
 */
export const FAR_ROW_TRIAL = { times: 2, seen: { plateMiddleY: 394, plateWidthPx: 132, pitchPx: 175, middleX: 195.5 } } as const;

/** A plate's thickness, and a dome's height as a share of its width: 1.39 m on a dome 0.84 m wide (the lead's ruling D56, the camera solver's figure). */
export const PLATE_THICK_M = 0.05;
/** The share of a dome plate's thickness under the resting water. None: the stand-in drawer draws the staged box as it stands, foot on the water (`src/scenes/plates.ts` hands it on). */
export const DOME_PLATE_DRAUGHT_SHARE = 0;
// On iPhone a low make, 0.83 m: the half ball over a wall of 0.41 m, the dome of approved iPhone 16 (the lead's ruling of Dec 8, 2026, 11:17 AM MT).
export const DOME_HEIGHT_SHARE: Readonly<Record<Layout, number>> = { desktop: 1.655, ipad: 1.655, iphone: 0.83 / 0.84 };

/**
 * The weather inside each dome (SCREENS section 4), a named stand-in in two boxes (the lead's ruling b of Dec 6, 2026, 6:20 AM MT),
 * as the Storm page stages its sculpture and its curtain:
 *   the BODY's, `places.dome.<n>.weather`, `values.piece` "body": where the cloud, the sun or the moon stands. It is the showcase
 *     (MOTION 12.6: "the weather inside is the 0.60 m showcase", 0.70 of the dome's 0.84 m), so its width is `world.sculptureWidthM`
 *     of the config and its depth the showcase's share of its width; its height is a share of the dome's, its middle this share of
 *     the dome's height over the plate. How each body fills its box is its drawer's.
 *   the FALL's, `places.dome.<n>.fall`, `values.piece` "fall": from the body's base down to the plate's top, for the rain, the bolt
 *     or the pooled fog. Its width and depth are shares of the body's.
 * Both are of the part `dome-weather`. Their `kind` is their own place's, as the dome's is (`place[<id>].now.kind` of the values,
 * by the slot's id); null with no place there or with no values.
 * MEASURED on Desktop 16 with a grid, about 10 px either way (the floor round R4 blockout,
 * fault 18): a dome 330 px high from the plate at row 620, the cloud, the sun and the moon inside it with their middles near row
 * 400 to 410 and 90 to 135 px high.
 */
export const DOME_WEATHER_DEPTH_SHARE = 0.5;
export const DOME_WEATHER_HEIGHT_SHARE = 0.3;
export const DOME_WEATHER_MIDDLE_SHARE = 0.64;
export const DOME_FALL_WIDTH_SHARE = 1;
export const DOME_FALL_DEPTH_SHARE = 1;

/**
 * The rows a base keeps clear above its cell's label row (fault 61, the lead's ruling of Dec 5, 2026), CSS px of the reference frame:
 * the lowest row the plate is seen on, its near edge on the water, stands this far above the top of the cell the frame names. A row
 * of jars whose bases already stand clear is not moved.
 */
export const BASE_OVER_CELL_PX = 4;

/**
 * Places on a Short frame (`shortPlacesFraming`, ./index.ts; the keeper's line, Dec 12, 2026), px of the frame: the row the jars'
 * tops stay under, the foot of the page's title block and 8 px (MEASURED on the head's Short Places picture at 852 x 393: the
 * summary's second line ends at row 125; the block is laid in px from the frame's top on every Short frame).
 */
export const SHORT_PLACES_TOP_PX = 133;
