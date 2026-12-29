// The three ways in (kit/spec/DATA.md 1.2 to 1.4, 10.1, 10.12). Showcase, a
// recorded day and Live all make the same thing first, a set: the raw replies
// by their path in a set's folder. From there one path runs for all three:
// parse, then the value map. Nothing here reads a clock; the instant is the
// set's own or, in Live mode, the one passed in.
import { auroraAt } from './codes';
import { AuthoredError, ShapeError, isAuthored, parseAlerts, parseAurora, parseForecast, parseGrid, parseHourly, parseObs, parseObsList, parsePoint, parseStations, type Alerts, type Observation } from './parse';
import { sky as theSky } from './sky';
import type { SkyPort } from './skyPort';
import { FORECAST_HORIZON_MS } from './forecastView';
import { MAP_STEPS, PRESSURE_STEPS, centreOfArea, stepHourMs, type WindAt } from './fields';
import { FAR_ROUND_CALLS } from './farPressure';
import { easedTemp, freshField } from './stepSeam';
import { copy } from '../ui/copy';
import { linesIn } from '../ui/screens/group3/chipRoom';
import { MAP_PLACES } from '../ui/screens/group3/mapPlaces';
import { TYPE_ROLES } from '../ui/type';
import { typeWidth } from '../ui/type/width';
import { chosenPart, isRainKind, knowsCode, parseIconAddress } from './codes';
import { ANCHOR_CITIES, COOLER_BY_F, MAP_COUNTRY, boxOf, headlineCities, inBox, leastPopulationIn, mapFieldNamed, mapFieldUnder, mapFieldWords, mergedSteps, viewKey, type CityAtStep, type HeadlineCity, type MapContext, type MapRead, type MapSeen, type MapSteps } from './mapWords';
import { rainSeatsOf, regionOfState, regionWords, type RainSeat } from './regions';
import * as u from './units';
import type { Warning } from './parse';
import { STORM_PLACE_MILES, milesBetween, parseStormsIndex, placeId, stormPlace, type Places } from './places';
import { placesSummary, sortStorms, stormPlaceAt, stormPosition, stormValuesWith } from './storm';
import { isActive } from './values';
import { FRESH_MS, FUTURE_MS, GUST_OVER_SPEED_MPH, HURRICANE_WARNING, LADDER_HEIGHT_FT, LADDER_STATIONS, PAST3_NEAREST_MS, askedStations, ladderOrder, PAST3_WINDOW_MS, THUNDERSTORM_WARNING, holdsPlace, placeValues, type PlaceMeta, type PlaceReplies, type PlaceValues, type Written } from './values';

export type Way = 'showcase' | 'recorded' | 'live';
/** A set: the list file and the raw replies by path (`points/denver-co.json`). A reply that did not come is absent or null. */
export interface RawSet {
  manifest: unknown;
  files: Record<string, unknown>;
}
export interface SetPlace {
  id: string;
  name: string | null;
  state: string | null;
  latitude: number;
  longitude: number;
  /** False for a place the set holds for Search alone (10.3, D33). Absent means saved. */
  saved?: boolean;
  /** The height of the ground in metres, where the set's manifest gives it (5.2, D16: Denver on the showcase day). */
  elevationM?: number;
}
export interface Manifest {
  instantMs: number | null;
  places: SetPlace[];
  currentPlace: string | null;
  authored: boolean;
  recorded: boolean;
}

export const NWS = 'https://api.weather.gov';
export const ALERTS_ADDRESS = `${NWS}/alerts/active?event=Severe%20Thunderstorm%20Warning,Tornado%20Warning`;
export const OBSLIST_LIMIT = 12;
/** POINT is asked with at most 4 decimals (2.2). */
export const POINT_DECIMALS = 4;
/** A failed call is tried again after these waits, in order (2.4). */
export const RETRY_WAITS_MS: readonly number[] = [5000, 30000];
/** The hosts the data module may call, by way in (1.4): none in Showcase mode and on a recorded day. */
/** The data repo's published address (6.6): the job's output, read in Live mode only. */
export const DATA_REPO = 'https://brandonchurch93.github.io/Weather-App-Data/';
export const ALLOWED_HOSTS: Record<Way, readonly string[]> = { showcase: [], recorded: [], live: ['api.weather.gov', new URL(DATA_REPO).host] };

export const path = {
  manifest: 'manifest.json',
  point: (place: string) => `points/${place}.json`,
  stations: (place: string) => `stations/${place}.json`,
  obs: (station: string) => `obs/${station}.json`,
  obsList: (station: string) => `obslist/${station}.json`,
  /** No call: a station's latest records of the rounds before, kept by `withLatestSeen` while the page stands. */
  obsSeen: (station: string) => `obsseen/${station}.json`,
  hourly: (place: string) => `hourly/${place}.json`,
  forecast: (place: string) => `forecast/${place}.json`,
  grid: (place: string) => `grid/${place}.json`,
  alerts: 'alerts.json',
  /** SKY: the trimmed aurora grid of the data repo (6.3). */
  aurora: 'fields/sky/aurora.json',
  /** STORMS: the index of the storm blocks (6.3, 8.5). */
  storms: 'fields/storms/index.json',
};

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const textOf = (x: unknown): string | null => (typeof x === 'string' && x !== '' ? x : null);
const numberOf = (x: unknown): number | null => (typeof x === 'number' && Number.isFinite(x) ? x : null);

/** Reads a set's list file. Places may be given whole or by id alone; an id alone takes its position from its POINT file. */
export function parseManifest(raw: unknown, files: Record<string, unknown> = {}): Manifest {
  if (!isObject(raw)) throw new ShapeError('manifest', 'not an object');
  const instant = textOf(raw.instant);
  const instantMs = instant === null ? null : Date.parse(instant);
  const listed = Array.isArray(raw.places) ? raw.places : Array.isArray(raw.savedPlaces) ? raw.savedPlaces : [];
  const places: SetPlace[] = [];
  const savedIds = Array.isArray(raw.savedPlaces) ? raw.savedPlaces.map(textOf) : null;
  for (const entry of listed) {
    const id = isObject(entry) ? textOf(entry.id) : textOf(entry);
    if (id === null) continue;
    let latitude = isObject(entry) ? numberOf(entry.latitude) : null;
    let longitude = isObject(entry) ? numberOf(entry.longitude) : null;
    let point = null;
    try {
      point = files[path.point(id)] == null ? null : parsePoint(files[path.point(id)]);
    } catch {
      point = null;
    }
    latitude ??= point?.latitude ?? null;
    longitude ??= point?.longitude ?? null;
    if (latitude === null || longitude === null) continue;
    const elevationM = isObject(entry) ? numberOf(entry.elevationM) : null;
    // ONE NAME FOR ONE PLACE. The device's own place is named by its POINT wherever it is written (`placeValues` names
    // it so on Now and Places): the nearest town of the list is its name only while no POINT has answered. MEASURED
    // Dec 28, 2026, at Denver: the Map chip and the Forecast header read "Glendale" (the nearest town), Now "Denver".
    const listedName = isObject(entry) ? textOf(entry.name) : null;
    const listedState = isObject(entry) ? textOf(entry.state) : null;
    const byPoint = id === HERE && point?.city != null;
    places.push({ id, name: byPoint ? point!.city : listedName ?? point?.city ?? null, state: byPoint ? point!.state ?? listedState : listedState ?? point?.state ?? null, latitude, longitude, saved: savedIds ? savedIds.includes(id) : !(isObject(entry) && entry.saved === false), ...(elevationM === null ? {} : { elevationM }) });
  }
  const current = raw.currentPlace;
  return {
    instantMs: instantMs === null || Number.isNaN(instantMs) ? null : instantMs,
    places,
    currentPlace: textOf(current) ?? (isObject(current) ? textOf(current.id) : null),
    authored: raw.authored === true,
    recorded: raw.recorded === true,
  };
}

export interface SetOptions {
  visitor?: boolean;
  /** World time in Live mode. In Showcase mode and on a recorded day the set's own instant is the time and this is not read. */
  instantMs?: number;
  /** The clock shown where `?time=` names one (1.3): the weather stays the set's own, at its instant. Not read in Live mode or on a recorded day. */
  clockMs?: number | null;
  /** The sun and moon. Left out, it is the sky module of this build; null leaves their values out. */
  sky?: SkyPort | null;
  deviceZone?: string | null;
  /** Live mode: the id of the place that came from the device's own position, if any. */
  currentPlace?: string | null;
  /** FIELDS: S(0) to S(7) of the `pres` layer at each place, in hPa, by place id (3.5). */
  pressureSteps?: Record<string, readonly (number | null)[]> | null;
  /** A kind's set (10.1), which ships no `pres` picture: the hours' pressure is the set's own tendency carried on (./values.ts, `carryPressure`). Never Live, never the made day or a recorded day. */
  carryPressure?: boolean;
  /** A kind's set (10.1), which ships no picture of the country: the Map's steps under its place are the place's own hours (./values.ts, `ownSteps`). Never Live, never the made day or a recorded day. */
  ownSteps?: boolean;
  /** FIELDS: the wind at each storm's place, by storm id (3.9). Left out or with no entry for a storm: its wind is absent and its rain falls with no lean. */
  stormWinds?: Record<string, WindAt> | null;
  /** FIELDS at step 0 at the headline cities, with the regions judged on the cells: the map's words on the temperature, wind and cloud layers (3.11). */
  mapRead?: MapRead | null;
  /** FIELDS at the steps after NOW at the headline cities (7.6): what a chip shows at a step other than 0. */
  mapSteps?: MapSteps | null;
  /** PLACES, parsed, once the baked list exists: a storm's place, the next town, the names kept in a warning's words. */
  gazetteer?: Places | null;
  /** Live: the set is the device's kept replies, shown before the first round has answered (`deviceSeed`). The warnings are then not yet asked, which is not `source-down`. */
  seeded?: boolean;
}
// Object spread must retain the recipe, but not the cached result of a
// previous projection. Symbols stay out of the serialized forecast.
const warningProjector = Symbol('warningProjector');

export interface SetValues {
  [warningProjector]?: WarningProjector;
  way: Way;
  instantMs: number;
  /** Every place of the set, in the set's order: the saved places, then any held for Search alone. */
  places: PlaceValues[];
  /** The ids of the saved places, in saved order. */
  saved: string[];
  currentPlace: string | null;
  alerts: Alerts | null;
  /** The time the ALERTS reply gives for itself (`updated`), in ms; null with no reply or no time. */
  alertsMs: number | null;
  /** The storms shown, in the order of 8.2, each with the values its warning writes. */
  /** `blockMs`: the time of the storm's block in STORMS, or null; `endsIso`: the warning's own end, whose offset is the storm's zone. */
  storms: { id: string; values: Record<string, Written>; blockMs?: number | null; endsIso?: string | null }[];
  /** `places.headline` and `places.line` (3.11). */
  summary: Record<string, Written>;
  /**
   * The values of a city on the Map at the NOW step (3.8), by city id and by `temp`, `wind`, `gust`, `cloud`, `sky`
   * and `condition`. The current place and every saved place show their point values (D8), so that a place reads the
   * same on Now, Map and Places; every other headline city shows the value of the field under it, and so does a
   * saved place whose point value is hidden. The sky word is the word of the cloud cover shown. A value with no
   * source is absent.
   */
  cities: Record<string, Record<string, Written>>;
  /**
   * The values of a city on the Map at a step other than 0 (7.6: every chip shows the field's value), by step, by
   * city id and by `temp`, `wind`, `gust`, `cloud` and `sky`. A layer with no picture for a step, and a city outside
   * the grid, have no value there: the chip shows the name alone. A place's own point values are of now and are not
   * read here.
   */
  citySteps?: Record<number, Record<string, Record<string, Written>>>;
  /** `map.headline` and `map.line` by layer (3.8, 3.11). A layer with no rule that fits has no entry: both are hidden. */
  mapWords: Record<string, Record<string, Written>>;
  /**
   * The cities that get a chip before the anchors (7.6, R24): the city under each warning, one a storm in the order
   * of 8.2, and the cities each layer's headline or line names, by layer.
   */
  cityOrder: { underWarning: string[]; named: Record<string, string[]> };
  /** The note of a city under a warning on the rain layer (3.8): the kind word and "until" with the end time, by city id. */
  stormNotes: Record<string, Written>;
  /** What the Map's words were worked from, kept so that a view (D71) can have its own: the fields read and the set's part in them. Absent with no field read. */
  mapParts?: { read: MapRead; context: MapContext };
  /** The first storm's words on the rain layer and the city they name, while a warning is active (3.11). */
  /** The first storm's words on the rain layer, the town they name, and the storm's own position (`at`). */
  stormRain?: { words: Record<string, Written>; cityId: string | null; at?: { latitude: number; longitude: number } | null };
  /** A set with no map field of its own (a kind): the Map's words by layer, said of its one place, and that place. They stand where a layer has no words of a field or a storm. */
  placeWords?: { id: string; words: Record<string, Record<string, Written>> };
  /** Where each city of `cities` stands and how many people it holds (7.6), for the cities a view holds. */
  cityPoints?: Record<string, { latitude: number; longitude: number; population: number }>;
}

// The seam of the Map's time bar (./stepSeam.ts): one rule for the chips and for the Temperature layer's colour.
export { STEP_SEAM_HOURS, STEP_SEAM_FRESH_MS, easedTemp } from './stepSeam';
/** D8: the point values a saved place shows on the Map at the NOW step, by the city's field. */
const CITY_POINT: Record<string, string> = { temp: 'now.temp', wind: 'wind.speed', gust: 'wind.gust', cloud: 'air.cover', condition: 'now.condition' };

/** A reply of the wrong shape counts as a reply that did not come (12.2). */
function read<T>(files: Record<string, unknown>, file: string, parser: (reply: unknown) => T): T | null {
  const raw = files[file];
  if (raw === undefined || raw === null) return null;
  try {
    return parser(raw);
  } catch (error) {
    if (error instanceof ShapeError) return null;
    throw error;
  }
}

/** The replies of one place, parsed. The one parser path of all three ways in. */
export function repliesOf(files: Record<string, unknown>, place: string): PlaceReplies {
  const stations = read(files, path.stations(place), parseStations);
  const obs: Record<string, Observation | null> = {};
  const obsList: Record<string, Observation[] | null> = {};
  const obsSeen: Record<string, Observation[] | null> = {};
  for (const station of askedStations(stations)) {
    const matches = (o: Observation) => !o.stationId || o.stationId === station.id;
    const latest = read(files, path.obs(station.id), parseObs);
    obs[station.id] = latest && matches(latest) ? latest : null;
    obsList[station.id] = read(files, path.obsList(station.id), parseObsList)?.filter(matches) ?? null;
    if (files[path.obsSeen(station.id)] !== undefined) obsSeen[station.id] = read(files, path.obsSeen(station.id), parseObsList)?.filter(matches) ?? null;
  }
  return {
    point: read(files, path.point(place), parsePoint),
    stations,
    obs,
    obsList,
    obsSeen,
    hourly: read(files, path.hourly(place), parseHourly),
    forecast: read(files, path.forecast(place), parseForecast),
    grid: read(files, path.grid(place), parseGrid),
  };
}

/** An authored file is refused in Live mode and on a recorded day (10.1). */
export function refuseAuthored(set: RawSet): void {
  if (isAuthored(set.manifest)) throw new AuthoredError(path.manifest);
  for (const [file, reply] of Object.entries(set.files)) if (isAuthored(reply)) throw new AuthoredError(file);
}

/** The values of every place of a set. Pure: the same set and options give the same values. */
/**
 * The city of a storm: the storm place of 8.1. With the place list: the largest place whose point lies inside the
 * polygon; if none, the largest within 30 miles of the storm's position; if none, the storm has no city (its
 * place is then the first county of the warning's area, `storm.place`, and it gets no chip). With no place list
 * yet, the saved places stand for it: the first of them the polygon holds.
 */
type StormCity = { id: string; name: string | null; state: string | null; latitude: number; longitude: number };
export function stormCityOf(w: Warning, gazetteer: Places | null, saved: readonly StormCity[]): HeadlineCity | null {
  if (gazetteer === null) {
    const held = saved.find((place) => place.name !== null && holdsPlace(w, place));
    return held ? { id: held.id, name: held.name!, state: held.state, latitude: held.latitude, longitude: held.longitude, population: 0 } : null;
  }
  return cityOfPlace(stormPlace(gazetteer, w, stormPosition(w)));
}
/** A place of the place list as a city: its id, its name and state, its point and its people (0 when the list has none). */
function cityOfPlace(place: ReturnType<typeof stormPlace>): HeadlineCity | null {
  return place === null ? null : { id: placeId(place.name, place.state), name: place.name, state: place.state, latitude: place.latitude, longitude: place.longitude, population: place.population ?? 0 };
}

/**
 * D1883, the floor of a headline: a storm's own place (8.1) is named only with this many people or more. Fewer and few
 * know it: SEEN on a Live page, Dec 14, 2026, "Storms over Powells Crossroads.", 1,300 people.
 */
export const STORM_KNOWN_PEOPLE = 10_000;
/**
 * The town a headline may name for a storm (D1883): its own place (8.1) when that has `STORM_KNOWN_PEOPLE` people;
 * else the largest place within 30 miles of the storm when that one has them; else none, and the region is named.
 * The storm's city, its chip and the warning's word on it stay those of 8.1. With no place list the saved place the
 * polygon holds stands, as in `stormCityOf`: a visitor knows a place they saved.
 */
export function stormTownOf(w: Warning, gazetteer: Places | null, saved: readonly StormCity[]): HeadlineCity | null {
  const own = stormCityOf(w, gazetteer, saved);
  if (gazetteer === null || (own !== null && own.population >= STORM_KNOWN_PEOPLE)) return own;
  const near = cityOfPlace(stormPlace(gazetteer, { polygons: [] }, stormPosition(w)));
  return near !== null && near.population >= STORM_KNOWN_PEOPLE ? near : null;
}

/** The cities of the storms of a set (8.1), in the storms' order of 8.2, each once, and after them the town the headline names for the first (D1883): the Map reads the fields under them too, so each has a chip with its value. */
export function stormCitiesOf(set: RawSet, gazetteer: Places | null, instantMs: number): HeadlineCity[] {
  const manifest = parseManifest(set.manifest, set.files);
  const saved = manifest.places.filter((place) => place.saved !== false);
  const out: HeadlineCity[] = [];
  const storms = sortStorms(read(set.files, path.alerts, parseAlerts), instantMs, saved);
  for (const city of [...storms.map((w) => stormCityOf(w, gazetteer, saved)), storms[0] ? stormTownOf(storms[0], gazetteer, saved) : null]) {
    if (city !== null && !out.some((one) => one.id === city.id)) out.push(city);
  }
  return out;
}

