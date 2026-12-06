// The sky's door for the world's pipeline: the uniforms of the one light and how they follow the sun.
import { SHOWCASE_PLACE } from '../light/settings';
import { breakOf, duskShare, exposureOf, farVisibilityKm, fills, hazeDepth, hazeOwnLight, ownLightOf, ozoneSeen, sunAfterAir, sunDirect, sunShare } from './air';
import { AIR, BREAK_KIND_DEFAULT, CLEAR_DAY, DECK, DECK_SHUT, LOW_GLOW, NEAR_SUN, NIGHT } from './constants';
import { shadeUniforms } from '../shared/shade';
import type { WorldShade } from '../../core/frame';

export { exposureOf, fills, sunAfterAir, sunDirect, lowSun, skyAir, airMass, hazeDepth, hazeOwnLight, visibilityKmOf, farVisibilityKm } from './air';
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
  /** The set's `air.visibility`, miles. It moves the far air round the kind's clear-air number (D78); the kind's number where none is given. */
  visibilityMiles?: number | null;
  /** The kind on the screen, for the break in the cloud; the Showcase's kind where none is given. */
  kind?: string | null;
  /** The cloud cover, 0 to 1; the named setting's where none is given. */
  cover?: number | null;
  /** The layout on the screen, for the authored low glow (LOW_GLOW); no glow where none is given. */
  layout?: string | null;
}

const writable = (): number[] => [0, 0, 0];

/** The least device px a CSS px the shade's pixel is divided by: nothing is divided by 0. */
const PX_PER_CSS_LEAST = 1e-4;

/**
 * Every uniform the sky and the light own, as plain `{ value }` holders of three numbers each, and after them the
 * soft shade's for the sharp sky (`setSkyShade`): the shared field's own holders by its own names, and `uSkyFrame`.
 * The pipeline spreads them beside its own `uSunDir`, `uLoop`, `uNoise` and `uDeep`.
 */
export function skyUniforms(): SkyUniforms {
  const shade: SkyUniforms = {};
  for (const [name, value] of Object.entries(shadeUniforms(null))) shade[name] = { value };
  return { uSunCol: { value: writable() }, uSunSeen: { value: writable() }, uSunBand: { value: writable() }, uHaze: { value: writable() }, uHazeOwn: { value: writable() }, uBreakDir: { value: writable() }, uBreakShape: { value: writable() }, uSunShare: { value: writable() }, uZenithLight: { value: writable() }, uHorizonLight: { value: writable() }, uSeaUp: { value: writable() }, uLowGlow: { value: writable() }, uLowGlowGain: { value: writable() }, uLowGlowHide: { value: writable() }, uNightCloud: { value: writable() }, uOzoneSeen: { value: AIR.ozoneSeen.low }, uDusk: { value: 0 }, uClearDay: { value: [1, 1, 1] }, uClearDayLow: { value: [1, 1, 1] }, ...shade, uSkyFrame: { value: [0, 1] } };
}

const put = (holder: { value: unknown }, rgb: readonly number[]) => {
  const v = holder.value as number[] | Vec;
  if (Array.isArray(v)) { v[0] = rgb[0]; v[1] = rgb[1]; v[2] = rgb[2]; } else v.set(rgb[0], rgb[1], rgb[2]);
};

