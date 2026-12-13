// THE ICON FAMILY'S FRAME (kit/02-SUBJECT.md, the unit `icons`: "All 39 on platforms in one frame"; config/showcase.json names its
// address word, `diag=icons-platforms`). A guest of the family's builder in the stage's folder, for judging only: no visitor's route
// leads here (the lead's word of Dec 12, 2026, 2:37 PM MT; the address word on three terms: read only in capture, today's addresses
// unchanged, pinned by tests/family-icons-scene.test.ts).
import type { Layout } from '../../core/config';

/** The unit this folder stages, and the view word that asks for it in capture (`diag=`; the config's own, units.icons.stills). */
export const ICONS_UNIT = 'icons';
export const ICONS_PLATFORMS_VIEW = 'icons-platforms';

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
