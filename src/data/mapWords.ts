// The map's headline and line on the temperature, wind and cloud layers
// (kit/spec/DATA.md 3.11), from the fields at step 0 and the headline cities
// of 7.6. The view is not known to this module: the whole grid stands for it,
// which is the opening view on a desktop. A sentence whose rule does not hold
// is left out, never filled.

import { readLayerNow, valueAt, windOfLayer, type LayerRead, type ReadFieldBytes, type ReadFieldJson, type WindAt } from './fields';
import { placeId, type Places } from './places';
import { regionByCells, regionOfCity, regionWords, type StateLines } from './regions';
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
/** 3.11: "Wind across {region}." from this wind speed on, in mph. */
export const WINDY_FROM_MPH = 20;
/** 3.11: overcast from this cloud cover on, in percent. */
export const OVERCAST_FROM_PERCENT = 88;
/** 3.11: "Cooler behind the rain" when the current place is this many degrees or more under its high today. */
export const COOLER_BY_F = 10;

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
}

/** 7.6, the headline cities: the set's saved places (the place in view among them), the anchors, and every place of 250,000 people or more. */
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

/** The three layers at step 0, read at each headline city, and the regions judged on their cells. Null with no layer to read. */
export async function mapReadOf(cities: readonly HeadlineCity[], lines: StateLines | null, instantMs: number, readJson: ReadFieldJson, readBytes: ReadFieldBytes): Promise<MapRead | null> {
  const [temp, wind, cloud] = await Promise.all((['temp', 'wind', 'cloud'] as const).map((layer) => readLayerNow(layer, instantMs, readJson, readBytes)));
  if (temp === null && wind === null && cloud === null) return null;
  const whole = (read: LayerRead | null | undefined, layer: string, city: HeadlineCity): number | null => {
    const value = read ? valueAt(read.meta, layer, read.picture, city.latitude, city.longitude) : null;
    return value === null ? null : Math.round(value);
  };
  const read: CityRead[] = cities.map((city) => ({ ...city, tempF: whole(temp, 'temp', city), wind: wind ? windOfLayer(wind, city.latitude, city.longitude) : null, cloud: whole(cloud, 'cloud', city) }));
  const reaches = read.some((city) => (city.wind?.mph ?? 0) >= WINDY_FROM_MPH);
  const windRegion =
    lines !== null && wind && !reaches
      ? regionByCells(lines, wind.meta, 'wind', wind.picture, (cell) => {
          const east = cell(0);
          const north = cell(1);
          return east !== null && north !== null && Math.hypot(east, north) >= WINDY_FROM_MPH;
        })
      : null;
  const cloudRegion = lines !== null && cloud ? regionByCells(lines, cloud.meta, 'cloud', cloud.picture, (cell) => (cell(0) ?? 0) >= OVERCAST_FROM_PERCENT) : null;
  return { cities: read, windRegion, cloudRegion };
}

export interface MapContext {
  /** The current place: its name, and whether it sits behind the rain (a rain kind, 10 degrees or more under its high today). */
  current: { name: string; coolerBehindRain: boolean; id?: string } | null;
  /** The first storm of 8.2 when a warning is active: its city on the map and its highest gust. */
  storm: { city: string | null; gustMph: number | null; cityId?: string | null } | null;
  /** The ids of the headline cities under a warning. */
  underWarning: ReadonlySet<string>;
}

const capital = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);
const written = (text: string, spoken: string, raw: Written['raw']): Written => ({ text, spoken, raw });
const sentences = (parts: readonly (string | null)[]): string => parts.filter((part): part is string => part !== null).join(' ');
/** The first by a figure, larger population first on a tie, then by name. */
const first = (cities: readonly CityRead[], figure: (city: CityRead) => number): CityRead[] => [...cities].sort((a, b) => figure(b) - figure(a) || b.population - a.population || a.name.localeCompare(b.name));

/** The words of the temperature, wind and cloud layers, by layer and by the names `map.headline` and `map.line`. */
export function mapFieldWords(read: MapRead, context: MapContext): Record<string, Record<string, Written>> {
  return mapFieldParts(read, context).words;
}

