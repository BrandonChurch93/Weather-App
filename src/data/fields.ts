// FIELDS: the map's fields read at a point (kit/spec/DATA.md 6.3, 7.2). The
// index names the files, `meta.json` gives the projection and the scale of
// each layer, and a layer is a picture whose bytes are the values. Here the
// `pres` layer is read at a place for the hour pressure S(k) of 3.5.

import { ShapeError } from './parse';

/** A field older than this, in hours, is not used for the hour pressure (3.5). */
export const FIELDS_MAX_AGE_H = 12;
/** The hour steps read for a place: S(0) to S(7), the eight columns of the chart. */
export const PRESSURE_STEPS = 8;
const HOUR_MS = 3600000;
const RAD = Math.PI / 180;

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const num = (x: unknown): number | null => (typeof x === 'number' && Number.isFinite(x) ? x : null);
const need = (x: unknown, what: string): number => {
  const n = num(x);
  if (n === null) throw new ShapeError('FIELDS', `no ${what}`);
  return n;
};
/** A number that is there and inside its bounds, both ends in. */
const within = (x: unknown, what: string, [least, most]: readonly [number, number]): number => {
  const n = need(x, what);
  if (n < least || n > most) throw new ShapeError('FIELDS', `${what} outside ${least} to ${most}`);
  return n;
};

// ---- the index ----

export interface FieldFile {
  /** Path from the `fields/` folder. */
  path: string;
  validMs: number;
}
export interface FieldFamily {
  meta: string;
  generatedMs: number | null;
  /** The time of the model run the family was made from ("2026061818"), where the index names it. */
  runMs: number | null;
  pres: FieldFile[];
  wind: FieldFile[];
  temp: FieldFile[];
  cloud: FieldFile[];
  /** The family's `rain` pictures by the hour (the forecast's; the radar's own five minute files are the `rain` family, `readRain`). */
  rain: FieldFile[];
}
export interface FieldsIndex {
  /** The `pres` files of the `now` family and of the `forecast` family, with the meta file of each and the time each family was made. */
  now: FieldFamily | null;
  forecast: FieldFamily | null;
}

const timeOf = (x: unknown): number | null => {
  const ms = typeof x === 'string' ? Date.parse(x) : NaN;
  return Number.isNaN(ms) ? null : ms;
};

const runOf = (x: unknown): number | null => {
  const found = typeof x === 'string' ? /^(\d{4})(\d{2})(\d{2})(\d{2})$/.exec(x) : null;
  return found ? Date.UTC(Number(found[1]), Number(found[2]) - 1, Number(found[3]), Number(found[4])) : null;
};

/** `fields/index.json`: the families of 6.3. A family that is absent is null; the `pres` and the `wind` files are kept here. */
export function parseFieldsIndex(raw: unknown): FieldsIndex {
  if (!isObject(raw) || !isObject(raw.families)) throw new ShapeError('FIELDS', 'no families');
  const family = (name: string): FieldsIndex['now'] => {
    const found = raw.families && (raw.families as Record<string, unknown>)[name];
    if (!isObject(found) || typeof found.meta !== 'string' || !Array.isArray(found.files)) return null;
    const pres: FieldFile[] = [];
    const wind: FieldFile[] = [];
    const temp: FieldFile[] = [];
    const cloud: FieldFile[] = [];
    const rain: FieldFile[] = [];
    for (const entry of found.files) {
      if (!isObject(entry)) continue;
      const validMs = timeOf(entry.valid);
      const paths = Array.isArray(entry.files) ? entry.files : [entry.path];
      const pathOf = (layer: string) => paths.find((p): p is string => typeof p === 'string' && new RegExp(`(^|/)${layer}(-[^/]*)?\\.png$`).test(p));
      if (validMs === null) continue;
      const presPath = pathOf('pres');
      const windPath = pathOf('wind');
      if (presPath !== undefined) pres.push({ path: presPath, validMs });
      if (windPath !== undefined) wind.push({ path: windPath, validMs });
      const tempPath = pathOf('temp');
      const cloudPath = pathOf('cloud');
      if (tempPath !== undefined) temp.push({ path: tempPath, validMs });
      if (cloudPath !== undefined) cloud.push({ path: cloudPath, validMs });
      const rainPath = pathOf('rain');
      if (rainPath !== undefined) rain.push({ path: rainPath, validMs });
    }
    return { meta: found.meta, generatedMs: timeOf(found.generated), runMs: runOf(found.run), pres, wind, temp, cloud, rain };
  };
  return { now: family('now'), forecast: family('forecast') };
}

/** The rain's motion is read between the newest `rain` file and the one this much older (3.11). */
export const RAIN_SHIFT_MS = 60 * 60 * 1000;
/** With no file exactly that much older, the one nearest it stands in when it is at least this much older than the newest. */
export const RAIN_SHIFT_LEAST_MS = 30 * 60 * 1000;

/** `rain` older than this is not drawn: the NOW step falls to the `forecast` rain for the hour (6.5). */
export const RAIN_OLD_MS = 60 * 60 * 1000;

