// PLACES: the baked place list (kit/spec/DATA.md 9), read as it is shipped
// (`data/places/places.json`: one list per field, place i being the i-th
// member of each), and the two things a storm asks of it: its place (8.1)
// and the next town on its way (8.4). STORMS: the index of the storm blocks
// (6.3, 8.5), for the cloud top and the motion a warning may lack.

import { ShapeError, type Warning } from './parse';
import { inPolygon } from './values';

export interface Place {
  name: string;
  state: string;
  latitude: number;
  longitude: number;
  /** Null where the Census gives none. */
  population: number | null;
}
export interface Places {
  count: number;
  name: readonly string[];
  state: readonly string[];
  latitude: readonly number[];
  longitude: readonly number[];
  population: readonly (number | null)[];
  /** Land area in square miles, where the list gives it: the order of places with no population (9.2). */
  land?: readonly (number | null)[];
}

/** 8.1: a storm with no place inside its polygon takes the largest within this many miles of its position. */
export const STORM_PLACE_MILES = 30;
/** 8.4: the next town lies within this many degrees either side of the storm's way, */
export const NEXT_TOWN_HALF_ANGLE_DEG = 25;
/** and between these distances from it, in miles. */
export const NEXT_TOWN_MILES: readonly [number, number] = [10, 75];
/** The mean radius of the Earth, in miles, for distances along the ground. */
export const EARTH_RADIUS_MILES = 3958.7613;
/** A storm block older than this, in minutes, is not used (8.6). */
export const BLOCK_MAX_AGE_MIN = 40;
/** Place names of a warning's words are looked for this many miles around the storm. */
export const NAMES_WITHIN_MILES = 75;

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const RAD = Math.PI / 180;

/** The id of a place: its name without accents and its state code, in lower case, joined by hyphens (`denver-co`, `st-louis-mo`). */
export const placeId = (name: string, state: string): string =>
  `${name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${state.toLowerCase()}`;

export function parsePlaces(raw: unknown): Places {
  if (!isObject(raw) || !isObject(raw.columns)) throw new ShapeError('PLACES', 'no columns');
  const { name, state, latitude, longitude, population } = raw.columns as Record<string, unknown>;
  if (!Array.isArray(name) || !Array.isArray(state) || !Array.isArray(latitude) || !Array.isArray(longitude) || !Array.isArray(population)) throw new ShapeError('PLACES', 'a column is missing');
  const count = name.length;
  if ([state, latitude, longitude, population].some((list) => list.length !== count)) throw new ShapeError('PLACES', 'the columns differ in length');
  if (count > 0 && (typeof name[0] !== 'string' || typeof state[0] !== 'string' || typeof latitude[0] !== 'number' || typeof longitude[0] !== 'number')) throw new ShapeError('PLACES', 'a column holds the wrong kind of value');
  const land = (raw.columns as Record<string, unknown>).landSqMi;
  return {
    count,
    name: name as string[],
    state: state as string[],
    latitude: latitude as number[],
    longitude: longitude as number[],
    population: population as (number | null)[],
    ...(Array.isArray(land) && land.length === count ? { land: land as (number | null)[] } : {}),
  };
}

export const placeAt = (places: Places, i: number): Place => ({ name: places.name[i]!, state: places.state[i]!, latitude: places.latitude[i]!, longitude: places.longitude[i]!, population: places.population[i] ?? null });

