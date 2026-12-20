// The door by which the world's drawers read a map field (kit/spec/DATA.md 6.5, 8.6): the Map's picture layers (cloud,
// temperature, wind) are drawn in the world, not in the values, so their pictures do not pass through `source.values`.
// Until Dec 11, 2026 the drawers read the shipped made day alone, and a Live page drew no layer at all. Now:
//   - the shipped made day's field where the instant shown is its own (a made page: no call leaves the site);
//   - else, on a Live page, the data repository's field, by the source's own guarded calls (the ceiling of D55 and the
//     host's rest count for these as for every other call). The source opens the door when it is made for a Live
//     address and leaves it shut for a made one, so capture and the showcase never call out.
// A first form: the door is the page's one, opened once; a page that changes from made to Live without a new load keeps it shut.
import { FIELD_RAIN_MOST_MMH, decodePng, gridPosition, parseFieldsIndex, parseFieldsMeta, readLayerNow, readRain, stepHourMs, valueAt, type LayerRead, type MapLayer, type Picture, type ReadFieldBytes, type ReadFieldJson } from './fields';
import { STEP_SEAM_HOURS, easedTempPicture, freshField } from './stepSeam';
import { mmhToInh } from './units';

export interface FieldDoor {
  json: ReadFieldJson;
  bytes: ReadFieldBytes;
}

let door: FieldDoor | null = null;

/** The source's: opens the door on a Live page (its guarded readers of the data repository), or shuts it with null. */
export function openFieldDoor(next: FieldDoor | null): void {
  door = next;
}
/** The door as it stands: null on a made page and before any source is made. */
export const fieldDoor = (): FieldDoor | null => door;

/**
 * THE MADE DAY UNDER A CLOCK (kit/spec/DATA.md 3: a showcase address with `time` "opens at" that time "on the same date
 * with the same weather"). The world's drawers ask by the time shown, which under a clock is not the set's own hour, so
 * until Dec 11, 2026 a page with `time=` in its address found no field and its Map drew no layer. The source tells the
 * door the set's own instant and the clock's; every read below is then made at the set's own hour, as far from it as
 * the hour asked is from the clock's. Null (Live, a recorded day, no clock): the hour asked is the hour read.
 */
let madeClock: { setMs: number; clockMs: number } | null = null;
export function tellMadeClock(next: { setMs: number; clockMs: number } | null): void {
  madeClock = next;
}
/** The set's own instant for an instant shown. */
const own = (ms: number): number => (madeClock === null ? ms : ms - (madeClock.clockMs - madeClock.setMs));
/** The instant shown for an instant of the set's own: what a caller that holds the set's instant hands to a read of this file. */
export const shownFor = (setMs: number): number => (madeClock === null ? setMs : setMs + (madeClock.clockMs - madeClock.setMs));
/** The set's own whole hour for a whole hour shown: as many hours past the set's hour of NOW as the hour shown is past the clock's. */
const ownHour = (hourMs: number): number => (madeClock === null ? hourMs : stepHourMs(madeClock.setMs, 0) + (hourMs - stepHourMs(madeClock.clockMs, 0)));

const HOUR_MS = 3600000;
const RAD = Math.PI / 180;

/**
 * A KIND'S COUNTRY (a first form, Dec 12, 2026). A kind's set (kit/spec/DATA.md 10.1) holds one authored place and no
 * picture of the country, and the world's drawers ask for the made day's field at the kind's own hour, which is not
 * the made day's: under a kind the Temperature and the Wind layers drew bare land. The source tells the door the made
 * day's instant, the kind's own, the kind's place and what that place reads at each step of the bar. Then:
 *   - Temperature: the made day's picture of the same step, moved whole by what the kind's place reads over what the
 *     picture holds there, so the country keeps the made day's shape and the place's colour is its chip's number;
 *   - Wind: the made day's picture of the same step, turned and made stronger or weaker around the kind's place until
 *     it blows there as the place's chip says; `KIND_WIND_REACH_KM` away the made day's wind stands almost as it was.
 *   - Cloud: the made day's picture of the same step, covered or cleared around the kind's place until the sky there
 *     is covered as the place's chip says; `KIND_CLOUD_REACH_KM` away the made day's cloud stands almost as it was.
 * The Rain layer is not read this way: a kind's rain is its own.
 * Null (the made day, a recorded day, Live): every read is as it was.
 */
