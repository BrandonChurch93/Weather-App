// Far-places pressure (fault row 537, rulings D974 and D1015; lab/sources/far-pressure.md): the hour pressure at a place the country's `pres`
// field does not reach. Alaska, Hawaii, Puerto Rico and the Virgin Islands lie outside the grid of the lower 48, so
// their Pressure page had no NEXT 6 HOURS, no sentence and no chart. Here a second, small field is read for those
// places alone: `far/index.json` names one picture an hour on a grid of latitude and longitude, baked from GFS
// by the data repo's job (Weather-App-Data, job/far.py). A place the country's field answers never asks for it.

import { FIELDS_MAX_AGE_H, LAYER_BYTES_BOUNDS, PRESSURE_STEPS, cellValue, decodePng, pressureStepsOf, type FieldLayer, type Picture, type ReadFieldBytes, type ReadFieldJson } from './fields';

const HOUR_MS = 3600000;
/** The list of the far field, from the root of the data repo. */
export const FAR_INDEX = 'far/index.json';
/** D1015: a list whose model run is older than this many hours is not read, whenever the list itself was made. */
export const FAR_RUN_MAX_AGE_H = 24;
/** D1015: after a list that is absent, old or short, the far field is asked again no sooner than this, in one session. */
export const FAR_ASK_AGAIN_MS = 10 * 60 * 1000;
/** What one far place asks of the data repo in a round: the list, the meta file and a picture for each step. */
export const FAR_ROUND_CALLS = 2 + PRESSURE_STEPS;

/**
 * Where the far field holds a value: the boxes the job cuts (Weather-App-Data, job/far.py), west and east in degrees
 * east from 0 to 360. Alaska; Hawaii; Puerto Rico and the Virgin Islands. A place outside them never asks for the list.
 */
export const FAR_BOXES: readonly { south: number; north: number; west: number; east: number }[] = [
  { south: 50, north: 72, west: 172, east: 230 },
  { south: 18, north: 23.5, west: 199, east: 206 },
  { south: 17, north: 19.5, west: 291.5, east: 296 },
];
/** Whether a place lies in one of the far field's boxes. No file is read. */
export function isFarPlace(place: { latitude: number; longitude: number }): boolean {
  const east = ((place.longitude % 360) + 360) % 360;
  return FAR_BOXES.some((box) => place.latitude >= box.south && place.latitude <= box.north && east >= box.west && east <= box.east);
}

/** The session's memory of a far list that could not be read: while it is shut, no far file is asked for. */
export interface FarGate {
  shut(nowMs: number): boolean;
  refuse(nowMs: number): void;
}
export function farGate(): FarGate {
  let until = Number.NEGATIVE_INFINITY;
  return {
    shut: (nowMs) => nowMs < until,
    refuse: (nowMs) => {
      until = nowMs + FAR_ASK_AGAIN_MS;
    },
  };
}

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const num = (x: unknown): number | null => (typeof x === 'number' && Number.isFinite(x) ? x : null);

export interface FarIndex {
  meta: string;
  /** When the list was made. */
  generatedMs: number | null;
  /** The time of the model run the pictures come from. */
  runMs: number | null;
  files: { path: string; validMs: number }[];
}
export interface FarMeta {
  /** The south-west cell's centre, and the size of a cell in degrees. */
  firstLatitude: number;
  firstLongitude: number;
  cellDegrees: number;
  layer: FieldLayer;
}

/** `far/index.json`, or null when it is not the shape this reads. */
export function parseFarIndex(raw: unknown): FarIndex | null {
  if (!isObject(raw) || typeof raw.meta !== 'string' || !Array.isArray(raw.files)) return null;
  const files: FarIndex['files'] = [];
  for (const entry of raw.files) {
    if (!isObject(entry) || typeof entry.path !== 'string' || typeof entry.valid !== 'string') continue;
    const validMs = Date.parse(entry.valid);
    if (!Number.isNaN(validMs)) files.push({ path: entry.path, validMs });
  }
  const made = typeof raw.generated === 'string' ? Date.parse(raw.generated) : NaN;
  const run = typeof raw.runTime === 'string' ? Date.parse(raw.runTime) : NaN;
  return { meta: raw.meta, generatedMs: Number.isNaN(made) ? null : made, runMs: Number.isNaN(run) ? null : run, files };
}

