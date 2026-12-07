// The ids of the world's own objects (the lead's ruling D47, Dec 5, 2026). The
// things that are the place's world and weather, the same on every screen,
// carry ids that begin `world.` and nothing of a screen's name; an id carries
// `now.` only when the object belongs to the Now screen alone (the sculpture
// and its own parts, the ring, the plates). This is the one list: each id, the
// part that draws it and the kinds that have it. The 25 kinds place these and
// the screens' stager reads it, so every screen of a kind gives the same
// `world.*` objects. Between two kinds the sky and the water are in both; weather
// both kinds have keeps its one id; weather only one has arrives or leaves.

import type { WorldObject } from '../contract';

export const WORLD_PREFIX = 'world.';
export const WORLD_SKY = 'world.sky';
export const WORLD_WATER = 'world.water';

export interface WorldThing {
  id: string;
  /** The part that draws it in every kind; null where the part is the kind's own (`parts`). */
  part: string | null;
  /** The kinds that have it and the part that draws it in each; null where every kind has it. */
  parts: Readonly<Record<string, string>> | null;
}

export const WORLD_THINGS: readonly WorldThing[] = [
  { id: WORLD_SKY, part: 'sky', parts: null },
  { id: WORLD_WATER, part: 'water', parts: null },
  { id: 'world.rain', part: null, parts: { rain: 'rain', showers: 'rain', rainbow: 'rain', heavy_rain: 'rain', thunderstorm: 'rain', tornado: 'rain', hurricane: 'rain' } },
  { id: 'world.overcast', part: null, parts: { cloudy: 'overcast', rain: 'overcast' } },
  { id: 'world.dark-sky', part: null, parts: { heavy_rain: 'heavy-rain-dark-sky' } },
  { id: 'world.bolt', part: null, parts: { thunderstorm: 'thunderstorm-bolt' } },
  { id: 'world.snow', part: null, parts: { snow: 'snow', blizzard: 'snow' } },
  { id: 'world.sleet', part: null, parts: { ice: 'ice-fall' } },
  { id: 'world.ice-plate', part: null, parts: { ice: 'ice-plate' } },
  { id: 'world.fog', part: null, parts: { fog: 'fog-bank' } },
  { id: 'world.band', part: null, parts: { haze: 'haze-band' } },
  { id: 'world.billows', part: null, parts: { smoke: 'smoke-billows' } },
  { id: 'world.embers', part: null, parts: { smoke: 'smoke-embers' } },
  { id: 'world.dust', part: null, parts: { dust: 'dust-air' } },
  { id: 'world.high-cloud', part: null, parts: { windy: 'windy-high-cloud' } },
  { id: 'world.haze', part: null, parts: { hot: 'hot-haze' } },
  { id: 'world.sea-smoke', part: null, parts: { cold: 'cold-sea-smoke' } },
  { id: 'world.funnel', part: null, parts: { tornado: 'tornado-funnel' } },
  { id: 'world.spray', part: null, parts: { tornado: 'tornado-spray' } },
  { id: 'world.milky-way', part: null, parts: { clear_night: 'milky-way', stars: 'milky-way' } },
  { id: 'world.night-cloud', part: null, parts: { partly_cloudy_night: 'partly-cloudy-night-sky-cloud' } },
  { id: 'world.curtains', part: null, parts: { northern_lights: 'northern-lights-curtains' } },
  { id: 'world.shoreline', part: null, parts: { northern_lights: 'northern-lights-shoreline' } },
];

/** True for an id of the world's own. */
export function isWorldId(id: string): boolean {
  return id.startsWith(WORLD_PREFIX);
}

/** The world's things a kind has, in the list's order. */
export function worldThingsOf(kind: string): { id: string; part: string }[] {
  const found: { id: string; part: string }[] = [];
  for (const thing of WORLD_THINGS) {
    const part = thing.parts === null ? thing.part : thing.parts[kind];
    if (part) found.push({ id: thing.id, part });
  }
  return found;
}

/** The world's own objects of a staging: what every screen of the kind carries. */
export function worldObjectsOf(objects: readonly WorldObject[]): WorldObject[] {
  return objects.filter((object) => isWorldId(object.id));
}

/** The falling things: each carries `born` in its values in every kind that holds it (D48). */
export const WORLD_FALLING: readonly string[] = ['world.rain', 'world.snow', 'world.sleet'];
/** What floats on the sea (the ice's plate): staged on every screen that stands on the sea and never on the land, so not on the Map (the lead's ruling of Dec 7, 9:52 AM MT, by the rule of Cold's pans, fault 178's second face). */
export const WORLD_AFLOAT: readonly string[] = ['world.ice-plate'];
