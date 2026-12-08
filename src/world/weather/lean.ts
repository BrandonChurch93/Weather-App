// The lean of the rain (kit/spec/MOTION.md 2.3, Lean of rain; 3.0, Side of the wind; 3.6, Numbers).
// A falling drop is pushed sideways at g * ((wind at the sculpture - its own sideways speed) / its terminal speed)^2.
// Worked in closed form over the drop's own fall: with q = terminal^2 / g and T the fall's time from rest, the way
// gone sideways is wind * T - q * ln(1 + wind * T / q). On screen the tangent is that way over the fall, times the
// across-screen share of the wind, -sin(wind-from - heading), positive to screen right. Under RAIN.calmMph nothing leans;
// from there to RAIN.leanWholeMph the wind the law reads comes in by a smooth step, and from there on it is the law's whole.
import { RAIN } from './settings';
import { smooth } from './snow';

/** The frame's air as the lean reads it. A number that is absent is null: then nothing leans. */
export interface LeanAir { windFromDeg: number | null; windMph: number | null; headingDeg: number | null }

/** What the shader is handed: [the across-screen share of the wind, signed, positive to screen right; the wind at the sculpture in m/s]. */
export function rainLean(air: LeanAir): [number, number] {
  if (air.windMph === null || air.windFromDeg === null || air.headingDeg === null || air.windMph < RAIN.calmMph) return [0, 0];
  const share = -Math.sin(((air.windFromDeg - air.headingDeg) * Math.PI) / 180);
  return [share, air.windMph * 0.44704 * RAIN.windAtSculpture * smooth((air.windMph - RAIN.calmMph) / (RAIN.leanWholeMph - RAIN.calmMph))];
}

/** The terminal speed of a drop of `sizeMm` in still air, m/s (MOTION 2.2). */
export const terminalMS = (sizeMm: number): number => RAIN.terminal[0] - RAIN.terminal[1] * Math.exp(-RAIN.terminal[2] * sizeMm);

/** The tangent of the lean seen of a drop of `sizeMm` that falls `fallM` from rest. The same lines as `slotLean()` in ./shaders.ts. */
export function leanTan(sizeMm: number, fallM: number, lean: readonly [number, number], g: number): number {
  const vt = terminalMS(sizeMm), q = (vt * vt) / g, T = Math.sqrt((2 * fallM) / g), w = lean[1];
  const wayM = w * T - q * Math.log(1 + (w * T) / q);
  const most = Math.tan((RAIN.leanMostDeg * Math.PI) / 180);
  return Math.max(-most, Math.min(most, (lean[0] * wayM) / fallM));
}