export interface KindCountry {
  madeMs: number;
  kindMs: number;
  latitude: number;
  longitude: number;
  /** What the kind's place reads at a step of the bar (0 is NOW): degrees Fahrenheit, mph, the way the wind comes from and the sky covered (0 to 100). Null with no hour for the step. */
  at(step: number): { tempF: number | null; windMph: number | null; windFromDeg: number | null; cloud?: number | null } | null;
}
/** How far from the kind's place its wind reaches: at this distance the made day's wind is changed by about a third of the change at the place. A starting number. */
export const KIND_WIND_REACH_KM = 900;
/** The most a kind's wind is made stronger than the made day's. A starting number. */
export const KIND_WIND_MOST = 12;

/** How far from the kind's place its cloud reaches, as the wind's does. A starting number. */
export const KIND_CLOUD_REACH_KM = 900;

let kindCountry: KindCountry | null = null;
export function tellKindCountry(next: KindCountry | null): void {
  kindCountry = next;
}

/** The made day's Temperature picture of a step, moved whole so the kind's place reads its own number. Null with no number or no picture there. */
function movedTemp(read: LayerRead | null, kind: KindCountry, step: number): LayerRead | null {
  const layer = read?.meta.layers.temp, want = kind.at(step)?.tempF ?? null;
  if (!read || !layer || want === null) return null;
  const holds = valueAt(read.meta, 'temp', read.picture, kind.latitude, kind.longitude);
  if (holds === null) return null;
  // The hour the field is of is the made day's, not the kind's: it is left out.
  return { picture: read.picture, meta: { ...read.meta, layers: { ...read.meta.layers, temp: { ...layer, offset: layer.offset + (want - holds) } } } };
}

/** The made day's Cloud picture of a step, covered or cleared around the kind's place (above). The made day's own with no cover told for the step; null with no picture. */
export function coveredCloud(read: LayerRead | null, kind: KindCountry, step: number): LayerRead | null {
  const layer = read?.meta.layers.cloud, want = kind.at(step)?.cloud ?? null;
  if (!read || !layer) return null;
  // The hour the field is of is the made day's, not the kind's: it is left out.
  const meta = read.meta;
  if (want === null) return { picture: read.picture, meta };
  const { width, height, channels } = read.picture, from0 = read.picture.data, data = new Uint8Array(from0);
  const at = gridPosition(read.meta.grid, kind.latitude, kind.longitude);
  const column0 = (at.x - layer.centreOfFirstCell) / layer.stride, row0 = layer.rows - 1 - (at.y - layer.centreOfFirstCell) / layer.stride;
  const reach = KIND_CLOUD_REACH_KM / ((layer.stride * read.meta.grid.cellMetres) / 1000);
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const i = (row * width + column) * channels, byte = from0[i]!;
      if (byte === layer.noData) continue;
      const far = Math.hypot(column - column0, row - row0) / reach, share = Math.exp(-far * far);
      const cover = layer.offset + layer.step * byte, next = cover + (want - cover) * share;
      data[i] = Math.min(layer.noData - 1, Math.max(0, Math.round((next - layer.offset) / layer.step)));
    }
  }
  return { picture: { width, height, channels, data }, meta };
}

/** The made day's Wind picture of a step, turned and scaled around the kind's place (above). Null with no wind told for the step or no picture there. */
export function turnedWind(read: LayerRead | null, kind: KindCountry, step: number): Picture | null {
  const layer = read?.meta.layers.wind, want = kind.at(step);
  const east = layer?.parts[0], north = layer?.parts[1], gust = layer?.parts[2];
  if (!read || !layer || !east || !north || want == null || want.windMph === null || read.picture.channels < 2) return null;
  const e0 = valueAt(read.meta, 'wind', read.picture, kind.latitude, kind.longitude, 0), n0 = valueAt(read.meta, 'wind', read.picture, kind.latitude, kind.longitude, 1);
  if (e0 === null || n0 === null) return null;
  const speed = Math.hypot(e0, n0);
  const scale = Math.min(KIND_WIND_MOST, want.windMph / Math.max(speed, 1));
  // The turn from the way the made day's wind blows at the place to the way the kind's does; none in still air.
  const from = want.windFromDeg;
  let turn = from === null || speed < 0.5 ? 0 : Math.atan2(-Math.cos(from * RAD), -Math.sin(from * RAD)) - Math.atan2(n0, e0);
  if (turn > Math.PI) turn -= 2 * Math.PI;
  if (turn < -Math.PI) turn += 2 * Math.PI;
  const { width, height, channels } = read.picture, from0 = read.picture.data, data = new Uint8Array(from0);
  const at = gridPosition(read.meta.grid, kind.latitude, kind.longitude);
  const column0 = (at.x - layer.centreOfFirstCell) / layer.stride, row0 = layer.rows - 1 - (at.y - layer.centreOfFirstCell) / layer.stride;
  const cellKm = (layer.stride * read.meta.grid.cellMetres) / 1000, reach = KIND_WIND_REACH_KM / cellKm;
  const stored = (value: number, part: { offset: number; step: number }): number => Math.min(layer.noData - 1, Math.max(0, Math.round((value - part.offset) / part.step)));
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const i = (row * width + column) * channels, be = from0[i]!, bn = from0[i + 1]!;
      if (be === layer.noData || bn === layer.noData) continue;
      const far = Math.hypot(column - column0, row - row0) / reach, share = Math.exp(-far * far);
      const by = 1 + (scale - 1) * share, angle = turn * share, cos = Math.cos(angle), sin = Math.sin(angle);
      const e = east.offset + east.step * be, n = north.offset + north.step * bn;
      data[i] = stored(by * (e * cos - n * sin), east);
      data[i + 1] = stored(by * (e * sin + n * cos), north);
      if (gust && channels > 2 && from0[i + 2] !== layer.noData) data[i + 2] = stored(by * (gust.offset + gust.step * from0[i + 2]!), gust);
    }
  }
  return { width, height, channels, data };
}

