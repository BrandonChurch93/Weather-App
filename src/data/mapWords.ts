// The map's headline and line on the temperature, wind and cloud layers
// (kit/spec/DATA.md 3.11), from the fields at step 0 and the headline cities
// of 7.6. With no view the whole grid stands for it, which is the opening view
// on a desktop; with a view (its box in degrees and the layout's name) the
// cities and the cells are those the box holds, and on iPhone the wind and the
// cloud lines take their iPhone forms. A sentence whose rule does not hold is
// left out, never filled.

import { readLayerNow, readLayersAtSteps, readRain, valueAt, windOfLayer, type LayerRead, type ReadFieldBytes, type ReadFieldJson, type WindAt } from './fields';
import { bearingDeg, milesBetween, placeId, type Places } from './places';
import { REGION_CELLS_LEAST, cellsMeeting, coldShareOf, middleOfCells, regionOfCells, regionOfCity, regionWords, type CellsMet, type StateLines } from './regions';
import * as u from './units';
import type { Written } from './values';

/**
 * 7.6: the eleven anchor cities, by place id, in the order they are tried for a chip. R24 names them as a set; the
 * order inside it is fitted to the approved maps: New York stands before Chicago, so that where the two cannot both
 * stand (the iPad's wind map) New York is the one drawn.
 */
export const ANCHOR_CITIES = ['denver-co', 'atlanta-ga', 'phoenix-az', 'new-york-ny', 'chicago-il', 'seattle-wa', 'miami-fl', 'dallas-tx', 'los-angeles-ca', 'san-francisco-ca', 'minneapolis-mn'] as const;
/** 7.6: every place of this many people or more is a headline city. */
export const HEADLINE_POPULATION = 250000;
/** 3.11: "Heat in {region}." from this temperature on, in degrees Fahrenheit. */
export const HEAT_FROM_F = 95;
/** With no heat in view the Temperature layer names the warmest and the coldest city; one with a larger headline city this near is passed by. */
export const NEIGHBOUR_WITHIN_MILES = 35;
/** On iPhone a city this near the place in view is passed by too: its chip has no room beside the place's own. */
export const PHONE_NEIGHBOUR_WITHIN_MILES = 150;
/** The headlines of a layer with nothing to tell in view (first forms, Dec 12, 2026). */
export const NO_RAIN_IN_VIEW = 'Little or no rain in view.';
export const NO_STRONG_WIND_IN_VIEW = 'No strong wind in view.';
export const NO_OVERCAST_IN_VIEW = 'No overcast in view.';
/** The same with a few cells in view, fewer than a region needs (`REGION_CELLS_LEAST`). */
export const LITTLE_STRONG_WIND_IN_VIEW = 'Hardly any strong wind in view.';
export const LITTLE_OVERCAST_IN_VIEW = 'Hardly any overcast in view.';
/** On iPhone the two leave out "in view", so the headline keeps to its two lines (the words are TYPE's, Dec 12, 2026). */
export const LITTLE_ON_PHONE = { wind: 'Hardly any strong wind.', cloud: 'Hardly any overcast.' } as const;
/** Enough cells in view, and no one region with enough of them for its name. */
export const SCATTERED_IN_VIEW = { rain: 'Scattered rain in view.', wind: 'Strong wind in places.', cloud: 'Overcast in places.' } as const;
/** The rain layer's scattered forms by the share of the wet cells in view at freezing or below: mixed, and snow. */
export const SCATTERED_MIXED_IN_VIEW = 'Scattered rain and snow.';
/** On iPhone "Rain and snow over {region}." takes three lines (SEEN Dec 15, 2026, 7:41 AM MT): the mix is said without the region there. */
export const MIXED_ON_PHONE = 'Rain and snow in view.';
export const SCATTERED_SNOW_IN_VIEW = 'Scattered snow in view.';
/** 3.11: "Wind across {region}." from this wind speed on, in mph. */
export const WINDY_FROM_MPH = 20;
/** 3.11: overcast from this cloud cover on, in percent. */
export const OVERCAST_FROM_PERCENT = 88;
/** 3.11: "Cooler behind the rain" when the current place is this many degrees or more under its high today. */
export const COOLER_BY_F = 10;

/** 3.11, the iPhone form of the cloud line: clear up to this cloud cover, in percent. */
export const CLEAR_TO_PERCENT = 10;
/** 7.6: the least population of the other cities in view, by the least width of the view in degrees of longitude. */
export const CITIES_BY_VIEW_WIDTH: readonly (readonly [number, number | null])[] = [
  [40, null],
  [15, 250000],
  [8, 50000],
  [0, 5000],
];

/**
 * The Map's view, as the frame hands it with a request for values (D71): the layout's name, and the box the frame
 * sees in degrees. With no box the whole country stands for the view and the layout's forms are still used.
 */
