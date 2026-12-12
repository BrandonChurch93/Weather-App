// The deep colour takes the light there is (fault 91, the sea at night; see WATER.deepLight).
// The sky's own numbers are read, never changed: `fills(...).seaUp` is what the sea throws back under the sky.
import { SHOWCASE_PLACE } from '../light/settings';
import { DECK } from '../sky/constants';
import { deckLateLight, deckShare, farVisibilityKm, fills, fillsWithLate, ownLightOf } from '../sky/air';
import { WATER } from './settings';

/** The luma of the light the sea throws back at a sun height, for a kind's air (as the sky's own `setSky` reads it). */
function seaLight(sunAltitudeDeg: number, kind: string | null, visibilityMiles: number | null, withLate: boolean): number {
  const km = farVisibilityKm(kind, visibilityMiles);
  const day = fills(sunAltitudeDeg, SHOWCASE_PLACE.heightM, DECK.cover, km, ownLightOf(kind));
  // An overcast keeps its grey as the sun falls (the sky's DECK_SHEET.late), and the sea throws its share of that
  // back: the deep colour takes that light too, as the sky's own setSky hands it to the sea. 0, 0, 0 in a kind
  // the sky's row does not name, whose share is then as it was to the bit.
  // The light it is measured against (at fullFromDeg) is taken without it, so the night's share, where the sheet
  // adds nothing, stands as it was to the bit and the sheet's light only ever adds.
  const up = withLate ? fillsWithLate(day, deckLateLight(kind, sunAltitudeDeg, SHOWCASE_PLACE.heightM, km, day.zenith), DECK.cover * deckShare(kind)).seaUp : day.seaUp;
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
  if (ref === undefined) { ref = seaLight(WATER.deepLight.fullFromDeg, kind, visibilityMiles, false); full.set(key, ref); }
  return ref > 0 ? Math.min(1, Math.max(WATER.deepLight.least, seaLight(sunAltitudeDeg, kind, visibilityMiles, true) / ref)) : 1;
}