/**
 * Where a storm is, so that one source says it: `storm.city` (the id of the city it lies over, written as its name)
 * and the storm's own place as `storm.lat` and `storm.lon`, in degrees, north and east positive.
 */
export function stormPlaceValues(w: Warning, gazetteer: Places | null, saved: readonly StormCity[]): Record<string, Written> {
  const values: Record<string, Written> = {};
  const over = stormCityOf(w, gazetteer, saved);
  if (over !== null) values['storm.city'] = { text: over.name, spoken: over.name, raw: over.id };
  const position = stormPosition(w);
  if (position !== null) {
    values['storm.lat'] = { text: String(position.latitude), spoken: String(position.latitude), raw: position.latitude };
    values['storm.lon'] = { text: String(position.longitude), spoken: String(position.longitude), raw: position.longitude };
  }
  return values;
}

/**
 * The city a sentence of 3.11 names for a storm (DATA 3.11 with 7.6, as D1876 amends them): a saved place inside its
 * polygon first, else the nearest headline city (the saved places, the anchors, the places of 250,000 people or
 * more) when it stands within `HEADLINE_STORM_MILES` of the storm. A headline city further off is not named: the
 * storm's own place (8.1) is, and with none the region (`mapRainWords`). SEEN on a Live page, Dec 14, 2026, 5:50 PM
 * MT: "Storms over Nashville. Tornado until 7 PM CST." for a warning in Jackson County, Alabama, 99 and 103 miles
 * from Nashville, where the airport read Cloudy. The view is not known here: the cities given stand for it.
 */
export const HEADLINE_STORM_MILES = STORM_PLACE_MILES;
export function headlineCityOf(w: Warning, cities: readonly StormCity[], places: readonly PlaceValues[]): StormCity | null {
  const id = w.stormId ?? w.id ?? null;
  const position = stormPosition(w);
  const inside = cities.find((city) => id !== null && places.find((p) => p.id === city.id)?.warnings.includes(id));
  const off = (city: StormCity): number => milesBetween(position!.latitude, position!.longitude, city.latitude, city.longitude);
  const near = position === null ? null : [...cities].sort((a, b) => off(a) - off(b))[0];
  return inside ?? (near && off(near) <= HEADLINE_STORM_MILES ? near : null);
}

/**
 * D1883: whether the page can set a storm headline that names a city, by the page's own type widths and its own
 * places. On a phone the headline breaks into lines 200 px wide and has room for two: MEASURED Dec 14, 2026, at 320 by
 * 640, "Storms over Gardnerville Ranchos." took three and the line under it stood on the legend. No word may be wider
 * than a line ("Challenge-Brownsville." is 248 px by the table). On Desktop and iPad
 * it is one row from its left to the time bar: a wider one would lie on the bar. A name that does not fit is not
 * named: the region is.
 */
const HEADLINE_WEIGHT = 600;
export function headlineFits(text: string): boolean {
  const { desktop, ipad, iphone } = MAP_PLACES;
  const size = TYPE_ROLES.headline.size;
  const room = Math.min(desktop.bar.left - desktop.headline.left, ipad.bar.left - ipad.headline.left);
  const measure = iphone.headline.measure ?? room;
  const words = text.split(' ').every((word) => typeWidth(word, size.iphone, HEADLINE_WEIGHT) <= measure);
  return words && linesIn(text, size.iphone, HEADLINE_WEIGHT, measure) <= 2 && typeWidth(text, size.desktop, HEADLINE_WEIGHT) <= room;
}
/** The id of the city a rain headline names, by the words it was written into. A headline that names a region has none. */
const STORM_CITY = new WeakMap<Record<string, Written>, string>();
/**
 * The map's headline and line on the rain layer while a warning is active (3.11, first rule, with D1876): "Storms
 * over {city}." and "{Kind word} until {end time, short form}." The city is the headline's city (`headlineCityOf`);
 * with none at the storm, the storm's town (`stormTownOf`: its own place of 8.1 or, where few know that, the largest
 * place within 30 miles; D1883), which has a chip; with no such town, the region the storm lies in, in the words of "Rain over {region}.": "Storms over the South."
 * So a storm whose warning names a state always has its headline.
 */
export function mapRainWords(w: Warning, storm: Record<string, Written>, cities: readonly StormCity[], places: readonly PlaceValues[], town?: { id: string; name: string | null } | null): Record<string, Written> | null {
  const own = storm['storm.city'];
  // The storm's town (`stormTownOf`) where the caller knows it; else the storm's own place as the values tell it.
  const found = headlineCityOf(w, cities, places) ?? (town !== undefined ? town : typeof own?.raw === 'string' ? { id: own.raw, name: own.text } : null);
  // A hurricane is named for what it is, in the source's own word: "Hurricane over Miami."
  const lead = `${w.event === HURRICANE_WARNING ? w.event.replace(/ Warning$/, '') : copy.thunderstorms.short} over `;
  // A name the page cannot set is not named: the region is (`headlineFits`).
  const over = found?.name && headlineFits(`${lead}${found.name}.`) ? found : null;
  // The region by the storm's own state (`storm.state`: with no place, the state of the warning's first county).
  // A state no region lists (Alaska, Hawaii, Puerto Rico) is named itself: "Storms over Alaska."
  const state = storm['storm.state'];
  const region = over?.name || typeof state?.raw !== 'string' ? null : regionOfState(state.raw, stormPosition(w)?.longitude ?? 0);
  const city = over?.name ?? (region ? regionWords(region) : (state?.text ?? null));
  if (city === null) return null;
  const words: Record<string, Written> = {};
  const headline = `${lead}${city}.`;
  words['map.headline'] = { text: headline, spoken: headline, raw: region ?? city };
  // The id of the city rides with the words: it is named, so it gets a chip (7.6). A region has no chip.
  if (over?.name) STORM_CITY.set(words, over.id);
  const until = storm['storm.untilTime'];
  if (until?.short) {
    const kind = w.event === THUNDERSTORM_WARNING ? copy.thunderstorms.canonical : w.event.replace(/ Warning$/, '');
    const line = `${kind} ${copy.until.short(until.short)}.`;
    words['map.line'] = { text: line, spoken: `${kind} ${copy.until.short(until.spoken)}.`, raw: until.raw };
  }
  return words;
}

const stormIdOf = (w: Warning, index: number): string => w.stormId ?? w.id ?? `storm-${index}`;

/** The wind at a storm's place (3.9), by the names of 3.12. Not shown as type: it sets the lean of the storm's rain and hail. */
export function stormWindValues(wind: WindAt | null): Record<string, Written> {
  const values: Record<string, Written> = {};
  if (wind === null) return values;
  values['storm.wind'] = { text: u.writeSpeed(wind.mph), spoken: u.writeSpeed(wind.mph), raw: wind.mph };
  if (wind.fromDeg !== null) values['storm.wind_deg'] = { text: `${wind.fromDeg}`, spoken: `${wind.fromDeg}`, raw: wind.fromDeg };
  if (wind.gustMph !== null) values['storm.wind_gust'] = { text: u.writeSpeed(wind.gustMph), spoken: u.writeSpeed(wind.gustMph), raw: wind.gustMph };
  return values;
}

/** Where the wind of each storm shown is read (3.9): the centre of area of the warning's polygon, by storm id. A warning with no polygon has no point. */
export function stormCentres(set: RawSet, way: Way, options: SetOptions = {}): { id: string; latitude: number; longitude: number }[] {
  const manifest = parseManifest(set.manifest, set.files);
  const instantMs = way === 'live' ? options.instantMs ?? null : manifest.instantMs;
  if (instantMs === null) return [];
  const savedPlaces = manifest.places.filter((place) => place.saved !== false);
  const out: { id: string; latitude: number; longitude: number }[] = [];
  sortStorms(read(set.files, path.alerts, parseAlerts), instantMs, savedPlaces).forEach((w, index) => {
    const centre = w.polygons[0] ? centreOfArea(w.polygons[0]) : null;
    if (centre !== null) out.push({ id: stormIdOf(w, index), ...centre });
  });
  return out;
}

