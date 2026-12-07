// THE LIGHT OF ONE FRAME, BY ONE RECKONING (the lead's order B, Dec 7, 2026, 6:12 and 7:06 AM MT).
//
// Where the sun stands for a frame follows from three things the frame itself carries: its instant, its place and the
// heading of its view (DATA.md section 5). The pipeline works it out once a frame and hands it to every drawer as
// `pass.shared.light`. A door asked by name BEFORE that frame is drawn (the world's `warmPart`) has no pass yet, and a
// drawer whose dress depends on the light then made its buffers for a light that is not the frame's, to make them
// again in the first frame. `lightOf(frame)` is that reckoning in one place: the pipeline's pass hands exactly this
// object, and a door's pass (a part's own `doorPass`) calls the same function with the frame it is handed, so both
// hold the same numbers to the bit. Nothing here draws.
import type { Place } from '../../data/astro';
import type { LightOfFrame } from '../index';
import { sunInStage } from './bodies';

/** The light every drawer is handed: toward the sun in stage space, and the sun's height and bearing in degrees. */
export interface FrameLight extends LightOfFrame { sunAltitudeDeg: number; sunAzimuthDeg: number }

export function lightOf(frame: { worldMs: number; place: Place; camera: { headingDeg: number } }): FrameLight {
  const sun = sunInStage(frame.worldMs, frame.place, frame.camera.headingDeg);
  return { sunDirection: sun.direction, sunAltitudeDeg: sun.altitudeDeg, sunAzimuthDeg: sun.azimuthDeg };
}
