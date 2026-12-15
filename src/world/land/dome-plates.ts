// THE PLATES UNDER THE JARS OF PLACES (kit/spec/MOTION.md 7.5; approved 16): the drawer of the part `dome-plates`. It is
// the family's plate maker BY IMPORT, asked by this part's name: its mesh, its dress and its door, none of them copied,
// and no form or text of its own is made here. A row other than the Week's is turned as a thin plate (`PLATE_THIN`, the
// family's): the rolled rim never over its share of the plate's thickness.
// WHAT IS THE STAGE'S: where a plate lies, how wide and how thick its box is, and the share of its thickness under the
// resting water (`PLATE_PART_DRAUGHT_SHARE`, src/scenes/plates.ts). A plate fills its box.
// WHAT IS HERE: a jar's plate stands still. It does not ride the swell and does not tip (MOTION 7.5, Ambient: "Domes
// do not `hover`"), since the jar on it is staged at rest.
import { createPlatesDrawer, type plateAt, type PlatesCost } from '../family';
import { plateTop } from '../family/geometry';
import { PLATE_THIN } from '../family/settings';
import { PLATE_PART_DRAUGHT_SHARE } from '../../scenes/plates';
import type { GlassPass } from '../glass/dress';
import type { PartDrawer, PartFactory } from '../index';

/** The part's name: the stage's row. */
export const DOME_PLATES = 'dome-plates';

/**
 * The base's steps (approved 16: a poured base, a low step under the jar's foot; the lead's rulings of Dec 8, 2026, 3:20 AM and
 * 3:37 AM MT, on the cell beside the picture): two on Desktop and iPad, the foot and the narrower step on it; one on iPhone,
 * the foot alone as the whole box. Each is a thin plate of the family's. Shares of the stage's box: the step's width, and its
 * part of the thickness.
 */
// LAB CELL (Dec 14, 2026, the lead's D1929: "one step for the dome base on iPad and Desktop, as a LAB CELL only; the lead's two-step ruling of Dec 8 is withdrawn for
// this cell"; approved 16 at its own px: one rim about 18 px high under the fog jar, where two steps stood as two thin slabs of 3 px each): one step on every layout.
export const DOME_BASE = { steps: { desktop: 1, ipad: 1, iphone: 1 }, stepWidthShare: 0.9, stepThickShare: 0.4 } as const;

/**
 * Where one step of a jar's base lies in a frame: in the stage's box, lowered by the stage's share of its thickness; no lift,
 * no tip. The step is SEATED: it stands on the foot's dished floor, not on the level of the foot's lip, so it is as much
 * thicker downward as that dish is deep and no air lies under it; its top is the box's.
 */
export const domePlateAt = (upper: boolean): typeof plateAt => (plate, frame) => {
  const wide = plate.box[0] * plate.at.scale[0], thick = plate.box[1] * plate.at.scale[1];
  const footM = DOME_BASE.steps[frame.format.layout] > 1 ? thick * (1 - DOME_BASE.stepThickShare) : thick;
  const thickM = upper ? thick - footM / 2 - plateTop(wide, footM, PLATE_THIN.rimMostThickShare).floor : footM, widthM = wide * (upper ? DOME_BASE.stepWidthShare : 1);
  const y = plate.at.position[1] - (PLATE_PART_DRAUGHT_SHARE[DOME_PLATES] ?? 0) * thick + ((upper ? 1 : -1) * (thick - thickM)) / 2, topY = y + plateTop(widthM, thickM, PLATE_THIN.rimMostThickShare).dish;
  return { x: plate.at.position[0], y, z: plate.at.position[2], tipDeg: 0, widthM, thickM, topY, restTopY: topY };
};

/**
 * WHAT THE BASE COSTS AT A LEVEL (the lead's rulings of Dec 8, 2026, 3:20 AM and 3:37 AM MT; the family's seam, `PlatesCost`).
 * The rim's turn: the family's whole thin one at high, fewer steps at medium and at low. The passes: the glass-back is OUT on
 * every layout and level, which is a look and not a cut for cost (with it the base reads as a hollow dish; the picture's is
 * solid); the mirror is out at low. A capture and a film are drawn as high.
 */
const SEEN = ['mirror', 'glass'] as const satisfies readonly GlassPass[];
export const DOME_COST = {
  high: { platePasses: SEEN },
  medium: { plate: { steps: 48, arcSteps: 4, rimSteps: 10 }, platePasses: SEEN },
  low: { plate: { steps: 40, arcSteps: 3, rimSteps: 8 }, platePasses: [SEEN[1]] },
} as const;
export const domeCost: PlatesCost = ({ tier, capture }) => DOME_COST[capture || tier === 'final' ? 'high' : tier];

/** The drawer of the jars' plates: the family's, once for each step, with this part's name and each step's still place. Its readout counts the plates drawn: the layout's steps for each place. */
export const domePlatesPart: PartFactory = (context) => {
  const [foot, step] = [false, true].map((upper) => createPlatesDrawer(context, DOME_PLATES, domePlateAt(upper), domeCost)) as [PartDrawer, PartDrawer];
  let steps = 1;
  return {
    ...foot,
    draw(pass) {
      steps = DOME_BASE.steps[pass.frame.format.layout];
      foot.draw(pass);
      if (steps > 1) step.draw(pass);
    },
    warmBuffers: (renderer, layout, ...door) => foot.warmBuffers!(renderer, layout, ...door) || (DOME_BASE.steps[layout] > 1 && step.warmBuffers!(renderer, layout, ...door)),
    info: () => { const one = foot.info!() as { plates: number }; return { ...one, plates: one.plates * steps }; },
    dispose() { foot.dispose(); step.dispose(); },
  };
};