/** One map layer at the instant shown (`readLayerNow`): the shipped day's, else the data repository's through the open door. */
export function readLayerShown(layer: MapLayer, instantMs: number, shippedJson: ReadFieldJson, shippedBytes: ReadFieldBytes): Promise<LayerRead | null> {
  return layerShown(layer, own(instantMs), shippedJson, shippedBytes);
}
async function layerShown(layer: MapLayer, instantMs: number, shippedJson: ReadFieldJson, shippedBytes: ReadFieldBytes): Promise<LayerRead | null> {
  const made = await readLayerNow(layer, instantMs, shippedJson, shippedBytes);
  if (made !== null || door === null) return made;
  return readLayerNow(layer, instantMs, door.json, door.bytes);
}

const stepPicture = async (layer: MapLayer, hourMs: number, json: ReadFieldJson, bytes: ReadFieldBytes): Promise<Picture | null> => {
  try {
    const raw = await json('index.json');
    if (raw === null || raw === undefined) return null;
    const file = parseFieldsIndex(raw).forecast?.[layer].find((one) => one.validMs === hourMs);
    const got = file ? await bytes(file.path) : null;
    return got ? await decodePng(got) : null;
  } catch {
    return null;
  }
};

/** The forecast picture of one layer valid at an hour: the shipped day's, else the data repository's through the open door. Null with none. */
export async function readStepShown(layer: MapLayer, hourMs: number, shippedJson: ReadFieldJson, shippedBytes: ReadFieldBytes): Promise<Picture | null> {
  const hour = ownHour(hourMs);
  if (kindCountry !== null) {
    // Under a kind (above): the made day's picture of the same step, the wind's turned and scaled; another layer has none.
    const kind = kindCountry, step = Math.round((hour - stepHourMs(kind.kindMs, 0)) / HOUR_MS);
    return layer === 'wind' && step >= 0 ? turnedWind(await stepRead('wind', stepHourMs(kind.madeMs, step), shippedJson, shippedBytes), kind, step) : null;
  }
  const made = await stepPicture(layer, hour, shippedJson, shippedBytes);
  if (made !== null || door === null) return made;
  return stepPicture(layer, hour, door.json, door.bytes);
}

const stepRead = async (layer: MapLayer | 'rain', hourMs: number, json: ReadFieldJson, bytes: ReadFieldBytes): Promise<LayerRead | null> => {
  try {
    const raw = await json('index.json');
    if (raw === null || raw === undefined) return null;
    const index = parseFieldsIndex(raw), file = index.forecast?.[layer].find((one) => one.validMs === hourMs);
    if (!index.forecast || !file) return null;
    const [rawMeta, got] = await Promise.all([json(index.forecast.meta), bytes(file.path)]);
    if (rawMeta === null || rawMeta === undefined || got === null) return null;
    const meta = parseFieldsMeta(rawMeta);
    return meta.layers[layer] ? { meta, picture: await decodePng(got), validMs: file.validMs, family: 'forecast' } : null;
  } catch {
    return null;
  }
};

/**
 * One map layer at a step of the time bar (kit/spec/DATA.md 7.3: step k is the whole hour nearest the instant, plus k
 * hours): at step 0 the layer of NOW (`readLayerShown`); at a later step the forecast's picture of that hour, the
 * shipped day's, else the data repository's through the open door. Null with none.
 */
