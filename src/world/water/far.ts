// The far read: what the sea returns where its waves are too small to draw. One function, written once as plain
// numbers (for tests, the sky's among them) and once as the shader's lines, both from the same named constants.
// Its two numbers of the water near the horizon stay in src/world/sky/constants.ts (FAR_WATER), the sky's builder's.
import { FAR_WATER } from '../sky/constants';
import { f } from './num';

export const FAR = {
  rippleFade: 0.16, // the fine ripple is lost as exp(-rippleFade * (k * footprint)^2) of it is still drawn
  meanFace: Math.sqrt(2 / Math.PI), // the mean of the faces seen, for slopes of a given root mean square
  least: 1e-4, // keeps the division whole on flat water seen level
  lift: 1e-3, // the mirrored ray never points below the horizon
};

/**
 * `ray` is the eye's ray to the water (y down, below zero), `lost` the mean square slope of the waves not drawn
 * there, `footprintM` the length of water one pixel covers. Returns the mean tilt of the faces seen and `up`, the
 * height (y of the unit ray) at which flat water there returns the sky: above the horizon's own row.
 */
export function farRead(ray: readonly [number, number, number], lost: number, footprintM: number): { up: number; tilt: number } {
  const kr = (2 * Math.PI) / FAR_WATER.rippleLengthM;
  const all = lost + FAR_WATER.rippleMeanSquare * (1 - Math.exp(-FAR.rippleFade * kr * kr * footprintM * footprintM));
  const th = Math.max(-ray[1], 0);
  const tilt = all / (th + FAR.meanFace * Math.sqrt(all) + FAR.least);
  const r = [ray[0], Math.abs(ray[1]) + FAR.lift, ray[2]];
  const flat = Math.hypot(r[0], r[1], r[2]) || 1;
  const lifted = [r[0] / flat, r[1] / flat + 2 * tilt, r[2] / flat];
  return { up: lifted[1] / (Math.hypot(lifted[0], lifted[1], lifted[2]) || 1), tilt };
}

/** The same sum as the shader's lines: reads `lost`, `foot`, `d` and `r`; leaves `lost`, `tilt` and the lifted `r`. */
export const FAR_GLSL = /* glsl */ `
    float kr = ${f((2 * Math.PI) / FAR_WATER.rippleLengthM, 2)};
    lost += ${f(FAR_WATER.rippleMeanSquare, 5)} * (1.0 - exp(-${f(FAR.rippleFade)} * kr * kr * foot * foot));
    float th = max(-d.y, 0.0);
    float tilt = lost / (th + ${f(FAR.meanFace, 7)} * sqrt(lost) + ${FAR.least.toExponential()});
    r = safeNormalize(vec3(r.x, r.y + 2.0 * tilt, r.z));
`;