/** A `rain` file older than this is old data: the Map says when it is from (SCREENS 5, `stale`). */
export const RAIN_STALE_MS = 20 * 60 * 1000;
/** The instant of the newest `rain` file the list of fields names, not after the instant by more than an hour; null with none. */
export function newestRainMs(raw: unknown | null, instantMs: number): number | null {
  const families = isObject(raw) && isObject(raw.families) ? raw.families : null;
  const family = families === null ? null : families.rain;
  const files = isObject(family) && Array.isArray(family.files) ? family.files.filter(isObject) : [];
  let newest: number | null = null;
  for (const entry of files) {
    const validMs = timeOf(entry.valid);
    if (typeof entry.path !== 'string' || validMs === null || validMs > instantMs + HOUR_MS) continue;
    if (newest === null || validMs > newest) newest = validMs;
  }
  return newest;
}

/**
 * Which note the Map owes (12.1, D49), read off the list of the data repo: `radar` when the list did not come or
 * fails its shape, so no layer has a file; `rain-map` when the rain layer alone has nothing to draw (`rain` over
 * 60 minutes old or missing, and no `forecast` rain for the hour); null when the map can be drawn.
 */
export function mapNote(raw: unknown | null, instantMs: number): 'radar' | 'rain-map' | null {
  if (raw === null || raw === undefined) return 'radar';
  try {
    parseFieldsIndex(raw);
  } catch {
    return 'radar';
  }
  const families = (raw as { families: Record<string, unknown> }).families;
  const entries = (name: string): Record<string, unknown>[] => {
    const family = families[name];
    return isObject(family) && Array.isArray(family.files) ? family.files.filter(isObject) : [];
  };
  const isRain = (path: unknown): boolean => typeof path === 'string' && /(^|\/)rain(-[^/]*)?\.png$/.test(path);
  const fresh = entries('rain').some((entry) => {
    const validMs = timeOf(entry.valid);
    return typeof entry.path === 'string' && validMs !== null && instantMs - validMs <= RAIN_OLD_MS && validMs <= instantMs + HOUR_MS;
  });
  if (fresh) return null;
  const hour = Math.floor(instantMs / HOUR_MS);
  const forecast = entries('forecast').some((entry) => {
    const validMs = timeOf(entry.valid);
    const paths = Array.isArray(entry.files) ? entry.files : [entry.path];
    return validMs !== null && Math.floor(validMs / HOUR_MS) === hour && paths.some(isRain);
  });
  return forecast ? null : 'rain-map';
}

// ---- the grid and a layer's scale ----

export interface FieldGrid {
  earthRadiusMetres: number;
  standardParallel: number;
  referenceLatitude: number;
  centralLongitude: number;
  firstLatitude: number;
  firstLongitude: number;
  cellMetres: number;
}
export interface FieldLayer {
  columns: number;
  rows: number;
  stride: number;
  centreOfFirstCell: number;
  offset: number;
  step: number;
  /** How many bytes of a cell hold the value, high byte first. */
  bytes: number;
  noData: number;
  /** A layer of more than one part (`wind`: east, north, gust): the scale of each part, one byte a part, in the picture's order. */
  parts: { offset: number; step: number }[];
}
export interface FieldsMeta {
  grid: FieldGrid;
  layers: Record<string, FieldLayer>;
}

/**
 * What the numbers of a grid can be, both ends in. The pictures are cut on one grid of the lower 48 states (a
 * sphere of 6,371,229 m, a cone that touches at 38.5 north, cells of 3,000 m); the bounds are wide of it and
 * still shut out a number that is no grid: a cone that touches at the equator, at a pole or south of the
 * equator, a cell of no size. Until Dec 19, 2026 any number was read: a standard parallel of -1,000,000,000
 * put the rain of one region over another.
 */
export const GRID_BOUNDS = {
  earthRadiusMetres: [6300000, 6400000],
  standardParallel: [1, 89],
  referenceLatitude: [-89, 89],
  centralLongitude: [-360, 360],
  firstLatitude: [-89, 89],
  firstLongitude: [-360, 360],
  cellMetres: [100, 100000],
} as const satisfies Record<keyof FieldGrid, readonly [number, number]>;
/**
 * A layer keeps one cell in `stride` of the grid each way: 1, 2 and 4 are written. Until Dec 19, 2026 any number
 * was read: a stride of 1,000,000,000 (or under 0) gave every city the value of the picture's first cell.
 */
export const LAYER_STRIDE_BOUNDS: readonly [number, number] = [1, 64];

/**
 * The parts of a `wind` cell in the picture's order, by the names the meta gives them. Until Dec 19, 2026 the
 * names were not read: a `wind` layer whose first part was gone had its north part read as east and its gust as
 * north ("South at 148 mph in Omaha.").
 */
// One string, split: each name alone is also a string of the copy file, and tests/values.test.ts (40) holds a
// quoted copy string in src/data to its own list of the data's words. These are the meta's names, shown nowhere.
export const WIND_PART_NAMES: readonly string[] = 'east north gust'.split(' ');

/**
 * How many bytes of a cell can hold its value, a whole number: 1 where the meta does not say, 2 for `pres`; a
 * picture's cell has no more than 4. Until Dec 19, 2026 any number was read, and a part after the first with no
 * offset or no step was given 0 and 1: with 0 bytes, or a step of 0, every cell read the layer's offset.
 */
export const LAYER_BYTES_BOUNDS: readonly [number, number] = [1, 4];

