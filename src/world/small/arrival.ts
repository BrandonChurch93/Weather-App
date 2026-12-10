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

/** The grades of an object from its arrival; with none it is whole. Null: nothing of it stands yet (or any more), and it is not drawn. */
export function gradeOf(arrival: WorldArrival | undefined): Grade | null {
  if (!arrival) return WHOLE;
  const here = Math.round(unit(arrival.vapour) * unit(arrival.opacity) * ARRIVAL.levels);
  return here === 0 ? null : { glass: Math.round(unit(arrival.glass) * ARRIVAL.levels), here };
}
/**
 * The grades of an icon box from the one share the interface hands it (`WorldIcon.phase`, how much of it has arrived):
 * that much of it stands, and its glass stays clear. It is handed no vapour, and a body of vapour in a box is lit by
 * light() alone, so at dusk it stood darker than the sky behind it; clear glass thins toward what is behind it instead.
 * It is never drawn smaller (MOTION 9.1: nothing grows from nothing). Null: nothing of it stands.
 */
export function gradeOfPhase(phase: number): Grade | null {
  const level = Math.round(unit(phase) * ARRIVAL.levels);
  return level === 0 ? null : level >= ARRIVAL.levels ? WHOLE : { glass: ARRIVAL.levels, here: level };
}
/** How far a thing's vapour stands as the frame carries it, smooth where a `Grade` goes in steps; 1 at rest. A gathering body's vapour takes this share of its cover (the shop's `wear`), so nothing stands whole at the vapour's first step. */
export const standsOf = (arrival: WorldArrival | undefined): number => (arrival ? unit(arrival.vapour) * unit(arrival.opacity) : 1);
/** How far a thing's glass is clear as the frame carries it, smooth where a `Grade` goes in steps; 1 at rest. */
export const clearOf = (arrival: WorldArrival | undefined): number => (arrival ? unit(arrival.glass) : 1);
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
    if (dress.rim !== undefined) out.rim = dress.rim * glass * glass; // by the square: the first eighth of the glass lights 1/64 of the rim, not an eighth of it at once
    if (dress.tube) out.tube = { ...dress.tube, amount: dress.tube.amount * Math.max(glass * glass, ARRIVAL.lineLeast) }; // by the square, as the rim: it has no setter, so its first step is a 64th; // never exactly 0: the glass draws a tube whose line's amount is 0 as a solid body, so an hour flipped from one body to another at the glass's first step
  }
  // Its own light is there as far as its glass is clear and as much of it stands.
  if (dress.fire) out.fire = { ...dress.fire, rgb: [dress.fire.rgb[0] * glass * here, dress.fire.rgb[1] * glass * here, dress.fire.rgb[2] * glass * here] };
  if (here < 1) out.edgeCoverPx = (dress.edgeCoverPx ?? 0) + thinPx(here, px);
  return out;
}