/** The share of an iPhone frame's width, from its east side, in which a town is not named by the Map's words. */
export const PHONE_EAST_MARGIN = 0.12;
export interface MapSeen {
  layout: string;
  west?: number;
  south?: number;
  east?: number;
  north?: number;
}
export interface MapBox {
  west: number;
  south: number;
  east: number;
  north: number;
}
/** The box of a view that carries one; else null, the whole country. */
export function boxOf(view: MapSeen | null | undefined): MapBox | null {
  if (!view) return null;
  const { west, south, east, north } = view;
  if (![west, south, east, north].every((edge) => typeof edge === 'number' && Number.isFinite(edge))) return null;
  return west! < east! && south! < north! ? { west: west!, south: south!, east: east!, north: north! } : null;
}
export const inBox = (box: MapBox | null, latitude: number, longitude: number): boolean => box === null || (latitude >= box.south && latitude <= box.north && longitude >= box.west && longitude <= box.east);
/**
 * The country the Map draws: the lower 48 alone in version 1 (kit/spec/SCREENS.md, R23). A place outside it (Alaska, Hawaii,
 * Puerto Rico, the islands) has no chip on the Map. The bounds stand a little outside the lower 48's own edges (Key West
 * 24.55 north, the Northwest Angle 49.38 north, Cape Alava 124.73 west, West Quoddy Head 66.95 west) and short of every far
 * place (Hawaii to 22.2 north, Puerto Rico to 18.5 north, Alaska from 51.2 north and from 130 west).
 */
export const MAP_COUNTRY: MapBox = { south: 24, north: 50, west: -125, east: -66.5 };
/** A view as a short text, for a key: equal views give equal texts. */
export const viewKey = (view: MapSeen | null | undefined): string => {
  if (!view) return '';
  const box = boxOf(view);
  return box === null ? view.layout : `${view.layout}:${box.west},${box.south},${box.east},${box.north}`;
};
/** 7.6: the least population of the other cities a view of this box lists; null for none (a view 40 degrees wide or wider, or no box). */
export function leastPopulationIn(box: MapBox | null): number | null {
  if (box === null) return null;
  const width = box.east - box.west;
  return CITIES_BY_VIEW_WIDTH.find(([from]) => width >= from)?.[1] ?? null;
}

export interface HeadlineCity {
  id: string;
  name: string;
  state: string | null;
  latitude: number;
  longitude: number;
  population: number;
}
export interface CityRead extends HeadlineCity {
  /** Whole degrees Fahrenheit; null outside the grid or with no field. */
  tempF: number | null;
  wind: WindAt | null;
  /** Whole percent. */
  cloud: number | null;
}
export interface MapRead {
  cities: CityRead[];
  /** The region with the most cells at 20 mph or more; read only when no headline city reaches it. */
  windRegion: string | null;
  /** The region with the most cells at 88 percent cloud or more. */
  cloudRegion: string | null;
  /** The rain layer (3.11, no warning in view): the cells at 0.02 inches per hour or more in the newest `rain` picture and in the one about 60 minutes older, and the time between the two. */
  rain?: { cells: CellsMet; older: CellsMet | null; betweenMs: number } | null;
  /** The cells at 20 mph or more, at 88 percent cloud or more and at 10 percent or less, kept for the regions and the sides of a view. */
  cells?: { windy: CellsMet | null; overcast: CellsMet | null; clear: CellsMet | null };
  /** The hour and the family of the field read for each layer, for the Map's stamp (12.2). */
  fields?: Partial<Record<'temp' | 'wind' | 'cloud', { validMs: number; family: 'now' | 'forecast' }>>;
  /** The temperature picture at NOW as it was read, kept so the rain's cells can be told as snow with no second read. */
  tempField?: Pick<LayerRead, 'meta' | 'picture'>;
}

/** 7.6, the headline cities: the set's saved places (the place in view among them), the anchors, and every place of 250,000 people or more. */
/**
 * The places a set holds that are not saved (held for the view, or for Search alone) and are no city of the list
 * given: read under the fields for their own chip (R24, the place in view), named by no sentence.
 */
export function viewCities(places: readonly { id: string; name: string | null; state: string | null; latitude: number; longitude: number; saved?: boolean }[], among: readonly { id: string }[]): HeadlineCity[] {
  return places.filter((place) => place.saved === false && place.name !== null && !among.some((city) => city.id === place.id)).map((place) => ({ id: place.id, name: place.name!, state: place.state, latitude: place.latitude, longitude: place.longitude, population: 0 }));
}

