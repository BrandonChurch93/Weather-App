// The mark of a plate's tight image, worked from the plate's own disc and top (see WATER.plateTopShare; fault 107,
// way one). The water's shader works the same sums (src/world/water/shaders.ts); this is its numbers alone, for
// the test. No read of the mirror's depth.
import { WATER } from './settings';

function smooth(lo: number, hi: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - lo) / Math.max(hi - lo, Number.EPSILON)));
  return t * t * (3 - 2 * t);
}

/** One plate as the shader holds it: its middle on the water (x, z), its radius and its top's height over the water, m. */
export type PlateDisc = readonly [number, number, number, number];

/**
 * The share of the tight image shown along a ray that leaves the eye `eye` (x, height, z; m) in the direction
 * `dir` (x, y, z; down toward the water), for one plate. The ray meets the water and rises as the mirrored ray.
 */
export function plateMark(eye: readonly [number, number, number], dir: readonly [number, number, number], plate: PlateDisc): number {
  const [px, pz, rad, topM] = plate;
  if (rad <= 1e-5 || topM <= 1e-5) return 0;
  const lev = Math.max(Math.hypot(dir[0], dir[2]), 1e-6), ux = dir[0] / lev, uz = dir[2] / lev, down = Math.max(-dir[1], 1e-6);
  const toWater = (eye[1] / down) * lev;
  const tx = px - eye[0], tz = pz - eye[2];
  const mid = tx * ux + tz * uz, miss = Math.hypot(tx - ux * mid, tz - uz * mid);
  const halfChord = Math.sqrt(Math.max(rad * rad - miss * miss, 0));
  const first = Math.max(mid - halfChord, toWater);
  if (first > mid + halfChord + 1e-6) return 0; // the ray meets the water beyond the disc
  const high = ((first - toWater) * down) / lev;
  return (1 - smooth(rad, rad * (1 + WATER.plateEdge), miss)) * (1 - smooth(WATER.plateTopShare[0] * topM, WATER.plateTopShare[1] * topM, high));
}
