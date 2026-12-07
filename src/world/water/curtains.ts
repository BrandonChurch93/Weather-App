// The curtains' image on the sea (see WATER.curtainsImage): the sea gives the sky back and the curtains are the
// sky's own, so the image is two of the sea's numbers turned with the camera's nearness, in the one kind whose sky
// holds the curtains. Nothing of the curtains is copied and the sea's program is not touched.
import { WATER } from './settings';
import { seaFallOverTimes } from './sunny';

type Layout = keyof typeof WATER.skyLow;

/** The camera's nearness as the sea's program reads it (`close` in shaders.ts): 0 on every layout's own screen. */
export function closeOf(camX: number, camZ: number, standM: number): number {
  const near = 1 - Math.min(Math.hypot(camX, camZ) / Math.max(standM, 1e-4), 1);
  const t = Math.min(Math.max((near - WATER.closeNear[0]) / Math.max(WATER.closeNear[1] - WATER.closeNear[0], 1e-6), 0), 1);
  return t * t * (3 - 2 * t);
}

/** The height the sky is read at with the camera close, and the width of the fall toward the frame's foot. */
export function curtainsRead(kind: string, layout: Layout, close: number): { skyLow: number; fallOver: number } {
  const fall = WATER.steepFall[layout][1] * seaFallOverTimes(kind); // the layout's own, wider for the kind whose near sea keeps the sky's blue (./sunny.ts)
  if (kind !== WATER.curtainsImage.kind) return { skyLow: WATER.skyLow[layout], fallOver: fall };
  return { skyLow: WATER.curtainsImage.skyLow, fallOver: fall + (WATER.curtainsImage.fallOver - fall) * close };
}
