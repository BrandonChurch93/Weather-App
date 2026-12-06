// The mark of a plate's tight image between four texels of the mirror's depth (see WATER.plateMark). The water's
// shader works the same sum (src/world/water/shaders.ts); this is its numbers alone, for the test.
import { WATER } from './settings';

function smooth(lo: number, hi: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - lo) / Math.max(hi - lo, Number.EPSILON)));
  return t * t * (3 - 2 * t);
}

/**
 * `marks`: the four texels' own marks (1 a plate's glass, 0 anything else), in the order left low, right low,
 * left high, right high. `fx`, `fy`: the read's place between them, 0 to 1. The share of the tight image shown.
 */
export function plateMark(marks: readonly [number, number, number, number], fx: number, fy: number): number {
  let sum = 0;
  for (let k = 0; k < marks.length; k++) {
    const wx = (k & 1) === 1 ? fx : 1 - fx;
    const wy = (k >> 1) === 1 ? fy : 1 - fy;
    sum += wx * wy * marks[k]!;
  }
  return smooth(WATER.plateMark[0], WATER.plateMark[1], sum);
}