export function headlineCities(saved: readonly { id: string; name: string | null; state: string | null; latitude: number; longitude: number }[], places: Places | null): HeadlineCity[] {
  const byId = new Map<string, HeadlineCity>();
  const anchors: readonly string[] = ANCHOR_CITIES;
  if (places !== null) {
    for (let i = 0; i < places.count; i += 1) {
      const population = places.population[i] ?? 0;
      const id = placeId(places.name[i]!, places.state[i]!);
      if (population >= HEADLINE_POPULATION || anchors.includes(id) || saved.some((place) => place.id === id)) byId.set(id, { id, name: places.name[i]!, state: places.state[i]!, latitude: places.latitude[i]!, longitude: places.longitude[i]!, population });
    }
  }
  for (const place of saved) if (!byId.has(place.id) && place.name !== null) byId.set(place.id, { id: place.id, name: place.name, state: place.state, latitude: place.latitude, longitude: place.longitude, population: 0 });
  return [...byId.values()];
}

const WIND_EAST_PART = 0;
const WIND_NORTH_PART = 1;
const windy = (cell: (part: number) => number | null): boolean => {
  const east = cell(WIND_EAST_PART);
  const north = cell(WIND_NORTH_PART);
  return east !== null && north !== null && Math.hypot(east, north) >= WINDY_FROM_MPH;
};
/** 3.11: rain is counted from 0.02 inches per hour (0.5 mm per hour, the first step of the `rain` layer). */
export const RAINY_FROM_MMH = 0.5;
const MS_PER_HOUR = 3600000;
/** 3.11: the rain's motion is read within this many miles of the current place. */
export const RAIN_MOTION_WITHIN_MILES = 150;
/**
 * The rain headline by the share of the region's wet cells in view at this temperature or below: Snow over three
 * quarters, "Rain and snow" (the kit's words for the condition `rain_snow`) from one quarter, Rain under it.
 */
export const SNOW_AT_OR_UNDER_F = 32;
export const SNOW_SHARE_OVER = 0.75;
export const MIXED_SHARE_FROM = 0.25;
/** What falls, by the share of cold wet cells: 0 rain, 1 rain and snow, 2 snow. */
export const fallOf = (coldShare: number | null): 0 | 1 | 2 => ((coldShare ?? 0) > SNOW_SHARE_OVER ? 2 : (coldShare ?? 0) >= MIXED_SHARE_FROM ? 1 : 0);
const rainyCell = (cell: (part: number) => number | null): boolean => (cell(0) ?? 0) >= RAINY_FROM_MMH;
const overcastCell = (cell: (part: number) => number | null): boolean => (cell(0) ?? 0) >= OVERCAST_FROM_PERCENT;
const clearCell = (cell: (part: number) => number | null): boolean => {
  const cover = cell(0);
  return cover !== null && cover <= CLEAR_TO_PERCENT;
};


/** The three layers at step 0, read at each headline city, and the regions judged on their cells. Null with no layer to read. */
export async function mapReadOf(cities: readonly HeadlineCity[], lines: StateLines | null, instantMs: number, readJson: ReadFieldJson, readBytes: ReadFieldBytes, apart: ReadonlySet<string> | null = null): Promise<MapRead | null> {
  const [temp, wind, cloud] = await Promise.all((['temp', 'wind', 'cloud'] as const).map((layer) => readLayerNow(layer, instantMs, readJson, readBytes)));
  if (temp === null && wind === null && cloud === null) return null;
  const whole = (read: LayerRead | null | undefined, layer: string, city: HeadlineCity): number | null => {
    const value = read ? valueAt(read.meta, layer, read.picture, city.latitude, city.longitude) : null;
    return value === null ? null : Math.round(value);
  };
  const read: CityRead[] = cities.map((city) => ({ ...city, tempF: whole(temp, 'temp', city), wind: wind ? windOfLayer(wind, city.latitude, city.longitude) : null, cloud: whole(cloud, 'cloud', city) }));
  // A city read for its chip alone (`apart`: a place held for the view, not saved) does not decide whether the wind reaches a city.
  const reaches = read.some((city) => apart?.has(city.id) !== true && (city.wind?.mph ?? 0) >= WINDY_FROM_MPH);
  const cells = { windy: wind ? cellsMeeting(lines, wind.meta, 'wind', wind.picture, windy) : null, overcast: cloud ? cellsMeeting(lines, cloud.meta, 'cloud', cloud.picture, overcastCell) : null, clear: cloud ? cellsMeeting(null, cloud.meta, 'cloud', cloud.picture, clearCell) : null };
  const all = (): boolean => true;
  const windRegion = lines !== null && cells.windy && !reaches ? regionOfCells(cells.windy, all) : null;
  const cloudRegion = lines !== null && cells.overcast ? regionOfCells(cells.overcast, all) : null;
  const fields: NonNullable<MapRead['fields']> = {};
  for (const [layer, one] of [['temp', temp], ['wind', wind], ['cloud', cloud]] as const) if (one && one.validMs !== undefined && one.family !== undefined) fields[layer] = { validMs: one.validMs, family: one.family };
  return { cities: read, windRegion, cloudRegion, cells, fields, ...(temp ? { tempField: { meta: temp.meta, picture: temp.picture } } : {}) };
}