export function setValues(set: RawSet, way: Way, options: SetOptions = {}): SetValues {
  if (way !== 'showcase') refuseAuthored(set);
  const manifest = parseManifest(set.manifest, set.files);
  const parsedInstantMs = way === 'live' ? options.instantMs ?? null : manifest.instantMs;
  if (parsedInstantMs === null) throw new ShapeError('manifest', 'no instant');
  const instantMs = parsedInstantMs;
  const currentPlace = way === 'live' ? options.currentPlace ?? null : manifest.currentPlace;
  const clockMs = way === 'showcase' ? options.clockMs ?? null : null;
  const alerts = read(set.files, path.alerts, reply => parseAlerts(reply, options.visitor === true));
  const alertsStamp = (set.files[path.alerts] as { updated?: unknown } | null | undefined)?.updated;
  const alertsAt = typeof alertsStamp === 'string' ? Date.parse(alertsStamp) : Number.NaN;
  const alertsMs = Number.isFinite(alertsAt) ? alertsAt : null;
  const aurora = read(set.files, path.aurora, parseAurora);
  const derivePlace = manifest.places.map((place) => (alerts: BuiltAlerts) => {
    // The height of the ground (5.2, D16): in Showcase mode the fixture's own where its manifest gives one; else the
    // place's own reply gives it, and a recorded day keeps what its reply gives.
    const meta: PlaceMeta = { id: place.id, name: place.name, state: place.state, latitude: place.latitude, longitude: place.longitude, isCurrent: place.id === currentPlace, ...(way === 'showcase' && place.elevationM !== undefined ? { elevationM: place.elevationM } : {}) };
    return placeValues({ visitor: way === 'live' && options.visitor, instantMs, clockMs, place: meta, replies: repliesOf(set.files, place.id), alerts, ...(options.seeded ? { alertsUnasked: true } : {}), auroraA: auroraAt(aurora, place.latitude, place.longitude, instantMs), pressureSteps: options.pressureSteps?.[place.id] ?? null, carryPressure: way === 'showcase' && options.carryPressure === true, ownSteps: way === 'showcase' && options.ownSteps === true, sky: options.sky === undefined ? theSky : options.sky, deviceZone: options.deviceZone ?? null });
  });
  const savedPlaces = manifest.places.filter((place) => place.saved !== false);
  const saved = savedPlaces.map((place) => place.id);
  // 3.11 with 7.6: the cities a sentence may name, the headline cities. With no place list the saved places stand
  // for them. The storms' own places (8.1) are read for their chips and are not among these unless they are one.
  const headline = options.gazetteer ? headlineCities(savedPlaces, options.gazetteer) : savedPlaces;
  // A live warning may end between forecast reads. Keep the original instant
  // and inputs for every weather field, but derive the overlays again from
  // the surviving warnings. Never write through a held screen's values.
  type BuiltAlerts = typeof alerts;
  const places = derivePlace.map(derive => derive(alerts));
  type BuiltPlaces = typeof places;
  const result = buildOverlays(alerts, places);
  if (alerts?.warnings.length) {
    // Warnings can change the observed condition itself, not just the overlay.
    // Keep the original weather clock and associate derivations by place, not row order.
    const warned = new Map(places.flatMap((place, i) =>
      place.warnings.length ? [[place.id, derivePlace[i]!] as const] : []));
    result[warningProjector] = (active, rows) => {
      const remaining = { ...alerts, warnings: [...active] };
      const fresh = rows.map(row => {
        const derive = warned.get(row.id);
        return derive ? { ...row, ...derive(remaining) }
          : { ...row, values: { ...row.values }, warnings: [...row.warnings] };
      });
      const view = buildOverlays(remaining, fresh);
      return { ...view, places: view.places.map((row, i) =>
        warned.has(row.id) ? row : rows[i]!) };
    };
  }
  return result;

  function buildOverlays(alerts: BuiltAlerts, places: BuiltPlaces): SetValues {
    const storms = sortStorms(alerts, instantMs, savedPlaces).map((w, index) => {
      const id = stormIdOf(w, index);
      return { id, values: { ...stormValuesWith(w, { places: options.gazetteer ?? null, storms: read(set.files, path.storms, parseStormsIndex), instantMs }), ...stormWindValues(options.stormWinds?.[id] ?? null), ...stormPlaceValues(w, options.gazetteer ?? null, savedPlaces) }, blockMs: read(set.files, path.storms, parseStormsIndex)?.find((entry) => entry.id === w.stormId)?.blockMs ?? null, endsIso: w.endsIso };
    });
    // R12: the warning a place lies inside, the first in the storms' order: its event, its "Until" line and the storm's
    // id. A place inside no active warning has none of the three, so a screen can tell the two apart.
    for (const place of places) {
      const over = storms.find((storm) => place.warnings.includes(storm.id));
      if (!over) continue;
      const [event, until] = [over.values['storm.event'], over.values['storm.until']];
      // The event in the source's own case ("Severe Thunderstorm Warning"): the screen sets its capitals.
      if (event) place.values['place.warning'] = { text: String(event.raw), spoken: event.spoken, raw: event.raw };
      if (until) place.values['place.warning_until'] = until;
      place.values['place.warning_storm'] = { text: over.id, spoken: over.id, raw: over.id };
    }
    const first = sortStorms(alerts, instantMs, savedPlaces)[0] ?? null;
    const mapWords: SetValues['mapWords'] = {};
    const town = first === null ? null : stormTownOf(first, options.gazetteer ?? null, savedPlaces);
    const rain = first === null ? null : mapRainWords(first, storms[0]!.values, headline, places, town);
    if (rain !== null) mapWords.rain = rain;
    const stormCityId = rain === null ? null : (STORM_CITY.get(rain) ?? null);
    const named: Record<string, string[]> = stormCityId === null ? {} : { rain: [stormCityId] };
    let mapParts: SetValues['mapParts'];
    if (options.mapRead) {
      // The sentences are written over the headline cities alone (7.6); the chips keep every city read.
      // A storm place that is no headline city was read for its chip: it is left out of the cities a sentence may name.
      // So is a place held for the view, not saved, that is no headline city.
      const chipOnly = new Set([...storms.flatMap((storm) => (typeof storm.values['storm.city']?.raw === 'string' ? [storm.values['storm.city']!.raw as string] : [])), ...(town ? [town.id] : []), ...manifest.places.filter((place) => place.saved === false).map((place) => place.id)].filter((id) => !headline.some((one) => one.id === id)));
      const wordsRead: MapRead = chipOnly.size === 0 ? options.mapRead : { ...options.mapRead, cities: options.mapRead.cities.filter((city) => !chipOnly.has(city.id)) };
      const here = places.find((p) => p.id === currentPlace) ?? null;
      const hereName = manifest.places.find((p) => p.id === currentPlace)?.name ?? null;
      const temp = here?.values['now.temp']?.raw;
      const high = here?.values['day[0].high']?.raw;
      const warnings = sortStorms(alerts, instantMs, savedPlaces);
      const rainEnds = here?.values['tonight.rain_ends'] ?? null;
      const hereAt = manifest.places.find((p) => p.id === currentPlace) ?? null;
      // Where the first storm's words stand: the headline city named, else the storm's own position (its own place
      // and a region have no row among the headline cities; D1876), so a view still tells whether the storm is in it.
      const stormOwn = first === null ? null : stormPosition(first);
      const stormAt = (stormCityId === null ? null : headline.find((city) => city.id === stormCityId)) ?? stormOwn;
      const context: MapContext = {
        current: here !== null && hereName !== null ? { name: hereName, id: here.id, ...(hereAt ? { latitude: hereAt.latitude, longitude: hereAt.longitude } : {}), coolerBehindRain: isRainKind(here.kind) && typeof temp === 'number' && typeof high === 'number' && high - temp >= COOLER_BY_F, rainEnds: rainEnds ? { text: rainEnds.text, spoken: rainEnds.spoken } : null } : null,
        storm:
          first === null
            ? null
            : { city: stormCityId !== null && typeof rain?.['map.headline']?.raw === 'string' ? (rain['map.headline'].raw as string) : null, cityId: stormCityId, ...(stormAt ? { latitude: stormAt.latitude, longitude: stormAt.longitude } : {}), ...(stormOwn ? { own: stormOwn } : {}), gustMph: typeof storms[0]!.values['storm.gust']?.raw === 'number' ? (storms[0]!.values['storm.gust']!.raw as number) : null },
        underWarning: new Set([...options.mapRead.cities.filter((city) => warnings.some((w) => holdsPlace(w, city))).map((city) => city.id), ...storms.flatMap((storm) => (typeof storm.values['storm.city']?.raw === 'string' ? [storm.values['storm.city']!.raw as string] : []))]),
      };
      // The first storm's words hold on the rain layer while a warning is active (3.11): the field's words fill the rest.
      Object.assign(mapWords, mapFieldWords(wordsRead, context), rain !== null ? { rain } : {});
      Object.assign(named, mapFieldNamed(wordsRead, context), stormCityId !== null ? { rain: [stormCityId] } : {});
      mapParts = { read: wordsRead, context };
    }
    // A SET WITH NO MAP FIELD OF ITS OWN (a kind, 10.1: one authored place and no picture of the country; the type seat's
    // find of Dec 11, 2026, 9:10 PM MT: the Map opened under a kind showed its stamp and nothing under it). A first form:
    // each layer that has no words of a field or of a storm says what the set's own place reads now, in the forms the
    // lines of 3.11 already use ("{n}° in {city}."). The made day and Live have fields and keep the words of 3.11 alone.
    // A kind's set is told by what it is: a made set of one place whose map read holds no city.
    let placeWords: SetValues['placeWords'];
    if (way === 'showcase' && manifest.places.length === 1 && (options.mapRead?.cities.length ?? 0) === 0) {
      const here = places.find((p) => p.id === currentPlace) ?? null;
      const name = manifest.places.find((p) => p.id === currentPlace)?.name ?? null;
      if (here !== null && name !== null) {
        const said = (layer: string, value: Written | undefined, text?: string): [string, Record<string, Written>][] => {
          const words = text ?? value?.text;
          if (value === undefined || !words) return [];
          const headline = `${words} in ${name}.`;
          return [[layer, { 'map.headline': { text: headline, spoken: text !== undefined || layer === 'rain' ? headline : `${value.spoken} in ${name}.`, raw: value.raw } }]];
        };
        const cover = here.values['air.cover'];
        const sky = typeof cover?.raw === 'number' ? u.skyWord(cover.raw) : null;
        const words = Object.fromEntries([...said('rain', here.values['now.condition']), ...said('temperature', here.values['now.temp']), ...said('wind', here.values['wind.speed']), ...(sky !== null ? said('cloud', cover, sky) : [])]);
        placeWords = { id: here.id, words };
        for (const [layer, own] of Object.entries(words)) {
          // A layer that only says it has nothing to tell (its headline holds no region) gives way to the place's words.
          if (mapWords[layer] !== undefined && mapWords[layer]['map.headline']?.raw !== null) continue;
          mapWords[layer] = own;
          named[layer] = [here.id];
        }
      }
    }
    // The cities of the Map (3.8, D8): point values for the current place and the saved places, the field for the rest.
    const cities: SetValues['cities'] = {};
    const active = sortStorms(alerts, instantMs, savedPlaces);
    // A city under a warning (7.6): the storm place of 8.1, one per storm, in the storms' order of 8.2.
    const stormPlaces = storms.map((storm) => (typeof storm.values['storm.city']?.raw === 'string' ? (storm.values['storm.city']!.raw as string) : null));
    /** The highest gust of the first warning that holds the point or has the city as its storm place, in mph; null with none. */
    const warningGust = (point: { latitude: number; longitude: number }, id: string): number | null => {
      const at = active.findIndex((w, index) => holdsPlace(w, point) || stormPlaces[index] === id);
      const gust = at < 0 ? undefined : storms[at]!.values['storm.gust']?.raw;
      return typeof gust === 'number' && gust > 0 ? gust : null;
    };
    const speedOf = (mph: number): Written => ({ text: u.writeSpeed(mph), spoken: u.speakSpeed(mph), raw: mph, short: u.isCalm(mph) ? u.CALM : u.writeSpeedNumber(mph) });
    const finish = (id: string, point: { latitude: number; longitude: number; name: string | null }, city: Record<string, Written>): void => {
      // A city with no value still has its name: outside the grid a chip shows the name alone (7.6).
      if (point.name !== null) city.name = { text: point.name, spoken: point.name, raw: point.name };
      // A city under a warning: the gust is the warning's highest gust (3.8).
      const gust = warningGust(point, id);
      if (gust !== null) city.gust = speedOf(gust);
      // The gust is shown only when it is 3 mph or more above the speed, both rounded.
      const speed = city.wind?.raw;
      if (city.gust && !(typeof speed === 'number' && u.roundMph(city.gust.raw as number) >= u.roundMph(speed) + GUST_OVER_SPEED_MPH)) delete city.gust;
      const cover = city.cloud?.raw;
      const sky = typeof cover === 'number' ? u.skyWord(cover) : null;
      if (sky !== null) city.sky = { text: sky, spoken: sky, raw: cover as number };
      if (Object.keys(city).length === 0) return;
      // Where the city stands, for the stage's point of its chip: raw numbers, shown by no screen. An anchor keeps the
      // stage's own point: the place list's point for a city is the middle of its land and water (San Francisco's lies
      // in the sea west of the city), and the anchors' dots are fitted to the approved maps.
      if (!(ANCHOR_CITIES as readonly string[]).includes(id)) {
        city.lat = { text: String(point.latitude), spoken: String(point.latitude), raw: point.latitude };
        city.lon = { text: String(point.longitude), spoken: String(point.longitude), raw: point.longitude };
      }
      cities[id] = city;
    };
    const written = (read: { tempF?: number | null; wind?: WindAt | null; cloud?: number | null } | undefined): Record<string, Written> => {
      const out: Record<string, Written> = {};
      if (!read) return out;
      if (read.tempF != null) out.temp = { text: u.writeTemp(read.tempF), spoken: u.speakTemp(read.tempF), raw: read.tempF };
      if (read.wind != null) out.wind = speedOf(read.wind.mph);
      if (read.wind != null && read.wind.gustMph !== null) out.gust = speedOf(read.wind.gustMph);
      const cover = read.cloud == null ? null : u.writePercent(read.cloud);
      if (read.cloud != null && cover !== null) out.cloud = { text: cover, spoken: u.speakPercent(read.cloud) ?? cover, raw: read.cloud };
      return out;
    };
    const fieldOf = (id: string): Record<string, Written> => written(options.mapRead?.cities.find((city) => city.id === id));
    for (const meta of manifest.places) {
      const own = places.find((p) => p.id === meta.id);
      const city = fieldOf(meta.id);
      // D8: a place shows its point values at NOW, "the same place must not show two temperatures". A place held for
      // the view, not saved, is a place of the set as well: its Now screen shows its point's values, so its chip does.
      // SEEN Dec 13, 2026, 7:18 PM MT, Live /map?place=boise-id: the chip read "Boise" with no number, beside "Denver 25°".
      if (own) {
        for (const [field, from] of Object.entries(CITY_POINT)) {
          const value = own.values[from];
          if (value) city[field] = value;
          // A point speed with no point gust shows no gust: the field's gust belongs to the field's speed.
          else if (field === 'gust' && own.values[CITY_POINT.wind!]) delete city.gust;
        }
      }
      finish(meta.id, meta, city);
    }
    for (const read of options.mapRead?.cities ?? []) if (!manifest.places.some((p) => p.id === read.id)) finish(read.id, read, fieldOf(read.id));
    // A storm's own city (8.1) is a city of the Map whether or not the fields were read under it: with no value it
    // has its name, as a city outside the grid has.
    const stormCityList = active.map((w) => stormCityOf(w, options.gazetteer ?? null, savedPlaces));
    for (const city of [...stormCityList, town]) if (city !== null && cities[city.id] === undefined) finish(city.id, city, fieldOf(city.id));
    // The steps after NOW (7.6): the field's value under every city, the saved places too. The gust and the sky word
    // follow the rules of now; a warning's gust is of now and is not carried to a later hour.
    let citySteps: SetValues['citySteps'];
    // The seam between NOW and the hours after: NOW is a reading (a station's for a saved place, the newest hour's
    // field for another city) and the steps are a forecast made hours before, so the two disagree at the same hour and
    // a chip jumped when the bar stepped (the film's Map, Dec 5, 2026, 5:01 PM MT: New York 64 at NOW, 54 an hour on).
    // The forecast's error at NOW (what the chip shows less the forecast's own word on that hour) is carried into the
    // steps after and let go evenly over `STEP_SEAM_HOURS`.
    // UNDER A KIND (`ownSteps`; a first form, Dec 12, 2026): a kind's set holds no field, so its place's chip had a name and
    // no number at every step after NOW. Its steps are its own hours: the temperature, the wind and the share of cloud its
    // forecast gives for the step's hour. Fields that were read (`mapSteps`) stand before them.
    const ownSteps = ((): MapSteps | null => {
      if (options.ownSteps !== true || way !== 'showcase') return null;
      const out: MapSteps = {};
      for (const place of places) {
        (place.steps ?? []).forEach((row, step) => {
          const at: CityAtStep = {};
          if (row.tempF !== null) at.tempF = step === 0 ? row.tempF : Math.round(row.tempF);
          if (row.windMph !== null) at.wind = { mph: Math.round(row.windMph), fromDeg: row.windFromDeg === null ? null : Math.round(row.windFromDeg) % 360, gustMph: null };
          if (row.cloud !== null) at.cloud = Math.round(row.cloud);
          if (Object.keys(at).length > 0) (out[step] ??= {})[place.id] = at;
        });
      }
      return Object.keys(out).length > 0 ? out : null;
    })();
    const stepsRead: MapSteps | null = ownSteps === null ? (options.mapSteps ?? null) : mergedSteps(ownSteps, options.mapSteps ?? null);
    const base = stepsRead?.[0];
    // Only on a fresh reading: a place's own point reading that is not stale, a field of the `now` family valid within
    // STEP_SEAM_FRESH_MS of the instant. A chip that shows the forecast's own hour at NOW has no error to carry.
    const fieldFresh = freshField(options.mapRead?.fields?.temp, instantMs);
    const freshAtNow = (id: string): boolean => {
      const shown = cities[id]?.temp;
      if (shown === undefined) return false;
      return shown.station !== undefined ? shown.stale !== true : fieldFresh;
    };
    // ONE PLACE, ONE TEMPERATURE FOR AN HOUR (the lead's D1634 and D1728 of Dec 14, 2026). SEEN that night on Live, at
    // MON 5 AM: Denver's chip read 29° from the field while Denver's own Hourly row read 25° for the same hour. On a Live
    // page a place whose own hours are held (the place in view, the saved places) reads at a step the temperature its
    // Hourly row shows for the step's hour (`hour[step + 1]`, ./values.ts: `hour[1]` is the bar's first hour), as written
    // there, with no easing: the row has none. Past the row's last hour, and for every city with no row, the field
    // stands as before. The colour of the layer is the field's at every step. The made day and a recorded day are not
    // touched: their chips stay the fields'. NO EASING names the number alone (`easedTemp` closes a field on the station's
    // reading over the first hours); the chip's cross at a step is the screen's own (src/ui/screens/map.tsx) and reads the
    // two steps' written values, whoever wrote them.
    const ownHourF = (id: string, step: number): number | null => {
      if (way !== 'live') return null;
      const raw = places.find((p) => p.id === id)?.values[`hour[${step + 1}].temp`]?.raw;
      return typeof raw === 'number' ? raw : null;
    };
    for (const [step, at] of Object.entries(stepsRead ?? {})) {
      if (Number(step) === 0) continue;
      const cityAt: Record<string, Record<string, Written>> = {};
      for (const [id, read] of Object.entries(at)) {
        const own = ownHourF(id, Number(step));
        const city = written(own !== null ? { ...read, tempF: own } : typeof read.tempF === 'number' ? { ...read, tempF: easedTemp(read.tempF, cities[id]?.temp?.raw, base?.[id]?.tempF, Number(step), freshAtNow(id)) } : read);
        const speed = city.wind?.raw;
        if (city.gust && !(typeof speed === 'number' && u.roundMph(city.gust.raw as number) >= u.roundMph(speed) + GUST_OVER_SPEED_MPH)) delete city.gust;
        const sky = typeof city.cloud?.raw === 'number' ? u.skyWord(city.cloud.raw) : null;
        if (sky !== null) city.sky = { text: sky, spoken: sky, raw: city.cloud!.raw };
        if (cities[id] !== undefined && Object.keys(city).length > 0) cityAt[id] = city;
      }
      (citySteps ??= {})[Number(step)] = cityAt;
    }
    const known = [...manifest.places.map((p) => ({ ...p, population: options.mapRead?.cities.find((c) => c.id === p.id)?.population ?? 0 })), ...(options.mapRead?.cities ?? []).filter((c) => !manifest.places.some((p) => p.id === c.id))];
    for (const city of stormCityList) if (city !== null && !known.some((one) => one.id === city.id)) known.push(city);
    const underWarning: string[] = [];
    for (const id of stormPlaces) if (id !== null && cities[id] !== undefined && !underWarning.includes(id)) underWarning.push(id);
    // 3.8, the per city note of a city under a warning on the rain layer: its own storm's kind word and end, the
    // first storm of the order that has the city as its place. The short form is the kind word alone.
    const stormNotes: SetValues['stormNotes'] = {};
    active.forEach((w, index) => {
      const id = stormPlaces[index];
      if (id == null || !underWarning.includes(id) || stormNotes[id] !== undefined) return;
      const kind = w.event === THUNDERSTORM_WARNING ? copy.thunderstorms.canonical : w.event.replace(/ Warning$/, '');
      const until = storms[index]!.values['storm.untilTime'];
      stormNotes[id] = until?.short ? { text: `${kind} ${copy.until.short(until.short)}`, spoken: `${kind} ${copy.until.short(until.spoken)}`, raw: until.raw, short: kind } : { text: kind, spoken: kind, raw: kind };
    });
    const cityPoints: NonNullable<SetValues['cityPoints']> = {};
    for (const city of known) if (cities[city.id] !== undefined) cityPoints[city.id] = { latitude: city.latitude, longitude: city.longitude, population: city.population };
    return { way, instantMs, places, saved, currentPlace, alerts, alertsMs, storms, summary: placesSummary(places.filter((p) => saved.includes(p.id)), alerts !== null), cities, ...(citySteps ? { citySteps } : {}), ...(placeWords ? { placeWords } : {}), mapWords, cityOrder: { underWarning, named }, stormNotes, ...(rain !== null ? { stormRain: { words: rain, cityId: stormCityId, at: first === null ? null : stormPosition(first) } } : {}), ...(mapParts ? { mapParts } : {}), cityPoints };
  }
}

// ---- Reading a set from a folder (Showcase and a recorded day) ----

/** Gives the JSON at an address, or null when it did not come. */
export type ReadJson = (address: string) => Promise<unknown | null>;

/** Reads the files of a set's folder: the list file, then what it names. No outside call: `readJson` reads the app's own origin. */
export async function readSet(folder: string, readJson: ReadJson): Promise<RawSet> {
  const at = (file: string) => `${folder.replace(/\/$/, '')}/${file}`;
  const manifest = await readJson(at(path.manifest));
  const files: Record<string, unknown> = {};
  const take = async (file: string) => {
    if (!(file in files)) files[file] = await readJson(at(file));
    return files[file];
  };
  const listed = isObject(manifest) && Array.isArray(manifest.places) ? manifest.places : isObject(manifest) && Array.isArray(manifest.savedPlaces) ? manifest.savedPlaces : [];
  for (const entry of listed) {
    const id = isObject(entry) ? textOf(entry.id) : textOf(entry);
    if (id === null) continue;
    for (const file of [path.point(id), path.stations(id), path.hourly(id), path.forecast(id), path.grid(id)]) await take(file);
    const stations = read(files, path.stations(id), parseStations) ?? [];
    for (const station of askedStations(stations)) {
      await take(path.obs(station.id));
      await take(path.obsList(station.id));
    }
  }
  await take(path.alerts);
  await take(path.aurora);
  await take(path.storms);
  return { manifest, files };
}

/** The folder of a recorded day, by the id of `?recorded=<id>` (10.12). An id is a folder name and nothing else. */
export function recordedFolder(root: string, id: string): string {
  if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new ShapeError('recorded', 'not a folder name');
  return `${root.replace(/\/$/, '')}/${id}`;
}

// ---- Live (section 2) ----

export interface LivePlace extends SetPlace {
  isCurrent?: boolean;
}
/** Waits the given milliseconds. Injected, so this module holds no timer. */
export type Wait = (ms: number) => Promise<void>;

// ---- the ceiling on calls to one host (D55) ----

/** The window the ceiling counts in, and how long a host is left alone once the ceiling is met. */
export const CEILING_WINDOW_MS = 60 * 1000;
/** The ceiling is the most a lawful minute can ask, times this. */
export const CEILING_TIMES = 2;
/** A call and the two retries of 2.4 (5 s, 30 s) can all fall inside one minute. */
export const TRIES_A_CALL = 1 + RETRY_WAITS_MS.length;
/** What one place asks of the weather service in a round: POINT, STATIONS, GRID, HOURLY, FORECAST, and OBS and OBSLIST of each station of the ladder. A place with a pressure station (values.ts, `pressureStation`) asks 2 more, inside the width `CEILING_TIMES` leaves. */
export const CALLS_A_PLACE = 5 + 2 * LADDER_STATIONS;
/** And at most one OBSWINDOW a place a round (`past3Window`), tried once and never again. */
export const WINDOWS_A_PLACE = 1;
/** And at most one OBSDATED a place a round (`skyAsk`), tried once and never again. */
export const SKIES_A_PLACE = 1;
/** What one row of Search asks (3.10): POINT, STATIONS, and one reading of each station down the ladder at most. */
export const ROW_CALLS = 2 + LADDER_STATIONS;
/** ALERTS is asked with the round and again 60 seconds on: twice inside one minute at most. */
export const ALERTS_A_MINUTE = 2;
/** What a minute asks of the data repo: STORMS and the aurora grid, the list for Pressure and for the Map, two meta files, and the `pres` pictures (the reading and its steps). */
export const REPO_ROUND_CALLS = 2 + 2 + 2 + (PRESSURE_STEPS + 1);
/** The round's calls with a place of Alaska, Hawaii or Puerto Rico among the places: the far list, its meta file and its pictures on top (./farPressure.ts, D1015). A place of the lower 48 adds nothing. */
export const repoRoundCalls = (far: boolean): number => REPO_ROUND_CALLS + (far ? FAR_ROUND_CALLS : 0);
/** The layers of the Map whose steps are read off the fields: temperature, wind and cloud. */
export const MAP_STEP_LAYERS = 3;
/** The Map at NOW: one meta file and the pictures of its three layers. */
export const MAP_NOW_CALLS = 1 + MAP_STEP_LAYERS;
/** One layer stepped: the forecast's meta file and a picture for each step, the forecast's own hour of NOW with them. */
export const MAP_LAYER_STEP_CALLS = 1 + (MAP_STEPS + 1);
/** The rain layer's own words: its meta file and its two pictures. */
export const MAP_RAIN_CALLS = 3;
/** What the Map can ask in one minute (6.6): the read at NOW, each of its three layers stepped, and the rain's cells. Its list is counted with the round's. */
/** The world's drawers on a Live Map (./fieldDoor.ts): the list, a meta file and a picture for the cloud banks and for the temperature colour, the list and a picture for the wind. */
export const MAP_DOOR_CALLS = 3 + 3 + 2;
export const MAP_CALLS_A_MINUTE = MAP_NOW_CALLS + MAP_STEP_LAYERS * MAP_LAYER_STEP_CALLS + MAP_RAIN_CALLS + MAP_DOOR_CALLS;
/** What a minute asks of the data repo: the round's calls and the Map's. */
export const REPO_CALLS_A_MINUTE = REPO_ROUND_CALLS + MAP_CALLS_A_MINUTE;
export const NWS_HOST = new URL(NWS).host;
export const DATA_REPO_HOST = new URL(DATA_REPO).host;

/** The most a lawful minute can ask of a host across the saved places, every call failing and tried again. */
export function lawfulMinute(host: string, places: number, far = false): number {
  if (host === NWS_HOST) return (CALLS_A_PLACE * Math.max(1, places) + ALERTS_A_MINUTE) * TRIES_A_CALL + (WINDOWS_A_PLACE + SKIES_A_PLACE) * Math.max(1, places);
  if (host === DATA_REPO_HOST) return (repoRoundCalls(far) + MAP_CALLS_A_MINUTE) * TRIES_A_CALL;
  return 0;
}
/** `far`: a place in the far field's boxes is among the places asked. */
export const ceilingOf = (host: string, places: number, far = false): number => CEILING_TIMES * lawfulMinute(host, places, far);

