// The night's dark band under the line (see WATER.farLift). The sky's own night share is read, never changed.
import { nightShare } from '../sky/air';
import { WATER } from './settings';

/** The rise of the far water's read of the sky at a sun height: nothing by day, the whole of `WATER.farLift.rise` by night, by the sky's night share. */
export function farLiftRise(sunAltitudeDeg: number): number {
  return WATER.farLift.rise * nightShare(sunAltitudeDeg);
}

/** The share of that rise at a place `under` the line, a share of the frame's height: 1 to `wholeTo`, 0 from `noneBy` (the shader's own curve). */
export function farLiftShare(under: number): number {
  const { wholeTo, noneBy } = WATER.farLift;
  const t = Math.min(1, Math.max(0, (under - wholeTo) / Math.max(noneBy - wholeTo, Number.EPSILON)));
  return 1 - t * t * (3 - 2 * t);
}