export function parseFieldsMeta(raw: unknown): FieldsMeta {
  if (!isObject(raw) || !isObject(raw.grid) || !isObject(raw.layers)) throw new ShapeError('FIELDS', 'no grid or no layers');
  const g = raw.grid;
  if (g.projection !== 'lambert_conformal' || !isObject(g.firstPoint)) throw new ShapeError('FIELDS', 'a projection that is not read');
  const grid: FieldGrid = {
    earthRadiusMetres: within(g.earthRadiusMetres, 'earth radius', GRID_BOUNDS.earthRadiusMetres),
    standardParallel: within(g.standardParallel, 'standard parallel', GRID_BOUNDS.standardParallel),
    referenceLatitude: within(g.referenceLatitude, 'reference latitude', GRID_BOUNDS.referenceLatitude),
    centralLongitude: within(g.centralLongitude, 'central longitude', GRID_BOUNDS.centralLongitude),
    firstLatitude: within(g.firstPoint.latitude, 'first point', GRID_BOUNDS.firstLatitude),
    firstLongitude: within(g.firstPoint.longitude, 'first point', GRID_BOUNDS.firstLongitude),
    cellMetres: within(g.cellMetres, 'cell size', GRID_BOUNDS.cellMetres),
  };
  const layers: Record<string, FieldLayer> = {};
  for (const [name, layer] of Object.entries(raw.layers)) {
    // Every part is in its place: a part that is no object would move the parts after it down by one.
    if (!isObject(layer) || !Array.isArray(layer.channels) || !isObject(layer.channels[0]) || !layer.channels.every(isObject)) continue;
    // A `wind` layer whose parts are named, and not east, north, gust in that order, is no wind layer.
    if (name === 'wind' && layer.channels.some((part, i) => isObject(part) && typeof part.name === 'string' && part.name !== WIND_PART_NAMES[i])) continue;
    const channel = layer.channels[0];
    const stride = within(layer.stride, 'stride', LAYER_STRIDE_BOUNDS);
    // Each part has its own offset and its own step, and a step is never 0: every cell would read the offset.
    const parts = (layer.channels as Record<string, unknown>[]).map((part) => {
      const step = need(part.step, 'step');
      if (step === 0) throw new ShapeError('FIELDS', 'a step of 0');
      return { offset: need(part.offset, 'offset'), step };
    });
    const bytes = channel.bytes === undefined ? 1 : within(channel.bytes, 'bytes of a cell', LAYER_BYTES_BOUNDS);
    if (!Number.isInteger(bytes)) throw new ShapeError('FIELDS', 'bytes of a cell that are no whole number');
    // The no-data mark is a whole number the cell can hold. With a mark it cannot hold no cell is ever without
    // data; and a `pres` meta that leaves its bytes out (1 is read) holds a mark of two bytes: until Dec 19, 2026
    // it was read, the pressures came from the first byte alone, and the hours' pressure stood flat.
    const noData = within(layer.noData, 'no-data mark', [0, 256 ** bytes - 1]);
    if (!Number.isInteger(noData)) throw new ShapeError('FIELDS', 'a no-data mark that is no whole number');
    layers[name] = {
      columns: need(layer.columns, 'columns'),
      rows: need(layer.rows, 'rows'),
      stride,
      // The first cell kept is one of the first `stride` cells of the grid.
      centreOfFirstCell: within(layer.centreOfFirstCell, 'centre of the first cell', [0, stride]),
      offset: parts[0]!.offset,
      step: parts[0]!.step,
      bytes,
      noData,
      parts,
    };
  }
  return { grid, layers };
}

/** Where a latitude and longitude fall on the grid: cells east and north of the first point (Lambert conformal, one standard parallel, a sphere). */
export function gridPosition(grid: FieldGrid, latitude: number, longitude: number): { x: number; y: number } {
  const n = Math.sin(grid.standardParallel * RAD);
  const f = (Math.cos(grid.standardParallel * RAD) * Math.tan(Math.PI / 4 + (grid.standardParallel * RAD) / 2) ** n) / n;
  const rho = (lat: number) => (grid.earthRadiusMetres * f) / Math.tan(Math.PI / 4 + (lat * RAD) / 2) ** n;
  const at = (lat: number, lon: number) => {
    const theta = n * (((lon - grid.centralLongitude + 540) % 360) - 180) * RAD;
    return { x: rho(lat) * Math.sin(theta), y: rho(grid.referenceLatitude) - rho(lat) * Math.cos(theta) };
  };
  const first = at(grid.firstLatitude, grid.firstLongitude);
  const here = at(latitude, longitude);
  return { x: (here.x - first.x) / grid.cellMetres, y: (here.y - first.y) / grid.cellMetres };
}

// ---- the picture ----

export interface Picture {
  width: number;
  height: number;
  /** Bytes a cell: 1 grey, 3 colour, 4 colour with alpha. */
  channels: number;
  data: Uint8Array;
}

const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
const CHANNELS_OF_COLOUR_TYPE: Record<number, number> = { 0: 1, 2: 3, 4: 2, 6: 4 };

