// The parsers: one per reply shape (kit/spec/DATA.md 3.1). Each reads a reply
// as the source sends it, keeps full precision and the source's own unit, and
// turns a null or a missing field into an absent value (section 12). A reply
// that fails its shape check throws ShapeError and is never half used (12.2).
import { heatIndexOf, humidityOf, readMetar, windChillOf } from './metar';
import type { Quantity } from './units';

export class ShapeError extends Error {
  constructor(
    public readonly shape: string,
    what: string,
  ) {
    super(`${shape}: ${what}`);
    this.name = 'ShapeError';
  }
}
/** A file that carries `"authored": true`, met in Live mode or on a recorded day (10.1, 10.12). */
export class AuthoredError extends Error {
  constructor(public readonly file: string) {
    super(`${file}: an authored file is refused here`);
    this.name = 'AuthoredError';
  }
}

type Json = Record<string, unknown>;
const isObject = (x: unknown): x is Json => typeof x === 'object' && x !== null && !Array.isArray(x);
const text = (x: unknown): string | null => (typeof x === 'string' && x !== '' ? x : null);
const number = (x: unknown): number | null => (typeof x === 'number' && Number.isFinite(x) ? x : null);
/** The weather service's host: the only one an address named by one of its replies may be on (`named`). */
export const NAMED_HOST = 'api.weather.gov';
/**
 * An address a reply names for a later call (POINT's four links): taken only when it is an https address on the
 * weather service's own host. Any other text is no address here, and the caller makes the address itself from the
 * office and the grid cell, as it does where the reply names none (src/data/load.ts, `liveSet`). A POINT is kept
 * 7 days, so a link that could not be asked was not asked for 7 days. MEASURED Dec 18, 2026, 2:51 PM MT, stand-in:
 * the hours' link named as text that is no address, as a path, on another host or under http left the device's own
 * place with no hours at that visit and at the next with the service right; all four as text that is no address
 * left the page `loading` at every visit.
 */
const named = (x: unknown): string | null => {
  const address = text(x);
  if (address === null) return null;
  try {
    const url = new URL(address);
    return url.protocol === 'https:' && url.host === NAMED_HOST ? address : null;
  } catch {
    return null;
  }
};
const instant = (x: unknown): number | null => {
  const ms = typeof x === 'string' ? Date.parse(x) : NaN;
  return Number.isNaN(ms) ? null : ms;
};
function properties(reply: unknown, shape: string): Json {
  if (!isObject(reply) || !isObject(reply.properties)) throw new ShapeError(shape, 'no properties');
  return reply.properties;
}
function features(reply: unknown, shape: string): Json[] {
  if (!isObject(reply) || !Array.isArray(reply.features)) throw new ShapeError(shape, 'no features');
  return reply.features.filter(isObject);
}
/** `{ unitCode, value }` as sent; null when the value is null or missing. */
export function quantity(x: unknown): Quantity | null {
  if (!isObject(x)) return null;
  const value = number(x.value);
  const unit = text(x.unitCode);
  return value === null || unit === null ? null : { value, unit };
}
/** True for a file that says it was authored, at its top level. */
export const isAuthored = (reply: unknown): boolean => isObject(reply) && reply.authored === true;

// ---- POINT ----

export interface Point {
  office: string;
  gridX: number;
  gridY: number;
  zone: string | null;
  city: string | null;
  state: string | null;
  latitude: number | null;
  longitude: number | null;
  hourlyUrl: string | null;
  forecastUrl: string | null;
  gridUrl: string | null;
  stationsUrl: string | null;
}
export function parsePoint(reply: unknown): Point {
  const p = properties(reply, 'POINT');
  const office = text(p.gridId);
  const gridX = number(p.gridX);
  const gridY = number(p.gridY);
  if (office === null || gridX === null || gridY === null) throw new ShapeError('POINT', 'no grid cell');
  const near = isObject(p.relativeLocation) && isObject(p.relativeLocation.properties) ? p.relativeLocation.properties : {};
  const at = isObject(reply) && isObject(reply.geometry) && Array.isArray(reply.geometry.coordinates) ? reply.geometry.coordinates : [];
  return {
    office,
    gridX,
    gridY,
    zone: text(p.timeZone),
    city: text(near.city),
    state: text(near.state),
    latitude: number(at[1]),
    longitude: number(at[0]),
    hourlyUrl: named(p.forecastHourly),
    forecastUrl: named(p.forecast),
    gridUrl: named(p.forecastGridData),
    stationsUrl: named(p.observationStations),
  };
}

// ---- STATIONS ----

