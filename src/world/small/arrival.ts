// How a small thing is drawn while it arrives or leaves in a move (kit/spec/MOTION.md 9.1 `form` and `unform`, 9.2 the
// fade under reduced motion; the frame's `WorldArrival`). The three grades the frame hands are all drawn: how far the
// glass is clear, how far the vapour stands, and the opacity. Pure numbers and dress options; nothing here draws.
import type { WorldArrival } from '../../core/frame';
import type { GlassDressOptions } from '../glass/dress';
import { ARRIVAL } from './settings';

/** A thing's grades in whole steps of `ARRIVAL.levels`: `glass` how far its glass is clear, `here` how much of its body stands (the vapour's share times the opacity). */
export interface Grade { readonly glass: number; readonly here: number }
/** A thing at rest: all of it here, all of its glass clear. */
export const WHOLE: Grade = { glass: ARRIVAL.levels, here: ARRIVAL.levels };
/** The grades whose dresses differ in WHAT they name (./door.ts: a program is made by which options a dress names, never by a number): whole, clouded over, and thinning into what is behind it. A door makes the programs of these and so of every grade. */
export const DOOR_GRADES: readonly Grade[] = [WHOLE, { glass: 0, here: ARRIVAL.levels }, { glass: ARRIVAL.levels, here: 1 }];
const unit = (v: number): number => Math.min(1, Math.max(0, v));

/**
 * The last eighth (the lead's ruling of Dec 10, 2026, 7:35 AM MT, on row 417: the hour ring went out whole in one frame and came back so). Under one eighth the share of the ring's things (`gradeOf`, `fine`) is kept in
 * `steps` parts of an eighth, and there its vapour's cover is times `cover` and its outline's fade times `edge` of that part (index: the parts, 0 to `steps`). MEASURED on the iPad
 * window 1408 by 852, rain, Now to This Week, px of luma 200 or over in the ring's band: 1,073 at the last whole eighth, then 744, 361 and 0 (94 px of 150 or over) where 1,062, 1,097
 * and nothing stood; the same coming back. The eighths above are px for px what they were. Not cured: the eighths' own steps, and an icon box's last eighth (`gradeOfPhase`).
 */
const LAST = { steps: 4, cover: [0, 0.04, 0.3, 0.56, 1], edge: [1, 0.25, 0.35, 0.75, 1] } as const;
/** The grades of an object from its arrival; with none it is whole. Null: nothing of it stands yet (or any more), and it is not drawn. `fine`: the hour ring's things alone (the lead's ruling of 8:46 AM MT; a night body at sculpture size and the ice keep whole eighths), and, by the lead's D1846 (1), a night body drawn alone in a change of kind (`kindChanges`, the world seat's line in ./night.ts) and in no other move. */
/**
 * True in a change of kind and in no other move (the mover's words on the air, `kindFrom` and `kindTo`: src/motion/stageMove.ts). The bound of the world seat's line (the lead's
 * D1846 (1), Dec 14, 2026): the lead's ruling of Dec 10 above stands in every move that is not a change of kind. MEASURED on the iPad, Now to This Week, main 4ea4271f beside the
 * world seat's 3c48805b: with the parts kept there a crescent stood two frames (a half of an eighth) dimmer inside a grey halo and two (a quarter) as a grey husk of its rim about a navy shape on navy, where main drew its last eighth through frame 116 and nothing after.
 */
export const kindChanges = (air: object): boolean => { const between = air as { kindFrom?: unknown; kindTo?: unknown }; return typeof between.kindFrom === 'string' && typeof between.kindTo === 'string' && between.kindFrom !== between.kindTo; };
export function gradeOf(arrival: WorldArrival | undefined, fine = false): Grade | null {
  if (!arrival) return WHOLE;
  // Whole eighths; for the ring's things (`fine`) under one eighth the share is kept in parts of an eighth (LAST.steps), so the last eighth leaves and comes over its own frames and not in one.
  const eighths = unit(arrival.vapour) * unit(arrival.opacity) * ARRIVAL.levels, here = fine && eighths < 1 ? Math.round(eighths * LAST.steps) / LAST.steps : Math.round(eighths);
  return here === 0 ? null : { glass: Math.round(unit(arrival.glass) * ARRIVAL.levels), here };
}
/**
 * The grades of an icon box from the one share the interface hands it (`WorldIcon.phase`, how much of it has arrived):
 * that much of it stands, and its glass stays clear. It is handed no vapour, and a body of vapour in a box is lit by
 * light() alone, so at dusk it stood darker than the sky behind it; clear glass thins toward what is behind it instead.
 * It is never drawn smaller (MOTION 9.1: nothing grows from nothing). Null: nothing of it stands.
 * NOT THE BOXES' WAY since Dec 11, 2026 (settings: BOX_FADE: a box is mixed over what is behind it by its share, unstepped); kept for its tests and for a drawer that wants eighths.
 */
