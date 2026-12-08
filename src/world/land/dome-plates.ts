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
import type { PartDrawer, PartFactory } from '../index';

/** The part's name: the stage's row. */
export const DOME_PLATES = 'dome-plates';

/** The base in two steps (approved 16: a poured base, a low step under the jar's foot): the foot and the narrower step on it, each a thin plate of the family's. Shares of the stage's box: the step's width, and its part of the thickness. */
export const DOME_BASE = { stepWidthShare: 0.9, stepThickShare: 0.4 } as const;

/** Where one step of a jar's base lies in a frame: in the stage's box, lowered by the stage's share of its thickness; no lift, no tip. */
export const domePlateAt = (upper: boolean): typeof plateAt => (plate) => {
  const wide = plate.box[0] * plate.at.scale[0], thick = plate.box[1] * plate.at.scale[1], thickM = thick * (upper ? DOME_BASE.stepThickShare : 1 - DOME_BASE.stepThickShare), widthM = wide * (upper ? DOME_BASE.stepWidthShare : 1);
  const y = plate.at.position[1] - (PLATE_PART_DRAUGHT_SHARE[DOME_PLATES] ?? 0) * thick + ((upper ? 1 : -1) * (thick - thickM)) / 2, topY = y + plateTop(widthM, thickM, PLATE_THIN.rimMostThickShare).dish;
  return { x: plate.at.position[0], y, z: plate.at.position[2], tipDeg: 0, widthM, thickM, topY, restTopY: topY };
};

/** The drawer of the jars' plates: the family's, twice, with this part's name and each step's still place. */
export const domePlatesPart: PartFactory = (context) => {
  const [foot, step] = [false, true].map((upper) => createPlatesDrawer(context, DOME_PLATES, domePlateAt(upper))) as [PartDrawer, PartDrawer];
  return { ...foot, draw(pass) { foot.draw(pass); step.draw(pass); }, warmBuffers: (...door) => foot.warmBuffers!(...door) || step.warmBuffers!(...door), dispose() { foot.dispose(); step.dispose(); } };
};