/**
 * The rain layer's cells (3.11, the headline with no warning in view), from the newest `rain` picture and the one
 * about 60 minutes older. Read when the Map's rain layer is in view (6.6), not with the set. The state lines are
 * asked for only when there is a picture. Null with no picture or no lines.
 */
export async function rainCellsOf(lines: () => Promise<StateLines | null>, instantMs: number, readJson: ReadFieldJson, readBytes: ReadFieldBytes): Promise<NonNullable<MapRead['rain']> | null> {
  const rain = await readRain(instantMs, readJson, readBytes);
  const states = rain === null ? null : await lines();
  if (rain === null || states === null) return null;
  return { cells: cellsMeeting(states, rain.meta, 'rain', rain.newest, rainyCell), older: rain.older ? cellsMeeting(null, rain.meta, 'rain', rain.older, rainyCell) : null, betweenMs: rain.betweenMs };
}

/** A map read that holds the rain's cells: the one given with them added, or one of the rain alone. */
export function withRain(read: MapRead | null | undefined, rain: NonNullable<MapRead['rain']>): MapRead {
  // With the temperature at NOW in hand each wet cell is told as cold or not, once: the headline's Snow is judged on it.
  const field = read?.tempField;
  const cold = field ? rain.cells.latitude.map((latitude, i) => (valueAt(field.meta, 'temp', field.picture, latitude, rain.cells.longitude[i]!) ?? Infinity) <= SNOW_AT_OR_UNDER_F) : undefined;
  // With no temperature in hand a count of an earlier read is not kept.
  const { latitude, longitude, region, frontRange } = rain.cells;
  return { ...(read ?? { cities: [], windRegion: null, cloudRegion: null }), rain: { ...rain, cells: cold ? { ...rain.cells, cold } : { latitude, longitude, region, frontRange } } };
}

/** What the fields hold at a city at one step after NOW: a layer with no picture for the step is left out. */
export interface CityAtStep {
  tempF?: number;
  wind?: WindAt;
  cloud?: number;
}
/** The fields at the headline cities at the steps after NOW: by step (1 on), then by city id. Step 0 is the forecast's own word on the hour NOW stands for: no chip shows it, the steps after are eased from it. */
export type MapSteps = Record<number, Record<string, CityAtStep>>;

/** A field a chip reads its value from. */
export type StepLayer = 'temp' | 'wind' | 'cloud';
/** The field under the chips of each layer of the Map (SCREENS.md section 4): on the rain layer a chip shows the temperature. */
export const STEP_LAYER_OF: Record<string, StepLayer> = { rain: 'temp', temperature: 'temp', wind: 'wind', cloud: 'cloud' };

/** Two reads of the steps as one: the later read's layers laid over the earlier's. */
export function mergedSteps(held: MapSteps | null | undefined, read: MapSteps | null): MapSteps | null {
  if (!held) return read;
  if (!read) return held;
  const out: MapSteps = {};
  for (const step of new Set([...Object.keys(held), ...Object.keys(read)])) {
    const at: Record<string, CityAtStep> = {};
    for (const id of new Set([...Object.keys(held[Number(step)] ?? {}), ...Object.keys(read[Number(step)] ?? {})])) at[id] = { ...held[Number(step)]?.[id], ...read[Number(step)]?.[id] };
    out[Number(step)] = at;
  }
  return out;
}

/** 7.6: the field's value under each headline city at each step after NOW, for the layers asked for. Null with no step to read. */
export async function mapStepsOf(cities: readonly HeadlineCity[], layers: readonly StepLayer[], instantMs: number, readJson: ReadFieldJson, readBytes: ReadFieldBytes): Promise<MapSteps | null> {
  const steps: MapSteps = {};
  await readLayersAtSteps(layers, instantMs, readJson, readBytes, (step, layer, read) => {
    const at = (steps[step] ??= {});
    for (const city of cities) {
      if (layer === 'wind') {
        const wind = windOfLayer(read, city.latitude, city.longitude);
        if (wind !== null) (at[city.id] ??= {}).wind = wind;
        continue;
      }
      const value = valueAt(read.meta, layer, read.picture, city.latitude, city.longitude);
      if (value === null) continue;
      if (layer === 'temp') (at[city.id] ??= {}).tempF = Math.round(value);
      else (at[city.id] ??= {}).cloud = Math.round(value);
    }
  });
  return Object.keys(steps).length === 0 ? null : steps;
}

