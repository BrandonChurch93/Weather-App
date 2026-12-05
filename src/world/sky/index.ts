// The sky's door for the world's pipeline: the uniforms of the one light and how they follow the sun.
import { SHOWCASE_PLACE } from '../light/settings';
import { exposureOf, fills, sunAfterAir } from './air';

export { exposureOf, fills, sunAfterAir, skyAir, airMass } from './air';
export { SKY } from './shaders';
export { createPanorama, panoramaUv, panoramaDirection, panoramaStrip } from './panorama';
export type { SkyPanorama } from './panorama';
export { PANORAMA } from './constants';

type Vec = { set(x: number, y: number, z: number): unknown };
export interface SkyUniforms { [name: string]: { value: unknown } }
export interface SkyState {
  /** Unit, stage space. */
  sunDirection: readonly [number, number, number];
  sunAltitudeDeg: number;
  /** 0 to 1 over the loop. */
  loop01: number;
  /** The place's height in metres; the Showcase place's where none is given. */
  heightM?: number;
}

const writable = (): number[] => [0, 0, 0];

/**
 * Every uniform the sky and the light own, as plain `{ value }` holders of three numbers each.
 * The pipeline spreads them beside its own `uSunDir`, `uLoop`, `uNoise` and `uDeep`.
 */
export function skyUniforms(): SkyUniforms {
  return { uSunCol: { value: writable() }, uZenithLight: { value: writable() }, uHorizonLight: { value: writable() }, uSeaUp: { value: writable() } };
}

const put = (holder: { value: unknown }, rgb: readonly number[]) => {
  const v = holder.value as number[] | Vec;
  if (Array.isArray(v)) { v[0] = rgb[0]; v[1] = rgb[1]; v[2] = rgb[2]; } else v.set(rgb[0], rgb[1], rgb[2]);
};

/** Writes the sun's colour after the air and the three fill lights for this sun height. Once a frame. */
export function setSky(u: SkyUniforms, state: SkyState): void {
  const heightM = state.heightM ?? SHOWCASE_PLACE.heightM;
  const fill = fills(state.sunAltitudeDeg, heightM);
  put(u.uSunCol, sunAfterAir(state.sunAltitudeDeg, heightM));
  put(u.uZenithLight, fill.zenith); put(u.uHorizonLight, fill.horizon); put(u.uSeaUp, fill.seaUp);
}

/** The exposure of the last pass for this sun height. */
export const exposureFor = exposureOf;