export interface Station {
  id: string;
  name: string | null;
  latitude: number | null;
  longitude: number | null;
  elevation: Quantity | null;
  zone: string | null;
}
/** The stations, nearest first, as the list comes. */
export function parseStations(reply: unknown): Station[] {
  const out: Station[] = [];
  for (const feature of features(reply, 'STATIONS')) {
    const p = isObject(feature.properties) ? feature.properties : {};
    const id = text(p.stationIdentifier);
    if (id === null) continue;
    const at = isObject(feature.geometry) && Array.isArray(feature.geometry.coordinates) ? feature.geometry.coordinates : [];
    out.push({ id, name: text(p.name), latitude: number(at[1]), longitude: number(at[0]), elevation: quantity(p.elevation), zone: text(p.timeZone) });
  }
  return out;
}

// ---- OBS and OBSLIST ----

export interface Observation {
  stationId: string | null;
  time: number;
  icon: string | null;
  textDescription: string | null;
  temperature: Quantity | null;
  dewpoint: Quantity | null;
  windDirection: Quantity | null;
  windSpeed: Quantity | null;
  windGust: Quantity | null;
  barometricPressure: Quantity | null;
  seaLevelPressure: Quantity | null;
  visibility: Quantity | null;
  relativeHumidity: Quantity | null;
  windChill: Quantity | null;
  heatIndex: Quantity | null;
  /** Rain and melted snow of the hour before the record. */
  precipitationLastHour: Quantity | null;
}
function observation(p: Json, shape: string): Observation {
  const time = instant(p.timestamp);
  if (time === null) throw new ShapeError(shape, 'no timestamp');
  const station = text(p.stationId) ?? (text(p.station)?.split('/').pop() ?? null);
  // The record's own report stands in for a value the record left null, and for no other (src/data/metar.ts).
  const message = text(p.rawMessage);
  const said = message === null ? null : readMetar(message, time);
  const temperature = quantity(p.temperature) ?? said?.temperature ?? null;
  const dewpoint = quantity(p.dewpoint) ?? said?.dewpoint ?? null;
  const windSpeed = quantity(p.windSpeed) ?? said?.windSpeed ?? null;
  const relativeHumidity = quantity(p.relativeHumidity) ?? (said ? humidityOf(temperature, dewpoint) : null);
  // A record whose temperature is the report's has no index of the source's yet: the source's own rules give them.
  const fromReport = quantity(p.temperature) === null && !!said?.temperature;
  return {
    stationId: station,
    time,
    icon: text(p.icon),
    textDescription: text(p.textDescription),
    temperature,
    dewpoint,
    windDirection: quantity(p.windDirection) ?? said?.windDirection ?? null,
    windSpeed,
    windGust: quantity(p.windGust) ?? said?.windGust ?? null,
    barometricPressure: quantity(p.barometricPressure) ?? said?.barometricPressure ?? null,
    seaLevelPressure: quantity(p.seaLevelPressure) ?? said?.seaLevelPressure ?? null,
    visibility: quantity(p.visibility),
    relativeHumidity,
    windChill: quantity(p.windChill) ?? (fromReport ? windChillOf(temperature, windSpeed) : null),
    heatIndex: quantity(p.heatIndex) ?? (fromReport ? heatIndexOf(temperature, relativeHumidity) : null),
    precipitationLastHour: quantity(p.precipitationLastHour),
  };
}
export const parseObs = (reply: unknown): Observation => observation(properties(reply, 'OBS'), 'OBS');
/** The records of a station, newest first. A record with no time is dropped. */
export function parseObsList(reply: unknown): Observation[] {
  const out: Observation[] = [];
  for (const feature of features(reply, 'OBSLIST')) {
    if (!isObject(feature.properties) || instant(feature.properties.timestamp) === null) continue;
    out.push(observation(feature.properties, 'OBSLIST'));
  }
  return out.sort((a, b) => b.time - a.time);
}

// ---- HOURLY and FORECAST ----

