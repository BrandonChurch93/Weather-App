// The ring trains of the rain on the water (kit/spec/MOTION.md 2.2, What one drop does at the water).
// One mechanism (the lead's ruling D88): where and when a drop lands is the rain's own `landings` and `sinceLandS`
// (src/world/weather/hits.ts). This file only turns that list into the stamps alive at one share of the loop.
// No state and no clock: the same hits and the same share of the loop give the same stamps.
import { sinceLandS, type Landing } from '../weather/hits';
import { RINGS } from './settings';

/** The numbers one stamp carries: x, z on the resting water in metres, the ring's age in real seconds, its drop's size in mm. */
export const RING_STRIDE = 4;

/** The class of a drop's ring by its size (MOTION 2.2's table): 0 under classMm[0], 1 under classMm[1], 2 over. */
export const ringClass = (sizeMm: number): 0 | 1 | 2 => (sizeMm >= RINGS.classMm[1] ? 2 : sizeMm >= RINGS.classMm[0] ? 1 : 0);

/** How many copies of one ring can be alive at once: its life in shown seconds over the loop, rounded up (MOTION 2.1, A slot that outlives the loop). */
export const ringCopies = (cls: number, loopS: number, S: number): number => Math.max(1, Math.ceil(RINGS.lifeS[cls] / Math.max(S, 1e-6) / Math.max(loopS, 1e-6)));

/** The most stamps a list of `hits` landings can hold at once. */
export const ringStampsMost = (hits: number, loopS: number, S: number): number => hits * Math.max(ringCopies(0, loopS, S), ringCopies(1, loopS, S), ringCopies(2, loopS, S));

/**
 * The stamps alive at the loop's share `loop` (0 to 1), in the hits' order, written into `out` (4 numbers a stamp).
 * A ring whose life is longer than the loop stands as copies born one loop apart. Returns how many were written.
 */
export function ringStamps(hits: readonly Landing[], loop: number, loopS: number, S: number, out: Float32Array): number {
  let n = 0;
  const most = Math.floor(out.length / RING_STRIDE);
  for (const hit of hits) {
    if (hit.sizeMm < RINGS.fromMm) continue;
    const cls = ringClass(hit.sizeMm), lifeShownS = RINGS.lifeS[cls] / Math.max(S, 1e-6);
    const since = sinceLandS(hit, loop, loopS), copies = ringCopies(cls, loopS, S);
    for (let k = 0; k < copies && n < most; k++) {
      const shownS = since + k * loopS;
      if (shownS >= lifeShownS) break;
      out[n * RING_STRIDE] = hit.x; out[n * RING_STRIDE + 1] = hit.z; out[n * RING_STRIDE + 2] = shownS * S; out[n * RING_STRIDE + 3] = hit.sizeMm;
      n += 1;
    }
  }
  return n;
}