export interface MapContext {
  /** The current place: its name, and whether it sits behind the rain (a rain kind, 10 degrees or more under its high today). */
  current: { name: string; coolerBehindRain: boolean; id?: string; latitude?: number; longitude?: number; rainEnds?: { text: string; spoken: string } | null } | null;
  /** The first storm of 8.2 when a warning is active: its city on the map and its highest gust. */
  storm: { city: string | null; gustMph: number | null; cityId?: string | null; latitude?: number; longitude?: number; inView?: boolean } | null;
  /** The ids of the headline cities under a warning. */
  underWarning: ReadonlySet<string>;
  /** The place the Map is opened for, whose chip stands first (R24); given with a view. Without it the current place stands for it. */
  shown?: { id: string; latitude: number; longitude: number } | null;
}

const capital = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);
const written = (text: string, spoken: string, raw: Written['raw']): Written => ({ text, spoken, raw });
const sentences = (parts: readonly (string | null)[]): string => parts.filter((part): part is string => part !== null).join(' ');
/** The first by a figure, larger population first on a tie, then by name. */
const first = (cities: readonly CityRead[], figure: (city: CityRead) => number): CityRead[] => [...cities].sort((a, b) => figure(b) - figure(a) || b.population - a.population || a.name.localeCompare(b.name));

/** The words of the temperature, wind and cloud layers, by layer and by the names `map.headline` and `map.line`. */
export function mapFieldWords(read: MapRead, context: MapContext, view: MapSeen | null = null): Record<string, Record<string, Written>> {
  return mapFieldParts(read, context, view).words;
}

/** The cities each layer's headline or line names, by layer, in the order they are named: they get a chip (7.6, R24). */
export function mapFieldNamed(read: MapRead, context: MapContext, view: MapSeen | null = null): Record<string, string[]> {
  return mapFieldParts(read, context, view).named;
}

/** "east", "north of": the side a point lies on, seen from another, by the eight points of the compass. */
const sideOf = (from: { latitude: number; longitude: number }, to: { latitude: number; longitude: number }): string => u.pointWord(u.pointOf(bearingDeg(from.latitude, from.longitude, to.latitude, to.longitude)));
/** The city nearest a point, larger population first on a tie, then by name. */
const nearest = (cities: readonly CityRead[], to: { latitude: number; longitude: number }): CityRead | undefined =>
  [...cities].sort((a, b) => milesBetween(a.latitude, a.longitude, to.latitude, to.longitude) - milesBetween(b.latitude, b.longitude, to.latitude, to.longitude) || b.population - a.population || a.name.localeCompare(b.name))[0];

/** The words and the named cities at once, for a view. */
export function mapFieldUnder(read: MapRead, context: MapContext, view: MapSeen | null): { words: Record<string, Record<string, Written>>; named: Record<string, string[]> } {
  return mapFieldParts(read, context, view);
}

