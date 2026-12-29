// The value map (kit/spec/DATA.md section 3): from a set of parsed replies to
// the words and numbers a screen writes, under the names of 3.12.
//
// `placeValues` is one pure function: it makes no call and reads no clock.
// The instant is passed in, and so is the sky (the sun and moon port).
import { copy } from '../ui/copy';
import { HOT_FROM_F, chosenPart, codeOfGridWeather, hourLookOf, intensityOfGrid, intensityOfText, isLoudKind, isRainIcon, isRainKind, isWetIcon, kindOf, knowsCode, parseIconAddress, type Intensity, type Kind, type Look, type MoonInput } from './codes';
import { MOON_WORDS, moonSentence } from './moonWords';
import { layerAt, weatherAt, type Alerts, type Grid, type Observation, type Period, type Periods, type Point, type Station, type Warning } from './parse';
import type { SkyPlace, SkyPort } from './skyPort';
import { stateName } from './states';
import { cloudyIcon, SKY_WORDS, skyWord } from './skyword';
import * as u from './units';
import { zoneOfPlace } from './zones';

// ---- named settings of this module (numbers the kit gives with no config key) ----

export const LADDER_STATIONS = 4;
/**
 * THE PRESSURE STATION. SEEN from the sources, Dec 13, 2026, 10:05 AM MT, Castaic, California: the four nearest
 * stations (DLVC1, SAUC1, WMSC1, TCLC1) are fire weather stations with no barometer, so the Live Pressure page stood
 * with its title and its gauge and nothing else; the nearest airport's station (KSDB) was ninth in the list, 18.5
 * miles off. Where none of the ladder's four stations is an airport's (an id of four letters), the nearest airport's
 * station further down the same list is asked too, for the pressure alone, when it stands within this many miles of
 * the list's first station. A place whose four hold an airport's station asks nothing more. A first form.
 */
export const PRESSURE_STATION_MILES = 50;
/** The forecast grid's feels like is shown beside a reading only when the grid's temperature for the hour is this near the reading (row 606). */
export const FEELS_GRID_WITHIN_F = 2;
const AIRPORT_ID = /^[A-Z]{4}$/;
type Listed = { id: string; latitude: number | null; longitude: number | null };
/** The pressure station of a list of stations (nearest first, as it comes), or null: the four hold an airport's, or none stands near enough. */
export function pressureStation<T extends Listed>(list: readonly T[] | null): T | null {
  const all = list ?? [];
  const first = all[0];
  if (!first || all.slice(0, LADDER_STATIONS).some((station) => AIRPORT_ID.test(station.id))) return null;
  if (first.latitude === null || first.longitude === null) return null;
  const milesOff = (station: T): number | null => {
    if (station.latitude === null || station.longitude === null) return null;
    const north = (station.latitude - first.latitude!) * 69.05;
    const east = (station.longitude - first.longitude!) * 69.05 * Math.cos((first.latitude! * Math.PI) / 180);
    return Math.hypot(north, east);
  };
  for (const station of all.slice(LADDER_STATIONS)) {
    const miles = AIRPORT_ID.test(station.id) ? milesOff(station) : null;
    if (miles !== null && miles <= PRESSURE_STATION_MILES) return station;
  }
  return null;
}
/** A station of the ladder stands at the place's height when it is within this many feet of it (row 607, the lead's ruling D1216). */
export const LADDER_HEIGHT_FT = 1500;
/**
 * THE ORDER THE LADDER'S FOUR ARE WALKED IN (fault row 607). The weather service lists a place's stations nearest
 * first and knows nothing of height. SEEN from the sources, Dec 13, 2026: Honokaa, Hawaii (the forecast grid's height
 * for it 755 ft) read 44 degrees from Bradshaw Army Airfield in the saddle at 6,138 ft while Hilo's airport, second in
 * its list, stood at 36 ft; North Lakeport, California (1,375 ft) read a ridge station at 4,807 ft with Ukiah's
 * airport (597 ft) third. The ladder walks first the stations of its four that stand within `LADDER_HEIGHT_FT` of the
 * place's height (the station's own height against the forecast grid's height for the place), in the list's order,
 * and then the others in the list's order. No value is hidden for height: a place none of whose four stands near its
 * height (Upper Bear Creek, Colorado, 7,612 ft over Denver's airports) reads as before. With no height on either
 * side (the forecast not come, a station that states none) the list's order stands. MEASURED on 130 places drawn at
 * random, Dec 13, 2026, 10:17 AM MT: the first station stood more than 1,500 ft off the place at 4, and at 2 of them
 * another of the four stood near.
 */
export function ladderOrder<T extends { elevation: u.Quantity | null }>(four: readonly T[], placeM: number | null): T[] {
  if (placeM === null) return [...four];
  const near = (station: T): boolean => station.elevation === null || station.elevation.unit !== 'wmoUnit:m' || Math.abs(station.elevation.value - placeM) <= LADDER_HEIGHT_FT * 0.3048;
  return [...four.filter(near), ...four.filter((station) => !near(station))];
}
/** The stations a place's readings are asked of: the ladder's four (3.2) and its pressure station, when it has one. */
export function askedStations<T extends Listed>(list: readonly T[] | null): T[] {
  const more = pressureStation(list);
  return [...(list ?? []).slice(0, LADDER_STATIONS), ...(more ? [more] : [])];
}
export const FRESH_MS = 90 * 60000;
export const STALE_MS = 12 * 3600000;
export const FUTURE_MS = 10 * 60000;
export const FORECAST_OLD_MS = 24 * 3600000;
export const HOURS_HELD = 25;
export const DAYS_HELD = 7;
export const CHART_COLUMNS = 8;
export const POP_SHOWN_FROM = 20;
export const GUST_OVER_SPEED_MPH = 3;
export const PAST3_NEAREST_MS = 3 * 3600000;
export const PAST3_WINDOW_MS = 30 * 60000;
/**
 * The reach of the pressure's WORD (Rising, Steady, Falling) where no reading stands 3 hours back: the nearest reading of
 * the same station between these two, its change scaled to 3 hours. SEEN on a Live page, Denver, Dec 12, 2026, 7:39 PM MT:
 * "29.97 in" with no word under it, where 23 minutes before it read "29.94 in" and "Rising". The station shown had sent
 * no reading for two hours of the afternoon, so nothing stood 3 hours back give or take 30 minutes.
 */
export const TREND_REACH_FROM_MS = 2 * 3600000;
export const TREND_REACH_TO_MS = 4.5 * 3600000;
export const RAIN_ENDS_WITHIN_HOURS = 12;
export const RAIN_ENDS_POP_UNDER = 15;
export const WARMEST_OVER_TODAY = 3;
export const EASING_UNDER_NOW_MPH = 3;
export const RISING_OVER_NOW_MPH = 5;
export const DRIER_FROM = 3;
export const DRIER_MOST = 15;
export const PRESSURE_OUTLOOK_FROM = 0.02;
export const PRESSURE_SLOWLY_MOST = 0.05;
export const PRESSURE_OUTLOOK_AFTER_HOUR = 16;
/** The wind outlook says "overnight" from this local hour until `WIND_OVERNIGHT_TO_HOUR`; at other hours it names the hour. */
export const WIND_OVERNIGHT_FROM_HOUR = PRESSURE_OUTLOOK_AFTER_HOUR;
export const WIND_OVERNIGHT_TO_HOUR = 4;
/** The hour of the figure is the night's until this local hour; from it on the sentence names the hour, whatever the clock. */
export const WIND_NIGHT_ENDS_HOUR = 6;
/** The Humidity page names its third fact TODAY from this local hour (SCREENS R18); "lowest humidity tonight" follows it. */
export const LOWEST_TODAY_FROM_HOUR = 4;
export const GOLDEN_SUN_MOST_DEG = 10;
const HOUR_MS = 3600000;
/** The steps of the Map's time bar after NOW (DATA 7.3: 25 steps, NOW and the next 24 whole hours). */
export const BAR_STEPS = 24;
/** The scene's rain rate reads a forecast amount only when its span is this many hours or fewer: a longer span says nothing of the hour. */
const AIR_RAIN_SPAN_MOST_H = 6;
const isMm = (unit: string | null): boolean => unit !== null && /(^|:)mm$/.test(unit);
const BOUNDS = { tempF: [-80, 135], windMph: [0, 200], gustMph: [0, 250], percent: [0, 100], inHg: [25, 32], miles: [0, 100] } as const;
const within = (x: number | null, [low, high]: readonly [number, number]): number | null => (x !== null && x >= low && x <= high ? x : null);
/** How far a station's dew point may stand from the forecast's for the same hour before the record is held to be a
 * failed sensor, in °F. Wide on purpose: a dry line can pass an hour before or after its forecast. */
export const DEW_FAULT_F = 45;

// ---- what goes in ----