export interface Period {
  name: string | null;
  start: number;
  end: number;
  isDaytime: boolean | null;
  temperature: Quantity | null;
  pop: Quantity | null;
  dewpoint: Quantity | null;
  relativeHumidity: Quantity | null;
  windSpeedText: string | null;
  windDirectionText: string | null;
  icon: string | null;
  shortForecast: string | null;
  detailedForecast?: string | null;
}
export interface Periods {
  updateTime: number | null;
  /** The height of the ground at the grid cell, in metres (5.2, D16). */
  elevationM: number | null;
  periods: Period[];
}
const TEMPERATURE_UNITS: Record<string, string> = { F: 'wmoUnit:degF', C: 'wmoUnit:degC' };
function periods(reply: unknown, shape: string): Periods {
  const p = properties(reply, shape);
  if (!Array.isArray(p.periods)) throw new ShapeError(shape, 'no periods');
  const out: Period[] = [];
  for (const row of p.periods) {
    if (!isObject(row)) continue;
    const start = instant(row.startTime);
    const end = instant(row.endTime);
    if (start === null || end === null || end <= start) continue;
    const degrees = number(row.temperature);
    // The temperature comes as a bare number with its unit beside it, or as a quantity.
    const unit = TEMPERATURE_UNITS[text(row.temperatureUnit) ?? ''];
    out.push({
      name: text(row.name),
      start,
      end,
      isDaytime: typeof row.isDaytime === 'boolean' ? row.isDaytime : null,
      temperature: degrees !== null && unit ? { value: degrees, unit } : quantity(row.temperature),
      pop: quantity(row.probabilityOfPrecipitation),
      dewpoint: quantity(row.dewpoint),
      relativeHumidity: quantity(row.relativeHumidity),
      windSpeedText: text(row.windSpeed),
      windDirectionText: text(row.windDirection),
      icon: text(row.icon),
      shortForecast: text(row.shortForecast),
      detailedForecast: text(row.detailedForecast),
    });
  }
  const elevation = quantity(p.elevation);
  return { updateTime: instant(p.updateTime), elevationM: elevation && elevation.unit === 'wmoUnit:m' ? elevation.value : null, periods: out.sort((a, b) => a.start - b.start) };
}
export const parseHourly = (reply: unknown): Periods => periods(reply, 'HOURLY');
export const parseForecast = (reply: unknown): Periods => periods(reply, 'FORECAST');

// ---- GRID ----

export interface Span<T> {
  start: number;
  end: number;
  value: T;
}
export interface Layer {
  unit: string | null;
  values: Span<number>[];
}
export interface WeatherWord {
  coverage: string | null;
  weather: string | null;
  intensity: string | null;
}
export interface Grid {
  updateTime: number | null;
  layers: Record<string, Layer>;
  weather: Span<WeatherWord[]>[];
}
const HOUR_MS = 3600000;
/** An ISO 8601 length such as "PT1H", "P1DT6H" or "P7D", in milliseconds; null when it is not one. */
export function durationMs(iso: string): number | null {
  const found = iso.match(/^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/);
  if (!found || iso === 'P') return null;
  const [, weeks, days, hours, minutes, seconds] = found.map((part) => (part === undefined ? 0 : Number(part)));
  return ((weeks * 7 + days) * 24 + hours) * HOUR_MS + minutes * 60000 + seconds * 1000;
}
/** "2026-12-04T23:00:00+00:00/PT1H": the span it covers. */
export function span(validTime: unknown): { start: number; end: number } | null {
  if (typeof validTime !== 'string') return null;
  const [from, length] = validTime.split('/');
  const start = instant(from);
  const ms = length === undefined ? null : durationMs(length);
  return start === null || ms === null ? null : { start, end: start + ms };
}
export function parseGrid(reply: unknown): Grid {
  const p = properties(reply, 'GRID');
  const layers: Record<string, Layer> = {};
  const weather: Span<WeatherWord[]>[] = [];
  let found = false;
  for (const [name, layer] of Object.entries(p)) {
    if (!isObject(layer) || !Array.isArray(layer.values)) continue;
    found = true;
    if (name === 'weather') {
      for (const row of layer.values) {
        const at = isObject(row) ? span(row.validTime) : null;
        if (!at || !isObject(row) || !Array.isArray(row.value)) continue;
        weather.push({ ...at, value: row.value.filter(isObject).map((w) => ({ coverage: text(w.coverage), weather: text(w.weather), intensity: text(w.intensity) })) });
      }
      continue;
    }
    const values: Span<number>[] = [];
    for (const row of layer.values) {
      const at = isObject(row) ? span(row.validTime) : null;
      const value = isObject(row) ? number(row.value) : null;
      if (at && value !== null) values.push({ ...at, value });
    }
    layers[name] = { unit: text(layer.uom), values };
  }
  if (!found) throw new ShapeError('GRID', 'no layer');
  return { updateTime: instant(p.updateTime), layers, weather };
}
/** The entry of a layer whose time span covers an instant, with the layer's unit. */
export function layerAt(grid: Grid | null | undefined, name: string, ms: number): Quantity | null {
  const layer = grid?.layers[name];
  if (!layer || layer.unit === null) return null;
  const hit = layer.values.find((v) => v.start <= ms && ms < v.end);
  return hit ? { value: hit.value, unit: layer.unit } : null;
}
export function weatherAt(grid: Grid | null | undefined, ms: number): WeatherWord[] {
  return grid?.weather.find((v) => v.start <= ms && ms < v.end)?.value ?? [];
}

// ---- ALERTS ----