/** Miles along the ground between two points. */
export function milesBetween(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const a = Math.sin(((lat2 - lat1) * RAD) / 2) ** 2 + Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(((lon2 - lon1) * RAD) / 2) ** 2;
  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.min(1, Math.sqrt(a)));
}
/** The compass bearing from the first point to the second, 0 to 360 degrees. */
export function bearingDeg(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const y = Math.sin((lon2 - lon1) * RAD) * Math.cos(lat2 * RAD);
  const x = Math.cos(lat1 * RAD) * Math.sin(lat2 * RAD) - Math.sin(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.cos((lon2 - lon1) * RAD);
  return (Math.atan2(y, x) / RAD + 360) % 360;
}

/** The largest place that passes the test, by population; a place with no population counts as 0. The first of equals wins, so the answer is the same every time. */
function largest(places: Places, passes: (i: number) => boolean): Place | null {
  let best = -1;
  for (let i = 0; i < places.count; i += 1) {
    if (!passes(i)) continue;
    if (best < 0 || (places.population[i] ?? 0) > (places.population[best] ?? 0)) best = i;
  }
  return best < 0 ? null : placeAt(places, best);
}

/** 8.1, the storm's place: the largest place inside the polygon; else the largest within 30 miles of the storm's position; else null (the caller then takes the first county). */
export function stormPlace(places: Places, warning: Pick<Warning, 'polygons'>, position: { latitude: number; longitude: number } | null): Place | null {
  const inside = largest(places, (i) => warning.polygons.some((polygon) => inPolygon(places.longitude[i]!, places.latitude[i]!, polygon)));
  if (inside !== null || position === null) return inside;
  return largest(places, (i) => Math.abs(places.latitude[i]! - position.latitude) < 1 && milesBetween(position.latitude, position.longitude, places.latitude[i]!, places.longitude[i]!) <= STORM_PLACE_MILES);
}

/** 8.4, the next town: within 25 degrees either side of the way the storm goes and 10 to 75 miles away, the one with the most people. */
export function nextTown(places: Places, position: { latitude: number; longitude: number }, goingDeg: number): Place | null {
  return largest(places, (i) => {
    const lat = places.latitude[i]!;
    const lon = places.longitude[i]!;
    if (Math.abs(lat - position.latitude) > 2) return false;
    const miles = milesBetween(position.latitude, position.longitude, lat, lon);
    if (miles < NEXT_TOWN_MILES[0] || miles > NEXT_TOWN_MILES[1]) return false;
    const off = Math.abs(((bearingDeg(position.latitude, position.longitude, lat, lon) - goingDeg + 540) % 360) - 180);
    return off <= NEXT_TOWN_HALF_ANGLE_DEG;
  });
}

/** The names of the places around a point, longest first, for the words of a warning that arrive in capitals. */
export function namesNear(places: Places, position: { latitude: number; longitude: number }): string[] {
  const names = new Set<string>();
  for (let i = 0; i < places.count; i += 1) {
    if (Math.abs(places.latitude[i]! - position.latitude) > 2) continue;
    if (milesBetween(position.latitude, position.longitude, places.latitude[i]!, places.longitude[i]!) <= NAMES_WITHIN_MILES) names.add(places.name[i]!);
  }
  return [...names].sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
}

// ---- STORMS ----

export interface StormEntry {
  id: string;
  /** The time of its block, ms since the Unix epoch, or null with no block. */
  blockMs: number | null;
  echoTopKm: number | null;
  /** The ProbSevere motion: where it goes, in degrees, and how fast, in mph. */
  motion: { toDegrees: number; mph: number } | null;
}

/** The index of the storm blocks: `fields/storms/index.json`. A list with no storms is a good reply. */
export function parseStormsIndex(raw: unknown): StormEntry[] {
  if (!isObject(raw) || !Array.isArray(raw.storms)) throw new ShapeError('STORMS', 'no storms list');
  const num = (x: unknown): number | null => (typeof x === 'number' && Number.isFinite(x) ? x : null);
  return raw.storms.filter(isObject).flatMap((storm) => {
    if (typeof storm.id !== 'string') return [];
    const time = typeof storm.blockTime === 'string' ? Date.parse(storm.blockTime) : NaN;
    const motion = isObject(storm.probSevere) && isObject(storm.probSevere.motion) ? storm.probSevere.motion : null;
    const to = motion ? num(motion.toDegrees) : null;
    const mph = motion ? num(motion.mph) : null;
    return [{ id: storm.id, blockMs: Number.isNaN(time) ? null : time, echoTopKm: num(storm.echoTopKm), motion: to !== null && mph !== null ? { toDegrees: to, mph } : null }];
  });
}

// ---- Search (9.2) ----

/** Search starts at this many typed letters, and shows this many rows. */
export const SEARCH_FROM_LETTERS = 2;
export const SEARCH_ROWS = 6;

/** Letter case and accents are ignored. */
const fold = (text: string): string => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const folded = new WeakMap<Places, string[]>();
const foldedNames = (places: Places): string[] => {
  let names = folded.get(places);
  if (!names) folded.set(places, (names = places.name.map(fold)));
  return names;
};
/** The words of a folded text with one space between them: every mark that is not a letter or a digit parts two words. */
const words = (text: string): string => text.replace(/[^a-z0-9]+/g, ' ').trim();
/**
 * A name as Search reads it: its words between spaces, so that " st louis " is St. Louis and " winston salem " is
 * Winston-Salem. A name with an apostrophe is held both ways, joined and parted: " ofallon | o fallon ". MEASURED on
 * the list, Dec 16, 2026: 506 of 32,074 names hold a mark (4,272,011 people), and "st louis", "winston salem" and
 * "ofallon" found nothing while the marks were asked of the visitor.
 */
const plain = (name: string): string => {
  const text = fold(name);
  const joined = text.replace(/['\u2019]/g, '');
  return (joined === text ? [text] : [joined, text]).map((form) => ` ${words(form)} `).join('|');
};
const plained = new WeakMap<Places, string[]>();
const plainNames = (places: Places): string[] => {
  let names = plained.get(places);
  if (!names) plained.set(places, (names = places.name.map(plain)));
  return names;
};

/**
 * The rows of Search for the typed text, as indexes into the list, in the order of 9.2: names that start with
 * the text, then names where a later word starts with it; inside each group the larger population first, places
 * with none after all others by land area; ties by name, then state code. Text after a comma filters by state
 * code or state name. The marks of a name are not asked of the visitor (`plain`): "st louis" finds St. Louis.
 * Nor is the comma, where the text with no comma finds nothing: "boise idaho" finds Boise, Idaho.
 */
export function searchPlaces(places: Places, typed: string, stateNames: Readonly<Record<string, string>> = {}): number[] {
  const comma = typed.indexOf(',');
  if (comma >= 0) return searchRows(places, fold(typed.slice(0, comma)), fold(typed.slice(comma + 1)), stateNames);
  const text = fold(typed);
  const rows = searchRows(places, text, '', stateNames);
  const said = words(text).split(' ');
  // Text that names no place, typed with no comma: its last words may be the state ("boise idaho", "kansas city mo").
  // Never where the text is itself the start of a state's name: "west virginia" is not West Point, Virginia.
  if (rows.length > 0 || said.length < 2 || Object.values(stateNames).some((name) => words(fold(name)).startsWith(said.join(' ')))) return rows;
  for (let n = Math.min(3, said.length - 1); n >= 1; n -= 1) {
    const inState = searchRows(places, said.slice(0, -n).join(' '), said.slice(-n).join(' '), stateNames);
    if (inState.length > 0) return inState;
  }
  return rows;
}
function searchRows(places: Places, text: string, filter: string, stateNames: Readonly<Record<string, string>>): number[] {
  if (text.length < SEARCH_FROM_LETTERS) return [];
  const names = foldedNames(places);
  const stateFits = (code: string): boolean => {
    const name = fold(stateNames[code.toUpperCase()] ?? '');
    return filter === '' || code.toLowerCase() === filter || name.startsWith(filter) || words(name).startsWith(filter);
  };
  const found: { i: number; group: number }[] = [];
  // The typed words, from the start of a word of the name. A mark typed last closes its word: "st." is not Stockton.
  const typedWords = words(text);
  if (typedWords === '') return [];
  const from = ` ${typedWords}${/[a-z0-9]$/.test(text) ? '' : ' '}`;
  const plains = plainNames(places);
  for (let i = 0; i < places.count; i += 1) {
    const name = plains[i]!;
    const at = name.indexOf(from);
    if (at < 0 || !stateFits(places.state[i]!)) continue;
    found.push({ i, group: at === 0 || name.includes(`|${from}`) ? 0 : 1 });
  }
  const people = (i: number): number => places.population[i] ?? 0;
  const land = (i: number): number => places.land?.[i] ?? 0;
  found.sort((a, b) => {
    if (a.group !== b.group) return a.group - b.group;
    const [pa, pb] = [people(a.i), people(b.i)];
    if (pa !== pb) return pb - pa;
    if (pa === 0 && land(a.i) !== land(b.i)) return land(b.i) - land(a.i);
    const byName = names[a.i]! < names[b.i]! ? -1 : names[a.i]! > names[b.i]! ? 1 : 0;
    return byName !== 0 ? byName : places.state[a.i]! < places.state[b.i]! ? -1 : places.state[a.i]! > places.state[b.i]! ? 1 : 0;
  });
  return found.slice(0, SEARCH_ROWS).map((f) => f.i);
}
