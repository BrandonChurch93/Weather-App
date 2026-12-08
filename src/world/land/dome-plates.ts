// THE PLATES UNDER THE JARS OF PLACES (kit/spec/MOTION.md 7.5; approved 16): the drawer of the part `dome-plates`. It is
// the family's plate maker BY IMPORT, asked by this part's name: its mesh, its dress and its door, none of them copied,
// and no form or text of its own is made here. A row other than the Week's is turned as a thin plate (`PLATE_THIN`, the
// family's): the rolled rim never over its share of the plate's thickness.
// WHAT IS THE STAGE'S: where a plate lies, how wide and how thick its box is, and the share of its thickness under the
// resting water (`PLATE_PART_DRAUGHT_SHARE`, src/scenes/plates.ts). A plate fills its box.
// WHAT IS HERE: a jar's plate stands still. It does not ride the swell and does not tip (MOTION 7.5, Ambient: "Domes
// do not `hover`"), since the jar on it is staged at rest.
import { createPlatesDrawer, type plateAt } from '../family';
import { plateTop } from '../family/geometry';
import { PLATE_THIN } from '../family/settings';
import { PLATE_PART_DRAUGHT_SHARE } from '../../scenes/plates';
import type { PartFactory } from '../index';

/** The part's name: the stage's row. */
export const DOME_PLATES = 'dome-plates';

/** Where a jar's plate lies in a frame: the middle of its box, lowered by the stage's share of its thickness; no lift, no tip. */
export const domePlateAt: typeof plateAt = (plate) => {
  const widthM = plate.box[0] * plate.at.scale[0], thickM = plate.box[1] * plate.at.scale[1];
  const y = plate.at.position[1] - (PLATE_PART_DRAUGHT_SHARE[DOME_PLATES] ?? 0) * thickM, topY = y + plateTop(widthM, thickM, PLATE_THIN.rimMostThickShare).dish;
  return { x: plate.at.position[0], y, z: plate.at.position[2], tipDeg: 0, widthM, thickM, topY, restTopY: topY };
};

/** The drawer of the jars' plates: the family's, with this part's name and its still place. */
export const domePlatesPart: PartFactory = (context) => createPlatesDrawer(context, DOME_PLATES, domePlateAt);