/** Writes the sun's colour after the air and the three fill lights for this sun height. Once a frame. */
export function setSky(u: SkyUniforms, state: SkyState): void {
  const heightM = state.heightM ?? SHOWCASE_PLACE.heightM;
  const visibilityKm = farVisibilityKm(state.kind, state.visibilityMiles);
  const ownLight = ownLightOf(state.kind);
  // A clear kind (NIGHT.clearKinds) has no deck by day either: no cover over the fills and none before the sun.
  const kind = state.kind ?? BREAK_KIND_DEFAULT;
  const clear = NIGHT.clearKinds.includes(kind);
  const cover = state.cover ?? (clear ? 0 : DECK.cover);
  const fill = fills(state.sunAltitudeDeg, heightM, clear ? cover : DECK.cover, visibilityKm, ownLight);
  put(u.uSunCol, (NEAR_SUN.afterAir ? sunAfterAir : sunDirect)(state.sunAltitudeDeg, heightM, visibilityKm));
  // The sun as it is seen, for what shows or mirrors it (D218): the same sun after the fitted low air, whatever the key takes.
  put(u.uSunSeen, sunDirect(state.sunAltitudeDeg, heightM, visibilityKm));
  // The same sun where it meets the sky's cloud: less air and less haze lie above the cloud's base than above the eye.
  put(u.uSunBand, sunDirect(state.sunAltitudeDeg, heightM, visibilityKm, DECK.baseKm));
  put(u.uHaze, hazeDepth(visibilityKm));
  // The ozone on a line of sight: the fitted share while the sun is low, none of it once the sun stands high (AIR.ozoneSeen).
  u.uOzoneSeen.value = ozoneSeen(state.sunAltitudeDeg);
  // The dusk's own ground (DUSK, fault 116): its share at this sun height, 0 by day and from 13.4 degrees under down.
  u.uDusk.value = duskShare(state.sunAltitudeDeg);
  // The haze's own many-times light (Q38): 0, 0, 0 in a kind that does not enter it, so its sky does not move.
  put(u.uHazeOwn, hazeOwnLight(Math.sin((state.sunAltitudeDeg * Math.PI) / 180), heightM, visibilityKm, ownLight));
  // The break in the cloud for this kind, and with it the share of the sun's direct light that reaches the stage.
  const brk = breakOf(state.kind, state.sunDirection);
  put(u.uBreakDir, brk.dir); put(u.uBreakShape, brk.shape);
  const share = sunShare(state.sunDirection, cover, state.kind);
  put(u.uSunShare, [share, share, share]);
  put(u.uZenithLight, fill.zenith); put(u.uHorizonLight, fill.horizon); put(u.uSeaUp, fill.seaUp);
  // The authored low glow of this layout (LOW_GLOW): its place, reach and height in degrees, then its gain.
  const glow = (state.layout && LOW_GLOW.byLayout[state.layout]) || null;
  put(u.uLowGlow, glow ? [glow.atDeg, glow.reachDeg, glow.heightDeg] : [0, 1, 1]);
  put(u.uLowGlowGain, glow ? [glow.gain * glow.tint[0], glow.gain * glow.tint[1], glow.gain * glow.tint[2]] : [0, 0, 0]);
  // How much of the glow the bank's cloud on the line of sight hides (the first number; the other two are not used).
  put(u.uLowGlowHide, glow ? [glow.behindCloud, glow.streaks, glow.leftReach] : [0, 0, 1]);
  // How much of the sky's cloud this kind shows by night (the first number).
  const nightCloud = clear ? 0 : NIGHT.partKinds.includes(kind) ? NIGHT.partCloud : 1;
  // The second number: 1 in a kind whose deck is shut all round (DECK_SHUT), 0 in every other. The third: how much of
  // the deck the kind has at any hour, 0 in a clear kind (its sky is the clear air alone), 1 in every other.
  put(u.uNightCloud, [nightCloud, DECK_SHUT.kinds.includes(kind) ? 1 : 0, clear ? 0 : 1]);
  // The clear day's authored blue (CLEAR_DAY): a clear kind's seen air by channel, none of it while the sun is low.
  const high = Math.min(1, Math.max(0, (state.sunAltitudeDeg - CLEAR_DAY.sunDeg[0]) / (CLEAR_DAY.sunDeg[1] - CLEAR_DAY.sunDeg[0])));
  const deep = clear ? high * high * (3 - 2 * high) : 0;
  u.uClearDay.value = CLEAR_DAY.deepen.map((v) => v * deep + (1 - deep));
  u.uClearDayLow.value = CLEAR_DAY.deepenLow.map((v) => v * deep + (1 - deep));
}

/** The exposure of the last pass for this sun height. */
export const exposureFor = exposureOf;

/**
 * The frame's soft shade for the sharp sky (kit/spec/SCREENS.md 8; the shared field of ../shared/shade.ts): where a bright
 * kind stands behind type the sky gives up the field's share of its own light, in its own colour, with the field's own wide
 * fall. Once a frame, beside `setSky`. `heightPx` is the height in device px of the target the sharp sky is drawn into and
 * `pxPerCss` its device px a CSS px: the field's pixel is `(gl_FragCoord.x, heightPx - gl_FragCoord.y) / pxPerCss`, CSS px
 * of the frame from its top left, as the frame's rectangles are. No shade, or a depth of 0: the sky is drawn as it was, to
 * the bit. Only the sharp sky reads it: no mirror, no blurred copy and no light.
 */
export function setSkyShade(u: SkyUniforms, shade: WorldShade | null | undefined, heightPx: number, pxPerCss: number): void {
  for (const [name, value] of Object.entries(shadeUniforms(shade))) u[name].value = value;
  u.uSkyFrame.value = [heightPx, Math.max(pxPerCss, PX_PER_CSS_LEAST)];
}