export async function readLayerAtStep(layer: MapLayer, instantMs: number, step: number, shippedJson: ReadFieldJson, shippedBytes: ReadFieldBytes): Promise<LayerRead | null> {
  if (kindCountry !== null && layer === 'cloud') {
    // Under a kind (above): the made day's cloud of the same step, covered or cleared around the kind's place.
    const kind = kindCountry;
    return coveredCloud(await layerAtStep('cloud', kind.madeMs + (own(instantMs) - kind.kindMs), step, shippedJson, shippedBytes), kind, Math.max(0, step));
  }
  return layerAtStep(layer, own(instantMs), step, shippedJson, shippedBytes);
}
async function layerAtStep(layer: MapLayer, instantMs: number, step: number, shippedJson: ReadFieldJson, shippedBytes: ReadFieldBytes): Promise<LayerRead | null> {
  if (!(step > 0)) return layerShown(layer, instantMs, shippedJson, shippedBytes);
  return forecastAtHour(layer, stepHourMs(instantMs, step), shippedJson, shippedBytes);
}

/** The forecast's picture of one whole hour: the shipped day's, else the data repository's through the open door. */
async function forecastAtHour(layer: MapLayer | 'rain', hourMs: number, shippedJson: ReadFieldJson, shippedBytes: ReadFieldBytes): Promise<LayerRead | null> {
  const made = await stepRead(layer, hourMs, shippedJson, shippedBytes);
  if (made !== null || door === null) return made;
  return stepRead(layer, hourMs, door.json, door.bytes);
}

/**
 * The Temperature layer at a step, by the chips' own rule (./stepSeam.ts): inside the seam the forecast's picture of
 * the step, moved cell by cell by what the field of NOW shows over the forecast's own word on that hour, on a fresh
 * field of NOW only; else the forecast's picture as it stands.
 */
export async function readTempAtStep(shownMs: number, step: number, shippedJson: ReadFieldJson, shippedBytes: ReadFieldBytes): Promise<LayerRead | null> {
  if (kindCountry !== null) {
    // Under a kind (above): the made day's picture of the same step, moved whole to the kind's place.
    const kind = kindCountry;
    return movedTemp(await tempAtStep(kind.madeMs + (own(shownMs) - kind.kindMs), step, shippedJson, shippedBytes), kind, Math.max(0, step));
  }
  return tempAtStep(own(shownMs), step, shippedJson, shippedBytes);
}
async function tempAtStep(instantMs: number, step: number, shippedJson: ReadFieldJson, shippedBytes: ReadFieldBytes): Promise<LayerRead | null> {
  const at = await layerAtStep('temp', instantMs, step, shippedJson, shippedBytes);
  if (at === null || !(step > 0) || step >= STEP_SEAM_HOURS) return at;
  const [now, base] = await Promise.all([layerShown('temp', instantMs, shippedJson, shippedBytes), forecastAtHour('temp', stepHourMs(instantMs, 0), shippedJson, shippedBytes)]);
  return now !== null && base !== null && freshField(now, instantMs) ? { ...at, picture: easedTempPicture(at, base, now, step) } : at;
}

/** What the Rain layer is read from at a step: the radar's own picture (`rain`) or the forecast's rain of the hour. */
export interface RainAtStep extends LayerRead {
  from: 'radar' | 'forecast';
}

/**
 * THE RAIN BY THE HOUR (kit/spec/MOTION.md 8.1: "The time shown decides where clouds, rain, storms, colours and the
 * edge of night are"; DATA.md 6.5). A first form, Dec 11, 2026, for the world's Rain layer: the rate of rain at each
 * place of the field (mm an hour, `meta.layers.rain`), in one picture.
 *   - step 0: the radar's newest picture, not over 60 minutes old (`readRain`); with none, the forecast's rain of the
 *     hour NOW stands for (6.5);
 *   - a later step: the forecast's rain of that step's hour.
 * The shipped day's first, else the data repository's through the open door, as every read of this file. Null with none.
 */
export async function readRainAtStep(shownMs: number, step: number, shippedJson: ReadFieldJson, shippedBytes: ReadFieldBytes): Promise<RainAtStep | null> {
  const instantMs = own(shownMs);
  if (!(step > 0)) {
    const radar = (await readRain(instantMs, shippedJson, shippedBytes)) ?? (door === null ? null : await readRain(instantMs, door.json, door.bytes));
    if (radar !== null) return { meta: radar.meta, picture: radar.newest, from: 'radar' };
  }
  const at = await forecastAtHour('rain', stepHourMs(instantMs, Math.max(0, step)), shippedJson, shippedBytes);
  return at === null ? null : { ...at, from: 'forecast' };
}