export interface PlaceMeta {
  id: string;
  name: string | null;
  /** Two letters. */
  state: string | null;
  latitude: number;
  longitude: number;
  /** True for the one place that came from the device's own position and, in Showcase mode, for the set's current place. */
  isCurrent: boolean;
  zone?: string | null;
  elevationM?: number | null;
}
/** The parsed replies of one place. Null is a reply that did not come or failed its shape check. */
export interface PlaceReplies {
  point: Point | null;
  stations: Station[] | null;
  obs: Record<string, Observation | null>;
  obsList: Record<string, Observation[] | null>;
  /** Live: a station's latest records of the rounds before, while the page stands (`withLatestSeen`, load.ts). */
  obsSeen?: Record<string, Observation[] | null>;
  hourly: Periods | null;
  forecast: Periods | null;
  grid: Grid | null;
}
export interface ValueInputs {
  visitor?: boolean;
  /** World time. The only time this module knows. */
  instantMs: number;
  /**
   * The clock shown, where it is not the instant (`?time=`, DATA 1.3): the date, the stamp, the hours' labels, the Map's
   * bar and the sun's and the moon's times are written at it, and the weather is read at `instantMs`. Left out: the instant.
   */
  clockMs?: number | null;
  place: PlaceMeta;
  replies: PlaceReplies;
  /** Null when ALERTS did not answer. */
  alerts: Alerts | null;
  /** True for the replies the device kept, shown before the first round has answered: ALERTS is not asked yet, so it is not down. */
  alertsUnasked?: boolean;
  /** The sun and moon. Without it their values are absent and day or night falls back to the word in the icon address. */
  sky?: SkyPort | null;
  /** The aurora number A at the place (4.5), when a copy under 3 hours old is to hand. */
  auroraA?: number | null;
  /** FIELDS layer `pres` at the place: S(k) in hPa for k = 0 and the whole hours after h0 (3.5, D5). */
  pressureSteps?: readonly (number | null)[] | null;
  /**
   * A kind's set alone (10.1): it ships no `pres` picture, so its Pressure page had no chart, no "Next 6 hours" and
   * nothing where they stand. A first form (Dec 11, 2026): an hour with no step of the field reads the pressure of
   * now with the change of the past 3 hours carried on at the same rate. An authored set says what its own readings
   * say; real weather (Live, a recorded day) is never carried.
   */
  carryPressure?: boolean;
  /**
   * A kind's set alone (10.1): it ships no picture of the country, so the Map's time bar found nothing to read under
   * its one place and the place's chip stood with a name and no number at every step after NOW. With this the place's
   * own hours are handed on (`PlaceValues.steps`). Never the made day, a recorded day or Live: their steps are the fields'.
   */
  ownSteps?: boolean;
  /** The zone of last resort (3.3): the device's own. */
  deviceZone?: string | null;
}

// ---- what comes out ----

/** One value, ready for the screen: the shape of the screens' contract, with the short form where the copy table has one. */
export interface Written {
  text: string;
  spoken: string;
  raw: number | string | boolean | null;
  short?: string;
  /** The station and the record time a reading came from (3.2). */
  station?: string;
  time?: number;
  /** True when the reading came from step 3 of the station ladder. */
  stale?: boolean;
}
/** One hour of a place's own forecast, for the Map's time bar under a kind (`ownSteps`): row k is the whole hour nearest the instant plus k hours (7.3). */
export interface PlaceStep {
  /** Degrees Fahrenheit: at row 0 the reading shown now, where there is one. */
  tempF: number | null;
  windMph: number | null;
  /** Degrees, the way the wind comes from. */
  windFromDeg: number | null;
  /** Percent of the sky covered. */
  cloud: number | null;
}

export interface PlaceValues {
  id: string;
  instantMs: number;
  zone: string;
  /** Original, age-checked periods. The ring's compact chart is not a forecast feed. */
  periods?: { hourly: Periods | null; daily: Periods | null; todayGridHighF?: number | null };
  /** By the names of 3.12: `now.temp`, `hour[3].temp`, `day[0].high`. An absent value has no entry. */
  values: Record<string, Written>;
  /** How many `hour[k]` there are: hour[0], which is NOW, then hour[1], which is h0, and the whole hours after it. */
  hourCount: number;
  /** Under a kind alone (`ownSteps`): the place's own hours by step of the Map's bar. */
  steps?: PlaceStep[];
  dayCount: number;
  /** The k of the first hour of the hours list on Now: the first whole hour after the instant. */
  listFrom: number;
  /** The weather kind now (4.5), which picks the sculpture. */
  kind: Kind | null;
  /** `stale`, `source-down`, or null (12.1). */
  state: 'stale' | 'source-down' | null;
  /** What `source-down` is about, in the order of D49. */
  down: ('forecast' | 'warnings')[];
  /** The time of the oldest reading on screen, when the state is `stale`. */
  staleTime: Written | null;
  /**
   * The time of the oldest reading on screen, whatever its age: the Updated words of `offline` (kit/spec/SCREENS.md 5:
   * "the data note says why and gives the time of the oldest reading on screen"). Null with no reading shown.
   */
  readTime: Written | null;
  /** Storm ids of the active warnings whose polygon holds the place. */
  warnings: string[];
}

interface Reading {
  value: number;
  station: string;
  time: number;
  stale: boolean;
}

// ---- small helpers ----

