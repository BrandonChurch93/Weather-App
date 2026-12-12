// PRESSURE ALIVE (kit/spec/MOTION.md 6.3). Lines of the small things' builder, Dec 12, 2026. Pure: the needle's quiver about its mark (settings:
// NEEDLE_QUIVER in ../instruments.settings.ts), by which the Pressure scene turns the needle's box, and the way the pressure is going, which the
// scene hands the hub for the rings of light on its ribs (src/world/small/hublights.ts).

import { BEATS_PER_BAR } from '../../core/settings';
import { TREND_STEP_INHG } from '../../data/units';
import type { WorldObject } from '../../core/frame';
import { NEEDLE_QUIVER, NEEDLE_TAP } from '../instruments.settings';

const HUNDRED = 100;
const RAD = Math.PI / 180;
/** The needle's id on the Pressure page (./index.ts). */
export const NEEDLE_ID = 'pressure.needle';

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

/**
 * The needle's tap (settings: NEEDLE_TAP), degrees past its mark, `sinceBeats` after the page arrived: 0 on the frame of arrival, `deg` at the share `out`
 * of its length, 0 again at its end and after, with no step at either end and no second swing ("settles back once"). Null, a time before the arrival and
 * reduced motion: 0.
 */
export function needleTapDeg(sinceBeats: number | null, reduced = false): number {
  if (reduced || sinceBeats === null || !(sinceBeats > 0) || sinceBeats >= NEEDLE_TAP.beats) return 0;
  const share = sinceBeats / NEEDLE_TAP.beats;
  // Out: a quarter turn of a sine, quick off the mark. Home: half a cosine, slow into the mark.
  if (share <= NEEDLE_TAP.out) return NEEDLE_TAP.deg * Math.sin((Math.PI / 2) * (share / NEEDLE_TAP.out));
  return NEEDLE_TAP.deg * 0.5 * (1 + Math.cos(Math.PI * ((share - NEEDLE_TAP.out) / (1 - NEEDLE_TAP.out))));
}

/**
 * The frame's objects with the needle turned `tapDeg` more about its foot, away from straight up (a needle that stands right of up goes on to the right;
 * one straight up or left of up goes on to the left, so the tap is seen against the mark LOW to HIGH either way). The needle's box is turned about the
 * ring's middle, where its foot stands (./index.ts, `radial`), so the foot stays and the middle goes round it. 0: the objects themselves. The value `deg`
 * stays the mark; `tapDeg` says the tap. For the runtime (src/capture/drawn.ts), which alone knows when the page arrived.
 */
export function needleTapped(objects: readonly WorldObject[], tapDeg: number): readonly WorldObject[] {
  if (tapDeg === 0 || !objects.some((one) => one.id === NEEDLE_ID)) return objects;
  return objects.map((one) => {
    if (one.id !== NEEDLE_ID) return one;
    const [x, y, z] = one.at.position, [rx, ry, rz] = one.at.rotation;
    const drawn = -rz, mark = typeof one.values.deg === 'number' ? one.values.deg : drawn, more = (mark > 0 ? 1 : -1) * tapDeg, half = one.box[1] / 2;
    const footX = x - Math.sin(drawn * RAD) * half, footY = y - Math.cos(drawn * RAD) * half, next = drawn + more;
    return { ...one, at: { ...one.at, position: [footX + Math.sin(next * RAD) * half, footY + Math.cos(next * RAD) * half, z], rotation: [rx, ry, -next] }, values: { ...one.values, tapDeg: more } };
  });
}
