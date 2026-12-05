// Where a place stands on the earth (the `place-at` part in parts/PARTS.json).
// The value map knows the place in view: its latitude, longitude and height are
// the very numbers its own sun and moon are worked from (src/data/skyPort.ts,
// `SkyPlace`). `stageFrame` reads them here, so the world's sun stands where the
// screens' words say it does. With no values, or with a place whose values do
// not hold them, the place the runtime handed stands as it is.

import type { WorldPlace } from '../core/frame';
import type { SceneValues } from './contract';
import { HEIGHT_WHEN_ABSENT_M, LATITUDE_MOST_DEG, PLACE_AT_VALUES } from './settings';

const numberOf = (values: SceneValues | null, name: string): number | null => {
  const raw = values?.get(name)?.raw;
  return typeof raw === 'number' && Number.isFinite(raw) ? raw : null;
};

/** The place of one frame: the runtime's, moved to where the values of the place in view say it is. */
export function placeOnEarth(place: WorldPlace, values: SceneValues | null): WorldPlace {
  const latDeg = numberOf(values, PLACE_AT_VALUES.lat);
  const lonDeg = numberOf(values, PLACE_AT_VALUES.lon);
  if (latDeg === null || lonDeg === null || Math.abs(latDeg) > LATITUDE_MOST_DEG) return place;
  return { ...place, latDeg, lonDeg, heightM: numberOf(values, PLACE_AT_VALUES.height) ?? HEIGHT_WHEN_ABSENT_M };
}