export interface CallGuard {
  /** Counts a call about to be made. False: the ceiling is met and the call is not to be made. */
  allow(address: string): boolean;
  /** True while a host is left alone. */
  stopped(host: string): boolean;
  /** True while one call more to the address would pass. Counts nothing, stops nothing. */
  room(address: string): boolean;
}

/**
 * No more calls to one host in any 60 seconds than its ceiling. Once met, nothing more is asked of that host
 * for 60 seconds. The time is the app's own clock, handed in: a loop inside one turn sees one instant and is
 * stopped all the same.
 */
export function callGuard(ceiling: (host: string) => number, nowMs: () => number): CallGuard {
  const made = new Map<string, number[]>();
  const until = new Map<string, number>();
  const stopped = (host: string): boolean => {
    const end = until.get(host);
    return end !== undefined && nowMs() < end;
  };
  return {
    stopped,
    room(address) {
      const host = new URL(address).host;
      const now = nowMs();
      return !stopped(host) && (made.get(host) ?? []).filter((at) => now - at < CEILING_WINDOW_MS && at <= now).length < ceiling(host);
    },
    allow(address) {
      const host = new URL(address).host;
      if (stopped(host)) return false;
      const now = nowMs();
      const times = (made.get(host) ?? []).filter((at) => now - at < CEILING_WINDOW_MS && at <= now);
      if (times.length >= ceiling(host)) {
        until.set(host, now + CEILING_WINDOW_MS);
        made.set(host, []);
        return false;
      }
      times.push(now);
      made.set(host, times);
      return true;
    },
  };
}

/** A reading waits this long for the stations before a lower step of the ladder, or the grid, shows in its place (D55). */
export const STATION_HOLD_MS = 2000;
/** The names that wait: every value a station's reading feeds. The forecast's hours and days do not wait. */
export const WAITS_FOR_STATION = /^(now|hour\[0\]|wind|hum|pres|air)\./;

/** True while a call for a station's reading of the place has not answered yet (a call that failed has answered). */
export function stationsInFlight(set: RawSet, placeId: string): boolean {
  const there = (file: string): boolean => file in set.files;
  if (!there(path.point(placeId))) return true;
  if (read(set.files, path.point(placeId), parsePoint) === null) return false;
  if (!there(path.stations(placeId))) return true;
  const ladder = askedStations(read(set.files, path.stations(placeId), parseStations));
  return ladder.some((station) => !there(path.obs(station.id)) || !there(path.obsList(station.id)));
}

/** The set with the readings of the given places left out: they wait for their stations. */
export function withheld(set: SetValues, waiting: readonly string[]): SetValues {
  if (waiting.length === 0) return set;
  return {
    ...set,
    places: set.places.map((place) => (waiting.includes(place.id) ? { ...place, values: Object.fromEntries(Object.entries(place.values).filter(([name]) => !WAITS_FOR_STATION.test(name))) } : place)),
  };
}

/**
 * One request at a time per address, and the two retries of 2.4. No header is added to a call. A host that is left alone
 * (the ceiling) is not tried again. `back`: a promise that ends when the connection is seen to return; a wait between two
 * tries ends with it, so a call that failed with no connection is tried again then and not 5 or 30 seconds on.
 */
export function courteous(readJson: ReadJson, wait: Wait, leftAlone?: (address: string) => boolean, back?: () => Promise<void>): ReadJson {
  const running = new Map<string, Promise<unknown | null>>();
  const once = async (address: string): Promise<unknown | null> => {
    // Text that is no address is not asked, and is no throw: a round goes on without it.
    let host: string | null = null;
    try {
      host = new URL(address).host;
    } catch {
      host = null;
    }
    if (host === null || !ALLOWED_HOSTS.live.includes(host)) return null;
    let reply = await readJson(address).catch(() => null);
    for (const ms of RETRY_WAITS_MS) {
      if (reply !== null || leftAlone?.(address)) break;
      await (back ? Promise.race([wait(ms), back()]) : wait(ms));
      reply = await readJson(address).catch(() => null);
    }
    return reply;
  };
  return (address) => {
    const held = running.get(address);
    if (held) return held;
    const call = once(address).finally(() => running.delete(address));
    running.set(address, call);
    return call;
  };
}

/** The device gives no position in this long: `location-off` (12.1). */
export const POSITION_WAIT_MS = 10 * 1000;
/** The id of the place at the device's position (9.1). */
export const HERE = 'here';
/** An address answered with its status and body, or null when no answer came. */
export type ReadAnswer = (address: string) => Promise<{ status: number; body: unknown | null } | null>;
/**
 * 12.6: the device's position is outside the forecast's area when POINT answers 404, or answers 200 with no
 * `forecastHourly`, or answers 200 with the type "marine". Any other answer is not this.
 */
export function pointIsOutside(answer: { status: number; body: unknown | null }): boolean {
  if (answer.status === 404) return true;
  if (answer.status !== 200) return false;
  const p = isObject(answer.body) && isObject(answer.body.properties) ? answer.body.properties : null;
  return p !== null && (p.forecastHourly === null || p.forecastHourly === undefined || p.type === 'marine');
}

/** At most 4 decimals and no trailing zero: the form the source answers without sending the call elsewhere first. */
const coordinate = (degrees: number): string => String(Number(degrees.toFixed(POINT_DECIMALS)));
export const pointAddress = (latitude: number, longitude: number): string => `${NWS}/points/${coordinate(latitude)},${coordinate(longitude)}`;
export const obsAddress = (station: string): string => `${NWS}/stations/${station}/observations/latest`;
export const obsListAddress = (station: string): string => `${NWS}/stations/${station}/observations?limit=${OBSLIST_LIMIT}`;

// ---- the reading 3 hours back, where the list of 12 does not reach it (fault row 500) ----

/** A round waits this long on the window's reply once its own calls are in: a slower answer is left out of the round. */
export const PAST3_WAIT_MS = 4000;
const stamp = (ms: number): string => new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z');
/** OBSWINDOW: the readings of a station from 3 h 30 min to 2 h 30 min before the reading shown. */
export const obsWindowAddress = (station: string, shownMs: number): string =>
  `${NWS}/stations/${station}/observations?start=${stamp(shownMs - PAST3_NEAREST_MS - PAST3_WINDOW_MS)}&end=${stamp(shownMs - PAST3_NEAREST_MS + PAST3_WINDOW_MS)}`;
/** A reading of a window as it is put with a station's list: its time and its pressure, and nothing else of it. */
export interface Past3Reading {
  properties: { timestamp: string; barometricPressure: { value: number; unitCode: string } | null; seaLevelPressure: { value: number; unitCode: string } | null };
}
/**
 * The pressures of a window's reply, read as a list's records are (the record's own report standing in where it does there).
 * Only the pressure is kept: a window never gives a page any other value of 3 hours back.
 */
export function past3Readings(reply: unknown): Past3Reading[] {
  const form = (q: { value: number; unit: string } | null): { value: number; unitCode: string } | null => (q === null ? null : { value: q.value, unitCode: q.unit });
  return (read({ reply }, 'reply', parseObsList) ?? [])
    .filter((o) => o.barometricPressure !== null || o.seaLevelPressure !== null)
    .map((o) => ({ properties: { timestamp: new Date(o.time).toISOString(), barometricPressure: form(o.barometricPressure), seaLevelPressure: form(o.seaLevelPressure) } }));
}
/**
 * THE READING 3 HOURS BACK IS ASKED FOR WHERE THE LIST OF 12 DOES NOT HOLD IT. MEASURED Dec 12, 2026, 8:13 PM and 8:46 PM MT,
 * on the stations of 30 places: "past 3 hours" could be worked on 19 of 59 Live pages. A station that sends a reading
 * every 5 minutes or so fills its list of 12 in 1 h 20 min to 2 h 25 min, so nothing in it stands 3 hours back give or
 * take 30 minutes. MEASURED the same evening: the service answers a window of time (`start`, `end`) with the readings
 * inside it alone, 1 to 9 of them, under 2 kB as sent.
 * Gives the station whose pressure is shown (the first of the ladder with a fresh one, as values.ts walks it) and the
 * address of its window, or null: no pressure is shown, or the list holds a reading in the window already.
 */
export function past3Window(ladder: readonly { id: string }[], files: Record<string, unknown>, nowMs: number | null): { station: string; address: string } | null {
  for (const station of ladder) {
    const list = read(files, path.obsList(station.id), parseObsList) ?? [];
    const latest = read(files, path.obs(station.id), parseObs);
    const shown = [...(latest ? [latest] : []), ...list]
      .sort((a, b) => b.time - a.time)
      .find((o) => (o.barometricPressure ?? o.seaLevelPressure) !== null && (nowMs === null || (o.time <= nowMs + FUTURE_MS && nowMs - o.time < FRESH_MS)));
    if (!shown) continue;
    const field = shown.barometricPressure !== null ? 'barometricPressure' : 'seaLevelPressure';
    const held = list.some((o) => o[field] !== null && Math.abs(shown.time - o.time - PAST3_NEAREST_MS) <= PAST3_WINDOW_MS);
    return held ? null : { station: station.id, address: obsWindowAddress(station.id, shown.time) };
  }
  return null;
}

/** A sky said in a code this app can draw; any other is a sky not said (values.ts, `iconRecord`). */
const skySaid = (icon: unknown): boolean => {
  const address = typeof icon === 'string' ? parseIconAddress(icon) : null;
  return address !== null && knowsCode(chosenPart(address, 'now').code);
};
/** OBSDATED: one record of a station by its own time, as the service's own records name themselves. */
export const obsDatedAddress = (station: string, timeMs: number): string => `${NWS}/stations/${station}/observations/${new Date(timeMs).toISOString().replace(/\.\d{3}Z$/, '+00:00')}`;
/** How long a round waits for a record asked by its own time (`skyAsk`) where the page names no end of its own (`skyBy`); one that lands later is kept for the next round. */
export const SKY_WAIT_MS = 2500;
/**
 * A STATION'S NEWEST RECORD IS ASKED ONCE MORE, BY ITS OWN TIME, WHERE IT SAYS NO SKY. The condition now is the sky of
 * the first station of the ladder with a fresh record that says one (values.ts, `iconRecord`), so a newest record
 * with no sky hands the word to an older record or to the next station, and the word turns with the minute an older
 * record passes 90 minutes: SEEN by the lead on Dec 29, 2026, two devices minutes apart, "Mostly cloudy" and "Sunny".
 * MEASURED that day, 10:50 AM MT, Denver's first station (KBJC), its record of 16:45Z: the newest record's address
 * (4 asks) and the list of 12 (4 asks) gave it with no sky word and no icon, and its own address (2 asks) gave the
 * same record with "Partly Cloudy" and its icon; the record before it (15:45Z) said "Clear", and the second
 * station's "Mostly Cloudy". An older record with no sky (14:50Z) had none at its own address either.
 * Gives the first station of the ladder that holds a fresh record, where the newest of its records says no sky, and
 * that record's own address; null where the newest says one, or no station holds a fresh record.
 * One call more a round at the most, for the place's first station alone.
 */
export function skyAsk(ladder: readonly { id: string }[], files: Record<string, unknown>, nowMs: number | null): { station: string; address: string; time: number } | null {
  for (const station of ladder) {
    const list = read(files, path.obsList(station.id), parseObsList) ?? [];
    const latest = read(files, path.obs(station.id), parseObs);
    const fresh = [...(latest ? [latest] : []), ...list]
      .filter((o) => nowMs === null || (o.time <= nowMs + FUTURE_MS && nowMs - o.time < FRESH_MS))
      .sort((a, b) => b.time - a.time);
    if (fresh.length === 0) continue;
    // The record may stand in both replies: it says the sky where either copy does.
    const said = fresh.some((o) => o.time === fresh[0].time && skySaid(o.icon));
    return said ? null : { station: station.id, address: obsDatedAddress(station.id, fresh[0].time), time: fresh[0].time };
  }
  return null;
}
/** A record asked by its own time, where it is that very record of that station and says the sky; else null. */
export function skyRecord(reply: unknown, station: string, time: number): unknown | null {
  const record = read({ reply }, 'reply', parseObs);
  return record !== null && record.time === time && (!record.stationId || record.stationId === station) && skySaid(record.icon) ? reply : null;
}

/** What the device keeps between visits (2.4, 9): a small store of text by key. The app hands in the browser's own; a test hands in a map. */
export interface Kept {
  get(key: string): string | null;
  set(key: string, value: string): void;
  /** Every key the store holds. Left out with `remove`: the store cannot be tidied, and what is kept stays (`tidyKept`). */
  keys?(): string[];
  /** Takes a key and its text away. */
  remove?(key: string): void;
}

const POINT_FILE = /^points\//;
/**
 * A POINT IS KEPT ONLY WITH A ZONE THIS MACHINE CAN READ. The forecast office names the zone the place's clocks are
 * written in (`timeZone`), and the machine's zone tables throw on a name they do not hold: such a place has no
 * words (tests/source.test.ts, "a name no machine knows"). A POINT is kept 7 days, so the place then had no words
 * for 7 days. MEASURED Dec 18, 2026, 2:40 and 2:42 PM MT, by stand-in (no browser): one POINT that named
 * "Not/AZone" left the device's own place with no value at the visits 20 minutes, 6 hours, 1 day and 6 days on,
 * with the service answering rightly. Such a POINT is now kept in neither store and read from neither: the place
 * has no words at that visit, as before, and the next visit asks the service again. A POINT that names no zone at
 * all is kept as before (the words are then written in a station's zone). UNKNOWN: whether the service ever names
 * such a zone; none was seen.
 */
export function pointZoneReads(reply: unknown): boolean {
  const zone = isObject(reply) && isObject(reply.properties) ? reply.properties.timeZone : null;
  return typeof zone !== 'string' || zone === '' || u.zoneReads(zone);
}
/** POINT and STATIONS are kept on the device for 7 days per place (2.4, 3.1). */
export const POINT_KEPT_MS = 7 * 24 * 3600 * 1000;
/** A list of stations that came whole and empty is kept this long and then asked again (`keptFor` in `liveSet`). */
export const EMPTY_LIST_KEPT_MS = 3600 * 1000;
export const KEPT_REPLY = 'reply:';
/**
 * THE DEVICE'S OWN PLACE HAS ONE KEPT POINT AND ONE KEPT LIST OF STATIONS, UNDER KEYS THAT NAME NO POSITION. Every
 * other reply is kept under its address. The address of the own place's POINT is the device's position to four
 * decimals, and that of its list is its grid cell (about 1.6 miles square): kept that way, each position the app
 * found the device at left keys of its own, a list of where the device had been. Under these two keys the record
 * says which address it is of (`at`), is read only for that address, and is written over when the address changes:
 * the store holds one position and one cell, the last a reply came for. A return to an earlier position asks again.
 */
export const KEPT_OWN_POINT = `${KEPT_REPLY}here:point`;
export const KEPT_OWN_STATIONS = `${KEPT_REPLY}here:stations`;
/**
 * The most the kept replies fill together, in characters, keys and text. RECKONED, a starting number: the 12 saved
 * places and the device's own, each at the largest pair MEASURED on the five recorded places (58,914 characters,
 * Seattle), come to 765,882; and it is 2 MB where a browser counts two bytes to a character, under half of the
 * 5 MiB a browser gives a site's store (STATED by MDN, Storage quotas and eviction criteria; no browser was run).
 */
export const KEPT_REPLIES_MOST = 1_000_000;
/**
 * When a kept reply was written, and whether a row of Search wrote it and no round has read it since: read off the
 * front of its text (`takeKept` writes `{"atMs":...` first, and `"row":true` next for a row); null for any other text.
 */
