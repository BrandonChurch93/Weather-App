// THE ICON FAMILY'S FRAME (kit/02-SUBJECT.md, the unit `icons`: "All 39 on platforms in one frame"; config/showcase.json names its
// address word, `diag=icons-platforms`). A guest of the family's builder in the stage's folder, for judging only: no visitor's route
// leads here (the lead's word of Dec 12, 2026, 2:37 PM MT; the address word on three terms: read only in capture, today's addresses
// unchanged, pinned by tests/family-icons-scene.test.ts).
import type { Layout } from '../../core/config';

/** The unit this folder stages, and the view word that asks for it in capture (`diag=`; the config's own, units.icons.stills). */
export const ICONS_UNIT = 'icons';
export const ICONS_PLATFORMS_VIEW = 'icons-platforms';
/** The view word of the 39 cut free (the config's own, units.icons.stills: "All 39 cut free at list size, shown at four times size"). */
export const ICONS_FREE_VIEW = 'icons-free';

/** The 39 codes, I01 to I39, in the order of kit/spec/SCREENS.md: read left to right, the top row first. */
export const ICON_CODES: readonly string[] = Array.from({ length: 39 }, (_, n) => `I${String(n + 1).padStart(2, '0')}`);

/** How many stand in a row, by layout: Now's own plate, at Now's own size, as many as the frame's width holds. */
export const ICON_COLUMNS: Readonly<Record<Layout, number>> = { desktop: 8, ipad: 8, iphone: 6 };

/**
 * THE LENS. Every plate is Now's plate (its width in metres, its thickness, its icon's side and stand: src/scenes/now/settings.ts) seen
 * from the height over its distance Now sees its row from, so an icon stands over its plate as a visitor has it. A grid needs rows
 * behind rows, and a row behind is smaller: the camera stands far back with a long lens, so the back row is `backShare` of the front
 * row's size and no less. The horizon is far above the frame: only the sea is in it, as round Now's row.
 */
export const ICON_GRID = {
  /** The back row's size as a share of the front row's. */
  backShare: 0.85,
  /** The room left clear at the frame's left and right, top and bottom, as shares of the frame's width and height. */
  marginX: 0.035,
  marginTop: 0.05,
  marginBottom: 0.04,
  /** A row's height on the frame is at most this many of the column's pitch: on a tall frame the rows do not drift apart. */
  rowMostPitch: 1.5,
  /** Where a row's water line (the plate's foot) stands in its band of the frame, 0 its top and 1 its bottom. */
  footShare: 0.86,
} as const;

/**
 * THE 39 CUT FREE (`diag=icons-free`). Each is an icon box of the interface's own kind at the hours list's own size (30 CSS px,
 * kit/spec/SCREENS.md 4), so the small icons' drawer draws the list's own form, the one a visitor has. "Shown at four times size": a
 * capture's picture is two px to a CSS px on Desktop, so its middle half (704 by 396 CSS px) shown at twice its px is the list's icon
 * at four times its size, 120 px, on a picture of the frame's own 2816 by 1584. The grid stands in the frame's middle inside that
 * half where the layout has the room (Desktop: 10 across, 4 rows, 640 by 360 px; iPad the same grid, wider than its half). Behind them: the sea alone, under the
 * grid's lens.
 */
export const ICON_FREE = {
  boxPx: 30,
  /** A column's and a row's pitch, CSS px. */
  acrossPx: 64,
  downPx: 90,
  /** The most in a row, and the share of the frame's width a row may take on a layout too narrow for them. */
  columns: 10,
  widthShare: 0.92,
  /** What the list's icon is shown at, and the share of the frame (across and down) that is shown so. */
  times: 4,
  shownShare: 0.5,
} as const;

/**
 * ONE ICON CLOSE (`diag=icons-platforms&icon=I17`; the config's still "A close-up of I17 at a strike", and the lab cell nearer the
 * approved pictures of references/approved/icons/platform/). Now's own plate and icon, one of them, under a lens set low: the plate
 * `plateShare` of the frame's width across (of its height at most `plateMostHeight`), its middle at `footShare` of the frame's
 * height and the horizon `horizonUp` of the plate's width above that middle, so the sky of the hour stands behind the icon as it
 * does in the picture, on a tall frame too. `flat`: the plate's top face as seen, its height over its width (the sine of the angle
 * the lens looks down on it by).
 * Read off the approved I17 (2816 by 1584): the plate 0.45 of the width, its middle at 0.77 of the height, the horizon at 0.32 of
 * the height (0.56 of the plate's width above the plate's middle), the top face 0.16 as high as wide.
 */
export const ICON_CLOSE = { plateShare: 0.45, plateMostHeight: 0.8, footShare: 0.77, horizonUp: 0.56, flat: 0.16 } as const;