/** The values of a Map address, as much of them as the hour's read asks (src/data/source.ts, `ScreenValues`). */
export interface MapHourValues {
  ids(kind: string): readonly string[];
  get(name: string): { raw: unknown } | undefined;
}

/** One warned storm at the hour shown: in force there or not, and where it stands (degrees; null where it is not in force or has no place). */
export interface StormAtHour { id: string; inForce: boolean; lat: number | null; lon: number | null }

/**
 * THE MAP'S HOUR IN NUMBERS (the land's ask of Dec 11, 2026, 5:17 PM MT, for the Rain layer by the hour; MOTION.md 8.1).
 * `storms`: every storm the values list, at the hour of the values' own step (src/data/load.ts moves `storm[<id>].lat`
 * and `.lon` along the storm's way and tells none past the warning's end). `place`: over the place the Map stands on,
 * the share of the sky covered (0 to 1) and the rate of rain in inches an hour, each null where its field has no word
 * (a rate over `FIELD_RAIN_MOST_MMH` is no word).
 * `rain`: the rate of rain over the land as a picture (`readRainAtStep`), null with none.
 */
export interface MapHour {
  step: number;
  /** The hour shown, epoch milliseconds: NOW's instant at step 0. */
  shownMs: number;
  storms: readonly StormAtHour[];
  place: { cloudShare: number | null; rainInHr: number | null } | null;
  rain: RainAtStep | null;
}

/** The storms of a Map address's values at the hour of its step. */
export function stormsAtHour(values: MapHourValues): StormAtHour[] {
  return values.ids('storm').map((id) => {
    const lat = values.get(`storm[${id}].lat`)?.raw, lon = values.get(`storm[${id}].lon`)?.raw;
    const told = typeof lat === 'number' && typeof lon === 'number';
    return { id, inForce: told, lat: told ? lat : null, lon: told ? lon : null };
  });
}

/** The Map's hour at a step: the fields' part is read (shipped first, else through the open door), the storms' is the values'. */
export async function readMapHourAtStep(instantMs: number, step: number, values: MapHourValues, place: { latitude: number; longitude: number } | null, shippedJson: ReadFieldJson, shippedBytes: ReadFieldBytes): Promise<MapHour> {
  // `instantMs` is the time shown, as every read of this file is asked: under a clock the fields are the set's own hour's.
  const [rain, cloud] = await Promise.all([
    readRainAtStep(instantMs, step, shippedJson, shippedBytes).catch(() => null),
    place === null ? null : readLayerAtStep('cloud', instantMs, step, shippedJson, shippedBytes).catch(() => null),
  ]);
  const cover = place !== null && cloud !== null ? valueAt(cloud.meta, 'cloud', cloud.picture, place.latitude, place.longitude) : null;
  const rate = place !== null && rain !== null ? valueAt(rain.meta, 'rain', rain.picture, place.latitude, place.longitude) : null;
  return {
    step, shownMs: step > 0 ? stepHourMs(instantMs, step) : instantMs, storms: stormsAtHour(values), rain,
    place: place === null ? null : { cloudShare: cover === null ? null : Math.min(Math.max(cover / 100, 0), 1), rainInHr: rate === null || rate > FIELD_RAIN_MOST_MMH ? null : Math.max(0, mmhToInh(rate)) },
  };
}

/**
 * The same for a caller that draws every frame and cannot wait: null until the hour's fields are read ("not read yet"),
 * then the hour, its storms read from the values handed with each call. One read an hour and place; the newest few kept.
 */
export function mapHours(shippedJson: ReadFieldJson, shippedBytes: ReadFieldBytes): { at(instantMs: number, step: number, values: MapHourValues, place: { latitude: number; longitude: number } | null): MapHour | null; settled(): Promise<void> | null } {
  const kept: { key: string; read: Promise<void>; hour: MapHour | null }[] = [];
  let last: Promise<void> | null = null;
  return {
    at(instantMs, step, values, place) {
      const key = `${step > 0 ? stepHourMs(instantMs, step) : `now${Math.floor(instantMs / 300000)}`}:${place ? `${place.latitude},${place.longitude}` : ''}`;
      let one = kept.find((each) => each.key === key);
      if (!one) {
        const mine: (typeof kept)[number] = { key, read: Promise.resolve(), hour: null };
        mine.read = readMapHourAtStep(instantMs, step, values, place, shippedJson, shippedBytes).then((hour) => { mine.hour = hour; }).catch(() => undefined);
        kept.push(mine); last = mine.read; one = mine;
        while (kept.length > 6) kept.shift();
      }
      return one.hour === null ? null : { ...one.hour, storms: stormsAtHour(values) };
    },
    settled: () => last,
  };
}