/** Reads a PNG of 8 bits a channel, not interlaced: the form the fields are stored in. The browser's own inflate does the unpacking. */
export async function decodePng(bytes: Uint8Array): Promise<Picture> {
  if (PNG_SIGNATURE.some((byte, i) => bytes[i] !== byte)) throw new ShapeError('FIELDS', 'not a PNG');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let width = 0;
  let height = 0;
  let channels = 0;
  const packed: Uint8Array[] = [];
  for (let at = PNG_SIGNATURE.length; at + 8 <= bytes.length; ) {
    const length = view.getUint32(at);
    const type = String.fromCharCode(bytes[at + 4]!, bytes[at + 5]!, bytes[at + 6]!, bytes[at + 7]!);
    const body = bytes.subarray(at + 8, at + 8 + length);
    if (type === 'IHDR') {
      width = view.getUint32(at + 8);
      height = view.getUint32(at + 12);
      channels = CHANNELS_OF_COLOUR_TYPE[body[9]!] ?? 0;
      if (body[8] !== 8 || channels === 0 || body[12] !== 0) throw new ShapeError('FIELDS', 'a PNG form that is not read');
    } else if (type === 'IDAT') packed.push(body);
    else if (type === 'IEND') break;
    at += 12 + length;
  }
  if (width === 0 || height === 0) throw new ShapeError('FIELDS', 'a PNG with no size');
  const stream = new Blob(packed as BlobPart[]).stream().pipeThrough(new DecompressionStream('deflate'));
  const raw = new Uint8Array(await new Response(stream).arrayBuffer());
  const line = width * channels;
  if (raw.length < (line + 1) * height) throw new ShapeError('FIELDS', 'a PNG cut short');
  const data = new Uint8Array(line * height);
  // The rows' filters undone, a loop for each filter (PNG's five), not one that asks the filter at every byte.
  // MEASURED Dec 28, 2026: the land's first sheet (512 by 302 at 4) in Node, the first call 9 ms before and 5 ms so,
  // later calls 4 to 5 ms and 1 to 3 ms; under a profile on a busy rig with software drawing the loop that stood
  // here was 277 to 334 ms of one task on the page's thread. A byte array keeps the low 8 bits of a sum by itself.
  for (let row = 0; row < height; row += 1) {
    const filter = raw[row * (line + 1)]!;
    const from = row * (line + 1) + 1;
    const to = row * line;
    const top = row === 0;
    if (filter === 0 || (filter === 2 && top)) data.set(raw.subarray(from, from + line), to);
    else if (filter === 1) {
      for (let i = 0; i < channels; i += 1) data[to + i] = raw[from + i]!;
      for (let i = channels; i < line; i += 1) data[to + i] = raw[from + i]! + data[to + i - channels]!;
    } else if (filter === 2) {
      for (let i = 0; i < line; i += 1) data[to + i] = raw[from + i]! + data[to + i - line]!;
    } else if (filter === 3) {
      if (top) {
        for (let i = 0; i < channels; i += 1) data[to + i] = raw[from + i]!;
        for (let i = channels; i < line; i += 1) data[to + i] = raw[from + i]! + (data[to + i - channels]! >> 1);
      } else {
        for (let i = 0; i < channels; i += 1) data[to + i] = raw[from + i]! + (data[to + i - line]! >> 1);
        for (let i = channels; i < line; i += 1) data[to + i] = raw[from + i]! + ((data[to + i - channels]! + data[to + i - line]!) >> 1);
      }
    } else if (filter === 4) {
      if (top) {
        // No row above: the predictor is the byte to the left.
        for (let i = 0; i < channels; i += 1) data[to + i] = raw[from + i]!;
        for (let i = channels; i < line; i += 1) data[to + i] = raw[from + i]! + data[to + i - channels]!;
      } else {
        // No byte to the left: the predictor is the byte above.
        for (let i = 0; i < channels; i += 1) data[to + i] = raw[from + i]! + data[to + i - line]!;
        for (let i = channels; i < line; i += 1) {
          const left = data[to + i - channels]!;
          const up = data[to + i - line]!;
          const corner = data[to + i - line - channels]!;
          const p = left + up - corner;
          const dl = p > left ? p - left : left - p;
          const du = p > up ? p - up : up - p;
          const dc = p > corner ? p - corner : corner - p;
          data[to + i] = raw[from + i]! + (dl <= du && dl <= dc ? left : du <= dc ? up : corner);
        }
      }
    } else data.set(raw.subarray(from, from + line), to);
  }
  return { width, height, channels, data };
}

/**
 * The value of one cell, or null where the layer holds its no-data mark or the cell is off the picture. `rowNorth`
 * counts north from the first point; the picture holds the north row first, so the row read is the layer's rows
 * less one less `rowNorth`. Until Dec 18, 2026 the check was made on `rowNorth` alone, not on the row read: a meta that
 * said more rows than its picture holds sent the read past the picture's last byte, and the value was NaN ("NaN°"
 * on the Map). A cell whose row or whose bytes are not in the picture is absent (12.3).
 */
export function cellValue(layer: FieldLayer, picture: Picture, column: number, rowNorth: number, part = 0): number | null {
  const row = layer.rows - 1 - rowNorth;
  if (column < 0 || rowNorth < 0 || column >= layer.columns || row < 0 || column >= picture.width || rowNorth >= picture.height || row >= picture.height) return null;
  const at = (row * picture.width + column) * picture.channels;
  if (part > 0) {
    // A later part of the cell (north, gust): one byte, with its own scale.
    const scale = layer.parts[part];
    const byte = part < picture.channels ? picture.data[at + part] : layer.noData;
    return scale === undefined || byte === undefined || byte === layer.noData ? null : scale.offset + scale.step * byte;
  }
  let stored = 0;
  for (let b = 0; b < layer.bytes; b += 1) {
    const byte = picture.data[at + b];
    if (byte === undefined) return null;
    stored = stored * 256 + byte;
  }
  return stored === layer.noData ? null : layer.offset + layer.step * stored;
}