/**
 * Whether a far list may be read at an instant (D1015): it carries both of its times, it was made no more than
 * 12 hours before (3.5), and its model run is no more than 24 hours old.
 */
export function farIndexYoung(index: FarIndex, instantMs: number): boolean {
  if (index.generatedMs === null || index.runMs === null) return false;
  return instantMs - index.generatedMs <= FIELDS_MAX_AGE_H * HOUR_MS && instantMs - index.runMs <= FAR_RUN_MAX_AGE_H * HOUR_MS;
}

/**
 * What the numbers of the far grid can be, both ends in. The job writes cells of 0.25 degrees from 17 north,
 * 188 west. Until Dec 19, 2026 any cell over 0 was read: with a cell of 1,000,000,000 degrees every far place
 * read the picture's first cell.
 */
export const FAR_GRID_BOUNDS = {
  cellDegrees: [0.01, 5],
  firstLatitude: [-90, 90],
  firstLongitude: [-360, 360],
} as const;

/** The far field's `meta.json`, or null when its grid is not one of latitude and longitude, a number of the grid is outside `FAR_GRID_BOUNDS`, its `pres` layer is not whole, its step is 0, its cell is not 1 to 4 bytes or its no-data mark is not a whole number that cell can hold. */
export function parseFarMeta(raw: unknown): FarMeta | null {
  if (!isObject(raw) || !isObject(raw.grid) || !isObject(raw.layers)) return null;
  const g = raw.grid;
  const pres = raw.layers.pres;
  if (g.projection !== 'latitude_longitude' || !isObject(g.firstPoint) || !isObject(pres) || !Array.isArray(pres.channels) || !isObject(pres.channels[0])) return null;
  const channel = pres.channels[0];
  const numbers = [g.firstPoint.latitude, g.firstPoint.longitude, g.cellDegrees, pres.columns, pres.rows, channel.offset, channel.step, pres.noData].map(num);
  if (numbers.some((n) => n === null)) return null;
  const [firstLatitude, firstLongitude, cellDegrees, columns, rows, offset, step, noData] = numbers as number[];
  const inside = (n: number, [least, most]: readonly [number, number]): boolean => n >= least && n <= most;
  if (!inside(cellDegrees!, FAR_GRID_BOUNDS.cellDegrees) || !inside(firstLatitude!, FAR_GRID_BOUNDS.firstLatitude) || !inside(firstLongitude!, FAR_GRID_BOUNDS.firstLongitude)) return null;
  // The scale as the country's field holds it: a step is never 0, and a cell is a whole number of bytes, 1 to 4.
  const bytes = channel.bytes === undefined ? 1 : num(channel.bytes);
  if (step === 0 || bytes === null || !Number.isInteger(bytes) || !inside(bytes, LAYER_BYTES_BOUNDS)) return null;
  // The no-data mark as the country's field holds it: a whole number the cell can hold. A meta that leaves its bytes
  // out (1 is read) and holds the job's mark of two bytes was read until Dec 19, 2026: each pressure came from the
  // first byte of its cell alone, and the hours stood flat.
  if (!Number.isInteger(noData) || !inside(noData!, [0, 256 ** bytes - 1])) return null;
  return {
    firstLatitude: firstLatitude!,
    firstLongitude: firstLongitude!,
    cellDegrees: cellDegrees!,
    layer: { columns: columns!, rows: rows!, stride: 1, centreOfFirstCell: 0, offset: offset!, step: step!, bytes, noData: noData!, parts: [{ offset: offset!, step: step! }] },
  };
}

