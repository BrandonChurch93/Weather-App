// The deep colour takes the light there is (fault 91, the sea at night; see WATER.deepLight).
// The sky's own numbers are read, never changed: `fills(...).seaUp` is what the sea throws back under the sky.
import { SHOWCASE_PLACE } from '../light/settings';
import { DECK } from '../sky/constants';
import { farVisibilityKm, fills, ownLightOf } from '../sky/air';
import { WATER } from './settings';

/** The luma of the light the sea throws back at a sun height, for a kind's air (as the sky's own `setSky` reads it). */
function seaLight(sunAltitudeDeg: number, kind: string | null, visibilityMiles: number | null): number {
  const up = fills(sunAltitudeDeg, SHOWCASE_PLACE.heightM, DECK.cover, farVisibilityKm(kind, visibilityMiles), ownLightOf(kind)).seaUp;
  const w = WATER.deepLight.luma;
  return up[0] * w[0] + up[1] * w[1] + up[2] * w[2];
}

/** The light at `fullFromDeg` for each air asked so far: a fixed number of the air, worked once. */
const full = new Map<string, number>();

/** The share of its fitted colour the deep water shows at a sun height: 1 by day, to the bit; under `fullFromDeg` the sea's light now over its light there. */
export function deepShare(sunAltitudeDeg: number, kind: string | null, visibilityMiles: number | null): number {
  if (!(sunAltitudeDeg < WATER.deepLight.fullFromDeg)) return 1;
  const key = `${kind ?? ''}|${visibilityMiles ?? ''}`;
  let ref = full.get(key);
  if (ref === undefined) { ref = seaLight(WATER.deepLight.fullFromDeg, kind, visibilityMiles); full.set(key, ref); }
  return ref > 0 ? Math.min(1, Math.max(WATER.deepLight.least, seaLight(sunAltitudeDeg, kind, visibilityMiles) / ref)) : 1;
}
