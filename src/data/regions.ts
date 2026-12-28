// The regions named in sentences (kit/spec/DATA.md 7.5): lists of states,
// used only by the map rules of 3.11. A city falls in the region of its own
// state; a cell of a field falls in the region of the state whose line holds
// its centre (the state lines are the Census Bureau's, 1 : 20,000,000).

import { cellCentre, cellHeld, cellsIn, type FieldsMeta, type Picture } from './fields';

export const REGION_STATES: Record<string, readonly string[]> = {
  Northwest: ['WA', 'OR', 'ID'],
  California: ['CA'],
  Southwest: ['AZ', 'NM', 'NV', 'UT'],
  Rockies: ['MT', 'WY', 'CO'],
  Plains: ['ND', 'SD', 'NE', 'KS', 'OK'],
  Texas: [],
  Midwest: ['IA', 'MO'],
  'Great Lakes': ['MN', 'WI', 'MI', 'IL', 'IN', 'OH'],
  South: ['AR', 'LA', 'MS', 'AL', 'TN', 'KY'],
  Southeast: ['GA', 'FL', 'SC', 'NC'],
  'Mid-Atlantic': ['VA', 'WV', 'MD', 'DE', 'DC', 'PA', 'NJ'],
  Northeast: ['NY', 'CT', 'RI', 'MA', 'VT', 'NH', 'ME'],
};
/** Texas west of this longitude is Southwest; east of it, Texas. */
export const TEXAS_SPLIT_LONGITUDE = -103;
/** Front Range: the part of Colorado inside this box. It lies inside Rockies. */
export const FRONT_RANGE = { name: 'Front Range', state: 'CO', south: 38.5, north: 41.0, west: -105.6, east: -104.4 } as const;
export const ROCKIES = 'Rockies';
/** A region needs this many cells that meet the rule to be named (about 7,000 square km). */
export const REGION_CELLS_LEAST = 200;
/** Front Range is named in place of Rockies when it holds this share of the Rockies cells that meet the rule. */
export const FRONT_RANGE_SHARE = 0.6;
/** The regions written with no "the". */
const NO_ARTICLE = ['California', 'Texas'];

const REGION_OF_STATE: Record<string, string> = Object.fromEntries(Object.entries(REGION_STATES).flatMap(([region, states]) => states.map((state) => [state, region])));

/** The region of a state at a longitude; null for a state no region lists (Alaska, Hawaii, Puerto Rico). */
export function regionOfState(state: string | null, longitude: number): string | null {
  const code = state?.toUpperCase() ?? null;
  if (code === 'TX') return longitude < TEXAS_SPLIT_LONGITUDE ? 'Southwest' : 'Texas';
  return code ? (REGION_OF_STATE[code] ?? null) : null;
}
const inFrontRange = (state: string | null, latitude: number, longitude: number): boolean =>
  state?.toUpperCase() === FRONT_RANGE.state && latitude >= FRONT_RANGE.south && latitude <= FRONT_RANGE.north && longitude >= FRONT_RANGE.west && longitude <= FRONT_RANGE.east;

/** The region that holds a city: Front Range inside its box, else the region of the city's state. */
export function regionOfCity(city: { state: string | null; latitude: number; longitude: number }): string | null {
  return inFrontRange(city.state, city.latitude, city.longitude) ? FRONT_RANGE.name : regionOfState(city.state, city.longitude);
}

/** "the Plains", "Texas": a region as a sentence names it. */
export const regionWords = (region: string): string => (NO_ARTICLE.includes(region) ? region : `the ${region}`);

// ---- the state lines ----

interface Ring {
  ring: readonly (readonly [number, number])[];
  west: number;
  east: number;
  south: number;
  north: number;
}
export interface StateLines {
  states: { code: string; rings: Ring[] }[];
}
const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