function keptFront(text: string | null): { atMs: number; row: boolean } | null {
  if (text === null) return null;
  const front = /^\{"atMs":(\d+(?:\.\d+)?),("row":true,)?/.exec(text);
  if (front) return { atMs: Number(front[1]), row: front[2] !== undefined };
  try {
    const held: unknown = JSON.parse(text);
    return isObject(held) && typeof held.atMs === 'number' ? { atMs: held.atMs, row: held.row === true } : null;
  } catch {
    return null;
  }
}
/**
 * THE KEPT REPLIES DO NOT GROW WITHOUT END. Before this the device kept the POINT and STATIONS of every town that
 * was opened or listed in Search and never took one away: a reply older than 7 days was never read again and never
 * removed, and a full store refused the saved places with no word (the place added was gone at the next open).
 * Taken away here, of the keys that begin `reply:` and no other: every reply `takeKept` would not read at this
 * instant (older than 7 days, stamped after now, or not the text it writes), and then, until the rest and `incoming`
 * characters fit in `KEPT_REPLIES_MOST`: first the replies of towns that were only listed in Search, the oldest
 * first, and after them the replies a round has read (a place opened or saved), the oldest first. So listing towns
 * never costs a saved place its kept reply. Nothing that is shown changes: a reply taken away is asked again when
 * its place is next asked. A store with no `keys` or `remove` is left as it is. Gives the count taken.
 */
export function tidyKept(kept: Kept | null | undefined, nowMs: number, incoming = 0): number {
  if (!kept || typeof kept.keys !== 'function' || typeof kept.remove !== 'function') return 0;
  let taken = 0;
  try {
    const held: { key: string; atMs: number; row: boolean; chars: number }[] = [];
    for (const key of kept.keys()) {
      if (!key.startsWith(KEPT_REPLY)) continue;
      const text = kept.get(key);
      const front = keptFront(text);
      if (text === null || front === null || nowMs - front.atMs < 0 || nowMs - front.atMs >= POINT_KEPT_MS) {
        kept.remove(key);
        taken += 1;
      } else held.push({ key, ...front, chars: key.length + text.length });
    }
    held.sort((a, b) => Number(b.row) - Number(a.row) || a.atMs - b.atMs || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
    let sum = held.reduce((all, one) => all + one.chars, 0) + Math.max(0, incoming);
    for (const one of held) {
      if (sum <= KEPT_REPLIES_MOST) break;
      kept.remove(one.key);
      sum -= one.chars;
      taken += 1;
    }
  } catch {
    // A store that cannot be listed or changed is left as it is.
  }
  return taken;
}
export const KEPT_PLACES = 'places';
/** 9.4: the saved places sit under one key with a version number. */
export const KEPT_PLACES_VERSION = 1;

const isLivePlace = (p: unknown): p is LivePlace => isObject(p) && typeof p.id === 'string' && typeof p.name === 'string' && typeof p.state === 'string' && typeof p.latitude === 'number' && typeof p.longitude === 'number';
/** What sits under the one key, whatever its form: the list, and the field of the device's own place. */
function readKept(kept: Kept | null | undefined): { list: unknown[]; here: unknown } {
  try {
    const stored: unknown = JSON.parse(kept?.get(KEPT_PLACES) ?? '[]');
    // The list under its version number (9.4); a bare list is the form written before the number was kept. A later version is not read.
    const list: unknown = isObject(stored) ? (stored.version === KEPT_PLACES_VERSION ? stored.places : null) : stored;
    return { list: Array.isArray(list) ? list : [], here: isObject(stored) && stored.version === KEPT_PLACES_VERSION ? stored.here : null };
  } catch {
    return { list: [], here: null };
  }
}
/**
 * The saved places of the device, in their order; empty when none is kept or the text is not a list. The
 * place at the device's position is not a saved place: it is never in this list.
 */
export function readSavedPlaces(kept: Kept | null | undefined): LivePlace[] {
  return readKept(kept).list.filter(isLivePlace).filter((p) => p.id !== HERE);
}
/**
 * The place at the device's position as last kept, with the zone its forecast office named: it lives in the
 * same key in a field of its own, outside the list, and does not count among the 12. Null when none is kept.
 */
export function readKeptHere(kept: Kept | null | undefined): (LivePlace & { zone?: string | null }) | null {
  const { list, here } = readKept(kept);
  // The form written before the field was kept held it in the list.
  const found = isLivePlace(here) ? here : (list.filter(isLivePlace).find((p) => p.id === HERE) ?? null);
  return found === null ? null : { ...found, id: HERE, isCurrent: true };
}
/** The most places the device keeps (9.4). */
export const SAVED_PLACES_MOST = 12;
/** The saved list with a place added at its end. A place already saved, or a thirteenth, changes nothing. */
export function withSavedPlace(places: readonly LivePlace[], place: LivePlace): LivePlace[] {
  return places.some((p) => p.id === place.id) || places.length >= SAVED_PLACES_MOST ? [...places] : [...places, place];
}
/** The saved list with a place taken out. A place that is not saved changes nothing. */
export function withoutSavedPlace(places: readonly LivePlace[], id: string): LivePlace[] {
  return places.filter((p) => p.id !== id);
}
/** The saved list with a place moved to a position, counted from 0; past the end is the end. A place that is not saved changes nothing. */
export function withSavedPlaceAt(places: readonly LivePlace[], id: string, position: number): LivePlace[] {
  const place = places.find((p) => p.id === id);
  if (!place) return [...places];
  const rest = places.filter((p) => p.id !== id);
  const to = Math.max(0, Math.min(rest.length, Math.trunc(position)));
  return [...rest.slice(0, to), place, ...rest.slice(to)];
}
/**
 * Writes the saved places, in their order, under the one key (9.4), and beside them the place at the device's
 * position. `here` left out: the one kept stays; null: none is kept. A store that refuses the write (private
 * browsing) is left be: the list then lasts for the visit.
 */
export function writeSavedPlaces(kept: Kept, places: readonly LivePlace[], here?: (LivePlace & { zone?: string | null }) | null): void {
  const list = places.filter((p) => p.id !== HERE && p.saved !== false).slice(0, SAVED_PLACES_MOST).map(({ id, name, state, latitude, longitude, isCurrent }) => ({ id, name, state, latitude, longitude, ...(isCurrent ? { isCurrent } : {}) }));
  const own = here === undefined ? (places.find((p) => p.id === HERE) ?? readKeptHere(kept)) : here;
  // A zone this machine cannot read is not written beside the place (`pointZoneReads`).
  const ownZone = own === null ? null : ((own as { zone?: string | null }).zone ?? null);
  const ownKept = own === null ? null : { id: HERE, name: own.name, state: own.state, latitude: own.latitude, longitude: own.longitude, ...(ownZone && u.zoneReads(ownZone) ? { zone: ownZone } : {}) };
  try {
    kept.set(KEPT_PLACES, JSON.stringify({ version: KEPT_PLACES_VERSION, places: list, ...(ownKept === null ? {} : { here: ownKept }) }));
  } catch {
    // Refused: nothing is kept.
  }
}

/** How many places beside the place in view are asked at one time (12.2: "other places two at a time"). */
export const PLACES_AT_ONCE = 2;

/** A malformed 200 response isn't a successful refresh. Check each product
 * independently, including the identity of the station and forecast grid. */
function usableProduct(file: string, reply: unknown, nowMs?: number, address?: string): boolean {
  if (!isObject(reply) || isAuthored(reply)) return false;
  try {
    if (POINT_FILE.test(file)) {
      const p = parsePoint(reply);
      if (!pointZoneReads(reply) || !/^[A-Z0-9]{3,4}$/i.test(p.office) || !Number.isInteger(p.gridX) || !Number.isInteger(p.gridY)) return false;
      if (p.latitude !== null && p.longitude !== null && address && pointAddress(p.latitude, p.longitude) !== address) return false;
      const base = `${NWS}/gridpoints/${p.office}/${p.gridX},${p.gridY}`;
      return Object.entries(addressesNamed(reply) ?? {}).every(([kind, url]) => {
        const suffix = { hourly: '/forecast/hourly', forecast: '/forecast', stations: '/stations', grid: '' }[kind];
        return url.split('?')[0].replace(/\/$/, '') === base + suffix;
      });
    }
    if (file.startsWith('stations/')) return parseStations(reply).length > 0;
    if (file.startsWith('hourly/') || file.startsWith('forecast/') || file.startsWith('grid/')) {
      const data = file.startsWith('grid/') ? parseGrid(reply) : parseForecast(reply);
      if (nowMs !== undefined && data.updateTime !== null && (nowMs - data.updateTime > DEVICE_FORECAST_OLD_MS || data.updateTime > nowMs + FUTURE_MS)) return false;
      // A gap beyond the entire hourly view must not displace locally held hours.
      // An in-progress period is still useful for Now, even if no later hours arrived.
      return !('periods' in data) || data.periods.some(p => nowMs === undefined ||
        (p.end > nowMs && (!file.startsWith('hourly/') || p.start < nowMs + FORECAST_HORIZON_MS)));
    }
    const station = STATION_FILE.exec(file);
    if (station) {
      const records = station[1] === 'obs' ? [parseObs(reply)] : parseObsList(reply);
      return records.some(o => (!o.stationId || o.stationId === station[2]) &&
        (nowMs === undefined || (o.time <= nowMs + FUTURE_MS && nowMs - o.time < DEVICE_REPLY_OLD_MS)));
    }
    return true;
  } catch {
    return false;
  }
}

export interface LiveOptions {
  /** Validate each visitor product before it can replace a usable reply. */
  visitor?: boolean;
  /** Called with the set so far each time a reply lands, so a value shows when its reply arrives and not after the whole round. */
  onReply?: (set: RawSet) => void;
  onFailure?: (file: string) => void;
  /** Called when a file's call has ended for this round, every try of it made (`RETRY_WAITS_MS`): a failure told before this is one the round still tries again. */
  onSettled?: (file: string) => void;
  /**
   * Told `true` when a place's station calls begin and `false` when its sky is settled too (`skyAsk`: the record
   * asked by its own time has answered, or is given up, or none was to be asked). Between the two the place's
   * readings wait as they wait for the stations themselves (D55): the sky is not shown from the next station down
   * and changed a moment later. Always told in pairs.
   */
  onSky?: (placeId: string, out: boolean) => void;
  /**
   * The sky is waited for until this ends, and no longer: the end of the hold of the readings (`STATION_HOLD_MS`),
   * where the round shows its replies as they land. A record that lands after it is kept for the next round and
   * does not change a sky the page already shows. Left out: `SKY_WAIT_MS` from the asking.
   */
  skyBy?: Promise<unknown>;
  /** True: STORMS and the aurora grid are read from the data repo (6.6). */
  dataRepo?: boolean;
  /** The id of the place in view: it is asked first and alone, the others after it (`PLACES_AT_ONCE`). Left out, or the id of no place asked: the first of the list. */
  first?: string;
  /** True for an address whose host is left alone (the ceiling): it is not tried again. */
  leftAlone?: (address: string) => boolean;
  /** Ends when the connection is seen to return: a wait between two tries of a call ends with it (`courteous`). */
  back?: () => Promise<void>;
  /** The device's store and the instant: POINT and STATIONS of a place are then asked once in 7 days. */
  kept?: Kept | null;
  nowMs?: number;
  /**
   * The readings the windows asked earlier gave, by station (`past3Window`): the caller's, for the visit. A round asks a
   * window only where these and the station's list hold nothing 3 hours back. Left out: every round asks its own.
   */
  windows?: Map<string, Past3Reading[]>;
  /** False: the ceiling has no call left for the address. A window is never the call that meets the ceiling. */
  room?: (address: string) => boolean;
  /**
   * What the records asked by their own time gave earlier (`skyAsk`), by address: the caller's, for the visit. The
   * record itself where it said the sky, null where it did not; a record is so asked once a visit. Left out: every
   * round asks its own.
   */
  skies?: Map<string, unknown | null>;
  /**
   * A row of Search (3.10: "as condition now and temperature now"): POINT, STATIONS, then the newest reading of
   * each station of the ladder in turn until one holds a temperature and an icon. No warnings; the hours only when
   * no station of the ladder holds both (the condition now is then the hour's, 3.4).
   */
  readingsAlone?: boolean;
}

/** The manifest of a Live set: its places in order; a place held for the view alone, not saved, says so. */
export const liveManifest = (places: readonly LivePlace[]): { places: unknown[] } => ({
  places: places.map(({ id, name, state, latitude, longitude, saved }) => ({ id, name, state, latitude, longitude, ...(saved === false ? { saved } : {}) })),
});
/**
 * A set's manifest with the saved places of the visit, in their order: Showcase mode and a recorded day keep
 * the list of the visit alone (9.4). The places the set holds beside them follow, as they stood.
 */
export function withVisitSaved(manifest: unknown, saved: readonly string[]): unknown {
  if (!isObject(manifest)) return manifest;
  const listed: unknown[] = Array.isArray(manifest.places) ? manifest.places : Array.isArray(manifest.savedPlaces) ? manifest.savedPlaces : [];
  const idOf = (entry: unknown): string | null => (isObject(entry) ? textOf(entry.id) : textOf(entry));
  const first = saved.map((id) => listed.find((entry) => idOf(entry) === id)).filter((entry) => entry !== undefined);
  return { ...manifest, savedPlaces: [...saved], places: [...first, ...listed.filter((entry) => !saved.includes(idOf(entry) ?? ''))] };
}

/** Live mode: makes the calls of section 2 and gives the replies as a set, by the same paths a folder has. */
export async function liveSet(places: readonly LivePlace[], readJson: ReadJson, wait: Wait, options: LiveOptions = {}): Promise<RawSet> {
  // A PLACE ONE OF WHOSE CALLS HAS FAILED GIVES UP ITS TURN (`turn`, below). Which address failed its first try in this
  // round, which places wait on it, and how each place's turn is ended.
  const failedFirst = new Set<string>();
  const watching = new Map<string, Set<string>>();
  const notified = new Set<string>();
  function reportFailure(file: string) {
    if (notified.has(file)) return;
    notified.add(file);
    options.onFailure?.(file);
  }
  const waitingOn = new Map<string, Set<string>>();
  const gaveUp = new Map<string, () => void>();
  const tried: ReadJson = async (address) => {
    const reply = await readJson(address).catch(() => null);
    if (reply === null && !failedFirst.has(address)) {
    failedFirst.add(address);
    for (const file of watching.get(address) ?? []) reportFailure(file);
      waitingOn.get(address)?.forEach((id) => gaveUp.get(id)?.());
    }
    return reply;
  };
  /** Says that the place `by` waits on the address: when its first try fails, or has failed, the place gives up its turn. */
  const watch = (address: string, by: string): void => {
    if (failedFirst.has(address)) return void gaveUp.get(by)?.();
    const set = waitingOn.get(address) ?? new Set<string>();
    set.add(by);
    waitingOn.set(address, set);
  };
  const polite = courteous(tried, wait, options.leftAlone, options.back);
  // AN ADDRESS IS ASKED ONCE A ROUND. Places that share an address (the own place and a town at the device's very
  // position, two towns under one station) were served by one call while every place was asked at one time
  // (`courteous`). Asked one after another (`PLACES_AT_ONCE`) they are served by the first one's answer, also where
  // that answer is a failed call: the next round asks again. A row of Search asks as before.
  const answers = new Map<string, Promise<unknown | null>>();
  const ask: ReadJson = options.readingsAlone
    ? polite
    : (address) => {
        const held = answers.get(address);
        if (held) return held;
        const call = polite(address);
        answers.set(address, call);
        return call;
      };
  const files: Record<string, unknown> = {};
  const set: RawSet = { manifest: liveManifest(places), files };
  // A round begins by taking away the kept replies that are too old to be read (`tidyKept`). A row of Search does not: it tidies when it keeps.
  if (!options.readingsAlone && options.kept && typeof options.nowMs === 'number') tidyKept(options.kept, options.nowMs);
  /** The places whose round still takes the window's reply (`past3Window`): one that lands later is left out. */
  const open = new Set<string>();
  /** Puts a window's readings behind a station's list, each time once. True when the list grew. */
  const withWindow = (station: string, more: readonly Past3Reading[]): boolean => {
    const file = path.obsList(station);
    const list = files[file];
    if (more.length === 0 || !isObject(list) || !Array.isArray(list.features)) return false;
    const there = new Set((read(files, file, parseObsList) ?? []).map((o) => o.time));
    const fresh = more.filter((feature) => !there.has(Date.parse(feature.properties.timestamp)));
    if (fresh.length > 0) files[file] = { ...list, features: [...(list.features as unknown[]), ...fresh] };
    return fresh.length > 0;
  };
  const take = async (file: string, address: string, by?: string): Promise<void> => {
    if (by !== undefined) watch(address, by);
    let listeners = watching.get(address);
    if (!listeners) watching.set(address, listeners = new Set());
    listeners.add(file);
    if (failedFirst.has(address)) reportFailure(file);
    const reply = await ask(address);
    files[file] = options.visitor && !usableProduct(file, reply, options.nowMs, address) ? null : reply;
    if (files[file] == null) reportFailure(file);
    options.onSettled?.(file);
    options.onReply?.(set);
  };
  /**
   * How long a reply may be kept and read again: 7 days for a POINT that reads as one and for a list of stations
   * that holds a station; `EMPTY_LIST_KEPT_MS` for a list of the known shape that holds none; 0, never kept, for
   * anything else (no reply, a POINT or a list that does not read as one, a list whose entries name no station).
   * AN EMPTY LIST IS KEPT ONE HOUR, NEVER 7 DAYS. MEASURED Dec 17, 2026, 3:49:45 PM MT: the weather service answered
   * Anchorage's list with 200 and no station (its own held copy, good for a day). Kept as it came, the device would
   * have shown Anchorage with no station for 7 days, six of them after the service had its list again. Asked again
   * with every round it would be 12 calls an hour for nothing while the list stays empty. One hour: one call an
   * hour, and the readings stand within the hour of the app being answered with a whole list. RECKONED: a browser
   * may answer the hourly call from its own held copy for as long as the service's header allows (that reply said
   * a day), so in a browser the wait can be longer than the hour; the app sends no header to ask past it.
   */
  const keptFor = (file: string, reply: unknown): number => {
    if (reply === null || reply === undefined) return 0;
    const holder = { [file]: reply };
    if (/^stations\//.test(file)) {
      const list = read(holder, file, parseStations);
      if (list === null) return 0;
      if (list.length > 0) return POINT_KEPT_MS;
      return isObject(reply) && Array.isArray(reply.features) && reply.features.length === 0 ? EMPTY_LIST_KEPT_MS : 0;
    }
    // A POINT whose zone this machine cannot read is never kept: the next visit asks again (`pointZoneReads`).
    if (/^points\//.test(file)) return read(holder, file, parsePoint) !== null && pointZoneReads(reply) ? POINT_KEPT_MS : 0;
    return POINT_KEPT_MS;
  };
  /** A reply the device keeps (`keptFor`): asked only when none is kept or the kept one is older than its kind may be. */
  const takeKept = async (file: string, address: string, own: string | null = null, by?: string): Promise<void> => {
  // A station list or points reply can identify a GPS fix even without
  // storing its coordinates directly. Keep device lookups in memory only.
  const kept = own == null ? options.kept ?? null : null;
    const now = options.nowMs ?? null;
    // The own place's: a key that names no position, and a record that says which address it is of (`KEPT_OWN_POINT`).
    const key = own ?? KEPT_REPLY + address;
    const of = own !== null ? { at: address } : {};
    if (kept !== null && now !== null) {
      try {
        const held: unknown = JSON.parse(kept.get(key) ?? 'null');
        // A kept reply past the time its kind may be kept (an empty list of stations after an hour, whenever it was written) is asked again.
        if (isObject(held) && typeof held.atMs === 'number' && (own === null || held.at === address) && now - held.atMs >= 0 && now - held.atMs < keptFor(file, held.reply) && (!options.visitor || usableProduct(file, held.reply, now, address))) {
          files[file] = held.reply;
          // A reply a row of Search wrote, read now by a round: its place was opened, and it is kept as a place's from here on (`tidyKept`).
          if (held.row === true && !options.readingsAlone) {
            try {
              kept.set(key, JSON.stringify({ atMs: held.atMs, ...of, reply: held.reply }));
            } catch {
              // Refused: it stays a row's, and is read all the same.
            }
          }
          options.onReply?.(set);
          return;
        }
      } catch {
        // Text that does not read as a kept reply is asked again.
      }
    }
    await take(file, address, by);
    if (kept !== null && now !== null && keptFor(file, files[file]) > 0) {
      try {
        const text = JSON.stringify(options.readingsAlone ? { atMs: now, row: true, ...of, reply: files[file] } : { atMs: now, ...of, reply: files[file] });
        // Room is made first (`tidyKept`): the replies never fill the store, so the saved places always have theirs.
        tidyKept(kept, now, key.length + text.length);
        kept.set(key, text);
      } catch {
        // A full store keeps nothing; the reply is asked again next time.
      }
    }
  };
  if (options.readingsAlone) {
    const holds = (reply: unknown): boolean => isObject(reply) && isObject(reply.properties) && isObject(reply.properties.temperature) && typeof reply.properties.temperature.value === 'number' && skySaid(reply.properties.icon);
    await Promise.all(
      places.map(async (place) => {
        await takeKept(path.point(place.id), pointAddress(place.latitude, place.longitude), place.id === HERE ? KEPT_OWN_POINT : null);
        const point = read(files, path.point(place.id), parsePoint);
        if (point === null) return;
        await takeKept(path.stations(place.id), point.stationsUrl ?? `${NWS}/gridpoints/${point.office}/${point.gridX},${point.gridY}/stations`, place.id === HERE ? KEPT_OWN_STATIONS : null);
        // The values walk the ladder for each thing on its own (3.2), so the sky may be said by one station and the
        // temperature by another: the walk ends at the first station that says both, and the sky counts from any.
        // THE ROW WALKS IN THE ORDER NOW WALKS (row 607; values.ts, `ladderOrder`). A row asks no forecast, so it has no
        // height for its place, and Search read "44°, Sunny" for Honokaa (Bradshaw, 6,138 ft) beside a Now of 69°,
        // Cloudy. Where the four's own heights lie more than the width apart the hours are asked first (the one call
        // more the row without a sky already had; never two), for the height they carry. MEASURED on 130 places,
        // Dec 13, 2026: 9 have such a four, and the 2 whose first station changes are among them.
        const listed = (read(files, path.stations(place.id), parseStations) ?? []).slice(0, LADDER_STATIONS);
        const heights = listed.flatMap((station) => (station.elevation !== null && station.elevation.unit === 'wmoUnit:m' ? [station.elevation.value] : []));
        const apart = heights.length > 1 && Math.max(...heights) - Math.min(...heights) > LADDER_HEIGHT_FT * 0.3048;
        const askHours = (): Promise<void> => take(path.hourly(place.id), point.hourlyUrl ?? `${NWS}/gridpoints/${point.office}/${point.gridX},${point.gridY}/forecast/hourly`);
        if (apart) await askHours();
        const placeM = apart ? (read(files, path.hourly(place.id), parseHourly)?.elevationM ?? null) : null;
        let sky = false;
        for (const station of ladderOrder(listed, placeM)) {
          await take(path.obs(station.id), obsAddress(station.id));
          const reply = files[path.obs(station.id)];
          sky = sky || (isObject(reply) && isObject(reply.properties) && skySaid(reply.properties.icon));
          if (holds(reply)) break;
        }
        // NO STATION OF THE LADDER SAYS THE SKY: the condition now is then the hour's own (3.4, as on Now), so the hours
        // are asked for this row, and for no other. MEASURED Dec 12, 2026 in 35 newest records of 14 stations: 7 hold a
        // temperature and no icon, and 2 an icon in a code no icon is drawn for. A first form: one call more for such a row.
        if (!sky && !apart) await askHours();
      }),
    );
    return set;
  }
  /** The waits on a place's window (`past3Window`): each runs beside the places asked after it, and the round ends when all have. */
  const tails: Promise<void>[] = [];
  /** One place's calls: its POINT, then its stations with their records beside its hours, its week and its grid. */
  const askPlace = async (place: LivePlace): Promise<void> => {
    await takeKept(path.point(place.id), pointAddress(place.latitude, place.longitude), place.id === HERE ? KEPT_OWN_POINT : null, place.id);
    const point = read(files, path.point(place.id), parsePoint);
    if (point === null) return;
    const grid = `${NWS}/gridpoints/${point.office}/${point.gridX},${point.gridY}`;
    // The stations and their records do not wait on the forecast: a failing forecast call holds back nothing but itself.
    const readings = (async (): Promise<{ landed: Promise<void> } | null> => {
      await takeKept(path.stations(place.id), point.stationsUrl ?? `${grid}/stations`, place.id === HERE ? KEPT_OWN_STATIONS : null, place.id);
      const ladder = askedStations(read(files, path.stations(place.id), parseStations));
      options.onSky?.(place.id, true);
      try {
        await Promise.all(ladder.flatMap((station) => [take(path.obs(station.id), obsAddress(station.id), place.id), take(path.obsList(station.id), obsListAddress(station.id), place.id)]));
        // THE FIRST STATION'S NEWEST RECORD, ASKED BY ITS OWN TIME WHERE IT SAYS NO SKY (`skyAsk`): one call more, tried
        // once, never the call that meets the ceiling, and waited for no longer than the readings are held (the place's hours,
        // week and grid are asked beside this, so the round is seldom the longer for it). The record that says the
        // sky stands in for the station's newest: it is the same record, whole. The order is the list's own, with the
        // place's height where the hours are in already (values.ts, `ladderOrder`).
        const placeM = read(files, path.hourly(place.id), parseHourly)?.elevationM ?? null;
        const sky = skyAsk(ladderOrder(ladder.slice(0, LADDER_STATIONS), placeM), files, options.nowMs ?? null);
        if (sky !== null) {
          const skies = options.skies ?? null;
          let record: unknown | null | undefined = skies?.get(sky.address);
          if (record === undefined && !options.leftAlone?.(sky.address) && options.room?.(sky.address) !== false) {
            const asked = readJson(sky.address).catch(() => null).then((reply) => {
              const given = skyRecord(reply, sky.station, sky.time);
              skies?.set(sky.address, given);
              return given;
            });
            record = await Promise.race([asked, (options.skyBy ?? wait(SKY_WAIT_MS)).then(() => undefined)]);
          }
          if (record != null) files[path.obs(sky.station)] = record;
        }
      } finally {
        options.onSky?.(place.id, false);
      }
      // The readings that waited on the sky show now, with the fuller record or without.
      options.onReply?.(set);
      // Row 500: one call more, for the station shown alone, and only where its list holds nothing 3 hours back. It is
      // tried once and never again in the round; no reply, an empty window or a late one leaves the list as it came.
      // What a window asked earlier in the visit gave is put with the list first: a station's window is then asked
      // about once an hour, not once a round.
      const windows = options.windows ?? null;
      if (ladder.filter((station) => withWindow(station.id, windows?.get(station.id) ?? [])).length > 0) options.onReply?.(set);
      const window = past3Window(ladder, files, options.nowMs ?? null);
      if (window === null || options.leftAlone?.(window.address) || options.room?.(window.address) === false) return null;
      const landed = readJson(window.address)
        .catch(() => null)
        .then((reply) => {
          const more = past3Readings(reply);
          if (more.length === 0) return;
          windows?.set(window.station, more);
          if (open.has(place.id) && withWindow(window.station, more)) options.onReply?.(set);
        });
      return { landed };
    })();
    open.add(place.id);
    const [window] = await Promise.all([readings, take(path.hourly(place.id), point.hourlyUrl ?? `${grid}/forecast/hourly`, place.id), take(path.forecast(place.id), point.forecastUrl ?? `${grid}/forecast`, place.id), take(path.grid(place.id), point.gridUrl ?? grid, place.id)]);
    tails.push(
      (async (): Promise<void> => {
        if (window) await Promise.race([window.landed, wait(PAST3_WAIT_MS)]);
        open.delete(place.id);
      })(),
    );
  };
  // CALLS ARE SPREAD (12.2: "the place in view first, then other places two at a time"). Before this every place was
  // asked at once. MEASURED Dec 18, 2026, 2:12 PM MT, by stand-in: 5 places, 67 calls, 43 out at once, and the place
  // in view's last call was call 10, after the POINT of every other place. The place in view (`first`; the first of
  // the list where none is named) is asked alone, to its last call; then the others in the list's order, never more
  // than `PLACES_AT_ONCE` of them at a time. The warnings and the data repo's two files are asked at the start, as
  // before. No call is made that was not made before, and an address two places share is asked once (`answers`).
  // A PLACE ONE OF WHOSE CALLS HAS FAILED GIVES UP ITS TURN. DECIDED BY DATA, Dec 18, 2026; the spec does not say it.
  // A failed call is tried again after 5 and after 30 seconds, and while a place did nothing but wait for those the
  // places after it waited too. MEASURED that day, 4:54 PM MT, by stand-in on a clock of its own, 5 places, every
  // call failing 0.3 seconds after it was made: the round was whole after 35.9 seconds when all were asked at once
  // and after 107.7 seconds when they were spread; with no call answering inside its 10 seconds, 65 and 195 seconds.
  // A first visit says nothing but that it is loading until its round is whole. So: at the first failed try of a call
  // a place waits on, that place's turn ends. It goes on by itself, its later tries too, and the next place begins.
  // Of the places no call of which has failed the place in view is still asked alone, and the others two at a time.
  const runs: Promise<void>[] = [];
  const turn = (place: LivePlace): Promise<void> => {
    const given = new Promise<void>((resolve) => gaveUp.set(place.id, resolve));
    const run = askPlace(place);
    runs.push(run);
    return Promise.race([run, given]);
  };
  const spread = async (): Promise<void> => {
    const first = places.find((place) => place.id === options.first) ?? places[0];
    if (first === undefined) return;
    await turn(first);
    const rest = places.filter((place) => place !== first);
    let next = 0;
    const lane = async (): Promise<void> => {
      while (next < rest.length) {
        const place = rest[next];
        next += 1;
        if (place !== undefined) await turn(place);
      }
    };
    await Promise.all(Array.from({ length: PLACES_AT_ONCE }, () => lane()));
    await Promise.all(runs);
    await Promise.all(tails);
  };
  // Visitor warning and regional products have their own refresh lifetimes.
  // Only the selected point's products belong to this promise.
  if (options.visitor) {
    await spread();
    return set;
  }
  await Promise.all([
    take(path.alerts, ALERTS_ADDRESS),
    ...(options.dataRepo ? [take(path.aurora, `${DATA_REPO}sky/aurora.json`), take(path.storms, `${DATA_REPO}storms/index.json`)] : []),
    spread(),
  ]);
  return set;
}

/**
 * THE REPLY OF THE ROUND BEFORE STANDS IN FOR A CALL THAT FAILED (12.2: "The newest good reply for each address is
 * kept ... It is shown only under the limits of 12.1"). FOUND by FRAME, Dec 12, 2026: a later round of Live in which
 * api.weather.gov alone failed (the data repo answered, so the round was not `offline`) put its empty replies in
 * the place of the set on screen, and the temperature, the hours and the week a visitor was reading went out.
 * A place's readings and its forecast are taken from the round before when this round has no reply for the same
 * file: its call failed, or it was never made because the place's POINT or STATIONS call failed first (those two
 * are taken too: they say where the place's grid and stations are, and are kept 7 days on the device in any case).
 * The limits stay where they were: a reading walks the ladder by its own time (3.2: fresh under 90 minutes, then
 * `stale` with its time, gone at 12 hours) and a forecast is dropped at 24 hours by its `updateTime` (values.ts,
 * `FORECAST_OLD_MS`). Never the warnings: a failed ALERTS call shows no storm (8.6). Not the data repo's files,
 * which keep their own (6.5). A first form: held for the visit, not on the device. Gives the files taken.
 */
const HELD_OVER = /^(points|stations|obs|obslist|hourly|forecast|grid)\//;
/**
 * THE ADDRESS A PLACE'S FILE IS OF. 12.2 keeps "the newest good reply for each address", and a place's files are named
 * by the place's id. A town's id is one address for good. The device's own place is one id wherever the device
 * stands: after a move its POINT names another grid cell and another list of stations, and the files of the position
 * before are replies of other addresses. MEASURED Dec 18, 2026, 4:08 AM MT (a visit near Seattle, then one 20 minutes
 * on at Denver in which some calls failed): with the forecast's calls failing the page read Denver, Colorado over
 * Seattle's hours and week; with the list's call failing it read Denver over 48° from Seattle's station. So a file
 * stands in for a failed call (`withHeldReplies`), and is read off the device (`deviceSeed`), only as a reply of the
 * address the place's POINT names now. A round with no POINT for the place names nothing: the place of the round
 * before then stands whole, its name and its numbers together.
 */
const PLACE_FILE = /^(stations|hourly|forecast|grid)\/(.+)\.json$/;
type PlaceFileKind = 'stations' | 'hourly' | 'forecast' | 'grid';
/** The addresses `liveSet` asks for a place whose POINT is this reply; null for a reply that is no POINT. */
function addressesNamed(point: unknown): Record<PlaceFileKind, string> | null {
  if (point === null || point === undefined) return null;
  try {
    const named = parsePoint(point);
    const grid = `${NWS}/gridpoints/${named.office}/${named.gridX},${named.gridY}`;
    return { stations: named.stationsUrl ?? `${grid}/stations`, hourly: named.hourlyUrl ?? `${grid}/forecast/hourly`, forecast: named.forecastUrl ?? `${grid}/forecast`, grid: named.gridUrl ?? grid };
  } catch {
    return null;
  }
}
/** The address a file of a set is a reply of: a POINT's by its place's position, a place's other four by its POINT. Null for any other file. */
function addressOfFile(set: RawSet, file: string): string | null {
  const point = /^points\/(.+)\.json$/.exec(file);
  if (point !== null) {
    const places = isObject(set.manifest) && Array.isArray(set.manifest.places) ? set.manifest.places : [];
    const place = places.find((entry) => isObject(entry) && entry.id === point[1]);
    return isObject(place) && typeof place.latitude === 'number' && typeof place.longitude === 'number' ? pointAddress(place.latitude, place.longitude) : null;
  }
  const of = PLACE_FILE.exec(file);
  return of === null ? null : (addressesNamed(set.files[path.point(of[2]!)])?.[of[1] as PlaceFileKind] ?? null);
}
export function withHeldReplies(fresh: RawSet, before: RawSet | null | undefined): string[] {
  const taken: string[] = [];
  if (!before) return taken;
  for (const [file, held] of Object.entries(before.files)) {
    if (!HELD_OVER.test(file) || held === null || held === undefined) continue;
    if (fresh.files[file] !== null && fresh.files[file] !== undefined) continue;
    // A place whose POINT names another address for this file now: the reply before is not of it (`PLACE_FILE`).
    const [now, then] = [addressOfFile(fresh, file), addressOfFile(before, file)];
    if (PLACE_FILE.test(file) && now !== null && then !== null && now !== then) continue;
    fresh.files[file] = held;
    taken.push(file);
    // A place whose POINT of the round before stands in stands where it stood then: its sun and its moon are of the
    // place its name and its weather are of. MEASURED Dec 18, 2026, 9:45 AM MT: at Denver, the launch's POINT answering
    // and the round's failing, the page read Seattle, Washington, Seattle's weather and clock, and the sun of Denver's
    // position (up at 6:06 AM where Seattle's rose at 7:42). A town's position is the same in both rounds.
    const point = /^points\/(.+)\.json$/.exec(file);
    if (point !== null) {
      const placeOf = (set: RawSet): unknown => (isObject(set.manifest) && Array.isArray(set.manifest.places) ? set.manifest.places.find((entry) => isObject(entry) && entry.id === point[1]) : undefined);
      const [here, there] = [placeOf(fresh), placeOf(before)];
      if (isObject(here) && isObject(there) && typeof there.latitude === 'number' && typeof there.longitude === 'number') {
        here.latitude = there.latitude;
        here.longitude = there.longitude;
      }
    }
  }
  return taken;
}

/**
 * D1015 (f): one reading per load. SEEN on a Live page of San Juan, Dec 13, 2026, 2:38 AM MT: Pressure read "30.06 in"
 * and, moments later on the same page, "30.02 in, Updated 3:58 AM". MEASURED at the weather service that night: the
 * records of a station's list came and went between calls (a record with a pressure in one reply was not in the next,
 * or stood there empty). A reading walks the ladder over the records the round holds (values.ts), so it changed with
 * them. Here a record a round before held stays in the station's list while it is under 12 hours old (the age at which
 * a reading is no longer given): the reply that lacks it gets it back, and a record that came back without a pressure
 * keeps the one it had. So while the page stands a reading changes only for a newer observation, or because the ladder
 * finds a fresh one at a nearer station (3.2). The limits of 3.2 stay as they were. Gives how many records were put back.
 */
const LIST_FILE = /^obslist\//;
export function withRecordsSeen(fresh: RawSet, before: RawSet | null | undefined, instantMs: number): number {
  let back = 0;
  if (!before) return back;
  const featuresOf = (reply: unknown): Record<string, unknown>[] | null => {
    const list = typeof reply === 'object' && reply !== null ? (reply as { features?: unknown }).features : null;
    return Array.isArray(list) ? (list.filter((f) => typeof f === 'object' && f !== null) as Record<string, unknown>[]) : null;
  };
  const stampOf = (feature: Record<string, unknown>): string | null => {
    const p = feature.properties;
    const stamp = typeof p === 'object' && p !== null ? (p as { timestamp?: unknown }).timestamp : null;
    return typeof stamp === 'string' ? stamp : null;
  };
  const pressureOf = (feature: Record<string, unknown>): boolean => {
    const p = (feature.properties ?? {}) as Record<string, { value?: unknown } | null | undefined>;
    return typeof p.barometricPressure?.value === 'number' || typeof p.seaLevelPressure?.value === 'number';
  };
  for (const [file, held] of Object.entries(before.files)) {
    if (!LIST_FILE.test(file)) continue;
    const now = featuresOf(fresh.files[file]);
    const then = featuresOf(held);
    if (now === null || then === null) continue;
    const at = new Map(now.map((feature, k) => [stampOf(feature), k] as const));
    const merged = [...now];
    let changed = 0;
    for (const feature of then) {
      const stamp = stampOf(feature);
      const time = stamp === null ? Number.NaN : Date.parse(stamp);
      if (stamp === null || Number.isNaN(time) || instantMs - time >= DEVICE_REPLY_OLD_MS) continue;
      const k = at.get(stamp);
      if (k === undefined) merged.push(feature);
      else if (pressureOf(feature) && !pressureOf(merged[k]!)) merged[k] = feature;
      else continue;
      changed += 1;
    }
    if (changed === 0) continue;
    fresh.files[file] = { ...(fresh.files[file] as object), features: merged };
    back += changed;
  }
  return back;
}

/**
 * A READING THAT A STATION HAS GIVEN STAYS WITH THAT STATION WHILE THE PAGE STANDS (row 564, D1090: one replacement by
 * the nearer station in a load, never a second change). MEASURED Dec 13, 2026, 5:54 AM MT: Honolulu's nearest station
 * sent a newest record with no temperature and no wind an hour after one that had both, and 50 of San Juan's last 60
 * records had neither. The ladder reads a station's LATEST record alone (3.2), so a later round whose LATEST came back
 * emptier let the reading fall to a station further off, and the next full record took it back. Here the LATEST
 * records of the rounds before are kept beside the new one, each while it is under 90 minutes old (the ladder's own
 * limit for a fresh reading), and the ladder looks at them after the newest: a value changes for a newer value of the
 * same station, for a nearer station, or when its record is 90 minutes old. A first round has none of these, so a
 * page just opened reads the ladder as it is written. Held for the visit, not on the device. Gives the records kept.
 */
const LATEST_FILE = /^obs\/(.+)\.json$/;
export function withLatestSeen(fresh: RawSet, before: RawSet | null | undefined, instantMs: number): number {
  let kept = 0;
  if (!before) return kept;
  const timeOf = (record: unknown): number => {
    const p = typeof record === 'object' && record !== null ? (record as { properties?: { timestamp?: unknown } }).properties : null;
    return typeof p?.timestamp === 'string' ? Date.parse(p.timestamp) : Number.NaN;
  };
  for (const [file, held] of Object.entries(before.files)) {
    const station = LATEST_FILE.exec(file)?.[1];
    if (station === undefined) continue;
    const seenBefore = (before.files[path.obsSeen(station)] as { features?: unknown[] } | null | undefined)?.features ?? [];
    const marks = new Set([JSON.stringify(fresh.files[file] ?? null)]);
    const seen: unknown[] = [];
    for (const record of [held, ...seenBefore]) {
      const time = timeOf(record);
      const mark = JSON.stringify(record ?? null);
      if (Number.isNaN(time) || instantMs - time >= FRESH_MS || marks.has(mark)) continue;
      marks.add(mark);
      seen.push(record);
    }
    if (seen.length === 0) continue;
    fresh.files[path.obsSeen(station)] = { features: seen };
    kept += seen.length;
  }
  return kept;
}

// ---- The replies the device keeps between visits (12.2) ----

/** A reply as the device keeps it: the instant it was fetched, and the reply. */
export interface DeviceReply {
  atMs: number;
  /** The address the reply is of, for a place's POINT and the four files its POINT names (`PLACE_FILE`). A reply kept before this was written has none. */
  of?: string;
  /** Written by a store that keeps a forecast a day (`keptADay`): the file is then held 24 hours, not 12. Read only on a file of `DAY_FILE`. */
  day?: true;
  reply: unknown;
}
/**
 * The device's store of replies, by the file's path in a set. It answers later, not at once (the browser's is
 * IndexedDB: a place's replies are over the room `Kept` has). Any of the three may fail; nothing is kept then.
 */
export interface ReplyStore {
  all(): Promise<Record<string, DeviceReply>>;
  put(replies: Record<string, DeviceReply>): Promise<void>;
  drop(files: readonly string[]): Promise<void>;
}
/** A kept reply this old is not shown and is dropped: the age at which a reading is no longer given (3.2, 12.1). */
export const DEVICE_REPLY_OLD_MS = 12 * 3600000;
/**
 * In a store that keeps a forecast a day (`keptADay`), a kept reply that is no station's record (the POINT, the list
 * of stations, the hours, the week, the grid) is shown and held this long: 12.1, "Readings over 12 hours old and
 * forecast replies over 24 hours old (by `updateTime`) are not given at all". The values end each forecast by its
 * own `updateTime` as before (values.ts, `FORECAST_OLD_MS`); this is only how long the device holds the file.
 */
export const DEVICE_FORECAST_OLD_MS = 24 * 3600000;
/** The kept files a day's keeping reaches: never a station's record (`obs`, `obslist`), which ends at 12 hours in every store. */
const DAY_FILE = /^(points|stations|hourly|forecast|grid)\//;
/**
 * A STORE THAT KEEPS A FORECAST A DAY. MEASURED Dec 18, 2026, 10:53 AM MT: every kept file was dropped at 12 hours,
 * so a page opened with no connection 13 hours after the last visit read nothing, where a page left open through the
 * same 13 hours read the place by name and the hours of the forecast it held (69 values, where the visit read 117; 12:55 PM).
 * The store given here marks what it is given of `DAY_FILE`, and `deviceSeed` reads a marked file to 24 hours. A
 * store not passed through here keeps every kind 12 hours, as before; so does a file kept before this was written.
 * Null for no store.
 */
export function keptADay(store: ReplyStore | null | undefined): ReplyStore | null {
  if (!store) return null;
  return {
    all: () => store.all(),
    drop: (files) => store.drop(files),
    put: (replies) => store.put(Object.fromEntries(Object.entries(replies).map(([file, entry]) => [file, DAY_FILE.test(file) ? { ...entry, day: true as const } : entry]))),
  };
}
/** An unchanged reply is written again this often, so that its kept instant does not grow old in a page left open. */
export const DEVICE_REWRITE_MS = 3 * 3600000;

/**
 * THE WEATHER OF THE LAST VISIT, UNTIL THIS ONE ANSWERS (12.2: "The newest good reply for each address is kept on
 * the device with the time it was fetched ... It is shown only under the limits of 12.1"; kit/09-QA-GAUNTLET.md
 * P12: "With the network cut after one visit ... the stored data shows with the Updated words"). Before this a
 * page opened with no connection, or with the weather service down, had nothing to show but two lines.
 * Gives the kept replies under 12 hours old (under 24 for a file a day's store marked: `keptADay`) as a set for the places asked, when it holds the POINT and a forecast
 * or a station's record of the place in view (the first asked for); null when it does not. The values keep their own limits (a reading by its time, a forecast
 * by its `updateTime`). `old` names the files past the age, to be dropped. Never the warnings.
 */
export function deviceSeed(places: readonly LivePlace[], kept: Record<string, DeviceReply>, nowMs: number, selected?: string): { set: RawSet | null; old: string[] } {
  const files: Record<string, unknown> = {};
  const old: string[] = [];
  for (const [file, entry] of Object.entries(kept)) {
    const age = isObject(entry) && typeof entry.atMs === 'number' ? nowMs - entry.atMs : null;
    const most = isObject(entry) && entry.day === true && DAY_FILE.test(file) ? DEVICE_FORECAST_OLD_MS : DEVICE_REPLY_OLD_MS;
    // A kept POINT whose zone this machine cannot read is not read: it is dropped, and the place is asked again (`pointZoneReads`).
    if (age !== null && age >= 0 && age < most && HELD_OVER.test(file) && entry.reply !== null && entry.reply !== undefined && !(POINT_FILE.test(file) && !pointZoneReads(entry.reply))) files[file] = entry.reply;
    else old.push(file);
  }
  const has = (file: string): boolean => files[file] !== null && files[file] !== undefined;
  // A kept reply that says which address it is of is read only as a reply of the address the place's kept POINT names
  // (`PLACE_FILE`): the device's own place may have stood elsewhere when it was kept. One of another address is dropped.
  // The kept POINT itself is read whatever position it was asked for, as a round with no POINT keeps the place of the
  // round before whole: a device some yards on keeps its weather, and the name shown is the kept POINT's own.
  const saidOf = (file: string): string | null => (has(file) && typeof kept[file]?.of === 'string' ? kept[file]!.of! : null);
  if (selected) {
    const intended = new Set(places.flatMap(p => [path.point(p.id), path.stations(p.id), path.hourly(p.id), path.forecast(p.id), path.grid(p.id)]));
    for (const p of places) {
      for (const station of askedStations(read(files, path.stations(p.id), parseStations))) {
        intended.add(path.obs(station.id));
        intended.add(path.obsList(station.id));
      }
    }
    for (const file of Object.keys(files)) {
      if (!intended.has(file) || !usableProduct(file, files[file], nowMs, saidOf(file) ?? undefined)) delete files[file];
    }
  }
  for (const place of places) {
    const point = path.point(place.id);
    // A visitor who requested a new GPS fix must never open on the old fix,
    // even though both places have the same logical id ("here").
    if (selected && saidOf(point) !== pointAddress(place.latitude, place.longitude)) delete files[point];
    const named = has(point) ? addressesNamed(files[point]) : null;
    for (const kind of ['stations', 'hourly', 'forecast', 'grid'] as const) {
      const file = `${kind}/${place.id}.json`;
      if ((!selected && saidOf(file) === null) || saidOf(file) === named?.[kind]) continue;
      delete files[file];
      if (!selected) old.push(file);
    }
  }
  // The place in view is the first asked for: without its own replies the kept set would open on a place with no weather.
  const view = selected ? places.find(p => p.id === selected) : places[0];
  // A READING IS WEATHER TOO. MEASURED Dec 18, 2026, 12:20 PM MT: a visit in which the hours and the week both failed
  // read 41 values from the stations (the temperature, the sky's word, the wind, the humidity, the pressure, the sun);
  // the visit 20 minutes on with no connection read none, with the reading and 22 files still kept, because the kept
  // set stood only with a forecast. It stands as well with the place's list of stations and a kept record of one of
  // the stations the ladder reads (3.2). A record with no list, or a list with no record, is not weather: as before.
  const reads = (id: string): boolean => {
    try {
      return (read(files, path.stations(id), parseStations) ?? []).slice(0, LADDER_STATIONS).some((station) => has(path.obs(station.id)) || has(path.obsList(station.id)));
    } catch {
      return false;
    }
  };
  const stands = view !== undefined && has(path.point(view.id)) && (has(path.hourly(view.id)) || has(path.forecast(view.id)) || reads(view.id));
  // The device's own place of the kept set stands where its kept POINT was asked for, not where the place says now.
  // MEASURED Dec 18, 2026, 9:23 AM MT: after a visit at Denver in which the launch's POINT answered and every call of
  // the round failed, the place kept beside the saved places said Denver's position and the replies kept were Seattle's;
  // the visit after with no connection read Seattle, Washington, Seattle's weather and clock, and the sun of Denver's
  // position (up at 6:06 AM where Seattle's rose at 7:42). A POINT that says no address (kept before this): as before.
  const seeded = places.map((place) => {
    const of = place.id === HERE ? saidOf(path.point(place.id)) : null;
    const at = of !== null && of !== pointAddress(place.latitude, place.longitude) ? /\/points\/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(of) : null;
    return at === null ? place : { ...place, latitude: Number(at[1]), longitude: Number(at[2]) };
  });
  return { set: stands ? { manifest: liveManifest(seeded), files } : null, old };
}

/** What tells one reply of a file from the next without reading it whole: the source's own time inside it. */
function replyMark(file: string, reply: unknown, nowMs: number): string {
  const properties = isObject(reply) && isObject(reply.properties) ? reply.properties : null;
  const first = isObject(reply) && Array.isArray(reply.features) && isObject(reply.features[0]) && isObject(reply.features[0].properties) ? reply.features[0].properties : null;
  const own = textOf(properties?.updateTime) ?? textOf(properties?.timestamp) ?? textOf(first?.timestamp) ?? '';
  return `${Math.floor(nowMs / DEVICE_REWRITE_MS)}|${own}|${isObject(reply) && Array.isArray(reply.features) ? reply.features.length : ''}|${file}`;
}
/**
 * The replies of a round to write to the device: a place's own files that answered in this round (not those the
 * round before stood in for, `taken`), and not one whose mark is the mark last written. `written` is the
 * caller's, for the visit.
 */
export function deviceWrites(raw: RawSet, taken: readonly string[], written: Map<string, string>, nowMs: number): Record<string, DeviceReply> {
  const out: Record<string, DeviceReply> = {};
  for (const [file, reply] of Object.entries(raw.files)) {
    if (!HELD_OVER.test(file) || reply === null || reply === undefined || taken.includes(file)) continue;
    // A POINT whose zone this machine cannot read is not written: what the device keeps of the place stays as it was.
    if (POINT_FILE.test(file) && !pointZoneReads(reply)) continue;
    // The address it is of is in its mark: a reply of another address is written though its hour and its own time are the same.
    const of = addressOfFile(raw, file);
    const mark = of === null ? replyMark(file, reply, nowMs) : `${replyMark(file, reply, nowMs)}|${of}`;
    if (written.get(file) === mark) continue;
    written.set(file, mark);
    out[file] = of === null ? { atMs: nowMs, reply } : { atMs: nowMs, of, reply };
  }
  return out;
}

// ---- The device's own place, taken off the device ----

const OWN_FILE = /^(points|stations|hourly|forecast|grid)\/here\.json$/;
const STATION_FILE = /^(obs|obslist)\/(.+)\.json$/;
const LIST_OF = /^stations\/(.+)\.json$/;
/**
 * The files of a device's store that are the own place's alone: its five, and the files of every station that no
 * list of another place names. A station's file says where the device was to a few miles, so it goes too; a
 * station that a town's list names stays, for the town reads it. A list that does not read names no station.
 */
export function ownFilesOf(held: Record<string, DeviceReply>): string[] {
  const named = new Set<string>();
  for (const [file, entry] of Object.entries(held)) {
    const list = LIST_OF.exec(file);
    if (list === null || list[1] === HERE) continue;
    try {
      for (const station of parseStations(isObject(entry) ? entry.reply : null)) named.add(station.id);
    } catch {
      // Not a list: it names none.
    }
  }
  return Object.keys(held).filter((file) => {
    if (OWN_FILE.test(file)) return true;
    const station = STATION_FILE.exec(file);
    return station !== null && !named.has(station[2]!);
  });
}
/** The text of the saved places with the own place's record out of it; the text as it is when it holds none or does not read. */
function placesWithoutOwn(text: string): string {
  try {
    const stored: unknown = JSON.parse(text);
    if (Array.isArray(stored)) return stored.some((p) => isObject(p) && p.id === HERE) ? JSON.stringify(stored.filter((p) => !(isObject(p) && p.id === HERE))) : text;
    if (!isObject(stored)) return text;
    const list = Array.isArray(stored.places) ? stored.places : null;
    const inList = list !== null && list.some((p) => isObject(p) && p.id === HERE);
    if ((stored.here === undefined || stored.here === null) && !inList) return text;
    const rest = Object.fromEntries(Object.entries(stored).filter(([field]) => field !== 'here'));
    return JSON.stringify(inList ? { ...rest, places: list.filter((p) => !(isObject(p) && p.id === HERE)) } : rest);
  } catch {
    return text;
  }
}
/** Whether a text of the saved places holds a record of the own place. */
function placesHoldOwn(text: string): boolean {
  return placesWithoutOwn(text) !== text;
}
/** What `forget` took away. */
export interface OwnForgotten {
  /** The own place's record stood beside the saved places and is gone. */
  record: boolean;
  /** Kept replies taken from the small store. */
  replies: number;
  /** Files taken from the store of replies. */
  files: number;
}
/** The two stores of the device with the own place guarded (`ownGuard`). */
export interface OwnGuard {
  kept: Kept | null;
  replies: ReplyStore | null;
  /** Takes the own place off the device and shuts the guard. */
  forget(): Promise<OwnForgotten>;
  /** True from a `forget` until a position is kept again. */
  shut(): boolean;
}
/**
 * THE DEVICE'S OWN PLACE CAN BE TAKEN OFF THE DEVICE, AND STAYS OFF. MEASURED Dec 18, 2026, 10:19 AM MT: after the
 * device was found outside the forecast's area the record beside the saved places went at once, and the kept POINT of
 * the own place (it holds the position to four decimals) and its list of stations stayed for 7 days, its five files
 * in the store of replies for 12 hours, and the keys an earlier build wrote for each position for 7 days.
 * `forget` takes away, and nothing else:
 *   - the own place's record beside the saved places; the saved places stay as they are, in their order;
 *   - every kept reply (the keys that begin `reply:`) but those of the saved places: the POINT at each saved place's
 *     own position and the list of stations that POINT names. The own place's two go, the keys of earlier positions
 *     go, and with them the replies of towns that were only listed or opened, which cannot be told from an earlier
 *     position by their key; those are asked again when the town is next listed or opened. A store with no `keys`
 *     or `remove` keeps its replies until they are 7 days old;
 *   - in the store of replies, the files `ownFilesOf` names.
 * A ROUND STILL ON ITS WAY DOES NOT PUT IT BACK. A round asked before `forget` ends after it and would write the own
 * place's POINT, its list and its files again. From `forget` the guard is shut: a write of the own place's two keys
 * is dropped, and a write to the store of replies loses the files `ownFilesOf` names. The guard opens when the saved
 * places are next written with an own place beside them, which the app does when the device gives a position anew
 * (src/data/source.ts, `locate`); nothing else opens it. What is shown does not change: a reply not kept is asked again.
 * LEFT: a position the device gave before `forget`, whose POINT answers after it, is written as a position given anew.
 * LEFT: the files a shut guard dropped were marked as written by the round (`deviceWrites`), so after a position given
 * anew in the same visit the store of replies gets the own place's files again when a mark changes, within 3 hours.
 */
export function ownGuard(kept: Kept | null | undefined, replies: ReplyStore | null | undefined): OwnGuard {
  let shut = false;
  // Older versions kept a GPS point and its products on disk. Retire only
  // those records, leaving manual cities and their shared stations intact.
  if (kept) {
    for (const key of [KEPT_OWN_POINT, KEPT_OWN_STATIONS]) {
      try { kept.remove?.(key); } catch { /* Storage may be unavailable. */ }
    }
    try {
      const text = kept.get(KEPT_PLACES);
      if (text != null) {
        const clean = placesWithoutOwn(text);
        if (clean !== text) kept.set(KEPT_PLACES, clean);
      }
    } catch { /* A blocked store must not prevent startup. */ }
  }
  if (replies) {
    void (async () => {
      try {
        const files = ownFilesOf(await replies.all());
        if (files.length > 0) await replies.drop(files);
      } catch { /* An unavailable cache is retried on the next visit. */ }
    })();
  }
  const guardedKept: Kept | null = !kept
    ? null
    : {
        get: (key) => kept.get(key),
        set: (key, value) => {
          if (shut && key === KEPT_PLACES && placesHoldOwn(value)) shut = false;
          if (shut && (key === KEPT_OWN_POINT || key === KEPT_OWN_STATIONS)) return;
          kept.set(key, value);
        },
        ...(typeof kept.keys === 'function' ? { keys: () => kept.keys!() } : {}),
        ...(typeof kept.remove === 'function' ? { remove: (key: string) => kept.remove!(key) } : {}),
      };
  const guardedReplies: ReplyStore | null = !replies
    ? null
    : {
        all: () => replies.all(),
        drop: (files) => replies.drop(files),
        put: async (writes) => {
          if (!shut) return replies.put(writes);
          const held = await replies.all().catch(() => ({}) as Record<string, DeviceReply>);
          const own = new Set(ownFilesOf({ ...held, ...writes }));
          const rest = Object.fromEntries(Object.entries(writes).filter(([file]) => !own.has(file)));
          if (Object.keys(rest).length > 0) await replies.put(rest);
        },
      };
  const forget = async (): Promise<OwnForgotten> => {
    shut = true;
    const out: OwnForgotten = { record: false, replies: 0, files: 0 };
    if (kept) {
      try {
        const text = kept.get(KEPT_PLACES);
        if (text !== null && placesHoldOwn(text)) {
          kept.set(KEPT_PLACES, placesWithoutOwn(text));
          out.record = true;
        }
      } catch {
        // A store that refuses keeps what it has.
      }
      try {
        if (typeof kept.keys === 'function' && typeof kept.remove === 'function') {
          const stays = new Set<string>();
          for (const place of readSavedPlaces(kept)) {
            const key = KEPT_REPLY + pointAddress(place.latitude, place.longitude);
            stays.add(key);
            try {
              const held: unknown = JSON.parse(kept.get(key) ?? 'null');
              const list = addressesNamed(isObject(held) ? held.reply : null)?.stations;
              if (list !== undefined) stays.add(KEPT_REPLY + list);
            } catch {
              // A text that does not read names no list.
            }
          }
          for (const key of kept.keys()) {
            if (!key.startsWith(KEPT_REPLY) || stays.has(key)) continue;
            kept.remove(key);
            out.replies += 1;
          }
        }
      } catch {
        // A store that cannot be listed or changed is left as it is.
      }
    }
    if (replies) {
      try {
        const files = ownFilesOf(await replies.all());
        if (files.length > 0) await replies.drop(files);
        out.files = files.length;
      } catch {
        // Nothing is taken from a store that fails; its files go at 12 hours.
      }
    }
    return out;
  };
  return { kept: guardedKept, replies: guardedReplies, forget, shut: () => shut };
}

// ---- The slot the screens read through ----

export interface ScreenValues {
  get(name: string): { text: string; spoken: string; raw: string | number | boolean | null; short?: string } | undefined;
  /**
   * `rain`: the seats of the rain under the view (fault 375). `result` (the rows of Search) is the source's own, which wraps
   * this slot and answers it (src/data/source.ts); it is named here so that the slot stays the screens' `Values` as it is.
   */
  count(of: 'hour' | 'day' | 'city' | 'place' | 'storm' | 'rain' | 'result'): number;
  ids(of: 'city' | 'place' | 'storm' | 'rain' | 'result'): string[];
  /** A recorded day plays in Showcase mode (1.2, D51). */
  mode: 'live' | 'showcase';
  state: string | null;
  /** The values of another place the set holds (a cell of Places): the same storm and layer. Undefined for a place it does not hold. */
  of(placeId: string): ScreenValues | undefined;
}
const STORM_NAME = /^storm\[([^\]]+)\]\.(.+)$/;
/** A seat of the rain by its id and one of its four parts: `rain[southeast].lat`. */
const RAIN_NAME = /^rain\[([^\]]+)\]\.(lat|lon|cells|region)$/;
/** A place of the set by its id: `place[denver-co].now.icon`. */
const PLACE_NAME = /^place\[([^\]]+)\]\.(.+)$/;
const CITY_NAME = /^city\[([^\]]+)\]\.(.+)$/;