export interface Warning {
  id: string | null;
  event: string;
  /** `ends`, else `parameters.eventEndingTime[0]`, else `expires`, as the ISO text with its offset. */
  endsIso: string | null;
  ends: number | null;
  sentIso: string | null;
  sent: number | null;
  messageType: string | null;
  motion: string | null;
  maxWindGust: string | null;
  maxHailSize: string | null;
  description: string | null;
  instruction: string | null;
  areaDesc: string | null;
  senderName: string | null;
  /** The tracking code, `parameters.VTEC[0]`, with its parts (8.1). */
  vtec: string | null;
  /** The office, kind and number of the tracking code in lower case: `kffc-sv-0142`. */
  stormId: string | null;
  /** The action of the tracking code: NEW, CON, CAN, EXP and the like. */
  action: string | null;
  /** `tornadoDamageThreat[0]` or `thunderstormDamageThreat[0]`. */
  damageThreat: string | null;
  /** Rings of [longitude, latitude] pairs; empty when the warning has no polygon (12.3). */
  polygons: [number, number][][];
}
export interface Alerts {
  updated: number | null;
  warnings: Warning[];
}
const firstOf = (x: unknown): string | null => (Array.isArray(x) ? text(x[0]) : null);
function rings(geometry: unknown): [number, number][][] {
  if (!isObject(geometry) || !Array.isArray(geometry.coordinates)) return [];
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.type === 'MultiPolygon' ? geometry.coordinates : [];
  const out: [number, number][][] = [];
  for (const polygon of polygons) {
    const outer = Array.isArray(polygon) ? polygon[0] : null;
    if (!Array.isArray(outer)) continue;
    const ring = outer.filter((pair): pair is [number, number] => Array.isArray(pair) && number(pair[0]) !== null && number(pair[1]) !== null).map((pair) => [pair[0], pair[1]] as [number, number]);
    if (ring.length >= 3) out.push(ring);
  }
  return out;
}
export function parseAlerts(reply: unknown, respectExpiry = false): Alerts {
  const warnings: Warning[] = [];
  for (const feature of features(reply, 'ALERTS')) {
    const p = isObject(feature.properties) ? feature.properties : null;
    const event = p ? text(p.event) : null;
    if (!p || event === null) continue;
    const parameters = isObject(p.parameters) ? p.parameters : {};
    const eventEnd = text(p.ends) ?? firstOf(parameters.eventEndingTime) ?? text(p.expires);
    // A CAP message may expire before the forecast event ends. Without a newer
    // bulletin we cannot keep claiming an active warning past message expiry.
    const expires = instant(p.expires);
    const endsIso = respectExpiry && expires !== null && expires < (instant(eventEnd) ?? Infinity) ? text(p.expires) : eventEnd;
    const vtec = firstOf(parameters.VTEC);
    const code = vtec?.match(/^\/\w\.(\w+)\.(\w{4})\.(\w{2})\.\w\.(\d{4})\./) ?? null;
    warnings.push({
      id: text(p.id) ?? text(feature.id),
      event,
      endsIso,
      ends: instant(endsIso),
      sentIso: text(p.sent),
      sent: instant(p.sent),
      messageType: text(p.messageType),
      motion: firstOf(parameters.eventMotionDescription),
      maxWindGust: firstOf(parameters.maxWindGust),
      maxHailSize: firstOf(parameters.maxHailSize),
      description: text(p.description),
      instruction: text(p.instruction),
      areaDesc: text(p.areaDesc),
      senderName: text(p.senderName),
      vtec,
      stormId: code ? `${code[2]}-${code[3]}-${code[4]}`.toLowerCase() : null,
      action: code ? code[1] : null,
      damageThreat: firstOf(parameters.tornadoDamageThreat) ?? firstOf(parameters.thunderstormDamageThreat),
      polygons: rings(feature.geometry),
    });
  }
  return { updated: isObject(reply) ? instant(reply.updated) : null, warnings };
}

// ---- SKY: the trimmed aurora grid (4.5, 6.3) ----

export interface Aurora {
  /** The source's observation time; null when the file gives none. */
  observation: number | null;
  north: number;
  south: number;
  west: number;
  east: number;
  rows: number;
  columns: number;
  /** Rows north to south, columns west to east, one value per whole degree. */
  values: number[];
}
/** A count of rows or columns: a whole number from 1 up. With it and the length check below, neither can be more than the list is long. */
const whole = (x: number): boolean => Number.isInteger(x) && x >= 1;
export function parseAurora(reply: unknown): Aurora {
  if (!isObject(reply)) throw new ShapeError('SKY', 'not an object');
  const [north, south, west, east, rows, columns] = [reply.north, reply.south, reply.west, reply.east, reply.rows, reply.columns].map(number);
  const values = Array.isArray(reply.values) ? reply.values : null;
  if (north == null || south == null || west == null || east == null || rows == null || columns == null || values === null || !whole(rows) || !whole(columns) || values.length !== rows * columns) throw new ShapeError('SKY', 'not a grid');
  return { observation: instant(reply.observation), north, south, west, east, rows, columns, values: values.map((v) => number(v) ?? 0) };
}