function mapFieldParts(whole: MapRead, context: MapContext, view: MapSeen | null = null): { words: Record<string, Record<string, Written>>; named: Record<string, string[]> } {
  const box = boxOf(view);
  const phone = view?.layout === 'iphone';
  // On iPhone a town within `PHONE_EAST_MARGIN` of the frame's east side is not one the words name: its chip has no room
  // to its right and the frame leaves it out, so a visitor would read a town he cannot see (Dec 11, 2026: "21 mph in Omaha.").
  const eastmost = box !== null && phone ? box.east - (box.east - box.west) * PHONE_EAST_MARGIN : Infinity;
  const seen = box === null ? whole.cities : whole.cities.filter((city) => inBox(box, city.latitude, city.longitude) && city.longitude <= eastmost);
  const cells = whole.cells;
  const holds = (latitude: number, longitude: number): boolean => inBox(box, latitude, longitude);
  const stormAt = context.storm;
  if (stormAt && box !== null) context = { ...context, storm: { ...stormAt, inView: typeof stormAt.latitude === 'number' && typeof stormAt.longitude === 'number' ? inBox(box, stormAt.latitude, stormAt.longitude) : true } };
  const reachesInView = seen.some((city) => (city.wind?.mph ?? 0) >= WINDY_FROM_MPH);
  const read: MapRead =
    box === null
      ? whole
      : {
          cities: seen,
          windRegion: cells?.windy && !reachesInView ? regionOfCells(cells.windy, holds) : null,
          cloudRegion: cells?.overcast ? regionOfCells(cells.overcast, holds) : null,
        };
  const out: Record<string, Record<string, Written>> = {};
  const named: Record<string, string[]> = {};
  const put = (layer: string, headline: string, raw: Written['raw'], line: string, spoken: string, cities: readonly (string | null | undefined)[]): void => {
    out[layer] = { 'map.headline': written(headline, headline, raw) };
    if (line !== '') out[layer]['map.line'] = written(line, spoken, raw);
    named[layer] = [...new Set(cities.filter((id): id is string => typeof id === 'string'))];
  };

  /**
   * What the cells of a rule tell in view when no region holds enough of them for a headline: 0 none; 1 fewer than a
   * region needs; 2 enough, spread over regions; null when it cannot be told (enough cells and none with a region: the
   * states' lines were not read).
   */
  const told = (met: CellsMet): 0 | 1 | 2 | null => {
    let [count, named] = [0, 0];
    for (let i = 0; i < met.latitude.length; i += 1) if (holds(met.latitude[i]!, met.longitude[i]!)) { count += 1; if (met.region[i] != null) named += 1; }
    return count === 0 ? 0 : count < REGION_CELLS_LEAST ? 1 : named > 0 ? 2 : null;
  };
  // A city this near the place the Map is opened for is not one a first-form line names: that place keeps its own chip
  // (R24) and the city's has no room (on iPhone within 150 miles: Colorado Springs and Aurora by Denver were named with
  // no chip, MEASURED on Live pages, Dec 12, 2026). A live visitor who gave no position has no current place, so the
  // place comes with the view (`shown`).
  const here = context.shown ?? (context.current && typeof context.current.latitude === 'number' && typeof context.current.longitude === 'number' ? { id: context.current.id, latitude: context.current.latitude, longitude: context.current.longitude } : null);
  const byHere = (city: CityRead): boolean => here !== null && city.id !== here.id && milesBetween(city.latitude, city.longitude, here.latitude, here.longitude) <= (phone ? PHONE_NEIGHBOUR_WITHIN_MILES : NEIGHBOUR_WITHIN_MILES) && milesBetween(city.latitude, city.longitude, here.latitude, here.longitude) > 1;

  // Rain with no warning in view: "Rain over {region}." / "Moving {direction} at {n} mph. Rain ends in {current place} by {hour}."
  // "Snow over {region}." where more than three quarters of that region's wet cells in view stand at freezing or below,
  // "Rain and snow over {region}." from one quarter.
  const stormInView = context.storm !== null && (box === null || context.storm.inView !== false);
  const rainRegion = !stormInView && whole.rain ? regionOfCells(whole.rain.cells, holds) : null;
  const fall = (region: string | null): 0 | 1 | 2 => fallOf(whole.rain ? coldShareOf(whole.rain.cells, holds, region) : null);
  if (rainRegion && whole.rain) {
    // The motion: how far the middle of the rain within 150 miles of the current place moved between the two pictures.
    // With the current place out of view both sentences are left out: they speak of the rain about that place, and
    // said over another region they are untrue. "Rain over {region}." stands alone then.
    const at = context.current && typeof context.current.latitude === 'number' && typeof context.current.longitude === 'number' ? { latitude: context.current.latitude, longitude: context.current.longitude } : null;
    const here = at !== null && holds(at.latitude, at.longitude) ? at : null;
    const near = (latitude: number, longitude: number): boolean => here !== null && milesBetween(here.latitude, here.longitude, latitude, longitude) <= RAIN_MOTION_WITHIN_MILES;
    const [from, to] = [here && whole.rain.older ? middleOfCells(whole.rain.older, near) : null, here ? middleOfCells(whole.rain.cells, near) : null];
    const mph = from && to && whole.rain.betweenMs > 0 ? Math.round(milesBetween(from.latitude, from.longitude, to.latitude, to.longitude) / (whole.rain.betweenMs / MS_PER_HOUR)) : 0;
    const toward = from && to && mph >= 1 ? u.pointWord(u.pointOf(bearingDeg(from.latitude, from.longitude, to.latitude, to.longitude))) : null;
    const ends = here !== null ? (context.current?.rainEnds ?? null) : null;
    put(
      'rain',
      phone && fall(rainRegion) === 1 ? MIXED_ON_PHONE : `${['Rain', 'Rain and snow', 'Snow'][fall(rainRegion)]} over ${regionWords(rainRegion)}.`,
      rainRegion,
      sentences([toward ? `Moving ${toward} at ${u.writeSpeed(mph)}.` : null, ends ? `Rain ends in ${context.current!.name} by ${ends.text}.` : null]),
      sentences([toward ? `Moving ${toward} at ${u.speakSpeed(mph)}.` : null, ends ? `Rain ends in ${context.current!.name} by ${ends.spoken}.` : null]),
      [ends ? context.current?.id : null],
    );
  } else if (!stormInView && whole.rain && told(whole.rain.cells) !== null) {
    // NO RAIN IN VIEW (a first form, DECIDED BY DATA, Dec 12, 2026): the newest rain picture was read and fewer cells in
    // view than a region needs are at 0.02 inches per hour. Before, the layer stood with no words.
    put('rain', told(whole.rain.cells) === 2 ? [SCATTERED_IN_VIEW.rain, SCATTERED_MIXED_IN_VIEW, SCATTERED_SNOW_IN_VIEW][fall(null)]! : NO_RAIN_IN_VIEW, null, '', '', []);
  }

  // Temperature: "Heat in {region}." / "{n}° in {city}. Cooler behind the rain in {current place}."; with no heat in view,
  // "Warmest in {region}." / "{n}° in {city}. {n}° in {city}."
  const warmest = first(read.cities.filter((city) => city.tempF !== null), (city) => city.tempF!)[0];
  const heat = warmest && warmest.tempF! >= HEAT_FROM_F ? regionOfCity(warmest) : null;
  if (warmest && heat) {
    const cooler = context.current?.coolerBehindRain ? `Cooler behind the rain in ${context.current.name}.` : null;
    put('temperature', `Heat in ${regionWords(heat)}.`, heat, sentences([`${u.writeTemp(warmest.tempF!)} in ${warmest.name}.`, cooler]), sentences([`${u.speakTemp(warmest.tempF!)} in ${warmest.name}.`, cooler]), [warmest.id, cooler ? context.current?.id : null]);
  } else if (warmest) {
    // NO HEAT IN VIEW (a first form, DECIDED BY DATA, Dec 12, 2026; 3.11 rules the headline from 95 degrees only). SEEN on
    // a Live page at 6:19 AM MT: the Temperature layer stood with no headline and no line, where Rain, Wind and Cloud each
    // said theirs; so it stood on every day with no headline city at 95, most of the year. The layer now says where it is
    // warmest and how cold it gets: "Warmest in {region}." / "{n}° in {warmest city}. {n}° in {coldest city}."
    // A city with a larger headline city within 35 miles does not speak here (Aurora by Denver, Mesa by Phoenix): its
    // chip cannot stand beside the larger one's, and a line would name a city the land does not show.
    // So is a city by the place the Map is opened for (`byHere`).
    const alone = read.cities.filter((city) => city.tempF !== null && !byHere(city) && !read.cities.some((other) => other.id !== city.id && other.population > city.population && milesBetween(city.latitude, city.longitude, other.latitude, other.longitude) <= NEIGHBOUR_WITHIN_MILES));
    const high = first(alone, (city) => city.tempF!)[0];
    const coldest = first(alone, (city) => -city.tempF!)[0];
    const low = high && coldest && coldest.id !== high.id && coldest.tempF !== high.tempF ? coldest : null;
    const region = high ? regionOfCity(high) : null;
    if (high && region) put('temperature', `Warmest in ${regionWords(region)}.`, region, sentences([`${u.writeTemp(high.tempF!)} in ${high.name}.`, low ? `${u.writeTemp(low.tempF!)} in ${low.name}.` : null]), sentences([`${u.speakTemp(high.tempF!)} in ${high.name}.`, low ? `${u.speakTemp(low.tempF!)} in ${low.name}.` : null]), [high.id, low?.id]);
  }

  // Wind: "Wind across {region}." / "{Direction word} at {n} mph in {city}. Gusts to {n} mph near {city}."
  const windiest = first(read.cities.filter((city) => city.wind !== null), (city) => city.wind!.mph)[0];
  const reached = windiest && windiest.wind!.mph >= WINDY_FROM_MPH && windiest.wind!.fromDeg !== null ? windiest : null;
  const across = reached ? regionOfCity(reached) : read.windRegion;
  if (across && (phone || !reached)) {
    // On iPhone, and on any layout when no headline city in view reaches 20 mph (3.11):
    // "Strongest {compass word} of {current place}. {n} mph in {city}." from the same field: the side of
    // the current place on which the cells at 20 mph or more lie (their middle), and the windiest headline city in view.
    const here = context.current && typeof context.current.latitude === 'number' && typeof context.current.longitude === 'number' ? { latitude: context.current.latitude, longitude: context.current.longitude } : null;
    const strong = here ? middleOfCells(cells?.windy, holds) : null;
    const strongest = here && strong ? `Strongest ${sideOf(here, strong)} of ${context.current!.name}.` : null;
    put(
      'wind',
      `Wind across ${regionWords(across)}.`,
      across,
      sentences([strongest, windiest ? `${u.writeSpeed(windiest.wind!.mph)} in ${windiest.name}.` : null]),
      sentences([strongest, windiest ? `${u.speakSpeed(windiest.wind!.mph)} in ${windiest.name}.` : null]),
      [strongest ? context.current?.id : null, windiest?.id],
    );
  } else if (across) {
    const gusts = context.storm && context.storm.city !== null && context.storm.gustMph !== null && context.storm.gustMph > 0 && (box === null || context.storm.inView !== false) ? context.storm : null;
    const from = reached ? capital(u.pointWord(u.pointOf(reached.wind!.fromDeg!))) : null;
    put(
      'wind',
      `Wind across ${regionWords(across)}.`,
      across,
      sentences([reached ? `${from} at ${u.writeSpeed(reached.wind!.mph)} in ${reached.name}.` : null, reached && gusts ? `Gusts to ${u.writeSpeed(gusts.gustMph!)} near ${gusts.city}.` : null]),
      sentences([reached ? `${from} at ${u.speakSpeed(reached.wind!.mph)} in ${reached.name}.` : null, reached && gusts ? `Gusts to ${u.speakSpeed(gusts.gustMph!)} near ${gusts.city}.` : null]),
      [reached?.id, reached && gusts ? gusts.cityId : null],
    );
  } else if (cells?.windy && told(cells.windy) !== null && windiest && windiest.wind!.mph < WINDY_FROM_MPH) {
    // NO WIND OF 20 MPH IN VIEW (a first form, DECIDED BY DATA, Dec 12, 2026): the wind field was read, no headline city
    // in view reaches 20 mph, and no cell does (or fewer than a region needs). Before, the layer stood with no words.
    put('wind', [NO_STRONG_WIND_IN_VIEW, phone ? LITTLE_ON_PHONE.wind : LITTLE_STRONG_WIND_IN_VIEW, SCATTERED_IN_VIEW.wind][told(cells.windy)!]!, null, `${u.writeSpeed(windiest.wind!.mph)} in ${windiest.name}.`, `${u.speakSpeed(windiest.wind!.mph)} in ${windiest.name}.`, [windiest.id]);
  }

  // Cloud: "Cloud over {region}." / "Overcast in {city} and {city}. Storm cloud over {city}."
  if (read.cloudRegion && phone) {
    // On iPhone: "Overcast {compass word} of {city}. Clear {compass word} of {city}.": for each of the two, the headline
    // city in view nearest the middle of its cells that does not itself lie under them, and the side the middle lies on.
    const side = (met: CellsMet | null | undefined, outside: (city: CityRead) => boolean): { city: CityRead; word: string } | null => {
      const middle = middleOfCells(met, holds);
      const city = middle ? nearest(read.cities.filter((one) => one.cloud !== null && outside(one) && !byHere(one)), middle) : undefined;
      return middle && city ? { city, word: sideOf(city, middle) } : null;
    };
    const overcast = side(cells?.overcast, (city) => city.cloud! < OVERCAST_FROM_PERCENT);
    const clear = side(cells?.clear, (city) => city.cloud! >= CLEAR_TO_PERCENT);
    const line = sentences([overcast ? `Overcast ${overcast.word} of ${overcast.city.name}.` : null, clear ? `Clear ${clear.word} of ${clear.city.name}.` : null]);
    put('cloud', `Cloud over ${regionWords(read.cloudRegion)}.`, read.cloudRegion, line, line, [overcast?.city.id, clear?.city.id]);
  } else if (read.cloudRegion) {
    const storm = context.storm && context.storm.city !== null && (box === null || context.storm.inView !== false) ? context.storm : null;
    const overcast = first(read.cities.filter((city) => (city.cloud ?? 0) >= OVERCAST_FROM_PERCENT && !context.underWarning.has(city.id)), (city) => city.cloud!).slice(0, 2);
    const line = sentences([overcast.length === 0 ? null : `Overcast in ${overcast.map((city) => city.name).join(' and ')}.`, storm ? `Storm cloud over ${storm.city}.` : null]);
    put('cloud', `Cloud over ${regionWords(read.cloudRegion)}.`, read.cloudRegion, line, line, [...overcast.map((city) => city.id), storm ? storm.cityId : null]);
  } else if (cells?.overcast && told(cells.overcast) !== null) {
    // NO OVERCAST IN VIEW (a first form, DECIDED BY DATA, Dec 12, 2026): the cloud field was read and no cell in view is
    // at 88 percent (or fewer than a region needs). Before, the layer stood with no words. The line gives the most cloud a headline city in view has.
    const most = first(read.cities.filter((city) => city.cloud !== null && city.cloud < OVERCAST_FROM_PERCENT && !byHere(city)), (city) => city.cloud!)[0];
    const [text, spoken] = most ? [u.writePercent(most.cloud!), u.speakPercent(most.cloud!)] : [null, null];
    put('cloud', [NO_OVERCAST_IN_VIEW, phone ? LITTLE_ON_PHONE.cloud : LITTLE_OVERCAST_IN_VIEW, SCATTERED_IN_VIEW.cloud][told(cells.overcast)!]!, null, most && text ? `${text} in ${most.name}.` : '', most && spoken ? `${spoken} in ${most.name}.` : '', [most && text ? most.id : null]);
  }
  return { words: out, named };
}