/**
 * The value of one cell held to the bounds of its layer (12.3), for a rule judged on every cell (regions.ts): null
 * where `cellValue` is null and where the value is outside `FIELD_BOUNDS`, as `valueAt` passes such a cell over. A
 * part of a `wind` cell whose east and north parts make a wind over 200 mph is absent, as `windOfLayer` reads no
 * wind there. Until Dec 19, 2026 the regions were judged on cells as they came: a `wind` meta whose offset was
 * wrong by 1,000,000,000 gave "Wind across the Southwest." with no city's wind read.
 */
export function cellHeld(layerName: string, layer: FieldLayer, picture: Picture, column: number, rowNorth: number, part = 0): number | null {
  const value = cellValue(layer, picture, column, rowNorth, part);
  const bounds = FIELD_BOUNDS[layerName]?.[part];
  if (value === null || (bounds !== undefined && (value < bounds[0] || value > bounds[1]))) return null;
  if (layerName === 'wind' && (part === 0 || part === 1)) {
    const other = cellValue(layer, picture, column, rowNorth, 1 - part);
    if (other !== null && Math.hypot(value, other) > FIELD_WIND_MOST_MPH) return null;
  }
  return value;
}

/**
 * How many columns and rows of a layer can hold a cell: those its meta says, and no more than its picture has. A
 * cell past the picture is absent (`cellValue`), so a walk of every cell goes no further. Until Dec 18, 2026 the
 * walks went as far as the meta said: with a `wind` meta of 1,000,000,000 columns the Map's read did not end.
 */
export const cellsIn = (layer: FieldLayer, picture: Picture): { columns: number; rows: number } => ({
  columns: Math.max(0, Math.min(layer.columns, picture.width)),
  rows: Math.max(0, Math.min(layer.rows, picture.height)),
});

/**
 * kit/spec/DATA.md 12.3: "A value outside these bounds is treated as absent: temperature and dew point -80 to 135
 * °F; wind speed 0 to 200 mph; gust 0 to 250 mph; humidity 0 to 100 percent"; cloud cover likewise (11). The bounds
 * of a cell read at a point, by layer and by part (`wind`: east, north, gust). A layer not named here has none:
 * `pres` is held to its bounds where it is written (values.ts). Until Dec 18, 2026 a value read from a field was
 * whatever the meta's offset and step made of the picture's byte.
 */
export const FIELD_BOUNDS: Record<string, readonly (readonly [number, number])[]> = {
  temp: [[-80, 135]],
  cloud: [[0, 100]],
  wind: [[-200, 200], [-200, 200], [0, 250]],
};
/** 12.3: "wind speed 0 to 200 mph". */
export const FIELD_WIND_MOST_MPH = 200;
/**
 * The most a rate of rain read from a field can be, mm per hour (98 inches per hour). The `rain` layer has no
 * bounds in `FIELD_BOUNDS`; its own scale ends at 127. STATED by the World Meteorological Organization's archive
 * of extremes: the greatest rain measured in one minute is 31.2 mm (Unionville, Maryland, July 4, 1956), a rate
 * of 1,872 mm per hour. A rate over this is no rate: the place's rain at the hour is not told (fieldDoor.ts) and
 * the cell is not counted as rain (mapWords.ts). Until Dec 19, 2026 a forecast meta whose rain offset was wrong
 * by 1,000,000,000 told the Map 39,370,078 inches per hour over the place.
 */
export const FIELD_RAIN_MOST_MMH = 2500;

/**
 * 7.2: the layer at a latitude and longitude, from the four cells around it, blended by distance. A cell with no
 * data takes no part, nor does a cell outside the bounds of its layer (12.3); with none of the four the value is absent.
 */
export function valueAt(meta: FieldsMeta, layerName: string, picture: Picture, latitude: number, longitude: number, part = 0): number | null {
  const layer = meta.layers[layerName];
  if (!layer) return null;
  const position = gridPosition(meta.grid, latitude, longitude);
  const c = (position.x - layer.centreOfFirstCell) / layer.stride;
  const r = (position.y - layer.centreOfFirstCell) / layer.stride;
  const c0 = Math.floor(c);
  const r0 = Math.floor(r);
  const bounds = FIELD_BOUNDS[layerName]?.[part];
  let sum = 0;
  let weight = 0;
  for (const [dc, dr] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) {
    const value = cellValue(layer, picture, c0 + dc, r0 + dr, part);
    const w = (dc === 0 ? 1 - (c - c0) : c - c0) * (dr === 0 ? 1 - (r - r0) : r - r0);
    if (value === null || w <= 0 || (bounds !== undefined && (value < bounds[0] || value > bounds[1]))) continue;
    sum += value * w;
    weight += w;
  }
  return weight > 0 ? sum / weight : null;
}

/** Whether a place stands among the cells of a layer: one of the four cells around it is on the layer. No picture is read. */
export function onLayer(meta: FieldsMeta, layerName: string, latitude: number, longitude: number): boolean {
  const layer = meta.layers[layerName];
  if (!layer) return false;
  const position = gridPosition(meta.grid, latitude, longitude);
  const c = (position.x - layer.centreOfFirstCell) / layer.stride;
  const r = (position.y - layer.centreOfFirstCell) / layer.stride;
  return Number.isFinite(c) && Number.isFinite(r) && c > -1 && r > -1 && c < layer.columns && r < layer.rows;
}

// ---- the hour pressure of a set ----

export type ReadFieldJson = (path: string) => Promise<unknown | null>;
export type ReadFieldBytes = (path: string) => Promise<Uint8Array | null>;

/**
 * S(0) to S(7) at each place, in hPa: the `pres` field at the whole hour
 * nearest the instant and the seven hours after it (3.5). The `forecast`
 * family gives each step; the `now` family may give step 0. A family made
 * over 12 hours before the instant is not read. Paths are from `fields/`.
 */
