// Where a place stands on the earth (the `place-at` part in parts/PARTS.json).
// The value map knows the place in view: its latitude, longitude and height are
// the very numbers its own sun and moon are worked from (src/data/skyPort.ts,
// `SkyPlace`). `stageFrame` reads them here, so the world's sun stands where the
// screens' words say it does. With no values, or with a place whose values do
// not hold them, the place the runtime handed stands as it is.
//
// Storm and Warning stand at the storm's own place (fault 111): their address
// names a storm, and the values hold its point. The instant is the same; the id
// and the clock stay the place in view's, which nothing of the sky reads.

import type { Route } from '../app/address';
import type { WorldPlace } from '../core/frame';
import type { SceneValues } from './contract';
import { HEIGHT_WHEN_ABSENT_M, LATITUDE_MOST_DEG, PLACE_AT_VALUES, STORM_AT_VALUES, STORM_PLACE_ROUTES } from './settings';

const numberOf = (values: SceneValues | null, name: string): number | null => {
  const raw = values?.get(name)?.raw;
  return typeof raw === 'number' && Number.isFinite(raw) ? raw : null;
};

/**
 * The place of one frame: the runtime's, moved to where the values of the place in view say it is; on a screen of
 * `STORM_PLACE_ROUTES`, to where the storm's own values say the storm is, and to the place in view's where they hold no storm.
 */
export function placeOnEarth(place: WorldPlace, values: SceneValues | null, route: Route | null = null): WorldPlace {
  if (route !== null && STORM_PLACE_ROUTES.includes(route)) {
    const stormLat = numberOf(values, STORM_AT_VALUES.lat);
    const stormLon = numberOf(values, STORM_AT_VALUES.lon);
    if (stormLat !== null && stormLon !== null && Math.abs(stormLat) <= LATITUDE_MOST_DEG) return { ...place, latDeg: stormLat, lonDeg: stormLon, heightM: HEIGHT_WHEN_ABSENT_M };
  }
  const latDeg = numberOf(values, PLACE_AT_VALUES.lat);
  const lonDeg = numberOf(values, PLACE_AT_VALUES.lon);
  if (latDeg === null || lonDeg === null || Math.abs(latDeg) > LATITUDE_MOST_DEG) return place;
  return { ...place, latDeg, lonDeg, heightM: numberOf(values, PLACE_AT_VALUES.height) ?? HEIGHT_WHEN_ABSENT_M };
}