/** The cities each layer's headline or line names, by layer, in the order they are named: they get a chip (7.6, R24). */
export function mapFieldNamed(read: MapRead, context: MapContext): Record<string, string[]> {
  return mapFieldParts(read, context).named;
}

function mapFieldParts(read: MapRead, context: MapContext): { words: Record<string, Record<string, Written>>; named: Record<string, string[]> } {
  const out: Record<string, Record<string, Written>> = {};
  const named: Record<string, string[]> = {};
  const put = (layer: string, headline: string, raw: Written['raw'], line: string, spoken: string, cities: readonly (string | null | undefined)[]): void => {
    out[layer] = { 'map.headline': written(headline, headline, raw) };
    if (line !== '') out[layer]['map.line'] = written(line, spoken, raw);
    named[layer] = [...new Set(cities.filter((id): id is string => typeof id === 'string'))];
  };

  // Temperature: "Heat in {region}." / "{n}° in {city}. Cooler behind the rain in {current place}."
  const warmest = first(read.cities.filter((city) => city.tempF !== null), (city) => city.tempF!)[0];
  const heat = warmest && warmest.tempF! >= HEAT_FROM_F ? regionOfCity(warmest) : null;
  if (warmest && heat) {
    const cooler = context.current?.coolerBehindRain ? `Cooler behind the rain in ${context.current.name}.` : null;
    put('temperature', `Heat in ${regionWords(heat)}.`, heat, sentences([`${u.writeTemp(warmest.tempF!)} in ${warmest.name}.`, cooler]), sentences([`${u.speakTemp(warmest.tempF!)} in ${warmest.name}.`, cooler]), [warmest.id, cooler ? context.current?.id : null]);
  }

  // Wind: "Wind across {region}." / "{Direction word} at {n} mph in {city}. Gusts to {n} mph near {city}."
  const windiest = first(read.cities.filter((city) => city.wind !== null), (city) => city.wind!.mph)[0];
  const reached = windiest && windiest.wind!.mph >= WINDY_FROM_MPH && windiest.wind!.fromDeg !== null ? windiest : null;
  const across = reached ? regionOfCity(reached) : read.windRegion;
  if (across) {
    const gusts = context.storm && context.storm.city !== null && context.storm.gustMph !== null && context.storm.gustMph > 0 ? context.storm : null;
    const from = reached ? capital(u.pointWord(u.pointOf(reached.wind!.fromDeg!))) : null;
    put(
      'wind',
      `Wind across ${regionWords(across)}.`,
      across,
      sentences([reached ? `${from} at ${u.writeSpeed(reached.wind!.mph)} in ${reached.name}.` : null, reached && gusts ? `Gusts to ${u.writeSpeed(gusts.gustMph!)} near ${gusts.city}.` : null]),
      sentences([reached ? `${from} at ${u.speakSpeed(reached.wind!.mph)} in ${reached.name}.` : null, reached && gusts ? `Gusts to ${u.speakSpeed(gusts.gustMph!)} near ${gusts.city}.` : null]),
      [reached?.id, reached && gusts ? gusts.cityId : null],
    );
  }

  // Cloud: "Cloud over {region}." / "Overcast in {city} and {city}. Storm cloud over {city}."
  if (read.cloudRegion) {
    const overcast = first(read.cities.filter((city) => (city.cloud ?? 0) >= OVERCAST_FROM_PERCENT && !context.underWarning.has(city.id)), (city) => city.cloud!).slice(0, 2);
    const line = sentences([overcast.length === 0 ? null : `Overcast in ${overcast.map((city) => city.name).join(' and ')}.`, context.storm && context.storm.city !== null ? `Storm cloud over ${context.storm.city}.` : null]);
    put('cloud', `Cloud over ${regionWords(read.cloudRegion)}.`, read.cloudRegion, line, line, [...overcast.map((city) => city.id), context.storm && context.storm.city !== null ? context.storm.cityId : null]);
  }
  return { words: out, named };
}