const SHORT_NAME = /^(.+)_short$/;

/** The values of one place of a set, behind the names of 3.12. City values are read from the saved places' own values. */
/** The words and the named cities of a set under a view, kept by the set and the view's text: a view is asked for with every frame. */
const VIEW_WORDS = new WeakMap<SetValues, Map<string, { words: Record<string, Record<string, Written>>; named: Record<string, string[]> }>>();
/** How many views' words a set keeps at once. */
const VIEWS_KEPT = 8;
function wordsUnder(set: SetValues, view: MapSeen, placeId: string | null = null): { words: Record<string, Record<string, Written>>; named: Record<string, string[]> } {
  const kept = VIEW_WORDS.get(set) ?? new Map<string, { words: Record<string, Record<string, Written>>; named: Record<string, string[]> }>();
  VIEW_WORDS.set(set, kept);
  // The place the Map is opened for is part of the key: with no heat in view the Temperature words pass by a city next to it.
  const shownAt = placeId === null ? undefined : set.cityPoints?.[placeId];
  const shown = placeId !== null && shownAt ? { id: placeId, latitude: shownAt.latitude, longitude: shownAt.longitude } : null;
  const key = `${viewKey(view)}|${shown?.id ?? ''}`;
  const found = kept.get(key);
  if (found) return found;
  const box = boxOf(view);
  const words: Record<string, Record<string, Written>> = {};
  const named: Record<string, string[]> = {};
  // The rain layer's words are the first storm's (3.11): they hold while its city is in view.
  const stormCity = set.stormRain?.cityId ?? null;
  const stormAt = stormCity === null ? undefined : set.cityPoints?.[stormCity];
  if (set.mapParts) {
    // With no warning in view the rain layer's words are the field's own ("Rain over {region}.").
    const under = mapFieldUnder(set.mapParts.read, shown ? { ...set.mapParts.context, shown } : set.mapParts.context, view);
    Object.assign(words, under.words);
    Object.assign(named, under.named);
  }
  // They hold while the storm's own position or the town they name is in view (the same test as the field's own words,
  // `mapFieldParts`, so a view never stands with neither).
  const stormOwn = set.stormRain?.at ?? null;
  if (set.stormRain && (box === null || (!stormAt && !stormOwn) || (stormAt !== undefined && inBox(box, stormAt.latitude, stormAt.longitude)) || (stormOwn !== null && inBox(box, stormOwn.latitude, stormOwn.longitude)))) {
    words.rain = set.stormRain.words;
    if (set.stormRain.cityId !== null) named.rain = [set.stormRain.cityId];
    else delete named.rain;
  }
  // A set with no field of its own (a kind): its place's own words stand on a layer with none, while the place is in view.
  const ownAt = set.placeWords ? set.cityPoints?.[set.placeWords.id] : undefined;
  if (set.placeWords && (box === null || !ownAt || inBox(box, ownAt.latitude, ownAt.longitude))) {
    for (const [layer, own] of Object.entries(set.placeWords.words)) {
      if (words[layer] !== undefined && words[layer]['map.headline']?.raw !== null) continue;
      words[layer] = own;
      named[layer] = [set.placeWords.id];
    }
  }
  if (kept.size >= VIEWS_KEPT) kept.delete(kept.keys().next().value as string);
  const made = { words, named };
  kept.set(key, made);
  return made;
}

