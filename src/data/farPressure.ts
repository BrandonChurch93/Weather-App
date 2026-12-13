// LAB (fault row 537, ruling D974; lab/sources/far-pressure.md): the hour pressure at a place the country's `pres`
// field does not reach. Alaska, Hawaii, Puerto Rico and the Virgin Islands lie outside the grid of the lower 48, so
// their Pressure page had no NEXT 6 HOURS, no sentence and no chart. Here a second, small field is read for those
// places alone: `far/index.json` names one picture an hour on a grid of latitude and longitude, baked from GFS
// (lab/sources/far_pressure_bake.py). A place the country's field answers never asks for it.

import { FIELDS_MAX_AGE_H, PRESSURE_STEPS, cellValue, decodePng, pressureStepsOf, type FieldLayer, type Picture, type ReadFieldBytes, type ReadFieldJson } from './fields';

const HOUR_MS = 3600000;
/** The list of the far field, from the root of the data repo. */
export const FAR_INDEX = 'far/index.json';

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const num = (x: unknown): number | null => (typeof x === 'number' && Number.isFinite(x) ? x : null);

export interface FarIndex {
  meta: string;
  generatedMs: number | null;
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
  return { meta: raw.meta, generatedMs: Number.isNaN(made) ? null : made, files };
}

/** The far field's `meta.json`, or null when its grid is not one of latitude and longitude or its `pres` layer is not whole. */
export function parseFarMeta(raw: unknown): FarMeta | null {
  if (!isObject(raw) || !isObject(raw.grid) || !isObject(raw.layers)) return null;
  const g = raw.grid;
  const pres = raw.layers.pres;
  if (g.projection !== 'latitude_longitude' || !isObject(g.firstPoint) || !isObject(pres) || !Array.isArray(pres.channels) || !isObject(pres.channels[0])) return null;
  const channel = pres.channels[0];
  const numbers = [g.firstPoint.latitude, g.firstPoint.longitude, g.cellDegrees, pres.columns, pres.rows, channel.offset, channel.step, pres.noData].map(num);
  if (numbers.some((n) => n === null)) return null;
  const [firstLatitude, firstLongitude, cellDegrees, columns, rows, offset, step, noData] = numbers as number[];
  if (cellDegrees! <= 0) return null;
  return {
    firstLatitude: firstLatitude!,
    firstLongitude: firstLongitude!,
    cellDegrees: cellDegrees!,
    layer: { columns: columns!, rows: rows!, stride: 1, centreOfFirstCell: 0, offset: offset!, step: step!, bytes: num(channel.bytes) ?? 1, noData: noData!, parts: [{ offset: offset!, step: step! }] },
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
 * nearest the instant and the seven after it; a list made over 12 hours before the instant is not read; with no S(0)
 * a place gets nothing. Paths are from the root of the data repo.
 */
export async function farStepsOf(
  places: readonly { id: string; latitude: number; longitude: number }[],
  instantMs: number,
  readJson: ReadFieldJson,
  readBytes: ReadFieldBytes,
): Promise<Record<string, (number | null)[]>> {
  const out: Record<string, (number | null)[]> = {};
  if (places.length === 0) return out;
  try {
    const index = parseFarIndex(await readJson(FAR_INDEX));
    if (index === null || (index.generatedMs !== null && instantMs - index.generatedMs > FIELDS_MAX_AGE_H * HOUR_MS)) return out;
    const h0 = Math.round(instantMs / HOUR_MS) * HOUR_MS;
    const first = index.files.find((f) => f.validMs === h0);
    if (!first) return out;
    const meta = parseFarMeta(await readJson(index.meta));
    if (meta === null) return out;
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
    return out;
  }
  return out;
}

/** The hour pressure of a set of places: the country's field first, and the far field for the places it does not answer. */
export async function pressureStepsWithFar(
  places: readonly { id: string; latitude: number; longitude: number }[],
  instantMs: number,
  readJson: ReadFieldJson,
  readBytes: ReadFieldBytes,
): Promise<Record<string, (number | null)[]>> {
  const near = await pressureStepsOf(places, instantMs, (path) => readJson(path), readBytes);
  const unanswered = places.filter((place) => (near[place.id]?.[0] ?? null) === null);
  if (unanswered.length === 0) return near;
  return { ...near, ...(await farStepsOf(unanswered, instantMs, readJson, readBytes)) };
}
