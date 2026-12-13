// THE POINT OF LIGHT THAT CLIMBS THE STORM'S ROD (settings: ROD_LIGHT; kit/spec/MOTION.md 8.3, Ambient). A first form, Dec 12, 2026, by the small things'
// builder: lights inside the stage's rod, one climbing from its lowest mark to its top mark once a loop, one standing at the top mark (the mark level
// with the storm's top). Pure: the stage's drawer of the rod (src/world/stage/index.ts) is handed the list for each draw; the rod is read, never written.

import type { GlassInnerLight } from '../glass/dress';
import { byNight, ownShareOf } from './ownlight';
import { onceALoop } from './motion';
import { NEEDLE_TIP, ROD_LIGHT } from './settings';

const smooth = (t: number): number => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };

/** Where the climbing point stands at `loop` of the loop, as a share of the rod's height from its foot: from the lowest mark to the highest, evenly, once a loop. None with no mark. */
export function rodClimb(marks: readonly number[], loop: number): number | null {
  if (marks.length === 0) return null;
  const low = Math.min(...marks), high = Math.max(...marks), s = loop - Math.floor(loop);
  return low + (high - low) * s;
}

/** How much of its light the climbing point shows at `loop` of the loop (0 to 1): it comes over the first `ends` of its way and goes over the last, so the loop closes on none. */
export function rodClimbShare(loop: number): number {
  const s = loop - Math.floor(loop);
  return smooth(s / ROD_LIGHT.ends) * smooth((1 - s) / ROD_LIGHT.ends);
}

/**
 * The rod's lights for a draw, in the rod's own space (about the middle of its box): `box` the rod's staged box (wide, high, deep), `marks` its marks as
 * shares of its height from the foot, `loop` the loop's share, `sunDeg` the sun's height. With reduced motion the two stay (the ambient rank stays, MOTION line 137).
 */
export function rodLights(box: readonly number[], marks: readonly number[], loop: number, sunDeg: unknown = null): GlassInnerLight[] {
  const at = rodClimb(marks, loop);
  if (at === null) return [];
  const R = ROD_LIGHT, high = box[1], whole = ownShareOf(sunDeg) * (1 - byNight(sunDeg) * (1 - R.night)), top = Math.max(...marks);
  const lights: GlassInnerLight[] = [{ at: [0, (top - 0.5) * high, 0], radiusM: box[0] * R.topRadius, amount: R.top * whole }];
  const climb = R.amount * whole * rodClimbShare(loop);
  if (climb > 0) lights.push({ at: [0, (at - 0.5) * high, 0], radiusM: box[0] * R.radius, amount: climb });
  return lights;
}

/**
 * The needle's lights for a draw (settings: NEEDLE_TIP), in the needle's own space (about the middle of its box, its length along y, its far end up): with the
 * reduced-motion word one light near its far end, none at the loop's seam and whole at its middle, by the hour as the small things' own lights are; without the
 * word none (the needle then quivers and taps: its own motion).
 */
export function needleTipLights(box: readonly number[], loop: number, reduced: boolean, sunDeg: unknown = null, seen = 1): GlassInnerLight[] {
  if (!reduced) return [];
  // `seen`: the needle's own share in a fade (1 at rest): the light goes and comes with its needle (settings: NEEDLE_TIP.fade).
  const T = NEEDLE_TIP, long = box[1], amount = T.amount * onceALoop(loop) * ownShareOf(sunDeg) * Math.pow(Math.min(1, Math.max(0, seen)), T.fade);
  return amount > 0 ? [{ at: [0, (0.5 - T.back) * long, 0], radiusM: long * T.radius, amount }] : [];
}
