// The far sea's broad patches (see WATER.farPatch): the axes its noise is read along, and its curve by numbers.
import { WATER } from './settings';

/**
 * The patches' axes on the water's plane, for a place (x, z) in metres: [along x, along z, across x, across z],
 * each a unit vector over its tile's length, so a dot with the place counts tiles. `windToRad` is the heading the
 * wind blows toward, seen from the camera (0 away from the eye, positive to screen right), as the wave trains'.
 */
export function farPatchAxes(windToRad: number): [number, number, number, number] {
  const [alongM, acrossM] = WATER.farPatch.tileM;
  const wx = Math.sin(windToRad), wz = -Math.cos(windToRad);
  return [wx / alongM, wz / alongM, -wz / acrossM, wx / acrossM];
}

/** The tiles the patches have drifted along the wind at a place in the loop, 0 to 1: a whole number at 1. */
export function farPatchDrift(loop01: number): number {
  return WATER.farPatch.turns * loop01;
}

/** What the sky given back is scaled by, for a read of the noise `n` (0 to 1) under the whole of its window (the shader's own curve). */
export function farPatchScale(n: number): number {
  const { gain, centre, soft } = WATER.farPatch;
  const t = Math.min(1, Math.max(0, (n - (centre - soft)) / Math.max(2 * soft, Number.EPSILON)));
  return 1 + gain * (2 * (t * t * (3 - 2 * t)) - 1);
}
