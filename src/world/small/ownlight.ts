// A small thing's own light against the hour (kit/03-METHOD.md line 73: only what the kit says glows has a light of
// its own; here the half sun of `sunset` and `sunrise`). The picture's exposure is a fixed curve of the sun's height
// (the sky's `exposureOf`, LOOK 5) and rises as the sun sinks: a light fit at dusk would be lifted with it at night
// and throw a wide glow over the dark ground. So the light is held to what it is on the screen at the sun height it
// was fit at: under that height it falls as the exposure rises; at and over it, it is as it was. Pure numbers.
import { exposureOf } from '../sky/air';
import { NIGHT_LINE, OWN_LIGHT, RING_MARK } from './settings';

/** The share of its fitted own light a small thing shows at a sun height: 1 at the fit's height and over, less under it, so that light times exposure never passes the fit's. */
export const ownLightShare = (sunDeg: number): number => Math.min(1, exposureOf(OWN_LIGHT.fitSunDeg) / exposureOf(sunDeg));
/** The same in whole steps of `OWN_LIGHT.levels`, never over the true share (a dress takes its light when it is made); with no sun height told, all of it. */
export function ownLightLevel(sunDeg: unknown): number {
  if (typeof sunDeg !== 'number' || !Number.isFinite(sunDeg)) return OWN_LIGHT.levels;
  return Math.max(1, Math.floor(ownLightShare(sunDeg) * OWN_LIGHT.levels + 1e-9));
}
/** The share for a light given anew each draw (a gleam with a colour of its own): the true share, not stepped; with no sun height told, all of it. */
export const ownShareOf = (sunDeg: unknown): number => typeof sunDeg === 'number' && Number.isFinite(sunDeg) ? ownLightShare(sunDeg) : 1;
/** How far it is night at a height of the sun (settings: NIGHT_LINE.fullDeg; the line by night, the ring cloud's low glints and a forming night body's vapour go by it): 0 from the horizon up and where no height is handed, 1 from `fullDeg` down. */
export const byNight = (sunDeg: unknown): number => Math.min(1, Math.max(0, (sunDeg as number) / NIGHT_LINE.fullDeg)) || 0;

/**
 * The NOW mark's light against the hour (settings: RING_MARK.night, RING_MARK.steps; fault row 578): the suns' share, and by night
 * `night` of it, in whole steps of `steps`, never over the true share and never none; with no sun height told, all of it.
 */
export function markLevel(sunDeg: unknown, night: number = RING_MARK.night): number {
  if (typeof sunDeg !== 'number' || !Number.isFinite(sunDeg)) return RING_MARK.steps;
  return Math.max(1, Math.floor(ownLightShare(sunDeg) * (1 - byNight(sunDeg) * (1 - night)) * RING_MARK.steps + 1e-9));
}