export async function pressureStepsOf(
  places: readonly { id: string; latitude: number; longitude: number }[],
  instantMs: number,
  readJson: ReadFieldJson,
  readBytes: ReadFieldBytes,
): Promise<Record<string, (number | null)[]>> {
  const out: Record<string, (number | null)[]> = {};
  let index: FieldsIndex;
  try {
    const raw = await readJson('index.json');
    if (raw === null || raw === undefined) return out;
    index = parseFieldsIndex(raw);
  } catch {
    return out;
  }
  const h0 = Math.round(instantMs / HOUR_MS) * HOUR_MS;
  const young = (family: FieldsIndex['now']) => family !== null && (family.generatedMs === null || instantMs - family.generatedMs <= FIELDS_MAX_AGE_H * HOUR_MS);
  const metas = new Map<string, Promise<FieldsMeta | null>>();
  const metaOf = (path: string) => {
    if (!metas.has(path)) metas.set(path, readJson(path).then((raw) => (raw === null || raw === undefined ? null : parseFieldsMeta(raw))).catch(() => null));
    return metas.get(path)!;
  };
  const step = async (k: number): Promise<{ meta: FieldsMeta; picture: Picture } | null> => {
    const validMs = h0 + k * HOUR_MS;
    for (const family of [index.forecast, index.now]) {
      if (!young(family)) continue;
      const file = family!.pres.find((f) => f.validMs === validMs);
      if (!file) continue;
      try {
        // SEEN on a Live page of San Juan, Dec 13, 2026: 8 `pres` pictures, 705,791 B, read for a place the field does
        // not reach. The meta says where the field lies: with no place on it, no picture is asked for.
        const meta = await metaOf(family!.meta);
        if (meta === null || !meta.layers.pres) continue;
        // The two families lie on one grid (6.3): a field no place stands on ends the step, and the other family's
        // meta is not asked for. SEEN on a Live page of Honolulu, Dec 13, 2026, 4:05 AM MT: `now/2026121311/meta.json`,
        // 704 B, read after the forecast's meta had already said so.
        if (!places.some((place) => onLayer(meta, 'pres', place.latitude, place.longitude))) return null;
        const bytes = await readBytes(file.path);
        if (bytes === null) continue;
        return { meta, picture: await decodePng(bytes) };
      } catch {
        continue;
      }
    }
    return null;
  };
  const steps = await Promise.all(Array.from({ length: PRESSURE_STEPS }, (_, k) => step(k)));
  if (steps[0] === null) return out;
  for (const place of places) out[place.id] = steps.map((s) => (s === null ? null : valueAt(s.meta, 'pres', s.picture, place.latitude, place.longitude)));
  return out;
}

// ---- the wind at a storm's place ----

/** 6.5: the `now` family is read while its valid hour is within this many hours of the instant. */
export const NOW_VALID_WITHIN_H = 2;
/** 6.5: a `forecast` run older than this many hours is not read. */
export const FORECAST_RUN_MAX_AGE_H = 30;
/** The parts of a `wind` cell, in the picture's order. */
const WIND_EAST = 0;
const WIND_NORTH = 1;
const WIND_GUST = 2;

export interface WindAt {
  /** Whole mph. */
  mph: number;
  /** Whole degrees, the way the wind comes from; null in still air, which comes from nowhere. */
  fromDeg: number | null;
  /** Whole mph; null where the field holds no gust there. */
  gustMph: number | null;
}

/** The centre of area of a ring of [longitude, latitude] corners; the mean of the corners for a ring with no area. */
export function centreOfArea(ring: readonly (readonly [number, number])[]): { latitude: number; longitude: number } | null {
  if (ring.length === 0) return null;
  let area = 0;
  let x = 0;
  let y = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i]!;
    const b = ring[(i + 1) % ring.length]!;
    const cross = a[0] * b[1] - b[0] * a[1];
    area += cross;
    x += (a[0] + b[0]) * cross;
    y += (a[1] + b[1]) * cross;
  }
  if (area === 0) return { latitude: ring.reduce((sum, c) => sum + c[1], 0) / ring.length, longitude: ring.reduce((sum, c) => sum + c[0], 0) / ring.length };
  return { latitude: y / (3 * area), longitude: x / (3 * area) };
}

/** Speed, direction and gust from the east and north parts and the gust byte (3.9). */
export function windOf(east: number, north: number, gust: number | null): WindAt {
  const mph = Math.round(Math.hypot(east, north));
  const from = (Math.atan2(-east, -north) / RAD + 360) % 360;
  return { mph, fromDeg: east === 0 && north === 0 ? null : Math.round(from) % 360, gustMph: gust === null ? null : Math.round(gust) };
}

export type MapLayer = 'wind' | 'temp' | 'cloud';
export interface LayerRead {
  meta: FieldsMeta;
  picture: Picture;
  /** The hour the field is of, and its family: set by a read at step 0, for the Map's stamp (12.2). */
  validMs?: number;
  family?: 'now' | 'forecast';
}

/**
 * One map layer at step 0, read whole (6.5): the `now` family while its valid
 * hour is within 2 hours of the instant; else the `forecast` step for the
 * current hour, from a run under 30 hours old. Null with no field to read.
 */