/** The far field at a latitude and longitude, from the four cells around it, blended by distance; null where none of the four holds a value. */
export function farValueAt(meta: FarMeta, picture: Picture, latitude: number, longitude: number): number | null {
  const c = ((((longitude - meta.firstLongitude) % 360) + 360) % 360) / meta.cellDegrees;
  const r = (latitude - meta.firstLatitude) / meta.cellDegrees;
  const c0 = Math.floor(c);
  const r0 = Math.floor(r);
  let sum = 0;
  let weight = 0;
  for (const [dc, dr] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) {
    const value = cellValue(meta.layer, picture, c0 + dc, r0 + dr);
    const w = (dc === 0 ? 1 - (c - c0) : c - c0) * (dr === 0 ? 1 - (r - r0) : r - r0);
    if (value === null || w <= 0) continue;
    sum += value * w;
    weight += w;
  }
  return weight > 0 ? sum / weight : null;
}

/**
 * S(0) to S(7) in hPa at each place the far field holds, by the rules of the country's field (3.5): the whole hour
 * nearest the instant and the seven after it; with no S(0) a place gets nothing. A list that is absent, made over
 * 12 hours before, from a run over 24 hours old, or without the hour asked is not read, and the gate is told: the
 * list is then asked again no sooner than 10 minutes later. The list is asked once, with no second try (`readList`).
 * Paths are from the root of the data repo.
 */
export async function farStepsOf(
  places: readonly { id: string; latitude: number; longitude: number }[],
  instantMs: number,
  readList: ReadFieldJson,
  readBytes: ReadFieldBytes,
  gate?: FarGate,
  nowMs: number = instantMs,
): Promise<Record<string, (number | null)[]>> {
  const out: Record<string, (number | null)[]> = {};
  if (places.length === 0 || gate?.shut(nowMs)) return out;
  const refused = (): Record<string, (number | null)[]> => {
    gate?.refuse(nowMs);
    return out;
  };
  try {
    const index = parseFarIndex(await readList(FAR_INDEX));
    if (index === null || !farIndexYoung(index, instantMs)) return refused();
    const h0 = Math.round(instantMs / HOUR_MS) * HOUR_MS;
    const first = index.files.find((f) => f.validMs === h0);
    if (!first) return refused();
    const meta = parseFarMeta(await readList(index.meta));
    if (meta === null) return refused();
    const pictures = await Promise.all(
      Array.from({ length: PRESSURE_STEPS }, async (_, k): Promise<Picture | null> => {
        const file = index.files.find((f) => f.validMs === h0 + k * HOUR_MS);
        if (!file) return null;
        try {
          const bytes = await readBytes(file.path);
          return bytes === null ? null : await decodePng(bytes);
        } catch {
          return null;
        }
      }),
    );
    for (const place of places) {
      const steps = pictures.map((picture) => (picture === null ? null : farValueAt(meta, picture, place.latitude, place.longitude)));
      if (steps[0] !== null) out[place.id] = steps;
    }
  } catch {
    return refused();
  }
  return out;
}

/**
 * The hour pressure of a set of places: the country's field first, and the far field for the places it does not
 * answer that lie in the far boxes. A place of the lower 48 never asks for a far file, whatever the country's field says.
 * `far.readList` reads a far file of JSON once; left out, the country's reader is used.
 */
export async function pressureStepsWithFar(
  places: readonly { id: string; latitude: number; longitude: number }[],
  instantMs: number,
  readJson: ReadFieldJson,
  readBytes: ReadFieldBytes,
  far: { readList?: ReadFieldJson; gate?: FarGate; nowMs?: number } = {},
): Promise<Record<string, (number | null)[]>> {
  const near = await pressureStepsOf(places, instantMs, (path) => readJson(path), readBytes);
  const unanswered = places.filter((place) => (near[place.id]?.[0] ?? null) === null && isFarPlace(place));
  if (unanswered.length === 0) return near;
  return { ...near, ...(await farStepsOf(unanswered, instantMs, far.readList ?? readJson, readBytes, far.gate, far.nowMs ?? instantMs)) };
}
