// PRESSURE ALIVE (kit/spec/MOTION.md 6.3). Lines of the small things' builder, Dec 12, 2026. Pure: the needle's quiver about its mark (settings:
// NEEDLE_QUIVER in ../instruments.settings.ts), by which the Pressure scene turns the needle's box, and the way the pressure is going, which the
// scene hands the hub for the rings of light on its ribs (src/world/small/hublights.ts).

import { BEATS_PER_BAR } from '../../core/settings';
import { TREND_STEP_INHG } from '../../data/units';
import { NEEDLE_QUIVER } from '../instruments.settings';

const HUNDRED = 100;

/** The needle's turn off its mark at `motionBars`, degrees (to the right positive): a whole quiver every `beats` beats, so a whole count a loop and a mean of nothing; 0 with reduced motion. */
export function needleQuiverDeg(motionBars: number, reduced = false): number {
  return reduced ? 0 : NEEDLE_QUIVER.deg * Math.sin((2 * Math.PI * motionBars * BEATS_PER_BAR) / NEEDLE_QUIVER.beats);
}

/** The way the pressure is going by its change over the past 3 hours, inches (R20's word, by the same rule: the change in whole hundredths against the step): 1 rising, -1 falling, 0 steady or not told. */
export function trendWay(changeInHg: unknown): -1 | 0 | 1 {
  if (typeof changeInHg !== 'number' || !Number.isFinite(changeInHg)) return 0;
  const count = Math.round(changeInHg * HUNDRED), step = Math.round(TREND_STEP_INHG * HUNDRED);
  return count >= step ? 1 : count <= -step ? -1 : 0;
}