export async function readLayerNow(layer: MapLayer, instantMs: number, readJson: ReadFieldJson, readBytes: ReadFieldBytes): Promise<LayerRead | null> {
  let index: FieldsIndex;
  try {
    const raw = await readJson('index.json');
    if (raw === null || raw === undefined) return null;
    index = parseFieldsIndex(raw);
  } catch {
    return null;
  }
  const hour = Math.floor(instantMs / HOUR_MS) * HOUR_MS;
  const candidates: { meta: string; file: FieldFile; family: 'now' | 'forecast' }[] = [];
  const now = index.now?.[layer].filter((f) => Math.abs(f.validMs - instantMs) <= NOW_VALID_WITHIN_H * HOUR_MS).sort((a, b) => Math.abs(a.validMs - instantMs) - Math.abs(b.validMs - instantMs))[0];
  if (index.now && now) candidates.push({ meta: index.now.meta, file: now, family: 'now' });
  const run = index.forecast?.runMs ?? index.forecast?.generatedMs ?? null;
  const step = index.forecast?.[layer].find((f) => f.validMs === hour) ?? index.forecast?.[layer].find((f) => f.validMs === hour + HOUR_MS);
  if (index.forecast && step && (run === null || instantMs - run <= FORECAST_RUN_MAX_AGE_H * HOUR_MS)) candidates.push({ meta: index.forecast.meta, file: step, family: 'forecast' });
  for (const { meta: metaPath, file, family } of candidates) {
    try {
      const [rawMeta, bytes] = await Promise.all([readJson(metaPath), readBytes(file.path)]);
      if (rawMeta === null || rawMeta === undefined || bytes === null) continue;
      const meta = parseFieldsMeta(rawMeta);
      if (!meta.layers[layer]) continue;
      return { meta, picture: await decodePng(bytes), validMs: file.validMs, family };
    } catch {
      continue;
    }
  }
  return null;
}

/** The steps of the Map's time bar after NOW (SCREENS.md section 4, R27: the knob runs from step 0 to step 24). */
export const MAP_STEPS = 24;
/** Step 0 stands in for the whole hour nearest the instant; step k is that hour and k more (SCREENS.md section 4). */
export const stepHourMs = (instantMs: number, step: number): number => (Math.round(instantMs / HOUR_MS) + step) * HOUR_MS;

/**
 * The map layers at the steps after NOW (7.6: at a step other than 0 every chip shows the field's value): for each
 * step from 1 on and each layer, the `forecast` picture valid at that step's hour, from a run under 30 hours old
 * (6.5), handed to `each` and then let go. A step with no file, or a file that cannot be read, is passed over: its
 * cities show no value there.
 *
 * Step 0 is handed too: the forecast's own word on the hour NOW stands for. No chip shows it; it is the base the
 * steps after are eased from (src/data/load.ts, `STEP_SEAM_HOURS`), so that a chip does not jump between the
 * reading of NOW and the forecast's first hour.
 */
export async function readLayersAtSteps(layers: readonly MapLayer[], instantMs: number, readJson: ReadFieldJson, readBytes: ReadFieldBytes, each: (step: number, layer: MapLayer, read: LayerRead) => void): Promise<void> {
  let index: FieldsIndex;
  let meta: FieldsMeta;
  try {
    const raw = await readJson('index.json');
    if (raw === null || raw === undefined) return;
    index = parseFieldsIndex(raw);
    if (!index.forecast) return;
    const run = index.forecast.runMs ?? index.forecast.generatedMs ?? null;
    if (run !== null && instantMs - run > FORECAST_RUN_MAX_AGE_H * HOUR_MS) return;
    const rawMeta = await readJson(index.forecast.meta);
    if (rawMeta === null || rawMeta === undefined) return;
    meta = parseFieldsMeta(rawMeta);
  } catch {
    return;
  }
  for (let step = 0; step <= MAP_STEPS; step += 1) {
    const validMs = stepHourMs(instantMs, step);
    await Promise.all(
      layers.map(async (layer) => {
        const file = meta.layers[layer] ? index.forecast?.[layer].find((f) => f.validMs === validMs) : undefined;
        if (!file) return;
        try {
          const bytes = await readBytes(file.path);
          if (bytes !== null) each(step, layer, { meta, picture: await decodePng(bytes) });
        } catch {
          // A picture that cannot be read: no value at this step.
        }
      }),
    );
  }
}

/** The wind of a read `wind` layer at a point; null outside the grid. */
export function windOfLayer(read: LayerRead, latitude: number, longitude: number): WindAt | null {
  const east = valueAt(read.meta, 'wind', read.picture, latitude, longitude, WIND_EAST);
  const north = valueAt(read.meta, 'wind', read.picture, latitude, longitude, WIND_NORTH);
  if (east === null || north === null || Math.hypot(east, north) > FIELD_WIND_MOST_MPH) return null;
  return windOf(east, north, valueAt(read.meta, 'wind', read.picture, latitude, longitude, WIND_GUST));
}

/**
 * The wind at each point, by its id (3.9): the `wind` layer of the `now`
 * family while its valid hour is within 2 hours of the instant; else the
 * `forecast` step for the current hour, from a run under 30 hours old (6.5).
 * A point outside the grid, or with no field to read, has no entry.
 */
export async function windsAt(
  points: readonly { id: string; latitude: number; longitude: number }[],
  instantMs: number,
  readJson: ReadFieldJson,
  readBytes: ReadFieldBytes,
): Promise<Record<string, WindAt>> {
  const out: Record<string, WindAt> = {};
  if (points.length === 0) return out;
  const read = await readLayerNow('wind', instantMs, readJson, readBytes);
  if (read === null) return out;
  for (const point of points) {
    const wind = windOfLayer(read, point.latitude, point.longitude);
    if (wind !== null) out[point.id] = wind;
  }
  return out;
}