/** The state lines as shipped: `{ states: { AL: [[[longitude, latitude], ...], ...] } }`. */
export function parseStateLines(raw: unknown): StateLines | null {
  if (!isObject(raw) || !isObject(raw.states)) return null;
  const states: StateLines['states'] = [];
  for (const [code, rings] of Object.entries(raw.states)) {
    if (!Array.isArray(rings)) continue;
    const kept: Ring[] = [];
    for (const ring of rings as [number, number][][]) {
      if (!Array.isArray(ring) || ring.length < 3) continue;
      let west = Infinity;
      let east = -Infinity;
      let south = Infinity;
      let north = -Infinity;
      for (const point of ring) {
        west = Math.min(west, point[0]);
        east = Math.max(east, point[0]);
        south = Math.min(south, point[1]);
        north = Math.max(north, point[1]);
      }
      kept.push({ ring, west, east, south, north });
    }
    states.push({ code, rings: kept });
  }
  return { states };
}
const inRing = (ring: Ring['ring'], lon: number, lat: number): boolean => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const a = ring[i]!;
    const b = ring[j]!;
    if (a[1] > lat !== b[1] > lat && lon < ((b[0] - a[0]) * (lat - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
};
/** The state that holds a point, by its two letters; null over the sea, the lakes and other countries. */
export function stateAt(lines: StateLines, longitude: number, latitude: number): string | null {
  for (const state of lines.states) for (const r of state.rings) if (longitude >= r.west && longitude <= r.east && latitude >= r.south && latitude <= r.north && inRing(r.ring, longitude, latitude)) return state.code;
  return null;
}
/** The region of the table that holds a point (Front Range is not judged here), or null. */
export const regionAt = (lines: StateLines, longitude: number, latitude: number): string | null => regionOfState(stateAt(lines, longitude, latitude), longitude);

// ---- a region judged on the cells of a layer ----

/**
 * The named region with the most cells that meet a rule (7.5): each cell of
 * the layer whose value passes `meets` counts for the region that holds its
 * centre. A region needs 200 such cells; Front Range takes the place of
 * Rockies when it holds 60 percent or more of the Rockies cells. The view is
 * the whole grid. Null when no region fits.
 */
export function regionByCells(lines: StateLines, meta: FieldsMeta, layerName: string, picture: Picture, meets: (cell: (part: number) => number | null) => boolean): string | null {
  const layer = meta.layers[layerName];
  if (!layer) return null;
  const counts: Record<string, number> = {};
  let frontRange = 0;
  // No further than the picture: a cell past it is absent (`cellsIn`).
  const { columns, rows } = cellsIn(layer, picture);
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      if (!meets((part) => cellHeld(layerName, layer, picture, column, row, part))) continue;
      const centre = cellCentre(meta, layer, column, row);
      const state = stateAt(lines, centre.longitude, centre.latitude);
      const region = regionOfState(state, centre.longitude);
      if (region === null) continue;
      counts[region] = (counts[region] ?? 0) + 1;
      if (inFrontRange(state, centre.latitude, centre.longitude)) frontRange += 1;
    }
  }
  const best = Object.entries(counts).filter(([, cells]) => cells >= REGION_CELLS_LEAST).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
  if (!best) return null;
  return best[0] === ROCKIES && frontRange >= FRONT_RANGE_SHARE * best[1] ? FRONT_RANGE.name : best[0];
}

/** The cells of a layer that meet a rule, each with where its centre lies and the region that holds it: read once, so that any view can be judged on them. */
export interface CellsMet {
  latitude: number[];
  longitude: number[];
  /** The region of each cell; null over no state, and for every cell when the states' lines are not there. */
  region: (string | null)[];
  frontRange: boolean[];
}

/**
 * A pause a long read may take between two rows: null when none is due yet, else a promise the read waits on
 * before it goes on. The page gives one (`createBreath`), so that no read of a whole field holds a frame back;
 * a set read with none (a capture, a test) reads in one go, as before. The cells read are the same either way.
 */
export type Breath = () => Promise<void> | null;

function rowMeeting(out: CellsMet, lines: StateLines | null, meta: FieldsMeta, layerName: string, layer: NonNullable<FieldsMeta['layers'][string]>, picture: Picture, meets: (cell: (part: number) => number | null) => boolean, row: number, columns: number): void {
  for (let column = 0; column < columns; column += 1) {
    if (!meets((part) => cellHeld(layerName, layer, picture, column, row, part))) continue;
    const centre = cellCentre(meta, layer, column, row);
    const state = lines === null ? null : stateAt(lines, centre.longitude, centre.latitude);
    out.latitude.push(centre.latitude);
    out.longitude.push(centre.longitude);
    out.region.push(regionOfState(state, centre.longitude));
    out.frontRange.push(inFrontRange(state, centre.latitude, centre.longitude));
  }
}

export function cellsMeeting(lines: StateLines | null, meta: FieldsMeta, layerName: string, picture: Picture, meets: (cell: (part: number) => number | null) => boolean): CellsMet {
  const out: CellsMet = { latitude: [], longitude: [], region: [], frontRange: [] };
  const layer = meta.layers[layerName];
  if (!layer) return out;
  // No further than the picture: a cell past it is absent (`cellsIn`).
  const { columns, rows } = cellsIn(layer, picture);
  for (let row = 0; row < rows; row += 1) rowMeeting(out, lines, meta, layerName, layer, picture, meets, row, columns);
  return out;
}