/**
 * The seats of the rain under a view (fault 375): where it rains now, for the clouds of the Map's rain layer. None until the
 * rain's cells are read, which is when the Map's rain layer is in view (6.6). No view, or a view with no box, is the whole
 * country. A view is asked for with every frame, so the last view's seats are kept by the set.
 */
const VIEW_SEATS = new WeakMap<SetValues, { key: string; seats: RainSeat[] }>();
function seatsUnder(set: SetValues, view: MapSeen | null): RainSeat[] {
  const key = viewKey(view);
  let kept = VIEW_SEATS.get(set);
  if (kept?.key !== key) {
    const box = boxOf(view);
    kept = { key, seats: rainSeatsOf(set.mapParts?.read.rain?.cells, (latitude, longitude) => inBox(box, latitude, longitude)) };
    VIEW_SEATS.set(set, kept);
  }
  return kept.seats;
}

/** The name of a city's note (3.12, `city.condition`) and the layers it is written by. */
const NOTE_FIELD = 'condition';
const MAP_LAYER = { temperature: 'temperature', wind: 'wind', cloud: 'cloud' } as const;
/** The parts of a city that are no reading of an hour: they hold at every step. */
const CITY_STANDING = ['name', 'lat', 'lon'];

// Retain at most one derived warning view per observation. The next expiry
// must start with the original answer, never with a previously shortened list.
type WarningProjector = (alerts: readonly Warning[], places: SetValues['places']) => SetValues;
const warningViews = new WeakMap<SetValues, SetValues>();