/** The latitude and longitude of a grid position: `gridPosition` read the other way. */
const gridParts = new WeakMap<FieldGrid, { n: number; reachOf: number; east0: number; south0: number; of: readonly number[] }>();
export function gridLatLon(grid: FieldGrid, x: number, y: number): { latitude: number; longitude: number } {
  // What the grid alone decides is worked out once for a grid (the Map reads the centre of every cell of a field):
  // the same expressions in the same order, so the numbers are the same to the last bit.
  let parts = gridParts.get(grid);
  // A grid changed in place since (a test's) is worked out anew.
  if (parts !== undefined) {
    const of = parts.of;
    if (of[0] !== grid.standardParallel || of[1] !== grid.earthRadiusMetres || of[2] !== grid.firstLongitude || of[3] !== grid.centralLongitude || of[4] !== grid.firstLatitude) parts = undefined;
  }
  if (parts === undefined) {
    const n = Math.sin(grid.standardParallel * RAD);
    const f = (Math.cos(grid.standardParallel * RAD) * Math.tan(Math.PI / 4 + (grid.standardParallel * RAD) / 2) ** n) / n;
    const rho = (lat: number) => (grid.earthRadiusMetres * f) / Math.tan(Math.PI / 4 + (lat * RAD) / 2) ** n;
    const theta0 = n * (((grid.firstLongitude - grid.centralLongitude + 540) % 360) - 180) * RAD;
    parts = { n, reachOf: grid.earthRadiusMetres * f, east0: rho(grid.firstLatitude) * Math.sin(theta0), south0: rho(grid.firstLatitude) * Math.cos(theta0), of: [grid.standardParallel, grid.earthRadiusMetres, grid.firstLongitude, grid.centralLongitude, grid.firstLatitude] };
    gridParts.set(grid, parts);
  }
  const { n } = parts;
  const east = parts.east0 + x * grid.cellMetres;
  const south = parts.south0 - y * grid.cellMetres;
  const reach = Math.hypot(east, south);
  return { latitude: (2 * Math.atan((parts.reachOf / reach) ** (1 / n)) - Math.PI / 2) / RAD, longitude: grid.centralLongitude + Math.atan2(east, south) / n / RAD };
}

/** How many cells a layer has each way, and the centre of a cell as a latitude and longitude. */
export function cellCentre(meta: FieldsMeta, layer: FieldLayer, column: number, rowNorth: number): { latitude: number; longitude: number } {
  return gridLatLon(meta.grid, layer.centreOfFirstCell + layer.stride * column, layer.centreOfFirstCell + layer.stride * rowNorth);
}

/** The newest `rain` picture and the one about 60 minutes older (3.11, the rain headline with no warning). */
export interface RainRead {
  meta: FieldsMeta;
  newest: Picture;
  /** Null with no file old enough to read a motion from. */
  older: Picture | null;
  /** The time between the two pictures; 0 with one picture. */
  betweenMs: number;
}

/**
 * The `rain` family at an instant: its newest file, not over 60 minutes old (6.5), and the file nearest 60 minutes
 * older than it. Null with no file to read.
 */
export async function readRain(instantMs: number, readJson: ReadFieldJson, readBytes: ReadFieldBytes): Promise<RainRead | null> {
  try {
    const raw = await readJson('index.json');
    const families = isObject(raw) && isObject(raw.families) ? raw.families : null;
    const family = families === null ? null : families.rain;
    if (!isObject(family) || typeof family.meta !== 'string' || !Array.isArray(family.files)) return null;
    const files: FieldFile[] = [];
    for (const entry of family.files) {
      if (!isObject(entry) || typeof entry.path !== 'string') continue;
      const validMs = timeOf(entry.valid);
      if (validMs !== null && validMs <= instantMs + HOUR_MS && instantMs - validMs <= RAIN_OLD_MS) files.push({ path: entry.path, validMs });
    }
    // The older file may itself be over 60 minutes old: it is not drawn, it is measured against.
    const all: FieldFile[] = [];
    for (const entry of family.files) {
      if (!isObject(entry) || typeof entry.path !== 'string') continue;
      const validMs = timeOf(entry.valid);
      if (validMs !== null) all.push({ path: entry.path, validMs });
    }
    const newest = files.sort((a, b) => b.validMs - a.validMs)[0];
    if (!newest) return null;
    const wanted = newest.validMs - RAIN_SHIFT_MS;
    const before = all.filter((file) => newest.validMs - file.validMs >= RAIN_SHIFT_LEAST_MS).sort((a, b) => Math.abs(a.validMs - wanted) - Math.abs(b.validMs - wanted) || b.validMs - a.validMs)[0];
    const [rawMeta, bytes, olderBytes] = await Promise.all([readJson(family.meta), readBytes(newest.path), before ? readBytes(before.path) : null]);
    if (rawMeta === null || rawMeta === undefined || bytes === null) return null;
    const meta = parseFieldsMeta(rawMeta);
    if (!meta.layers.rain) return null;
    const older = before && olderBytes ? await decodePng(olderBytes) : null;
    return { meta, newest: await decodePng(bytes), older, betweenMs: before && older ? newest.validMs - before.validMs : 0 };
  } catch {
    return null;
  }
}