export function gradeOfPhase(phase: number): Grade | null {
  const level = Math.round(unit(phase) * ARRIVAL.levels);
  return level === 0 ? null : level >= ARRIVAL.levels ? WHOLE : { glass: ARRIVAL.levels, here: level };
}
export const isWhole = (grade: Grade): boolean => grade.glass >= ARRIVAL.levels && grade.here >= ARRIVAL.levels;
/** The grades as shares, 0 to 1: `glass` how far the glass is clear, `here` how much of the body stands. */
export const sharesOf = (grade: Grade): { glass: number; here: number } => ({ glass: grade.glass / ARRIVAL.levels, here: grade.here / ARRIVAL.levels });
/** A key for the dress of a grade: the whole thing has none, so its dress at rest is the one it always had. */
export const gradeKey = (grade: Grade): string => (isWhole(grade) ? '' : `|a${grade.glass}.${grade.here}`);

/** How many px in from its outline a body `px` wide is mixed into what is behind it when `here` of it stands: 0 when whole, ever wider as it thins. */
export const thinPx = (here: number, px: number): number => (here >= 1 ? 0 : (ARRIVAL.thinSpans * px * (1 - here)) / Math.max(here, 1 / ARRIVAL.levels));

/**
 * A body's dress at a grade. As its glass clouds over (MOTION 9.1) a body of vapour stands through the whole of it, ever
 * thicker (a body that holds vapour of its own keeps its masses and they thicken), and what belongs to clear glass goes
 * with the glass: its lit rim and its tube's line; its own light goes with the glass and with how much of it stands. As the vapour thins away, or the fade lets it go, the
 * body is mixed into what is behind it from its outline inward (the glass's own outline fade, widened). At rest the
 * dress is the one given, untouched. `spanM` the thing's width in metres, `px` its width as drawn.
 */
export function arrivalDress(dress: GlassDressOptions, grade: Grade, spanM: number, px: number): GlassDressOptions {
  if (isWhole(grade)) return dress;
  const { glass, here } = sharesOf(grade), clouded = 1 - glass, look = ARRIVAL.clouded, out: GlassDressOptions = { ...dress };
  const mix = (a: number, b: number): number => a + (b - a) * clouded;
  if (clouded > 0) {
    const own = dress.milk, massM = spanM * look.massTimes;
    out.milk = own
      ? { ...own, bright: mix(own.bright, look.bright), cover: mix(own.cover, Math.max(own.cover, look.cover)) }
      : { lobes: [[0, 0, 0, massM]], sigmaPerM: look.depthAcross / (Math.sqrt(Math.PI) * massM), tileM: massM, noise: 0, bright: look.bright, cover: look.cover * clouded, sun: look.sun, fill: look.fill };
    if (dress.rim !== undefined) out.rim = dress.rim * glass;
    if (dress.tube) out.tube = { ...dress.tube, amount: dress.tube.amount * glass };
  }
  // Its own light is there as far as its glass is clear and as much of it stands.
  if (dress.fire) out.fire = { ...dress.fire, rgb: [dress.fire.rgb[0] * glass * here, dress.fire.rgb[1] * glass * here, dress.fire.rgb[2] * glass * here] };
  if (here < 1) {
    // The last eighth: the outline's fade alone leaves a tube its middle line and a flat face whole, so under one eighth the vapour's cover goes too (LAST.cover), and the fade's width is LAST.edge of its widest.
    const part = grade.here < 1 ? Math.round(grade.here * LAST.steps) : LAST.steps;
    out.edgeCoverPx = (dress.edgeCoverPx ?? 0) + thinPx(Math.max(here, 1 / ARRIVAL.levels), px) * LAST.edge[part]!;
    if (part < LAST.steps && out.milk) out.milk = { ...out.milk, cover: out.milk.cover * LAST.cover[part]! };
  }
  return out;
}
