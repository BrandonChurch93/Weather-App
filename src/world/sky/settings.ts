// Named settings of the sky (./constants.ts), and the values the world's pipeline copies into its uniforms.
import { loadConfig } from '../../core/config';
import { parseInstant } from '../../core/time';
import { sunPosition } from '../../data/astro';
import { SHOWCASE_PLACE } from '../light/settings';
import { exposureOf, fills, sunAfterAir } from './air';

export { AIR, DECK, FILL, EXPOSURE_CURVE, STAND_IN_NOTES } from './constants';

/**
 * The light's values at the showcase moment (`showcase.moment`), from the air model. The name is the one the
 * world's pipeline reads today; it is no longer a stand-in's colours. Once the pipeline calls `skyUniforms`
 * and `setSky` (./index.ts) these follow the sun at every instant and this export goes.
 * `zenith` to `cloudFar` are no longer read by the sky's shader; they are kept so the pipeline's copy holds.
 */
function atShowcaseMoment() {
  const at = sunPosition(parseInstant(loadConfig().showcase.moment), SHOWCASE_PLACE);
  const fill = fills(at.altitudeDeg, SHOWCASE_PLACE.heightM);
  return {
    sunCol: sunAfterAir(at.altitudeDeg, SHOWCASE_PLACE.heightM) as number[],
    zenith: fill.zenith as number[], mid: fill.zenith as number[], horizonSun: fill.horizon as number[], horizonFar: fill.horizon as number[],
    cloudSun: fill.horizon as number[], cloudFar: fill.zenith as number[],
    zenithLight: fill.zenith as number[], horizonLight: fill.horizon as number[], seaUp: fill.seaUp as number[],
    exposure: exposureOf(at.altitudeDeg),
  };
}
export const SKY_STANDIN = atShowcaseMoment();