export function inPolygon(lon: number, lat: number, ring: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
/** A warning is shown from when it is sent to its end; a cancelled or expired one is dropped (8.1). */
export function isActive(w: Warning, instantMs: number): boolean {
  if (w.ends === null || w.ends <= instantMs) return false;
  if (w.sent !== null && w.sent > instantMs + FUTURE_MS) return false;
  if (w.messageType === 'Cancel' || w.action === 'CAN' || w.action === 'EXP') return false;
  return true;
}
export const TORNADO_WARNING = 'Tornado Warning';
export const THUNDERSTORM_WARNING = 'Severe Thunderstorm Warning';
/** A storm of the values from Dec 11, 2026, for the made hurricane kind. The live address asks for the two above alone. */
export const HURRICANE_WARNING = 'Hurricane Warning';
export const holdsPlace = (w: Warning, place: { latitude: number; longitude: number }): boolean => w.polygons.some((ring) => inPolygon(place.longitude, place.latitude, ring));
const sentence = (parts: (string | null)[]): string | null => {
  const kept = parts.filter((part): part is string => part !== null);
  return kept.length > 0 ? kept.join(' ') : null;
};
const lower = (words: string): string => words.charAt(0).toLowerCase() + words.slice(1);

/** One pure function: a place's values from a set of replies and an instant. */
export function placeValues(input: ValueInputs): PlaceValues {
  const { instantMs, place, replies, alerts } = input;
  const clockMs = input.clockMs ?? instantMs;
  const sky = input.sky ?? null;
  const values: Record<string, Written> = {};
  const put = (name: string, text: string | null, raw: Written['raw'], spoken?: string | null, more?: Partial<Written>): void => {
    if (text !== null) values[name] = { text, spoken: spoken ?? text, raw, ...more };
  };
  const from = (r: Reading): Partial<Written> => ({ station: r.station, time: r.time, stale: r.stale });

  // -- the frame values (3.3) --
  // The four, those at the place's height first (`ladderOrder`, row 607): one order for every reading of the ladder.
  const stations = ladderOrder((replies.stations ?? []).slice(0, LADDER_STATIONS), replies.hourly?.elevationM ?? replies.forecast?.elevationM ?? null);
  /** The ladder for the pressure alone: the four and, behind them, the pressure station (`pressureStation`), always last. */
  const pressureMore = pressureStation(replies.stations);
  const pressureLadder = [...stations, ...(pressureMore ? [pressureMore] : [])];
  // The place's clock. A place of the place list keeps the list's own zone (./zones.ts), whatever its forecast office
  // says. SEEN on Live pages, Dec 13, 2026: West Wendover, Nevada read 3:33 PM at 4:33 PM its own time (the office's
  // word is Pacific), Adak 2:33 PM at 1:33 PM (the office's word is Alaska); the office's word was an hour off at 45
  // places of 1,612 asked that day and at 34 more in daylight time, and the list is made on the law's own lines
  // (pipeline/places/README.md). A place the list cannot place (the device's own position): the forecast office's
  // word, the set's, a station's; the device's zone and UTC last.
  const indexed = zoneOfPlace(place.id);
  const provider = replies.point?.zone;
  // Preserve the office's exact IANA name (e.g. America/Boise instead of the
  // index's America/Denver) only where its rules agree across both seasons.
  const compatible = input.visitor && indexed && provider && u.zoneReads(provider) &&
    [instantMs, instantMs + 182 * 24 * HOUR_MS].every(at => u.zoneOffsetMinutes(at, indexed) === u.zoneOffsetMinutes(at, provider));
  const zone = compatible && provider ? provider : indexed ?? provider ?? place.zone ?? stations.find((s) => s.zone && u.zoneReads(s.zone))?.zone ?? input.deviceZone ?? 'UTC';
  const name = place.isCurrent ? (replies.point?.city ?? place.name) : (place.name ?? replies.point?.city ?? null);
  // The device's own place is named by its POINT, and its state is the same POINT's: a name is of one place. MEASURED
  // Dec 18, 2026, 6:57 AM MT: a visit near Seattle; one at Denver in which the launch's POINT answered and every call of
  // the round failed (the place kept beside the saved places then says Colorado, the replies kept are Seattle's); the
  // visit after with no connection read "Seattle" with the state "Colorado" over Seattle's weather.
  const stateCode = place.isCurrent && replies.point?.city ? (replies.point.state ?? place.state ?? null) : (place.state ?? replies.point?.state ?? null);
  put('place.name', name ?? 'Current location', name);
  const state = stateName(stateCode);
  if (state !== null && stateCode !== null) put('place.state', state, stateCode, state, { short: stateCode });
  put('place.date', u.writeDate(clockMs, zone), u.localDateKey(clockMs, zone));
  put('place.time', u.writeClock(clockMs, zone), u.cutToMinute(clockMs), null, { short: u.writeClockBare(clockMs, zone) });
  put('place.is_current', place.isCurrent ? 'true' : 'false', place.isCurrent);
  // The place whose numbers these are, by its id: a set that does not hold the address's place answers with its own
  // (./source.ts), and the page can tell by this that the place asked for is not the one that stands.
  put('place.id', place.id, place.id);

  // -- the forecast replies: none is given when over 24 hours old (12.1) --
  const young = <T extends { updateTime: number | null }>(reply: T | null): T | null => (reply && (reply.updateTime === null || (reply.updateTime <= instantMs + FUTURE_MS && instantMs - reply.updateTime <= FORECAST_OLD_MS)) ? reply : null);
  const hourly = young(replies.hourly);
  const forecast = young(replies.forecast);
  const grid: Grid | null = young(replies.grid);
  const down: PlaceValues['down'] = [];
  if (!hourly || !forecast || !grid) down.push('forecast');
  if (!alerts && input.alertsUnasked !== true) down.push('warnings');

  // -- the sky --
  const elevationM = place.elevationM ?? replies.hourly?.elevationM ?? null;
  const skyPlace: SkyPlace = { latitude: place.latitude, longitude: place.longitude, elevationM };
  // Where the place stands, for the stage: the very numbers the sun and the moon are computed from, so the world's
  // sky and these values agree. No screen shows them; the height is not written when it is not known.
  put('place.lat', String(skyPlace.latitude), skyPlace.latitude);
  put('place.lon', String(skyPlace.longitude), skyPlace.longitude);
  if (elevationM !== null) put('place.elevation_m', String(elevationM), elevationM);
  const sunAt = (ms: number) => (sky ? sky.sun(ms, skyPlace) : null);
  const moonAt = (ms: number): MoonInput | null => (sky ? sky.moon(ms, skyPlace) : null);
  /** Day or night (4.2, D10): by the sun. With no sun to hand, the stand-in is the word in the icon address. */
  const isDay = (ms: number, word: 'day' | 'night' | null): boolean => {
    return sky ? sky.isDay(ms, skyPlace) : word !== 'night';
  };

  // -- the station ladder (3.2, D4) --
  const fits = (o: Observation, most: number): boolean => o.time <= instantMs + FUTURE_MS && instantMs - o.time < most;
  const staleness: { any: boolean; oldest: number | null; first: number | null } = { any: false, oldest: null, first: null };
  // A STATION'S NEWEST RECORD IS NOT ALL IT HAS SAID. SEEN on a Live page, Dec 15, 2026, 6:08 PM MT, Haines, Alaska:
  // "Wind S 16 mph", the wind of Skagway (PAGY). Haines's own station (PAHN) had sent a newest record with no wind,
  // and 1 and 10 minutes before it records of 8 mph from 300 degrees and 7 mph from 290. SEEN the same day at
  // Kemmerer, Wyoming: the address of the newest record answered with a record 20 minutes older than the head of the
  // station's list. The list is asked with every round (src/data/load.ts), so a station is read from all it has
  // sent: its newest record, what the visit saw before, and its list, newest first.
  const recordsOf = (id: string, list = true): Observation[] => {
    const latest = replies.obs[id] ?? null;
    return [...(latest ? [latest] : []), ...(replies.obsSeen?.[id] ?? []), ...(list ? (replies.obsList[id] ?? []) : [])].sort((a, b) => b.time - a.time);
  };
  // A VALUE WORKED FROM ANOTHER BELONGS TO ITS RECORD. A gust beside a speed, a direction beside a speed and a wind
  // chill or heat index beside a temperature are read first from the very record that gave the speed or the
  // temperature (`mate`), and only then as before, from the station's newest record and what the visit saw
  // (`noList`): an older record of the list is not asked. MEASURED on recorded day 20261206T0001Z, Atlanta: read
  // from the whole list, a gust of 24 mph sent at 22:50Z stood beside the speed of 23:15Z, whose record had none.
  const mate = (of: Reading | null, pick: (o: Observation) => number | null): Reading | null => {
    const record = of && !of.stale ? recordsOf(of.station).find((o) => o.time === of.time && pick(o) !== null) : undefined;
    const value = record ? pick(record) : null;
    return of && record && value !== null ? { value, station: of.station, time: record.time, stale: false } : null;
  };
  function ladder(pick: (o: Observation) => number | null, how: { steps12?: boolean; only?: string; pressure?: boolean; noList?: boolean } = {}): Reading | null {
    const walked = how.pressure ? pressureLadder : stations;
    for (const station of walked) {
      if (how.only !== undefined && station.id !== how.only) continue;
      for (const record of recordsOf(station.id, how.noList !== true)) {
        const value = fits(record, FRESH_MS) ? pick(record) : null;
        if (value !== null) return { value, station: station.id, time: record.time, stale: false };
      }
    }
    if (how.steps12) return null;
    let best: Reading | null = null;
    for (const station of walked) {
      for (const record of [replies.obs[station.id] ?? null, ...(replies.obsList[station.id] ?? [])]) {
        if (!record || !fits(record, STALE_MS)) continue;
        const value = pick(record);
        if (value !== null && (best === null || record.time > best.time)) best = { value, station: station.id, time: record.time, stale: true };
      }
    }
    return best;
  }
  /** A reading that reaches the screen: a stale one sets the state and gives its time. */
  const shown = (r: Reading | null): Reading | null => {
    if (r?.stale) {
      staleness.any = true;
      staleness.oldest = staleness.oldest === null ? r.time : Math.min(staleness.oldest, r.time);
    }
    if (r) staleness.first = staleness.first === null ? r.time : Math.min(staleness.first, r.time);
    return r;
  };
  const fahrenheit = (q: u.Quantity | null): number | null => within(q ? u.toFahrenheit(q) : null, BOUNDS.tempF);
  const percent = (q: u.Quantity | null): number | null => within(q ? u.toPercent(q) : null, BOUNDS.percent);
  const mph = (q: u.Quantity | null, bounds: readonly [number, number] = BOUNDS.windMph): number | null => within(q ? u.toMph(q) : null, bounds);
  const inHg = (q: u.Quantity | null): number | null => within(q ? u.toInHg(q) : null, BOUNDS.inHg);

  // -- the readings now (3.4, 3.7) --
  const temp = shown(ladder((o) => fahrenheit(o.temperature)));
  const windSpeed = shown(ladder((o) => mph(o.windSpeed)));
  const dirOf = (o: Observation): number | null => (o.windDirection ? u.toDegrees(o.windDirection) : null);
  const windDir = shown(mate(windSpeed, dirOf) ?? ladder(dirOf));
  // A GUST BELONGS TO ITS OWN SPEED. SEEN on a Live page, Dec 12, 2026, 8:44 AM MT, Stanley, Idaho: the nearest
  // station (KSNT) sent a wind of 0 and no gust, and the ladder, walking for the gust alone, took 30 mph from a
  // station of another valley, so Now read "Calm, Gusts 30". A station that sends a speed and no gust has measured
  // no gust; the gust is read from the station whose speed is shown, in a reading under 90 minutes old, or not at all.
  // With no speed from any station the gust walks the ladder as before (it then only helps to name the kind).
  const gustOf = (o: Observation): number | null => mph(o.windGust, BOUNDS.gustMph);
  const gust = mate(windSpeed, gustOf) ?? ladder(gustOf, { steps12: true, ...(windSpeed ? { only: windSpeed.station, noList: true } : {}) });
  // A DEW POINT SENSOR THAT HAS FAILED. SEEN on a Live page, Dec 12, 2026, 2:48 AM MT, San Juan, Puerto Rico: the
  // three nearest stations sent no values and the fourth (TJPS, Ponce) sent 26/M35, a dew point of -35 °C beside
  // 26 °C, and a humidity worked from it of 0.94 %. Both are inside the bounds of trap 3, so Now read "Humidity 1%,
  // Dew point -31°" on a morning the forecast gave a dew point of 73° for. A record whose dew point stands more than
  // `DEW_FAULT_F` from the forecast's for this hour is held to have no humidity and no dew point, and the ladder
  // (3.2) goes on to the next station, then to an older record, then hides the value. The forecast only judges the
  // reading: it never stands in for it. With no forecast to hand every record is taken as it was. A first form.
  const dewAhead = fahrenheit(hourly?.periods.find((p) => p.start <= instantMs && instantMs < p.end)?.dewpoint ?? null) ?? fahrenheit(layerAt(grid, 'dewpoint', instantMs));
  const dewSound = (o: Observation): boolean => {
    const here = fahrenheit(o.dewpoint);
    return dewAhead === null || here === null || Math.abs(here - dewAhead) <= DEW_FAULT_F;
  };
  const humidity = shown(ladder((o) => (dewSound(o) ? percent(o.relativeHumidity) : null)));
  const dew = shown(ladder((o) => (dewSound(o) ? fahrenheit(o.dewpoint) : null)));
  const visibility = shown(ladder((o) => within(o.visibility ? u.toMiles(o.visibility) : null, BOUNDS.miles)));
  const pressure = shown(ladder((o) => inHg(o.barometricPressure) ?? inHg(o.seaLevelPressure), { pressure: true }));
  const seaLevel = ladder((o) => (o.seaLevelPressure && inHg(o.seaLevelPressure) !== null ? u.paToHpa(o.seaLevelPressure.value) : null), { pressure: true });
  // Feels like is the reading of the station whose temperature is shown, for the same reason as the gust above: a
  // wind chill of the next station stood under a temperature it was not worked from (Stanley: 12° at a calm station,
  // "Feels like 8°" from a windy one). A station that sends neither leaves it to the forecast's grid (3.4).
  // A heat index is worked from the humidity, so a record whose dew point has failed (above) has no heat index
  // either. SEEN from the sources, Dec 13, 2026, 9:50 AM MT, Ponce, Puerto Rico: TJPS sent 33/M31, a humidity of
  // 0.92 % and a heat index of 29.4 °C worked from it, and Now read "91°, Feels like 85°" beside a humidity of 70%.
  // A wind chill is worked from the wind and stays.
  const own = temp ? { only: temp.station, noList: true } : {};
  const heatOf = (o: Observation): number | null => (dewSound(o) ? fahrenheit(o.heatIndex) : null);
  const chillOf = (o: Observation): number | null => fahrenheit(o.windChill);
  const feelsReading = mate(temp, heatOf) ?? mate(temp, chillOf) ?? ladder(heatOf, { steps12: true, ...own }) ?? ladder(chillOf, { steps12: true, ...own });
  // THE FORECAST'S FEELS LIKE BELONGS TO THE FORECAST'S TEMPERATURE (row 606, the lead's ruling D1208). A station that
  // sends neither a heat index nor a wind chill (50° to 80°, or a calm) left feels like to the grid, which is worked
  // from the temperature the forecast expected for the hour. SEEN from the sources, Dec 13, 2026, 9:49 AM MT: Adak
  // 19° with "Feels like 30°" in a calm, Jacksonville 67° with 72°. The grid's is shown only when the grid's own
  // temperature for the hour stands within `FEELS_GRID_WITHIN_F` of the reading shown, both as shown; else the words
  // and the number are hidden together. It is never moved towards the temperature.
  const gridFeelsF = ((): number | null => {
    const ahead = fahrenheit(layerAt(grid, 'temperature', instantMs));
    if (!temp || ahead === null || Math.abs(u.roundTemp(ahead) - u.roundTemp(temp.value)) > FEELS_GRID_WITHIN_F) return null;
    return fahrenheit(layerAt(grid, 'apparentTemperature', instantMs));
  })();
  const feelsF = feelsReading?.value ?? gridFeelsF;

  // -- the hours (3.5): h0 is the whole hour nearest the instant --
  const h0 = Math.floor((instantMs + HOUR_MS / 2) / HOUR_MS) * HOUR_MS;
  const periodAt = (start: number): Period | null => hourly?.periods.find((p) => p.start === start && p.end > instantMs) ?? null;
  const currentPeriod = hourly?.periods.find((p) => p.start <= instantMs && instantMs < p.end) ?? null;
  const intensityAt = (ms: number): Intensity => intensityOfGrid(weatherAt(grid, ms)) ?? 'moderate';
  /** The code of an hour: out of the icon address, else by the sky cover rule (4.6). */
  const codeAt = (icon: string | null, ms: number, use: 'now' | 'hour'): { code: string; word: 'day' | 'night' | null } | null => {
    const address = parseIconAddress(icon);
    const said = address ? chosenPart(address, use).code : null;
    if (address && said && knowsCode(said)) return { code: said, word: address.word };
    // No address, or one in a code this app cannot draw: the grid's own weather and sky, so the place is not left blank.
    const wet = codeOfGridWeather(weatherAt(grid, ms));
    const cover = percent(layerAt(grid, 'skyCover', ms));
    const code = wet ?? (cover === null ? null : u.skyCode(cover));
    return code ? { code, word: address?.word ?? null } : null;
  };
  interface Hour {
    start: number;
    look: Look | null;
    tempF: number | null;
    pop: number | null;
    windMph: number | null;
    humidity: number | null;
  }
  // THE CLOCK SHOWN (`clockMs`): the hours keep their weather and are named by the clock. The bar starts at the whole
  // hour nearest the clock, and that hour names the first of `hours` (`hour[1]`, as the ring counts it: src/scenes/ring.ts,
  // `ringHourAt`), each hour after it one hour on. Where the clock is the instant the bar starts at h0 and the hours are
  // named by their own starts.
  const barFrom = Math.floor((clockMs + HOUR_MS / 2) / HOUR_MS) * HOUR_MS;
  const listOn = barFrom - h0;
  // In `hours`, the first hour of the list on Now: the first whole hour after the clock.
  const firstListed = barFrom > clockMs ? 0 : 1;
  const hours: Hour[] = [];
  for (let k = 0; k < HOURS_HELD; k += 1) {
    const start = h0 + k * HOUR_MS;
    const period = periodAt(start);
    if (!period) break;
    const tempF = fahrenheit(period.temperature) ?? fahrenheit(layerAt(grid, 'temperature', start));
    const code = codeAt(period.icon, start, 'hour');
    // The hour's sun or moon is the sky's at the hour its label names (`start + listOn`): the clock that names an hour names its day or night.
    const look = code ? hourLookOf({ code: code.code, day: isDay(start + listOn, code.word), intensity: intensityAt(start), moon: moonAt(start + listOn), tempF, feelsF: fahrenheit(layerAt(grid, 'apparentTemperature', start)) }) : null;
    const pop = percent(period.pop);
    const spoken = u.parseSpeedText(period.windSpeedText);
    hours.push({
      start,
      look,
      tempF,
      pop,
      windMph: k === 0 ? (windSpeed?.value ?? null) : (mph(layerAt(grid, 'windSpeed', start)) ?? within(spoken, BOUNDS.windMph)),
      humidity: k === 0 ? (humidity?.value ?? null) : (percent(period.relativeHumidity) ?? percent(layerAt(grid, 'relativeHumidity', start))),
    });
  }
  // A kind's place by the step of the Map's bar (`ownSteps`): row 0 is what the place reads now, the rows after are its hours.
  const steps: PlaceStep[] | undefined = input.ownSteps === true
    ? hours.map((h, k): PlaceStep => {
        const at = k === 0 ? instantMs : h.start;
        const way = layerAt(grid, 'windDirection', at);
        return {
          tempF: k === 0 ? (temp?.value ?? h.tempF) : h.tempF,
          windMph: h.windMph,
          windFromDeg: k === 0 && windDir ? windDir.value : way ? u.toDegrees(way) : null,
          cloud: percent(layerAt(grid, 'skyCover', at)),
        };
      })
    : undefined;
  const popShown = (pop: number | null, icon: string | null | undefined): number | null => {
    const whole = pop === null ? null : u.roundPercent(pop);
    return whole !== null && whole >= POP_SHOWN_FROM && isWetIcon(icon) ? whole : null;
  };

  // -- the condition now (3.4) and the kind (4.5) --
  const warningsHere = (alerts?.warnings ?? []).filter((w) => isActive(w, instantMs) && holdsPlace(w, place));
  const recordFound = (() => {
    for (const station of stations) {
      for (const o of recordsOf(station.id)) {
        const address = fits(o, FRESH_MS) ? parseIconAddress(o.icon) : null;
        if (address && knowsCode(chosenPart(address, 'now').code)) return o;
      }
    }
    return null;
  })();
  // A check's word for the sky now (`?sky=cloudy`, ./skyword.ts; a visitor's page alone writes it): the record's icon and words are read as a mostly cloudy sky's, and with no record the period's icon. No word: the record itself.
  const skyAsked = skyWord() !== null;
  const iconRecord = skyAsked && recordFound ? { ...recordFound, icon: cloudyIcon(recordFound.icon), textDescription: SKY_WORDS } : recordFound;
  const nowCode = iconRecord ? codeAt(iconRecord.icon, instantMs, 'now') : currentPeriod ? codeAt(skyAsked ? cloudyIcon(currentPeriod.icon) : currentPeriod.icon, instantMs, 'now') : null;
  const sunNow = sunAt(instantMs);
  // The look of now at a moment: the set's own weather under the sun and the moon of that moment.
  const lookAt = (ms: number) => nowCode
    ? kindOf({
        code: nowCode.code,
        day: isDay(ms, nowCode.word),
        intensity: (iconRecord ? intensityOfText(iconRecord.textDescription) : null) ?? intensityAt(instantMs),
        moon: moonAt(ms),
        sunAltitudeDeg: sunAt(ms)?.altitudeDeg ?? null,
        inTornadoWarning: warningsHere.some((w) => w.event === TORNADO_WARNING),
        inThunderstormWarning: warningsHere.some((w) => w.event === THUNDERSTORM_WARNING),
        skyCoverPercent: percent(layerAt(grid, 'skyCover', instantMs)),
        auroraA: input.auroraA ?? null,
        windMph: windSpeed?.value ?? null,
        gustMph: gust?.value ?? null,
        tempF: temp?.value ?? null,
        feelsF,
      })
    : null;
  // The kind is the set's own, at its instant. What is SHOWN of now, its words and its icon, is read at the clock
  // (`clockMs`): the sun and the moon follow the clock while the weather stays the set's (kit/spec/DATA.md 1.3, 10.10).
  const nowLook = lookAt(instantMs), nowShown = lookAt(clockMs);
  const kind = nowLook?.kind ?? null;
  if (nowLook && nowShown) {
    put('now.condition', nowShown.words, nowShown.icon, lower(nowShown.words), { short: nowShown.short, ...(iconRecord ? { station: iconRecord.stationId ?? undefined, time: iconRecord.time } : {}) });
    put('now.icon', nowShown.icon, nowShown.icon, lower(nowShown.words));
    put('now.kind', nowLook.kind, nowLook.kind);
  }
  if (temp) put('now.temp', u.writeTemp(temp.value), temp.value, u.speakTemp(temp.value), from(temp));
  else {
    // Only the hourly period containing this instant can fill the display.
    // Never let a forecast satisfy the station or freshness checks for now.temp.
    const forecastF = fahrenheit(currentPeriod?.temperature ?? null);
    if (forecastF !== null) put('now.forecastTemp', u.writeTemp(forecastF), forecastF, 'Forecast, ' + u.speakTemp(forecastF));
  }
  if (feelsF !== null) put('now.feels', u.writeTemp(feelsF), feelsF, u.speakTemp(feelsF));
  if (kind === 'rainbow' && sunNow) {
    const centre = (sunNow.azimuthDeg + 180) % 360;
    put('now.note', sentence([copy.note.rainbow[0], copy.note.rainbowIn(centre > 0 && centre < 180 ? 'eastern' : 'western')]), centre);
  } else if (kind === 'stars' || kind === 'full_moon' || kind === 'northern_lights') {
    put('now.note', copy.note[kind].join(' '), kind);
  }

  // -- today high and low (3.4), with the traps of 11.3 --
  const today = u.zoneParts(instantMs, zone);
  const localInstant = (dayOffset: number, hour: number): number => u.instantOfLocal(today.year, today.month, today.day + dayOffset, hour, 0, zone);
  const noon = localInstant(0, 12);
  const fiveAm = today.hour < 6 ? localInstant(0, 5) : localInstant(1, 5);
  const dateOf = (ms: number): number => u.localDateKey(ms, zone);
  const todayKey = dateOf(instantMs);
  const upcoming = (forecast?.periods ?? []).filter((p) => p.end > instantMs);
  // The forecast's high of today and low of the night (3.4). The spec's entry covers local noon, and the coming 5 AM. An
  // office that sends its grid again in the afternoon begins today's entry at that hour, so none covers noon, and the
  // high was gone for the evening: fault row 525 (MEASURED Dec 12, 2026, 10:48 PM MT, 30 places: 14 had no entry covering
  // noon, and each of the 14 had one of the same local date beginning at 2 PM to 4 PM). So the entry taken is the first
  // that reaches past noon and begins on the local date; for the low, the first that reaches past that 5 AM and begins
  // before the noon after it. Another day's entry is never taken: with none of the day's, the forecast's period, then hide.
  const entryIn = (name: string, after: number, before: number): u.Quantity | null => {
    const layer = grid?.layers[name];
    if (!layer || layer.unit === null) return null;
    const hit = layer.values.find((v) => v.end > after && v.start < before);
    return hit ? { value: hit.value, unit: layer.unit } : null;
  };
  const todayGridHighF = fahrenheit(entryIn('maxTemperature', noon, localInstant(1, 0)));
  const forecastHigh = todayGridHighF ?? fahrenheit(upcoming.find((p) => p.isDaytime === true && dateOf(p.start) === todayKey)?.temperature ?? null);
  const forecastLow = fahrenheit(entryIn('minTemperature', fiveAm, fiveAm + 7 * HOUR_MS)) ?? fahrenheit(upcoming.find((p) => p.isDaytime === false)?.temperature ?? null);

  const tonightEnd = fiveAm + HOUR_MS;
  const tonightTemps = hours.filter((h) => h.start <= tonightEnd && h.tempF !== null).map((h) => h.tempF as number);
  // The larger and the smaller are chosen on the rounded numbers; the one kept is written from its own unrounded value.
  const byRounded = (all: (number | null)[], better: (a: number, b: number) => boolean): number | null => {
    let best: number | null = null;
    for (const x of all) if (x !== null && (best === null || better(u.roundTemp(x), u.roundTemp(best)))) best = x;
    return best;
  };
  const highF = forecastHigh === null ? null : byRounded([forecastHigh, temp?.value ?? null], (a, b) => a > b);
  const lowF = forecastLow === null ? null : byRounded([forecastLow, temp?.value ?? null, ...tonightTemps], (a, b) => a < b);

  // -- the hour values by name (3.5) --
  const pressureSteps = input.pressureSteps ?? null;
  const s0 = pressureSteps?.[0] ?? null;
  // The change of the past 3 hours at the station of the pressure shown, in its own field (3.7): `pres.past3` below.
  const changeOf = (station: string, value: number, time: number): { past3: number | null; trend: number | null } => {
    const record = [replies.obs[station] ?? null, ...(replies.obsList[station] ?? [])].find((o) => o !== null && o.time === time) ?? null;
    const field = record && inHg(record.barometricPressure) === null ? 'seaLevelPressure' : 'barometricPressure';
    const all = (replies.obsList[station] ?? [])
      .map((o) => ({ value: inHg(o[field]), gap: time - o.time }))
      .filter((r): r is { value: number; gap: number } => r.value !== null)
      .sort((a, b) => Math.abs(a.gap - PAST3_NEAREST_MS) - Math.abs(b.gap - PAST3_NEAREST_MS));
    const earlier = all.find((r) => Math.abs(r.gap - PAST3_NEAREST_MS) <= PAST3_WINDOW_MS);
    if (earlier) return { past3: value - earlier.value, trend: value - earlier.value };
    // No reading 3 hours back: the word alone is worked from the nearest within its reach, at the rate of 3 hours. The
    // figure "past 3 hours" is not: it is shown only from a reading that stands 3 hours back.
    const reached = all.find((r) => r.gap >= TREND_REACH_FROM_MS && r.gap <= TREND_REACH_TO_MS);
    return { past3: null, trend: reached ? ((value - reached.value) * PAST3_NEAREST_MS) / reached.gap : null };
  };
  const { past3, trend: trendChange } = ((): { past3: number | null; trend: number | null } => {
    if (!pressure) return { past3: null, trend: null };
    const own = changeOf(pressure.station, pressure.value, pressure.time);
    if (own.trend !== null) return own;
    // The station shown has nothing in reach: the WORD alone from the next station of the ladder that has a fresh
    // reading and one in reach (the lead's ruling D760). The figure stays the shown station's own.
    for (const station of stations) {
      if (station.id === pressure.station) continue;
      const next = ladder((o) => inHg(o.barometricPressure) ?? inHg(o.seaLevelPressure), { steps12: true, only: station.id });
      const trend = next ? changeOf(next.station, next.value, next.time).trend : null;
      if (trend !== null) return { past3: null, trend };
    }
    return own;
  })();
  const hourPressure = (k: number): number | null => {
    if (!pressure) return null;
    if (k === 0) return pressure.value;
    const sk = pressureSteps?.[k] ?? null;
    if (s0 !== null && sk !== null) return within(pressure.value + u.hpaToInHg(sk - s0), BOUNDS.inHg);
    // A kind's set (`carryPressure`): no step of the field; the past 3 hours' change carried on, hour by hour.
    return input.carryPressure === true && past3 !== null ? within(pressure.value + (past3 * k * HOUR_MS) / PAST3_NEAREST_MS, BOUNDS.inHg) : null;
  };
  // The names (SCREENS.md, Now and the hour charts): hour[0] is NOW itself, the
  // readings; hour[1] is h0 and hour[k] the whole hour k - 1 after it. NOW stands
  // in for h0 on the charts, so hour[1] has no chart value of its own: the eight
  // columns are hour[0], then hour[2] to hour[8].
  if (hours.length > 0) {
    put('hour[0].label', copy.nowLabel, clockMs);
    if (nowShown) put('hour[0].icon', nowShown.icon, nowShown.icon, lower(nowShown.words), { short: nowShown.short });
    if (temp) put('hour[0].temp', u.writeTemp(temp.value), temp.value, u.speakTemp(temp.value));
  }
  hours.forEach((h, index) => {
    const k = index + 1;
    put(`hour[${k}].label`, u.writeHour(h.start + listOn, zone), h.start + listOn);
    if (h.look) put(`hour[${k}].icon`, h.look.icon, h.look.icon, lower(h.look.words), { short: h.look.words });
    if (h.tempF !== null) put(`hour[${k}].temp`, u.writeTemp(h.tempF), h.tempF, u.speakTemp(h.tempF));
    const pop = popShown(h.pop, h.look?.icon);
    if (pop !== null) put(`hour[${k}].pop`, u.writePercent(pop), pop, u.speakPercent(pop));
    if (index < CHART_COLUMNS) {
      const chart = index === 0 ? 0 : k;
      if (h.windMph !== null) put(`hour[${chart}].wind`, u.writeSpeedNumber(h.windMph), h.windMph, u.speakSpeed(h.windMph));
      if (h.humidity !== null) put(`hour[${chart}].hum`, `${u.roundPercent(h.humidity)}`, h.humidity, u.speakPercent(h.humidity));
      const p = hourPressure(index);
      if (p !== null) put(`hour[${chart}].pres`, u.writePressureNumber(p), p, u.speakPressure(p));
    }
  });

  // -- the Map's time bar (7.3): step 0 is NOW, step k the whole hour nearest the instant plus k hours, written in the
  // place's own zone with no zone letters; `raw` is the step's instant. A screen takes every third or sixth of them. --
  put('bar[0].label', copy.nowLabel, barFrom);
  for (let k = 1; k <= BAR_STEPS; k += 1) put(`bar[${k}].label`, u.writeHour(barFrom + k * HOUR_MS, zone), barFrom + k * HOUR_MS);

  // -- tonight.summary (3.11) --
  const rainEnds = (() => {
    const first = hours[firstListed];
    if (!first || !(isRainIcon(nowLook?.icon) || isRainIcon(first.look?.icon))) return null;
    return hours.find((h, k) => k > firstListed && h.start - instantMs <= RAIN_ENDS_WITHIN_HOURS * HOUR_MS && h.look !== null && !isRainIcon(h.look.icon) && h.pop !== null && u.roundPercent(h.pop) !== null && (u.roundPercent(h.pop) as number) < RAIN_ENDS_POP_UNDER) ?? null;
  })();
  const fourAm = today.hour < 4 ? localInstant(0, 4) : localInstant(1, 4);
  const elevenPm = fourAm - 5 * HOUR_MS;
  const everyHour = (fromMs: number, toMs: number, icons: string[]): boolean => {
    const span = hours.filter((h) => h.start >= fromMs && h.start <= toMs);
    const last = hours[hours.length - 1];
    return span.length > 0 && !!last && last.start >= toMs && span.every((h) => h.look !== null && icons.includes(h.look.icon));
  };
  const CLEAR_NIGHT_ICONS = ['I06', 'I07', 'I08', 'I37', 'I38', 'I39'];
  const clearOvernight = everyHour(Math.max(rainEnds?.start ?? 0, elevenPm, hours[firstListed]?.start ?? 0), fourAm, CLEAR_NIGHT_ICONS);
  const elevenAm = today.hour < 11 ? localInstant(0, 11) : localInstant(1, 11);
  const sunnyMorning = everyHour(Math.max(elevenAm - 4 * HOUR_MS, hours[firstListed]?.start ?? 0), elevenAm, ['I01', 'I02']);
  const rainEndsHour = rainEnds ? u.writeHour(rainEnds.start + listOn, zone) : null;
  put('tonight.summary', sentence([rainEndsHour ? `Rain ends by ${rainEndsHour}.` : null, clearOvernight ? 'Clear overnight.' : null, sunnyMorning ? 'A sunny morning.' : null]), rainEnds?.start ?? null);
  if (rainEnds && rainEndsHour) put('tonight.rain_ends', rainEndsHour, rainEnds.start + listOn);

  // -- the week (3.6) --
  interface Day {
    noon: number;
    icon: string | null;
    highF: number | null;
    lowF: number | null;
  }
  const days: Day[] = [];
  if (forecast) {
    for (let d = 0; d < DAYS_HELD; d += 1) {
      const dayNoon = localInstant(d, 12);
      const key = dateOf(dayNoon);
      const dayPeriod = upcoming.find((p) => p.isDaytime === true && dateOf(p.start) === key) ?? null;
      const nightPeriod = upcoming.find((p) => p.isDaytime === false && dateOf(p.start) === key && u.zoneParts(p.start, zone).hour >= 12) ?? null;
      const iconPeriod = dayPeriod ?? (d === 0 ? (upcoming[0] ?? null) : null);
      let look: Look | null = null;
      if (iconPeriod) {
        const code = codeAt(iconPeriod.icon, iconPeriod.start, 'hour');
        const day = dayPeriod ? true : isDay(instantMs, code?.word ?? null);
        const strongest = intensityOfGrid((grid?.weather ?? []).filter((w) => w.start < iconPeriod.end && w.end > Math.max(iconPeriod.start, instantMs)).flatMap((w) => w.value)) ?? 'moderate';
        const t = fahrenheit(iconPeriod.temperature);
        // Rule 6 of 4.5 reads a day's high: every other day's daytime period holds it, and TODAY's high is today high (3.6, 3.4), which the
        // first period no longer holds once the reply starts at Tonight (it holds the night's low). Rule 7 reads the period's own, as before.
        const todayHot = d === 0 && highF !== null && highF >= HOT_FROM_F;
        look = code ? hourLookOf({ code: code.code, day, intensity: strongest, moon: day ? null : moonAt(instantMs), tempF: todayHot ? highF : t, feelsF: null }) : null;
      }
      const high = d === 0 ? highF : fahrenheit(dayPeriod?.temperature ?? null);
      // After midnight the 14 periods end on the seventh day's daytime, so that day has no night period (the night kinds, at 1 AM):
      // its low is then the grid's own for that night, read at 5 AM of the morning after, as today's is (`fiveAm`).
      const low = d === 0 ? lowF : (fahrenheit(nightPeriod?.temperature ?? null) ?? fahrenheit(layerAt(grid, 'minTemperature', localInstant(d + 1, 5))));
      days.push({ noon: dayNoon, icon: look?.icon ?? null, highF: high, lowF: low });
      put(`day[${d}].name`, d === 0 ? u.TODAY : u.writeWeekdayShort(dayNoon, zone), dayNoon, d === 0 ? copy.title.today : u.writeWeekday(dayNoon, zone));
      if (look) put(`day[${d}].icon`, look.icon, look.icon, lower(look.words), { short: look.words });
      if (high !== null) put(`day[${d}].high`, u.writeTemp(high), high, u.speakTemp(high));
      if (low !== null) put(`day[${d}].low`, u.writeTemp(low), low, u.speakTemp(low));
      const pops = [dayPeriod, nightPeriod, d === 0 && !dayPeriod ? iconPeriod : null].map((p) => (p ? percent(p.pop) : null)).filter((x): x is number => x !== null);
      const pop = popShown(pops.length > 0 ? Math.max(...pops) : null, look?.icon);
      if (pop !== null) put(`day[${d}].pop`, u.writePercent(pop), pop, u.speakPercent(pop));
    }
  }
  const todayHigh = days[0]?.highF ?? null;
  let warmest: Day | null = null;
  for (const day of days.slice(1)) if (day.highF !== null && (warmest === null || u.roundTemp(day.highF) > u.roundTemp(warmest.highF as number))) warmest = day;
  const warmestHolds = warmest !== null && todayHigh !== null && u.roundTemp(warmest.highF as number) >= u.roundTemp(todayHigh) + WARMEST_OVER_TODAY;
  const thunderDay = days.slice(1).find((day) => day.icon === 'I17' || day.icon === 'I18') ?? null;
  put(
    'week.summary',
    sentence([warmestHolds && warmest ? `Warmest on ${u.writeWeekday(warmest.noon, zone)}.` : null, thunderDay ? `${copy.thunderstorms.canonical} ${u.writeWeekday(thunderDay.noon, zone)} afternoon.` : null]),
    warmestHolds && warmest ? warmest.noon : null,
  );

  // -- wind (3.7) --
  if (windSpeed) {
    const calm = u.isCalm(windSpeed.value);
    put('wind.speed', u.writeSpeed(windSpeed.value), windSpeed.value, u.speakSpeed(windSpeed.value), { short: calm ? u.CALM : u.writeSpeedNumber(windSpeed.value), ...from(windSpeed) });
    put('wind.scale', u.windScale(windSpeed.value), u.roundMph(windSpeed.value));
    if (!calm && windDir) {
      const point = u.pointOf(windDir.value);
      put('wind.dir', point, windDir.value, lower(u.writeFromDirection(windDir.value)), { short: point, ...from(windDir) });
      put('wind.dir_words', u.writeFromDirection(windDir.value), point);
      put('wind.dir_fact', u.writeDirectionFact(windDir.value), windDir.value, `${lower(u.writeFromDirection(windDir.value))}, ${u.speakDegrees(windDir.value)}`);
      put('wind.deg', u.writeDegrees(windDir.value), u.roundDegrees(windDir.value), u.speakDegrees(windDir.value));
    }
    // Trap 4: a gust is shown only when it is at least 3 mph above the speed, both rounded.
    if (gust && u.roundMph(gust.value) >= u.roundMph(windSpeed.value) + GUST_OVER_SPEED_MPH) {
      put('wind.gust', u.writeSpeed(gust.value), gust.value, u.speakSpeed(gust.value), { short: u.writeSpeedNumber(gust.value), ...from(gust) });
    }
    const later = hours.slice(1, CHART_COLUMNS).flatMap((h) => (h.windMph === null ? [] : [{ mph: h.windMph, start: h.start }]));
    if (later.length > 0) {
      const now = u.roundMph(windSpeed.value);
      const lowest = later.reduce((a, b) => (u.roundMph(b.mph) < u.roundMph(a.mph) ? b : a));
      const highest = later.reduce((a, b) => (u.roundMph(b.mph) > u.roundMph(a.mph) ? b : a));
      // WHEN. SEEN on a Live page, Dec 12, 2026, 8:44 AM MT, Stanley, Idaho: "Rising to 6 mph overnight." over hours
      // that ran to 4 PM. The seven hours are the night's only from late afternoon (the hour of the pressure outlook,
      // 3.11) until 4 AM; at any other time the sentence names the hour of the figure it gives.
      // SEEN on a Live page, Dec 13, 2026, 3:50 AM in New York: "Rising to 8 mph overnight." for a figure of 11 AM.
      // The hour of the figure is the night's too, or the sentence names it.
      const nightHour = (ms: number): boolean => ((h) => h >= WIND_OVERNIGHT_FROM_HOUR || h < WIND_NIGHT_ENDS_HOUR)(u.zoneParts(ms, zone).hour);
      const when = (hour: { start: number }): string => ((today.hour >= WIND_OVERNIGHT_FROM_HOUR || today.hour < WIND_OVERNIGHT_TO_HOUR) && nightHour(hour.start) ? 'overnight' : `by ${u.writeHour(hour.start + listOn, zone)}`);
      if (u.roundMph(lowest.mph) <= now - EASING_UNDER_NOW_MPH && !u.isCalm(lowest.mph)) put('wind.outlook', `Easing to ${u.writeSpeed(lowest.mph)} ${when(lowest)}.`, lowest.mph);
      else if (u.roundMph(highest.mph) >= now + RISING_OVER_NOW_MPH) put('wind.outlook', `Rising to ${u.writeSpeed(highest.mph)} ${when(highest)}.`, highest.mph);
    }
  }

  // -- humidity (3.7) --
  if (humidity) put('hum.value', u.writePercent(humidity.value), humidity.value, u.speakPercent(humidity.value), { short: `${u.roundPercent(humidity.value)}`, ...from(humidity) });
  if (dew) {
    // Trap 5: a dew point above the temperature, both rounded, is shown equal to the temperature.
    const dewShown = temp && u.roundTemp(dew.value) > u.roundTemp(temp.value) ? temp.value : dew.value;
    put('hum.dew', u.writeTemp(dewShown), dewShown, u.speakTemp(dewShown), from(dew));
    put('hum.comfort', u.comfortWord(dewShown), u.roundTemp(dewShown));
  }
  if (visibility) put('hum.visibility', u.writeDistance(visibility.value), visibility.value, u.speakDistance(visibility.value), from(visibility));

  // -- the scene's air (for scenes only; no screen shows these) --
  // Each is given only where the set holds a source for it. An absent one leaves the scene on the figure of the kind.
  const cover = percent(layerAt(grid, 'skyCover', instantMs));
  if (cover !== null) put('air.cover', u.writePercent(cover), cover);
  const rainInH = ((): number | null => {
    const lastHour = iconRecord?.precipitationLastHour ?? null;
    if (lastHour && isMm(lastHour.unit) && lastHour.value >= 0) return u.mmhToInh(lastHour.value);
    const span = grid?.layers.quantitativePrecipitation?.values.find((v) => v.start <= instantMs && instantMs < v.end) ?? null;
    const hoursOfSpan = span ? (span.end - span.start) / HOUR_MS : 0;
    if (span && isMm(grid?.layers.quantitativePrecipitation?.unit ?? null) && span.value >= 0 && hoursOfSpan > 0 && hoursOfSpan <= AIR_RAIN_SPAN_MOST_H) return u.mmhToInh(span.value / hoursOfSpan);
    return null;
  })();
  if (rainInH !== null) put('air.rain', u.writeRainRate(rainInH), rainInH);
  if (kind === 'snow' || kind === 'blizzard') {
    const strength = (iconRecord ? intensityOfText(iconRecord.textDescription) : null) ?? intensityOfGrid(weatherAt(grid, instantMs));
    if (strength) put('air.snow', strength, strength);
  }
  if (visibility) put('air.visibility', u.writeDistance(visibility.value), visibility.value);
  const nextSunrise = sky ? sky.nextSunrise(instantMs, skyPlace) : null;
  let lowTonight: number | null = null;
  if (humidity && sky) {
    // SEEN on a Live page, Dec 13, 2026, 4:58 AM in San Juan: "LOWEST TODAY 76%" over a chart that fell to 60% by noon.
    // The screen names the figure TODAY from 4 AM (R18); before that day's sunrise the hours to it are the night's
    // last, so the day to come is taken in: the hours run to the sunrise after the next (as far as the hours held reach).
    const h0Hour = hours.length > 0 ? u.zoneParts(hours[0]!.start + listOn, zone).hour : null;
    const beforeTheDay = h0Hour !== null && h0Hour >= LOWEST_TODAY_FROM_HOUR && h0Hour < 12 && !sky.isDay(instantMs, skyPlace);
    // The sky looks one day ahead: asked from 12 hours after the first sunrise, the next one found is the day after's.
    // NO SUNRISE IN THAT DAY: the hours held all stand in, since none of them is past a sunrise. MEASURED Dec 13, 2026:
    // Utqiagvik in its polar night had no "LOWEST" fact at all, and Denver had none for 54 s after each sunrise (the
    // next one comes a minute later than a day on, Dec 5), so the fact left the Humidity page and came back.
    const until = nextSunrise === null ? Infinity : beforeTheDay ? (sky.nextSunrise(nextSunrise + 12 * HOUR_MS, skyPlace) ?? nextSunrise) : nextSunrise;
    const through = hours.filter((h) => h.start <= until && h.humidity !== null).map((h) => h.humidity as number);
    if (through.length > 1) lowTonight = through.reduce((a, b) => ((u.roundPercent(b) ?? 101) < (u.roundPercent(a) ?? 101) ? b : a));
  }
  if (lowTonight !== null) {
    put('hum.low_tonight', u.writePercent(lowTonight), lowTonight, u.speakPercent(lowTonight), { short: `${u.roundPercent(lowTonight)}` });
    const drop = humidity ? (u.roundPercent(humidity.value) as number) - (u.roundPercent(lowTonight) as number) : 0;
    if (isRainKind(kind) && drop >= DRIER_FROM && drop <= DRIER_MOST) put('hum.outlook', 'A little drier once the rain ends.', drop);
  }

  // -- pressure (3.7) --
  if (pressure) {
    put('pres.value', u.writePressure(pressure.value), pressure.value, u.speakPressure(pressure.value), { short: u.writePressureNumber(pressure.value), ...from(pressure) });
    // The same station and the same field as the pressure shown (`past3`, above).
    if (past3 !== null) {
      const change = past3;
      put('pres.past3', u.writePressureChange(change), change, u.speakPressureChange(change));
    }
    if (trendChange !== null) put('pres.trend', u.trendWord(trendChange), u.roundInHg(trendChange), lower(u.trendWord(trendChange)));
    const column7 = hourPressure(CHART_COLUMNS - 2);
    if (column7 !== null) {
      // Trap 6: the change shown is the difference of the two columns as shown.
      const change = u.shownPressureChange(pressure.value, column7);
      put('pres.next6', u.writePressureChange(change), change, u.speakPressureChange(change));
      const size = Math.abs(change);
      if (size >= PRESSURE_OUTLOOK_FROM && today.hour >= PRESSURE_OUTLOOK_AFTER_HOUR) {
        const word = change > 0 ? copy.trend.rising : copy.trend.falling;
        const said = `${word}${size <= PRESSURE_SLOWLY_MOST ? ' slowly' : ''} overnight.`;
        // D1015 (e). SEEN on a Live page of Honolulu, Dec 13, 2026: "Rising" (the station's past 3 hours) over "Falling
        // slowly overnight." (the next 6). The two may differ only as a turn: when the word above points the other way,
        // the sentence leads with "Then".
        const past = trendChange === null ? null : u.trendWord(trendChange);
        const turns = (past === copy.trend.rising && change < 0) || (past === copy.trend.falling && change > 0);
        put('pres.outlook', turns ? `Then ${lower(said)}` : said, change);
      }
    }
  }
  if (seaLevel) put('pres.sea_level', `${u.roundHalfUp(seaLevel.value)}`, seaLevel.value, null, from(seaLevel));

  // -- sun and moon (3.7, D43), through the port: at the clock shown, the sky's own times --
  if (sky) {
    const minute = (ms: number | null): number | null => (ms === null ? null : u.nearestMinute(ms));
    const clock = (name: string, ms: number | null): void => {
      if (ms !== null) put(name, u.writeClock(ms, zone), ms);
    };
    const times = sky.sunTimes(clockMs, skyPlace);
    const rise = minute(times.sunriseMs);
    const set = minute(times.sunsetMs);
    const next = times.next === 'sunset' ? set : times.next === 'sunrise' ? rise : null;
    // Neither a sunrise nor a sunset within 24 hours (far northern Alaska): the event waited for is still said, a sunrise
    // while the sun is down and a sunset while it is up, with no time; the Sun page then reads "No sunrise today." or
    // "No sunset today." (SCREENS, screen 7). SEEN on a Live page, Utqiagvik, Dec 12, 2026: the name was not given, so
    // the page stood with "SUNSET", no reading and no line in the polar night.
    const waited = times.next ?? (times.sunIsUp ? 'sunset' : 'sunrise');
    put('sun.next', waited, waited);
    clock('sun.next_time', next);
    clock('sun.rise', rise);
    clock('sun.set', set);
    if (next !== null) {
      const minutes = u.minutesBetween(clockMs, next);
      put('sun.until', u.writeUntil(minutes), minutes, u.speakUntil(minutes), { short: u.writeUntil(minutes, 'short') });
    }
    // The length of day is worked from its two ends as shown (5.2).
    const dayRise = minute(times.daySunriseMs);
    const daySet = minute(times.daySunsetMs);
    if (dayRise !== null && daySet !== null && daySet > dayRise) {
      const minutes = u.minutesBetween(dayRise, daySet);
      put('sun.daylight', u.writeLength(minutes), minutes, u.speakLength(minutes));
    }
    clock('sun.last_light', minute(times.lastLightMs));
    clock('sun.first_light', minute(times.firstLightMs));
    const clockDay = u.zoneParts(clockMs, zone), sunShown = clockMs === instantMs ? sunNow : sunAt(clockMs);
    const evening = clockDay.hour >= 12;
    if (sunShown && sunShown.altitudeDeg > 0 && sunShown.altitudeDeg <= GOLDEN_SUN_MOST_DEG && evening && (kind === 'sunny' || kind === 'partly_cloudy' || kind === 'showers' || kind === 'rainbow')) {
      put('sun.outlook', 'Golden light until the sun goes down.', sunShown.altitudeDeg);
    }

    const moon = sky.moon(clockMs, skyPlace);
    put('moon.lit', u.writeMoonLit(moon.litPercent), moon.litPercent, `${u.speakMoonLit(moon.litPercent)} lit`, { short: `${u.roundMoonLit(moon.litPercent)}` });
    put('moon.phase', moon.phaseName, moon.waxing, lower(moon.phaseName));
    // Each stays through the gap after it (the next one comes about 50 minutes later in the day): looked for 36 hours on,
    // and one that does not fall on the day of the page's own clock says its day, "Mon 10:59 AM" (fault row 534; the lead's
    // D1294, item 9: at 12:59 PM a rise of 10:59 AM the next morning read as if it were today's, after a set of 8:54 PM).
    const inReach = (ms: number | null): number | null => (ms !== null && ms - clockMs <= 36 * HOUR_MS ? u.nearestMinute(ms) : null);
    const moonClock = (name: string, ms: number | null): void => {
      if (ms === null) return;
      const time = u.writeClock(ms, zone), day = dateOf(ms) !== dateOf(clockMs) ? u.writeWeekday(ms, zone) : null;
      put(name, day === null ? time : `${day.slice(0, 3)} ${time}`, ms, day === null ? time : `${day} ${time}`);
    };
    const moonTimes = sky.moonTimes(clockMs, skyPlace);
    const moonset = inReach(moonTimes.moonsetMs);
    moonClock('moon.set', moonset);
    moonClock('moon.rise', inReach(moonTimes.moonriseMs));
    const full = moonTimes.nextFullMoonMs;
    if (full !== null) put('moon.next_full', dateOf(full) === dateOf(clockMs) ? copy.fullMoonTonight : u.writeMonthDay(full, zone), full);
    // The sentence, from the moon's own events (src/data/moonWords.ts); "Stars after." by the kit's rule of 3.11.
    const localAt = (dayOffset: number, hour: number): number => u.instantOfLocal(clockDay.year, clockDay.month, clockDay.day + dayOffset, hour, 0, zone);
    const moonriseShown = inReach(moonTimes.moonriseMs);
    const darkAt = (ms: number | null): boolean => ms !== null && (sunAt(ms)?.altitudeDeg ?? 0) <= 0;
    const said = moonSentence({ hour: clockDay.hour, noonMs: localAt(0, 12), eveningMs: localAt(0, 18), midnightMs: localAt(1, 0), nextNoonMs: localAt(1, 12), moonsetMs: moonset, moonriseMs: moonriseShown, moonsetDark: darkAt(moonset), moonriseDark: darkAt(moonriseShown), altitudeDeg: moon.altitudeDeg });
    const starsAfter = said.setMs !== null && everyHour(Math.max(said.setMs - listOn, hours[0]?.start ?? 0), fourAm, ['I06', 'I07']);
    put('moon.outlook', starsAfter ? `${said.words} ${MOON_WORDS.stars}` : said.words, said.setMs ?? clockMs);
  }

  // The oldest reading's time is named as far on as the clock is, so it stays before the stamp it is shown under.
  const oldest = staleness.oldest === null ? null : staleness.oldest + (clockMs - instantMs);
  const staleTime: Written | null = oldest === null ? null : { text: u.writeClock(oldest, zone), spoken: u.writeClock(oldest, zone), raw: oldest };
  const first = staleness.first === null ? null : staleness.first + (clockMs - instantMs);
  const readTime: Written | null = first === null ? null : { text: u.writeClock(first, zone), spoken: u.writeClock(first, zone), raw: first };
  return {
    id: place.id,
    instantMs,
    zone,
    ...(input.visitor ? { periods: { hourly, daily: forecast, todayGridHighF } } : {}),
    values,
    hourCount: hours.length === 0 ? 0 : hours.length + 1,
    ...(steps && steps.length > 0 ? { steps } : {}),
    dayCount: days.length,
    listFrom: firstListed + 1,
    kind,
    state: down.length > 0 ? 'source-down' : staleness.any ? 'stale' : null,
    down,
    staleTime,
    readTime,
    warnings: warningsHere.map((w) => w.stormId ?? w.id ?? '').filter((id) => id !== ''),
  };
}

/** True when the place has a rain, snow, thunder or wind kind: it is then not "quiet" (3.11). */
export const isLoud = (values: PlaceValues): boolean => isLoudKind(values.kind);