/**
 * `cellsMeeting` read a row at a time, with a pause wherever `breath` says one is due. MEASURED Dec 28, 2026 (a
 * CPU profile of the first Map visit, phone size, a software-drawn browser): the three reads of `mapReadOf` ran
 * 566 ms in one task and the two of `rainCellsOf` 245 ms in another, while the Map was coming on.
 */
export async function cellsMeetingInTurns(lines: StateLines | null, meta: FieldsMeta, layerName: string, picture: Picture, meets: (cell: (part: number) => number | null) => boolean, breath: Breath): Promise<CellsMet> {
  const out: CellsMet = { latitude: [], longitude: [], region: [], frontRange: [] };
  const layer = meta.layers[layerName];
  if (!layer) return out;
  const { columns, rows } = cellsIn(layer, picture);
  for (let row = 0; row < rows; row += 1) {
    rowMeeting(out, lines, meta, layerName, layer, picture, meets, row, columns);
    const due = breath();
    if (due !== null) await due;
  }
  return out;
}

/** `regionByCells` on cells read before, for the cells `within` holds: the same count, the same least and the same Front Range rule. */
export function regionOfCells(cells: CellsMet, within: (latitude: number, longitude: number) => boolean): string | null {
  const counts: Record<string, number> = {};
  let frontRange = 0;
  for (let i = 0; i < cells.region.length; i += 1) {
    const region = cells.region[i];
    if (region === null || region === undefined || !within(cells.latitude[i]!, cells.longitude[i]!)) continue;
    counts[region] = (counts[region] ?? 0) + 1;
    if (cells.frontRange[i]) frontRange += 1;
  }
  const best = Object.entries(counts).filter(([, count]) => count >= REGION_CELLS_LEAST).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
  if (!best) return null;
  return best[0] === ROCKIES && frontRange >= FRONT_RANGE_SHARE * best[1] ? FRONT_RANGE.name : best[0];
}

/** One seat of the rain: a named region with rain in view, where its rain lies and how much of it there is. */
export interface RainSeat {
  /** The region's name in small letters, a hyphen for a space (`southeast`, `great-lakes`): the id of `rain[<id>]`. */
  id: string;
  /** The region as a headline names it: Front Range in place of Rockies by the same share. */
  region: string;
  /** The mean of the centres of its cells in view, in degrees, north and east positive: named as the values name them (`storm.lat`). */
  lat: number;
  lon: number;
  /** How many of its cells are in view: the seat's weight. */
  cells: number;
}

/**
 * The seats of the cells `within` holds: one for each named region with `REGION_CELLS_LEAST` cells or more, the most
 * cells first, then by name. That is the count and the order of `regionOfCells`, so the first seat's region is the one
 * a headline names. A cell over no region is in no seat. None with no cells.
 */
export function rainSeatsOf(cells: CellsMet | null | undefined, within: (latitude: number, longitude: number) => boolean): RainSeat[] {
  // By region: its cells in view, the sums of their latitudes and longitudes, and how many lie in the Front Range.
  const sums: Record<string, [number, number, number, number]> = {};
  if (cells) {
    for (let i = 0; i < cells.region.length; i += 1) {
      const region = cells.region[i];
      if (!region || !within(cells.latitude[i]!, cells.longitude[i]!)) continue;
      const sum = (sums[region] ??= [0, 0, 0, 0]);
      sum[0] += 1;
      sum[1] += cells.latitude[i]!;
      sum[2] += cells.longitude[i]!;
      if (cells.frontRange[i]) sum[3] += 1;
    }
  }
  return Object.entries(sums)
    .filter(([, sum]) => sum[0] >= REGION_CELLS_LEAST)
    .sort((a, b) => b[1][0] - a[1][0] || a[0].localeCompare(b[0]))
    .map(([name, sum]) => {
      const region = name === ROCKIES && sum[3] >= FRONT_RANGE_SHARE * sum[0] ? FRONT_RANGE.name : name;
      return { id: region.toLowerCase().replace(/ /g, '-'), region, lat: sum[1] / sum[0], lon: sum[2] / sum[0], cells: sum[0] };
    });
}

/** The middle of the cells `within` holds: the mean of their centres. Null with none. */
export function middleOfCells(cells: CellsMet | null | undefined, within: (latitude: number, longitude: number) => boolean): { latitude: number; longitude: number } | null {
  if (!cells) return null;
  let count = 0;
  let latitude = 0;
  let longitude = 0;
  for (let i = 0; i < cells.latitude.length; i += 1) {
    if (!within(cells.latitude[i]!, cells.longitude[i]!)) continue;
    count += 1;
    latitude += cells.latitude[i]!;
    longitude += cells.longitude[i]!;
  }
  return count === 0 ? null : { latitude: latitude / count, longitude: longitude / count };
}
