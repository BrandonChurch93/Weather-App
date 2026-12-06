// A small thing's own light against the hour (kit/03-METHOD.md line 73: only what the kit says glows has a light of
// its own; here the half sun of `sunset` and `sunrise`). The picture's exposure is a fixed curve of the sun's height
// (the sky's `exposureOf`, LOOK 5) and rises as the sun sinks: a light fit at dusk would be lifted with it at night
// and throw a wide glow over the dark ground. So the light is held to what it is on the screen at the sun height it
// was fit at: under that height it falls as the exposure rises; at and over it, it is as it was. Pure numbers.
import { exposureOf, nightShare } from '../sky/air';
import { NIGHT_READ, OWN_LIGHT } from './settings';

/** The share of its fitted own light a small thing shows at a sun height: 1 at the fit's height and over, less under it, so that light times exposure never passes the fit's. */
export const ownLightShare = (sunDeg: number): number => Math.min(1, exposureOf(OWN_LIGHT.fitSunDeg) / exposureOf(sunDeg)) * (1 - nightShare(sunDeg) * (1 - OWN_LIGHT.nightLeft)); // and it falls with the night, by the sky's own night number, to `OWN_LIGHT.nightLeft` of it
/** The same in whole steps of `OWN_LIGHT.levels`, never over the true share (a dress takes its light when it is made); with no sun height told, all of it. */
export function ownLightLevel(sunDeg: unknown): number {
  if (typeof sunDeg !== 'number' || !Number.isFinite(sunDeg)) return OWN_LIGHT.levels;
  return Math.max(1, Math.floor(ownLightShare(sunDeg) * OWN_LIGHT.levels + 1e-9));
}
/** The share for a light given anew each draw (a gleam with a colour of its own): the true share, not stepped; with no sun height told, all of it. */
export const ownShareOf = (sunDeg: unknown): number => typeof sunDeg === 'number' && Number.isFinite(sunDeg) ? ownLightShare(sunDeg) : 1;
/** The night's step for a body's milk (settings: NIGHT_READ): 0 by day and through civil twilight, `NIGHT_READ.levels` at full night, by the sky's own night number; with no sun height told, 0. */
export function nightLevel(sunDeg: unknown): number {
  if (typeof sunDeg !== 'number' || !Number.isFinite(sunDeg)) return 0;
  return Math.round(nightShare(sunDeg) * NIGHT_READ.levels);
}
/** How many times its day's share of the sky's fills a body's milk takes at a night's step. */
export const nightFillTimes = (level: number): number => 1 + (level / NIGHT_READ.levels) * NIGHT_READ.fillTimes;
