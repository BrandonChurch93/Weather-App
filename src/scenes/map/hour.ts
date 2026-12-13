// THE CLOUD OVER THE PLACE BY THE HOUR (kit/spec/MOTION.md 8.1: "The time shown decides where clouds, rain, storms ... are";
// the lead's ruling D577 and the data's word of Dec 11, 2026, 5:25 to 5:57 PM MT: "draw the cloud by cloud share and the rain
// by rain rate when the two are told; draw nothing of rain at 0"). The values tell, for the place in view at the address's
// step past NOW, the share of the sky covered (`map.cloud_share`, 0 to 1) and the rate of rain (`map.rain_rate`, inches an
// hour). A first form: the place's cloud is as large as the share says and is not staged under a clear sky; what falls
// under it is left out at a rate of 0, a rain falls at the rate told, and a rain is staged where the kind in view holds
// none and the hour rains. A word not told changes nothing: the cloud and the fall are the kind's, as before.
import { MM_PER_INCH } from '../../data/units';
import type { SceneValues, WorldObject } from '../contract';
import { BORN_VALUE } from '../settings';
import { box } from '../shared';
import { fallsOfWorld } from './fall';
import { CLOUD_BY_HOUR, FALL_PARTS } from './settings';

/** What the values tell of the hour over the place: each null where it is not told. */
export interface MapHourTold { cloudShare: number | null; rainInHr: number | null }

const told = (values: SceneValues | null, name: string): number | null => {
  const raw = values?.get(name)?.raw;
  return typeof raw === 'number' && Number.isFinite(raw) ? raw : null;
};

/** The hour's two words, read from the values: the share held to 0 to 1, the rate to 0 and over. */
export function mapHourTold(values: SceneValues | null): MapHourTold {
  const share = told(values, CLOUD_BY_HOUR.share), rate = told(values, CLOUD_BY_HOUR.rate);
  return { cloudShare: share === null ? null : Math.min(1, Math.max(0, share)), rainInHr: rate === null ? null : Math.max(0, rate) };
}

/** Whether the hour rains: a rate is told and it is over 0. */
export const hourRains = (hour: MapHourTold): boolean => hour.rainInHr !== null && hour.rainInHr > 0;

/**
 * The cloud's size by the hour, a share of its full box: 1 where no share is told (the kind's cloud, as before); null under a
 * clear sky (the share under `clearUnder` and no rain: no cloud is staged); else from `leastSize` at no cover to 1 at a
 * whole cover. An hour that rains has a cloud of `rainShare` of cover at least: rain does not fall from a wisp.
 */
export function cloudSizeAt(hour: MapHourTold): number | null {
  if (hour.cloudShare === null) return 1;
  const share = hourRains(hour) ? Math.max(hour.cloudShare, CLOUD_BY_HOUR.rainShare) : hour.cloudShare;
  if (share < CLOUD_BY_HOUR.clearUnder) return null;
  return CLOUD_BY_HOUR.leastSize + (1 - CLOUD_BY_HOUR.leastSize) * share;
}

/**
 * The world's own objects by the hour. A rate not told: as they are. No cloud: what falls (`FALL_PARTS`) is left out. A rate
 * of 0: the rain is left out, a snow or a sleet stays. A rate over 0: a rain falls at it (`rateMmH`, millimetres an hour); a snow or a sleet of the kind in view stays
 * as the kind has it (the rate is rain's); and where nothing of the kind falls, a rain is staged for the hour (the Map's
 * own box is laid on it after, ./fall.ts `fallUnderCloud`).
 */
export function fallsAt(objects: readonly WorldObject[], hour: MapHourTold, cloud: boolean): WorldObject[] {
  if (hour.rainInHr === null && cloud) return [...objects];
  const falls = (object: WorldObject): boolean => fallsOfWorld(object) && FALL_PARTS.includes(object.part);
  const rains = (object: WorldObject): boolean => falls(object) && object.part === CLOUD_BY_HOUR.rain.part;
  if (!cloud) return objects.filter((object) => !falls(object));
  // LAB (the lead's D1282 item 9): the rate is rain's alone, so at a rate of 0 the rain is left out and a snow or a sleet of the kind in view stays under its cloud.
  if (!hourRains(hour)) return objects.filter((object) => !rains(object));
  const rateMmH = hour.rainInHr! * MM_PER_INCH;
  const out = objects.map((object) => (rains(object) ? { ...object, values: { ...object.values, rateMmH } } : object));
  if (!out.some(falls)) out.push(box(CLOUD_BY_HOUR.rain.unit, CLOUD_BY_HOUR.rain.id, CLOUD_BY_HOUR.rain.part, [0, 0, 0], [1, 1, 1], { rateMmH, [BORN_VALUE]: 1 }));
  return out;
}