function projectWarningOverlays(
  set: SetValues, alerts: readonly Warning[], places: SetValues['places'],
): SetValues {
  const project = set[warningProjector];
  if (project) return project(alerts, places);

  // A detached snapshot has no raw forecast inputs. It must still lose its
  // expired overlays without treating an unanswered alert request as empty.
  const ids = new Set(alerts.map(w => w.id));
  const storms = set.storms.filter(storm => ids.has(storm.id));
  return {
    ...set, alerts: set.alerts === null ? null : { ...set.alerts, warnings: [...alerts] }, places, storms,
    summary: placesSummary(places.filter(p => set.saved.includes(p.id)), true),
  };
}

function projectAlerts(set: SetValues, alerts: readonly Warning[]): SetValues {
  if (set.alerts === null) return set;
  const prior = warningViews.get(set);
  const priorWarnings = prior?.alerts?.warnings;
  if (prior && priorWarnings?.length === alerts.length &&
      alerts.every((w, index) => priorWarnings[index] === w)) return prior;

  // A saved place can be covered by several warnings, including an alert
  // without a polygon. Do not clear all of them when just the first one ends.
  const remaining = new Set(alerts.map(w => w.id));
  const places = set.places.map(place => {
    const warnings = place.warnings.filter(id => remaining.has(id));
    if (warnings.length === place.warnings.length) return place;
    const values = { ...place.values };
    delete values['place.warning'];
    delete values['place.warning_until'];
    delete values['place.warning_storm'];
    return { ...place, warnings, values };
  });
  const projected = projectWarningOverlays(set, alerts, places);
  warningViews.set(set, projected);
  return projected;
}

export function screenValues(set: SetValues, placeId: string, stormId?: string, layer?: string, view: MapSeen | null = null, step = 0, warningMs = set.instantMs): ScreenValues {
  // Only alerts follow the live clock. Forecast samples and map steps stay on
  // the dataset's time, including when a cached reading is shown offline.
  const active = (w: Warning) => isActive(w, warningMs);
  const alerts = set.alerts?.warnings.filter(active) ?? null;
  // Expiry changes the warning overlays, not the forecast's observation or hour grid.
  if (alerts && alerts.length !== set.alerts?.warnings.length) set = projectAlerts(set, alerts);
  const place = set.places.find((p) => p.id === placeId) ?? null;
  const pick = (w: Written | undefined) => (w ? { text: w.text, spoken: w.spoken, raw: w.raw, ...(w.short !== undefined ? { short: w.short } : {}) } : undefined);
  // The storm read: the one named, else the first that holds the place, else the first of the order.
  const storm = stormId == null
    ? set.storms.find((s) => place?.warnings.includes(s.id)) ?? set.storms[0] ?? null
    : set.storms.find((s) => s.id === stormId) ?? null;
  /**
   * The cities that may get a chip, in the order of R24 (7.6): the place in view; the cities under a warning; the
   * cities the layer's headline or line names; the eleven anchors; then the other cities by population, as wide as
   * the view is (7.6). A city outside the country the Map draws has no chip (R23), the place in view too. With no view, or a view with no box, the view is the whole country, where no other city is a
   * candidate. With a box, a city other than the place in view is listed only when the box holds it. Only a city the
   * set knows is listed: the headline cities, so under 15 degrees of width the smaller cities of 7.6 are not there.
   */
  const box = boxOf(view);
  const under = view === null ? null : wordsUnder(set, view, placeId);
  const wordsOf = under === null ? set.mapWords : under.words;
  const namedOf = under === null ? set.cityOrder.named : under.named;
  const chipCities = (): string[] => {
    const out: string[] = [];
    const held = (id: string): boolean => {
      const at = set.cityPoints?.[id];
      // R23: the Map draws the lower 48 alone. A city outside it has no chip, the place in view among them.
      if (at !== undefined && !inBox(MAP_COUNTRY, at.latitude, at.longitude)) return false;
      return box === null || id === placeId || (at !== undefined && inBox(box, at.latitude, at.longitude));
    };
    const least = leastPopulationIn(box);
    const others = least === null ? [] : Object.entries(set.cityPoints ?? {}).filter(([, at]) => at.population >= least).sort((a, b) => b[1].population - a[1].population || a[0].localeCompare(b[0])).map(([id]) => id);
    for (const id of [placeId, ...set.cityOrder.underWarning, ...(namedOf[layer ?? ''] ?? []), ...ANCHOR_CITIES, ...others]) if (set.cities[id] !== undefined && held(id) && !out.includes(id)) out.push(id);
    return out;
  };
  return {
    get(name) {
      const city = CITY_NAME.exec(name);
      // At a step other than 0 every chip shows the field's value for that step, or no value (7.6).
      if (city && city[2] === NOTE_FIELD && layer !== undefined && set.cities[city[1]!] !== undefined) {
        // The per city note (3.8), by the layer. Rain: the condition words of the place, and for a city under a
        // warning the kind word and its end. Temperature: "Feels like" and the place's own value, at NOW alone: at a
        // step a chip shows its forecast value or no value. Wind: "Gusts" and the gust shown. Cloud: the sky word.
        const id = city[1]!;
        const of = (field: string): Written | undefined => (step !== 0 ? set.citySteps?.[step]?.[id]?.[field] : set.cities[id]?.[field]);
        if (layer === MAP_LAYER.temperature) {
          const feels = step === 0 && (set.saved.includes(id) || id === set.currentPlace) ? set.places.find((p) => p.id === id)?.values['now.feels'] : undefined;
          return feels ? { text: copy.feelsLike(feels.text), spoken: copy.feelsLike(feels.spoken), raw: feels.raw } : undefined;
        }
        if (layer === MAP_LAYER.wind) {
          const gust = of('gust');
          return gust ? { text: copy.gusts.short(gust.short ?? gust.text), spoken: copy.gusts.canonical(gust.spoken), raw: gust.raw } : undefined;
        }
        if (layer === MAP_LAYER.cloud) return pick(of('sky'));
        if (step === 0 && set.stormNotes[id] !== undefined) return pick(set.stormNotes[id]);
        // THE NOTE AT A STEP (the keeper's find of Dec 11, 2026, 9:07 PM MT: in the film's Map the chip of Denver lost its
        // word "Snow" when the bar left NOW). On the rain layer a place of the set keeps a note at every step: the words
        // of its own forecast for the step's hour, the hour the Hourly screen shows (`hour[1]` is the bar's first hour,
        // src/data/values.ts). A warning's note stays NOW's alone: a warning is of this hour. A first form: a city that
        // is no place of the set has no note at a step, as it has none at NOW. The note stands beside the step's number
        // and never alone: where the step's temperature is not read (yet, or not kept by the set) the chip is its name.
        if (step !== 0) {
          if (of('temp') === undefined) return undefined;
          const look = set.places.find((p) => p.id === id)?.values[`hour[${step + 1}].icon`];
          return look?.short ? { text: look.short, spoken: look.spoken, raw: look.raw } : undefined;
        }
      }
      if (city && step !== 0 && !CITY_STANDING.includes(city[2]!)) return pick(set.cities[city[1]!] === undefined ? undefined : set.citySteps?.[step]?.[city[1]!]?.[city[2]!]);
      if (city) return pick(set.cities[city[1]!]?.[city[2]!]);
      // A storm by its id: `storm[kffc-sv-0142].lat` is that storm's `storm.lat`.
      const one = STORM_NAME.exec(name);
      if (one && step !== 0 && (one[2] === 'lat' || one[2] === 'lon')) {
        // Away from NOW a storm stands where it is at the hour shown (MOTION 8.2; `stormPlaceAt`): carried along its own way, and
        // nowhere once its warning has ended, so the Map stages no cell for it there.
        const found = set.storms.find((each) => each.id === one[1]), lat = found?.values['storm.lat']?.raw, lon = found?.values['storm.lon']?.raw;
        if (typeof lat !== 'number' || typeof lon !== 'number') return undefined;
        const going = found?.values['storm.dir']?.raw, mph = found?.values['storm.speed']?.raw, ends = typeof found?.endsIso === 'string' ? Date.parse(found.endsIso) : NaN;
        const at = stormPlaceAt({ latitude: lat, longitude: lon }, typeof going === 'number' ? going : null, typeof mph === 'number' ? mph : null, Number.isNaN(ends) ? null : ends, set.instantMs, stepHourMs(set.instantMs, step));
        const value = at === null ? null : one[2] === 'lat' ? at.latitude : at.longitude;
        return value === null ? undefined : { text: String(value), spoken: String(value), raw: value };
      }
      if (one) return pick(set.storms.find((each) => each.id === one[1])?.values[`storm.${one[2]}`]);
      // A seat of the rain by its id: `rain[southeast].lat`, `.lon`, `.cells` and `.region`, of the view asked for.
      const rain = RAIN_NAME.exec(name);
      if (rain) {
        const seat = seatsUnder(set, view).find((each) => each.id === rain[1]);
        const raw = seat?.[rain[2] as 'lat' | 'lon' | 'cells' | 'region'];
        const text = String(raw);
        return raw === undefined ? undefined : { text, spoken: text, raw };
      }
      // A place by its id: `place[denver-co].now.icon` is that place's own `now.icon`, whichever place is in view (the domes of Places).
      const there = PLACE_NAME.exec(name);
      if (there) return pick(set.places.find((each) => each.id === there[1])?.values[there[2]!]);
      if (name.startsWith('storm.') || name.startsWith('warning.')) return pick(storm?.values[name]);
      if (name.startsWith('places.')) return pick(set.summary[name]);
      if (name.startsWith('map.')) return pick(wordsOf[layer ?? '']?.[name]);
      // `bar[k].label`: the hours on the Map's time bar are in the zone of the place in view (SCREENS R26), so they are its own values.
      const own = place?.values[name];
      if (own) return pick(own);
      // `now.condition_short` ("Storms"): the short form of a value that has one, under the name with `_short`.
      const long = SHORT_NAME.exec(name);
      const short = long ? place?.values[long[1]!] : undefined;
      return short?.short ? { text: short.short, spoken: short.spoken, raw: short.raw } : undefined;
    },
    count(of) {
      if (of === 'hour') return place?.hourCount ?? 0;
      if (of === 'day') return place?.dayCount ?? 0;
      if (of === 'storm') return set.storms.length;
      if (of === 'rain') return seatsUnder(set, view).length;
      if (of === 'city') return chipCities().length;
      return set.saved.length;
    },
    ids(of) {
      if (of === 'storm') return set.storms.map((s) => s.id);
      if (of === 'rain') return seatsUnder(set, view).map((seat) => seat.id);
      if (of === 'city') return chipCities();
      // The saved places as Places shows them: the current place first (R33), the rest in saved order.
      const current = set.currentPlace;
      return of === 'place' && current !== null && set.saved.includes(current) ? [current, ...set.saved.filter((id) => id !== current)] : [...set.saved];
    },
    mode: set.way === 'live' ? 'live' : 'showcase',
    state: place?.state ?? null,
    of: (id) => (set.places.some((p) => p.id === id) ? screenValues(set, id, stormId, layer, view, step, warningMs) : undefined),
  };
}
