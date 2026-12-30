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
  /**
   * How many rows, from the first, are the gazetteer's places. The rows after them are county subdivisions: the towns
   * and townships of twelve states, which hold the people of the villages inside them. Search finds them and an
   * address may name one; a storm's place, its next town and the Map's cities are read from the places alone, so no
   * storm and no chip changed its name when these rows came. Absent: every row is a place.
   */
  cities?: number;
}

/** The rows a storm and the Map read: the gazetteer's places, without the county subdivisions after them. */
export const cityRows = (places: Places): number => places.cities ?? places.count;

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
  const cities = raw.cities;
  return {
    count,
    ...(typeof cities === 'number' && Number.isInteger(cities) && cities >= 0 && cities <= count ? { cities } : {}),
    name: name as string[],
    state: state as string[],
    latitude: latitude as number[],
    longitude: longitude as number[],
    population: population as (number | null)[],
    ...(Array.isArray(land) && land.length === count ? { land: land as (number | null)[] } : {}),
  };
}

/**
 * The shipped list with its county subdivisions (the file's block `subdivisions`, pipeline/places/bake.mjs) laid
 * after its places, field by field, and `cities` set to the number of places. A list with no such block, or with a
 * block that is not whole (a field missing, a length that differs, a name that is no text, a point that is no
 * number), is given back as it came: the places alone, as before.
 */
export function withSubdivisions(raw: unknown): unknown {
  if (!isObject(raw) || !isObject(raw.columns) || !isObject(raw.subdivisions) || !isObject(raw.subdivisions.columns)) return raw;
  const first = raw.columns;
  const more = raw.subdivisions.columns;
  const fields = Object.keys(first);
  const { name, state, latitude, longitude, population } = more;
  if (!Array.isArray(first.name) || !Array.isArray(name) || name.length === 0) return raw;
  if (!Array.isArray(state) || !Array.isArray(latitude) || !Array.isArray(longitude) || !Array.isArray(population)) return raw;
  const places = first.name.length;
  if (!fields.every((field) => { const a = first[field]; const b = more[field]; return Array.isArray(a) && a.length === places && Array.isArray(b) && b.length === name.length; })) return raw;
  const isText = (x: unknown): boolean => typeof x === 'string' && x !== '';
  const isNumber = (x: unknown): boolean => typeof x === 'number' && Number.isFinite(x);
  if (!name.every(isText) || !state.every(isText) || !latitude.every(isNumber) || !longitude.every(isNumber) || !population.every((x) => x === null || isNumber(x))) return raw;
  const columns: Record<string, unknown[]> = {};
  for (const field of fields) columns[field] = [...(first[field] as unknown[]), ...(more[field] as unknown[])];
  return { ...raw, columns, cities: places };
}

export const placeAt = (places: Places, i: number): Place => ({ name: places.name[i]!, state: places.state[i]!, latitude: places.latitude[i]!, longitude: places.longitude[i]!, population: places.population[i] ?? null });

/** Miles along the ground between two points. */
export function milesBetween(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const a = Math.sin(((lat2 - lat1) * RAD) / 2) ** 2 + Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(((lon2 - lon1) * RAD) / 2) ** 2;
  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.min(1, Math.sqrt(a)));
}
/**
 * The test `milesBetween(latitude, longitude, lat, lon) <= miles` for many points about one place, with the same answer
 * for every point. Most points of a long list (the rain's cells across the country) are farther north or south, or east
 * or west, than the miles can reach, and are left out by a subtraction before the whole sum is worked:
 * the miles along the ground are never fewer than the miles north or south (hav θ = hav Δφ + cos φ1 cos φ2 hav Δλ, every
 * term at least 0), nor than the east-west part with the nearer parallel's cosine at its least. Each bound is taken a
 * hundredth of a mile wide, so a point the whole sum would keep is never left out by the rounding of the quick one.
 * MEASURED Dec 30, 2026 (software drawing, 820 by 1180 at 2, the live set): the whole sum for every cell was 141 ms of
 * the 309 ms the page's thread spent re-reading the set in one tap's tick.
 */
export function withinMilesOf(latitude: number, longitude: number, miles: number): (lat: number, lon: number) => boolean {
  const wide = miles + 0.01;
  const latSpan = wide / (EARTH_RADIUS_MILES * RAD);
  // The least cosine a point inside the north-south band can have, beside the place's own.
  const nearer = Math.min(90, Math.abs(latitude) + latSpan);
  const k = Math.cos(latitude * RAD) * Math.cos(nearer * RAD);
  const reach = Math.sin(wide / EARTH_RADIUS_MILES / 2) ** 2;
  // No east-west bound where the band reaches a pole, or where the miles span the whole of the parallel.
  const lonSpan = k > 0 && reach < k ? (2 * Math.asin(Math.sqrt(reach / k))) / RAD : null;
  return (lat: number, lon: number): boolean => {
    if (!(Math.abs(lat - latitude) <= latSpan)) return false;
    if (lonSpan !== null) {
      let apart = Math.abs(lon - longitude) % 360;
      if (apart > 180) apart = 360 - apart;
      if (apart > lonSpan) return false;
    }
    return milesBetween(latitude, longitude, lat, lon) <= miles;
  };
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
  const rows = cityRows(places);
  for (let i = 0; i < rows; i += 1) {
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
  const rows = cityRows(places);
  for (let i = 0; i < rows; i += 1) {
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
/** An apostrophe as it is typed: the straight one, and the curled ones a phone's keyboard puts in its place. */
const APOSTROPHES = /['\u2018\u2019\u02bb\u02bc]/g;
/**
 * A name or typed text as Search compares it: the marks between letters are not letters, so every run of them
 * reads as one space ("St. Louis" is "st louis", "Winston-Salem" is "winston salem", "Coeur d'Alene" is
 * "coeur d alene"). A visitor who types "st louis" finds St. Louis.
 */
const spaced = (text: string): string => fold(text).replace(/[^a-z0-9]+/g, ' ').trim();
/** The same with the apostrophes taken out first ("O'Fallon" is "ofallon"), for a visitor who types none. */
const closed = (text: string): string => spaced(fold(text).replace(APOSTROPHES, ''));
/**
 * A state's name as `spaced` writes it, folded once for a table of names. Every reading asks it for every place
 * it looks at, and folding it each time was the largest single cost of text that finds nothing (MEASURED Dec 19,
 * 2026: "what is the weather" folded 34,000 times and more for one search).
 */
const stateForms = new WeakMap<Readonly<Record<string, string>>, Map<string, string>>();
const stateNameOf = (stateNames: Readonly<Record<string, string>>, code: string): string => {
  let names = stateForms.get(stateNames);
  if (!names) stateForms.set(stateNames, (names = new Map<string, string>()));
  let name = names.get(code);
  if (name === undefined) names.set(code, (name = spaced(stateNames[code.toUpperCase()] ?? '')));
  return name;
};
/** Both forms of every name, each with a space after it, so typed text that ends a word ("st.") finds only whole words. */
const formed = new WeakMap<Places, { spaced: string[]; closed: string[] }>();
const formsOf = (places: Places): { spaced: string[]; closed: string[] } => {
  let forms = formed.get(places);
  if (!forms) formed.set(places, (forms = { spaced: places.name.map((name) => `${spaced(name)} `), closed: places.name.map((name) => `${closed(name)} `) }));
  return forms;
};
/** 9.2, rule 2: 0 where the name starts with the text, 1 where a later word of it does, -1 where neither. */
const wordAt = (name: string, text: string): -1 | 0 | 1 => (name.startsWith(text) ? 0 : name.includes(` ${text}`) ? 1 : -1);

/** A state typed after the name with no comma is read as one by its code, or by this many letters of its name or more. */
export const SEARCH_STATE_FROM_LETTERS = 3;
/** The state codes the list holds, in lower case. */
const coded = new WeakMap<Places, Set<string>>();
const codesOf = (places: Places): Set<string> => {
  let codes = coded.get(places);
  if (!codes) coded.set(places, (codes = new Set(places.state.map((code) => code.toLowerCase()))));
  return codes;
};

/** The rows of two readings: the first reading's first, no place twice, `SEARCH_ROWS` at most. */
const joined = (first: number[], then: number[]): number[] => [...first, ...then.filter((i) => !first.includes(i))].slice(0, SEARCH_ROWS);
/** The order inside a group (9.2): the larger population first, places with none by land area, then by name, then by state code. */
const orderOf = (places: Places): ((a: number, b: number) => number) => {
  const names = foldedNames(places);
  const people = (i: number): number => places.population[i] ?? 0;
  const land = (i: number): number => places.land?.[i] ?? 0;
  return (a, b) => {
    const [pa, pb] = [people(a), people(b)];
    if (pa !== pb) return pb - pa;
    if (pa === 0 && land(a) !== land(b)) return land(b) - land(a);
    const byName = names[a]! < names[b]! ? -1 : names[a]! > names[b]! ? 1 : 0;
    return byName !== 0 ? byName : places.state[a]! < places.state[b]! ? -1 : places.state[a]! > places.state[b]! ? 1 : 0;
  };
};
/** The forms a whole name of these words may have in the list: as given, and the ways `wholeNames` reads. */
const wholeWays = (words: string): Set<string> => {
  const long = longWay(words);
  const ways = [words, ...(long === null ? [] : [long])].flatMap((way) => [way, otherWay(way)]).filter((way): way is string => way !== null);
  return new Set(ways.map((way) => `${spaced(way)} `));
};
/** Of the rows given, those whose whole name is the words given, in their order. */
const namedWhole = (places: Places, rows: number[], words: string): number[] => {
  if (words.length < SEARCH_FROM_LETTERS) return [];
  const wanted = wholeWays(words);
  const forms = formsOf(places);
  return rows.filter((i) => wanted.has(forms.spaced[i]!) || wanted.has(forms.closed[i]!));
};
/** Whether the words given are the whole name of a place of the list, in any state. */
const isWholeName = (places: Places, words: string): boolean => {
  if (words.length < SEARCH_FROM_LETTERS) return false;
  const wanted = wholeWays(words);
  const forms = formsOf(places);
  return forms.spaced.some((form, i) => wanted.has(form) || wanted.has(forms.closed[i]!));
};
/**
 * The places of one state whose whole name is the words given ("greeley" in co), in the order of 9.2. The words
 * may be written the other way of `SEARCH_SAME_WORDS`, with their words of `SEARCH_SHORT_WORDS` written out
 * ("hidden lk co" is Hidden Lake CO before Hidden Lake Colony MT, as "hidden lake co" is), and with no apostrophe.
 */
function wholeNames(places: Places, words: string, code: string): number[] {
  if (words.length < SEARCH_FROM_LETTERS) return [];
  const wanted = wholeWays(words);
  const forms = formsOf(places);
  const found: number[] = [];
  for (let i = 0; i < places.count; i += 1) {
    if (places.state[i]!.toLowerCase() === code && (wanted.has(forms.spaced[i]!) || wanted.has(forms.closed[i]!))) found.push(i);
  }
  return found.sort(orderOf(places)).slice(0, SEARCH_ROWS);
}
/**
 * A place whose whole name is typed with its whole state is among the rows. The rows are the first six by 9.2,
 * and a small place whose name begins six larger names of its state was in none: "west, tx" gave West Odessa,
 * West University Place and four more, and West, Texas could be reached by no text at all (MEASURED Dec 19, 2026:
 * so for West TX, Bell FL, Penn PA and Wood PA). Where the rows are full and such a place is not in them, it
 * takes the last row: the rows before it are the rows of 9.2 as they were. `state` is the state as typed, its
 * marks taken out: a code the list holds, or a state's whole name; a state half typed can be typed further.
 */
function withWholeNamed(places: Places, rows: number[], typedName: string, state: string, stateNames: Readonly<Record<string, string>>): number[] {
  if (rows.length < SEARCH_ROWS || state === '') return rows;
  const joinedState = state.replace(/ /g, '');
  const codes = codesOf(places).has(joinedState) ? [joinedState] : Object.keys(stateNames).filter((code) => stateNameOf(stateNames, code) === state).map((code) => code.toLowerCase());
  const whole = codes.flatMap((code) => wholeNames(places, spaced(typedName), code));
  const missing = whole.filter((i) => !rows.includes(i));
  if (missing.length === 0) return rows;
  const kept = [...rows];
  for (let k = kept.length - 1; k >= 0 && kept.length + missing.length > SEARCH_ROWS; k -= 1) if (!whole.includes(kept[k]!)) kept.splice(k, 1);
  return [...kept, ...missing].slice(0, SEARCH_ROWS);
}

/**
 * The rows of Search for the typed text, as indexes into the list, in the order of 9.2: names that start with
 * the text, then names where a later word starts with it; inside each group the larger population first, places
 * with none after all others by land area; ties by name, then state code. Text after a comma filters by state
 * code or state name, its marks ignored ("d.c." is DC); a code the list holds is that state first ("jackson, mi"
 * is Michigan's before Mississippi's and Missouri's). Text with no comma that finds no name is tried again with
 * its last word, or last words, as the state ("boise id", "portland oregon"). Text that finds a name is read so
 * in one case only: its last word is a state's code and the words before it are the whole name of a place in that
 * state ("greeley co" finds Greeley County; Greeley of Colorado goes first, the rows found after it). The other
 * spelling of `SEARCH_JOINED_WORDS` adds its rows after the rows found, and is all there is where nothing was found.
 * Text that finds no row at all by any of that is read once more with its first word, one letter of
 * `SEARCH_FIRST_LETTER_WORDS`, written out ("n las vegas" is North Las Vegas). Text that still finds no row is read
 * a last time as words typed with no space between them ("lasvegas" is Las Vegas; `rowsRunTogether`). Text that
 * finds no row by that either, and names a town with its kind, is read without the kind ("edison township" is
 * Edison; `rowsKindLeftOut`), and where the name after a kind is not whole, as the names that begin so ("town of
 * gilb" on the way to "town of gilbert"; `rowsKindBefore`). Text that finds no row by that either and writes the
 * first word of the name after a kind and "of" as its letter is read with the word written out ("town of n
 * hempstead" is North Hempstead; `wordAfterKindWritten`). Text that finds no row by any of it and is a state,
 * typed alone, gives the places
 * of that state ("alaska" is Anchorage, Fairbanks and the next four; `rowsOfStateTyped`), and a state's whole
 * name that finds fewer rows than are shown is followed by them (`withStateOfTheName`). Text that finds no row
 * and ends in a ZIP code after a state is read without the code (`zipLeftOut`), and so without the country
 * typed after either (`countryLeftOut`). Text that finds no row by that either and holds a state in a short form
 * that is neither its code nor the beginning of its name is read with the code (`stateShortFormCoded`). Text that
 * finds no row by any of it and begins with the word of `SEARCH_FIRST_WORD_LEFT_OUT` is read without that word
 * ("the bronx" is Bronx; `firstWordLeftOut`). Text that finds no row by that either and names a state with a
 * letter wrong is read with the state's name right ("hartford conneticut" is Hartford CT; `stateNameRight`).
 * Text that finds no row by all of that is read last as a name typed to its end with a slip on its last letter
 * ("bostom" is Boston; `rowsNameEnded`).
 * Text with a comma that finds no row and begins as a name of the list that holds a comma is read with that
 * comma as a space ("Islamorada, Village of Islands, FL"; `commaOfTheName`).
 * Text that finds no row by any of it, and is the whole name of a place followed by the first letter or two of
 * its state, is that place ("boise i" on the way to "boise id"; `rowsStateBegun`), and so is the whole name of a
 * place followed by the beginning of a word Search leaves out ("new york cit" on the way to "new york city";
 * `rowsWordBegun`). Text that still finds no row and ends in the beginning of a word the list writes another way
 * is read with that word whole ("sain" on the way to "saint louis"; `rowsFormBegun`), then a state or
 * a left-out word begun is read after a name written another way ("lasvegas n", "n las vegas n";
 * `rowsBegunOtherWay`), and last of all the word before a town's kind begun after a name is read with the kind
 * ("canton ch" on the way to "canton charter township"; `rowsBeforeKindBegun`).
 * All of it reads the text in the form of `SEARCH_TYPED_FORM`: a
 * letter, digit, comma or space typed in full width is the plain one.
 */
export function searchPlaces(places: Places, wide: string, stateNames: Readonly<Record<string, string>> = {}): number[] {
  const typed = wide.normalize(SEARCH_TYPED_FORM);
  const text = typed.trim().replace(/\s+/g, ' ');
  if (text.length > SEARCH_TYPED_MOST || text.split(/[ ,]+/).length > SEARCH_TYPED_WORDS_MOST) return [];
  const rows = rowsWithShortForm(places, typed, stateNames);
  if (rows.length > 0) return rows;
  const named = commaOfTheName(places, text);
  const whole = named === null ? rows : rowsWithShortForm(places, named, stateNames);
  if (whole.length > 0) return whole;
  const bare = firstWordLeftOut(text);
  const less = bare === null ? rows : rowsWithShortForm(places, bare, stateNames);
  if (less.length > 0) return less;
  for (const right of stateNameRight(text, stateNames)) {
    const found = rowsWithShortForm(places, right, stateNames);
    if (found.length > 0) return found;
  }
  const ended = rowsNameEnded(places, text, stateNames);
  const slip = ended.length > 0 || bare === null ? ended : rowsNameEnded(places, bare, stateNames);
  if (slip.length > 0) return slip;
  const begun = rowsStateBegun(places, text, stateNames);
  const stated = begun.length > 0 || bare === null ? begun : rowsStateBegun(places, bare, stateNames);
  if (stated.length > 0) return stated;
  const worded = rowsWordBegun(places, text, stateNames);
  if (worded.length > 0) return worded;
  const formed = rowsFormBegun(places, text);
  if (formed.length > 0) return formed;
  const other = rowsBegunOtherWay(places, text, stateNames);
  if (other.length > 0) return other;
  const before = rowsBeforeKindBegun(places, text, stateNames);
  return before.length > 0 || bare === null ? before : rowsBeforeKindBegun(places, bare, stateNames);
}
/**
 * A state, or a word Search leaves out, begun after a name written another way. Both are read after the whole
 * name of a place (`rowsStateBegun`, `rowsWordBegun`), and a name is whole there as the list writes it or by
 * `wholeWays`. A visitor writes a name other ways too, and each found the place once the state was whole but
 * no row on the keys before: "lasvegas nv" at "lasvegas n", "n las vegas nv" at "n las vegas n", "de kalb il"
 * at "de kalb i", "newyork city" at "newyork c" (MEASURED Dec 20, 2026: of the 150 largest names of two words
 * or more, typed with no space and the state code, 144 keys found no row; of 120 names typed with the first
 * letter of North, South, East or West, 120). Text that finds no row by every reading before this one is read
 * so, and so text that found rows gives the rows it gave.
 *   - The ways are readings Search has, each with no letter guessed: the first word, one letter of
 *     `SEARCH_FIRST_LETTER_WORDS`, written out; a word of `SEARCH_JOINED_WORDS` joined to the next, or written
 *     apart; a word of `SEARCH_ALSO_WORDS` the third way; the words run together, with a first word of
 *     `SEARCH_SAME_WORDS` either way ("ftworth t").
 *   - Never the wrong-letter reading: "bostom m" and "lasvegs n" find nothing. A slip and a state half typed
 *     are two guesses.
 *   - The words before are the whole name: "lasvegas x" finds nothing, there is no such state.
 *   - A state begun is read first, as it is after a name the list writes; then, before the state, a word
 *     Search leaves out, apart or run in ("n las vegas city n", "newyorkcity n"); then such a word begun
 *     ("n las vegas c", "newyork ci").
 */
function rowsBegunOtherWay(places: Places, text: string, stateNames: Readonly<Record<string, string>>): number[] {
  if (text.includes(',')) return [];
  const words = spaced(text).split(' ');
  const begun = words[words.length - 1]!;
  if (words.length < 2 || !/^[a-z]+$/.test(begun)) return [];
  const name = words.slice(0, -1).join(' ');
  const named = wholeOtherWay(places, name);
  if (begun.length < SEARCH_STATE_FROM_LETTERS) {
    const stated = named.filter((i) => {
      const code = places.state[i]!.toLowerCase();
      return code.startsWith(begun) || stateNameOf(stateNames, code).startsWith(begun);
    });
    if (stated.length > 0) return stated.sort(orderOf(places)).slice(0, SEARCH_ROWS);
    const run = name.replace(/ /g, '');
    const left = SEARCH_WORD_LEFT_OUT.length;
    const apart = words.length >= 3 && wordsLeftOut().includes(words[words.length - 2]!);
    const runIn = words.length === 2 && run.endsWith(SEARCH_WORD_LEFT_OUT) && run.length - left >= SEARCH_FROM_LETTERS;
    const before = apart ? wholeOtherWay(places, words.slice(0, -2).join(' ')) : runIn ? wholeOtherWay(places, run.slice(0, -left)) : [];
    if (before.length > 0) {
      const rows = rowsWithShortForm(places, `${name}, ${begun}`, stateNames).filter((i) => before.includes(i));
      if (rows.length > 0) return rows;
    }
  }
  if (named.length === 0) return [];
  for (const whole of wordsLeftOut()) {
    if (whole === begun || !whole.startsWith(begun)) continue;
    const rows = rowsWithShortForm(places, `${name} ${whole}`, stateNames).filter((i) => named.includes(i));
    if (rows.length > 0) return rows;
  }
  return [];
}
/** The rows whose whole name is the words given, written another way that Search reads with no letter guessed: the ways of `rowsBegunOtherWay`. */
function wholeOtherWay(places: Places, words: string): number[] {
  if (words.length < SEARCH_FROM_LETTERS) return [];
  const apart = apartWay(words);
  const ways = [firstWordWritten(words), joinedWay(words), apart === null ? null : apart.text, alsoWay(words)].filter((way): way is string => way !== null);
  const wanted = new Set(ways.flatMap((way) => [...wholeWays(way)]));
  const run = words.replace(/ /g, '');
  const runs = new Set([run]);
  for (const [a, b] of SEARCH_SAME_WORDS) {
    if (run.startsWith(a)) runs.add(`${b}${run.slice(a.length)}`);
    if (run.startsWith(b)) runs.add(`${a}${run.slice(b.length)}`);
  }
  const forms = formsOf(places);
  const names = runNamesOf(places);
  const rows: number[] = [];
  for (let i = 0; i < places.count; i += 1) {
    if (wanted.has(forms.spaced[i]!) || wanted.has(forms.closed[i]!) || runs.has(names[i]?.run ?? '')) rows.push(i);
  }
  return rows;
}
/** The fewest letters of a word begun that `rowsFormBegun` reads. One letter of such a word begins both of its forms, and finds the name as it is. */
export const SEARCH_FORM_BEGUN_FROM_LETTERS = 2;
/**
 * A word the list writes another way, begun. The list writes "St. Louis" and "Cleveland Heights"; "saint louis"
 * and "cleveland hts" are the same places (`SEARCH_SAME_WORDS`, `SEARCH_SHORT_WORDS`), but only with the word
 * typed whole. The keys before it was whole found no row: a visitor typing "saint louis" read the rows of "sa"
 * and "sai", then at "sain" that there is no city by that name, then St. Louis again (MEASURED Dec 20, 2026: each
 * of the 60 largest St. names, typed so). Text that finds no row by every reading before this one, has no
 * comma, and ends in letters that begin such a word, is read with the word whole: "sain" is St. Paul and the
 * other St. names, "cleveland ht" is Cleveland Heights OH. The first of the words that finds a row is the one
 * read, in the order of the two lists.
 *   - From `SEARCH_FORM_BEGUN_FROM_LETTERS` letters: "sault s" and "cleveland h" find the name as it is written.
 *   - A short word of an address stands after a name: "ht" alone finds nothing. "sain" alone begins a name.
 *   - The words before are read as they are typed or the other way, with no letter wrong: "hello sp" is not
 *     Holly Springs, though "hello spgs" is by the wrong-letter reading. A slip and a word half typed are two
 *     guesses.
 *   - A mark typed last ends a word: "sain." is no word begun.
 *   - Text that found rows gives the rows it gave: "sai" is the names that begin so, not St. Paul.
 */
function rowsFormBegun(places: Places, text: string): number[] {
  if (text.includes(',') || !/[a-z]$/.test(fold(text))) return [];
  const words = spaced(text).split(' ');
  const begun = words[words.length - 1]!;
  if (begun.length < SEARCH_FORM_BEGUN_FROM_LETTERS || !/^[a-z]+$/.test(begun)) return [];
  const before = words.slice(0, -1).join(' ');
  for (const whole of [...OTHER_WORD.keys(), ...(before === '' ? [] : LONG_WORD.keys())]) {
    if (whole === begun || !whole.startsWith(begun)) continue;
    const rows = rowsEitherWay(places, `${before} ${whole}.`.trim(), () => true);
    if (rows.length > 0) return rows;
  }
  return [];
}
/** The words Search leaves out after a name: the word of `SEARCH_WORD_LEFT_OUT` and the kinds of a place. */
const wordsLeftOut = (): readonly string[] => [SEARCH_WORD_LEFT_OUT, ...SEARCH_KINDS_LEFT_OUT, ...SEARCH_PLACE_KINDS_LEFT_OUT];
/**
 * A word Search leaves out, begun after the whole name of a place. "new york city" is New York, the word after
 * the name left out, and so is a town typed with its kind ("edison township"); the keys before the word was
 * whole found no row: a visitor typing "new york city" read at "new york c", "new york ci" and "new york cit"
 * that there is no city by that name (MEASURED Dec 20, 2026). Text that finds no row by every reading before
 * this one, has no comma, and ends in the beginning of such a word, is read with the word whole, and the rows
 * kept are the places whose whole name is the words before it: "new york cit" is New York NY, not New York
 * Mills; "sea ci" and "hello c" find nothing. The first of the words that finds a row is the one read.
 */
function rowsWordBegun(places: Places, text: string, stateNames: Readonly<Record<string, string>>): number[] {
  if (text.includes(',')) return [];
  const words = spaced(text).split(' ');
  if (words.length < 2) return [];
  const begun = words[words.length - 1]!;
  const name = words.slice(0, -1).join(' ');
  if (!wordsLeftOut().some((whole) => whole !== begun && whole.startsWith(begun)) || !isWholeName(places, name)) return [];
  for (const whole of wordsLeftOut()) {
    if (whole === begun || !whole.startsWith(begun)) continue;
    const rows = namedWhole(places, rowsWithShortForm(places, `${name} ${whole}`, stateNames), name);
    if (rows.length > 0) return rows;
  }
  return [];
}
/**
 * The one state whose towns have the word before their kind. MEASURED Dec 19, 2026 on the Census Bureau's file
 * of the towns of the 12 states of 9.1 (pipeline/places/bake.mjs): 118 rows are a "charter township", 95 of
 * them of 5,000 people or more, and every one lies in Michigan.
 */
export const SEARCH_BEFORE_KIND_STATE = 'MI';
/**
 * The word that goes before a town's kind, begun after a name. "canton charter township" is Canton of Michigan,
 * the kind and the "charter" before it left out (`rowsKindLeftOut`), and so is "canton charter town"; the keys
 * before and between found no row: a visitor typing "canton charter township" read from "canton ch" to "canton
 * charter tow", and from "canton charter towns" to "canton charter townshi", that there is no city by that name
 * (MEASURED Dec 20, 2026). Text that finds no row by every reading before this one, has no comma, and ends in
 * the beginning of that word, from `SEARCH_FROM_LETTERS` letters, in the word whole, or in the word and the
 * beginning of a kind of `SEARCH_KINDS_LEFT_OUT`, is read with both whole: the rows of the name before them
 * typed with "charter township". Only where a row of `SEARCH_BEFORE_KIND_STATE` is among them, a town or the
 * city that stands for its township (9.1; "ypsilanti charter t" is Ypsilanti MI): "houston ch" has no row of
 * Michigan and finds no row, as it did, where the rows of "houston charter township" are Houston of
 * Pennsylvania and of Minnesota. The text is read without a first word of `SEARCH_FIRST_WORD_LEFT_OUT` too, as
 * the whole text is. The last reading of all, so a list that had rows is the list it was.
 */
function rowsBeforeKindBegun(places: Places, text: string, stateNames: Readonly<Record<string, string>>): number[] {
  if (text.includes(',')) return [];
  const words = spaced(text).split(' ');
  const last = words[words.length - 1]!;
  const kindBegun = words.length >= 3 && words[words.length - 2] === BEFORE_KIND && SEARCH_KINDS_LEFT_OUT.some((kind) => kind !== last && kind.startsWith(last));
  const name = kindBegun ? words.slice(0, -2) : words.length >= 2 && last.length >= SEARCH_FROM_LETTERS && BEFORE_KIND.startsWith(last) ? words.slice(0, -1) : null;
  if (name === null) return [];
  const rows = rowsKindLeftOut(places, `${name.join(' ')} ${BEFORE_KIND} ${SEARCH_KINDS_LEFT_OUT[0]!}`, stateNames, true);
  return rows.some((i) => places.state[i] === SEARCH_BEFORE_KIND_STATE) ? rows : [];
}
/**
 * A state begun after the whole name of a place, with no comma. A state typed so is read from its code, or from
 * `SEARCH_STATE_FROM_LETTERS` letters of its name, so the keys between found no row: a visitor typing "boise id"
 * read the rows of "boise", then at "boise i" that there is no city by that name, then Boise again; one typing
 * "los angeles california" lost the rows at "los angeles c" (MEASURED Dec 20, 2026). Text that finds no row by
 * every reading before this one, has no comma, and ends in a word of fewer letters than that, is read as the
 * places whose whole name is the words before it, in the states whose code or name begins with that word:
 * "boise i" is Boise ID, "portland o" Portland OR and Portland OH, "new york ne" New York NY.
 *   - The words before must be a whole name, as the list writes it or one of the ways `wholeNames` reads: a state
 *     begins where a name has ended. "sea t" is not Seagoville TX, and "b id" and "boise xx" find nothing.
 *   - Only letters begin a state: "boise 8" finds nothing.
 *   - Where the words before are no whole name and end in a word Search leaves out, they are read without it,
 *     as the same text with a comma is: "new york city n" is New York NY on the way to "new york city ny".
 *   - So where they begin with such a word and the word after it: "town of natick m" is Natick MA on the way to
 *     "town of natick ma", "city of boise i" Boise ID, "borough of west chester p" West Chester PA. Typed so the
 *     whole name found its place and the state's code found it, and the key between found no row (MEASURED Dec
 *     20, 2026). A "charter" typed with the kind goes with it, before or after the name (`namesWithoutKind`).
 *     Only where a state begins as the last word does: "town of natick x" is not read again.
 *   - Where the short kind is typed after the name ("twp", the second of `SEARCH_KINDS_LEFT_OUT`), a row the
 *     list writes with the kind whole after that name is the place too, as it is in the text with a comma:
 *     "shelby twp m" is Shelby Township MI and Shelby MI on the way to "shelby twp mi", where it was Shelby MI
 *     alone, and "clinton twp m" finds Clinton Township MI first. MEASURED Dec 20, 2026: the 40 largest towns
 *     the list writes with "Township", typed with "twp" and their state begun, 70 keys, held their place on
 *     none and hold it on all 70; the rows that were found are all found still, in their order.
 *   - No letter is taken for wrong where the text reads so (`rowsNearName` asks first): "garland te" is Garland TX
 *     and Garland TN on the way to "garland texas", where it was Grand Terrace CA, two letters guessed, and
 *     "stamford c" is Stamford CT, where it was Stafford Courthouse VA. MEASURED Dec 20, 2026: of 858 keys of a
 *     state after the 600 largest names, 7 showed such a guess and not the place.
 *   - The text is read without a first word of `SEARCH_FIRST_WORD_LEFT_OUT` too: "the bronx n" is Bronx NY.
 */
function rowsStateBegun(places: Places, text: string, stateNames: Readonly<Record<string, string>>): number[] {
  if (text.includes(',')) return [];
  const typed = spaced(text);
  // Read once for a text: the wrong-letter reading asks it before each guess (`rowsNearName`).
  const kept = stateBegun.get(places) ?? [];
  const read = kept.find((one) => one.typed === typed && one.table === stateNames);
  if (read !== undefined) return [...read.rows];
  const rows = stateBegunRead(places, typed, stateNames);
  stateBegun.set(places, [{ typed, table: stateNames, rows }, ...kept].slice(0, 2));
  return [...rows];
}
/**
 * The last two texts `rowsStateBegun` read for a list (the text as typed, and without its first word), each with
 * its table of state names and its rows.
 */
const stateBegun = new WeakMap<Places, { typed: string; table: Readonly<Record<string, string>>; rows: number[] }[]>();
function stateBegunRead(places: Places, typed: string, stateNames: Readonly<Record<string, string>>): number[] {
  const words = typed.split(' ');
  const begun = words[words.length - 1]!;
  if (words.length < 2 || begun.length >= SEARCH_STATE_FROM_LETTERS || !/^[a-z]+$/.test(begun)) return [];
  const name = words.slice(0, -1).join(' ');
  const found: number[] = [];
  let states = 0;
  for (const code of codesOf(places)) {
    if (!code.startsWith(begun) && !stateNameOf(stateNames, code).startsWith(begun)) continue;
    states += 1;
    found.push(...wholeNames(places, name, code));
  }
  if (found.length > 0 || words.length < 3) return found.sort(orderOf(places)).slice(0, SEARCH_ROWS);
  const bare = namesWithoutKind(words.slice(0, -1), states > 0).filter((less) => isWholeName(places, less));
  if (bare.length === 0) return [];
  const rows = rowsWithShortForm(places, `${name}, ${begun}`, stateNames);
  // The short kind typed after the name is the kind written whole: a row the list writes with it is the place too.
  const [kind, short] = SEARCH_KINDS_LEFT_OUT;
  const written = words[words.length - 2] === short;
  for (const less of bare) {
    const named = namedWhole(places, rows, less);
    const whole = written ? namedWhole(places, rows, `${less} ${kind!}`) : [];
    if (named.length + whole.length > 0) return rows.filter((i) => named.includes(i) || whole.includes(i));
  }
  return [];
}
/**
 * The words of a name typed with its kind, without it: the kind after the name ("natick town"), and, where
 * `more`, with a "charter" before that kind ("canton charter township") and the kind before the name with the
 * word after it ("town of natick", "charter township of canton"). The kinds are the words Search leaves out
 * (`wordsLeftOut`). Empty where the words hold no kind so.
 */
const namesWithoutKind = (words: string[], more: boolean): string[] => {
  const names: string[] = [];
  const last = words.length - 1;
  if (last > 0 && wordsLeftOut().includes(words[last]!)) {
    names.push(words.slice(0, last).join(' '));
    if (more && last > 1 && words[last - 1] === BEFORE_KIND) names.push(words.slice(0, last - 1).join(' '));
  }
  const from = words.length > 3 && words[0] === BEFORE_KIND && words[2] === KIND_OF ? 1 : 0;
  if (more && words.length - from > 2 && words[from + 1] === KIND_OF && wordsLeftOut().includes(words[from]!)) names.push(words.slice(from + 2).join(' '));
  return names;
};
/**
 * A name typed to its end with a slip on its last key. The wrong-letter reading (`rowsNearName`) never reads the
 * letter typed last, since the visitor may still be typing: "bostom", "cincinnaty", "seattlr", "santa fee" and
 * "boisee" found no row, and the screen said there is no city by that name (MEASURED Dec 20, 2026: of the 300
 * largest names of five letters or more, typed with the last letter changed, 2 were found first and 278 found
 * nothing). Only text that finds no row by every reading before this one is read so, and so text that found
 * rows gives the rows it gave.
 *   - The letter typed last may be the wrong one, changed or one too many, where the text then ends where the
 *     name ends: "bostom" is Boston MA and the other Bostons, not Boston Heights; "santa fee" is Santa Fe NM.
 *   - Not where the text ends inside the name: "salt lakr" and "charlesx" find nothing, the visitor is still
 *     typing. A word's end is not enough: read so, "salty" was Salt Lake City UT and "windows" Window Rock AZ
 *     (MEASURED: 12 of 157 plain words found rows, 5 with the name's end).
 *   - The other rules of the wrong-letter reading hold: from `SEARCH_NEAR_FROM_LETTERS` letters, two wrong letters
 *     from `SEARCH_NEAR_TWO_FROM_LETTERS`, never the first letter of a word, never a letter after a space
 *     ("portland o").
 */
function rowsNameEnded(places: Places, text: string, stateNames: Readonly<Record<string, string>>): number[] {
  return rowsNearName(places, text, stateNames, true);
}
/**
 * A name of the list that holds a comma. One does (MEASURED Dec 20, 2026, 33,094 rows): "Islamorada, Village of
 * Islands" of Florida, as the Census Bureau writes it. Text after a comma is read as the state, so that name
 * typed as the list and its row write it found no row, with the state after it or without: of every row typed
 * with its state code after a comma it was the one that found nothing. Where text with a comma finds no row,
 * and the words before its first comma are the words before the comma of such a name, that comma is read as a
 * space, as it is in every form of a name Search compares. Text that found rows gives the rows it gave.
 */
const commaHeads = new WeakMap<Places, Set<string>>();
const commaHeadsOf = (places: Places): Set<string> => {
  let heads = commaHeads.get(places);
  if (!heads) commaHeads.set(places, (heads = new Set(places.name.filter((name) => name.includes(',')).map((name) => spaced(name.slice(0, name.indexOf(',')))))));
  return heads;
};
/** The text with its first comma as a space, where the words before it begin a name of the list that holds one; else null. */
function commaOfTheName(places: Places, text: string): string | null {
  const at = text.indexOf(',');
  if (at < 0 || !commaHeadsOf(places).has(spaced(text.slice(0, at)))) return null;
  return `${text.slice(0, at)} ${text.slice(at + 1)}`;
}
/**
 * The form typed text is read in: Unicode's compatibility composition. A keyboard set to Japanese, Chinese or
 * Korean types Latin letters, digits, the comma and the space in full width, and each of those is another
 * character than the plain one: the name typed so found no row (MEASURED Dec 19, 2026). In this form each is the
 * plain character, and a ligature is its letters. The form changes no letter of a name of the list (MEASURED,
 * 33,094 rows; it writes one accent as one character with its letter, and accents are ignored), so a name typed
 * on a Latin keyboard is read as it was.
 */
export const SEARCH_TYPED_FORM = 'NFKC';
/** The rows of text as it is typed with the end of an address, else of the text with its state's short form as the code. */
function rowsWithShortForm(places: Places, typed: string, stateNames: Readonly<Record<string, string>>): number[] {
  const rows = rowsWithAddressEnd(places, typed, stateNames);
  if (rows.length > 0) return rows;
  const coded = stateShortFormCoded(typed);
  return coded === null ? rows : rowsWithAddressEnd(places, coded, stateNames);
}
/**
 * The word a name is said with and the list writes without: "the Bronx" is the list's Bronx, and "the bronx"
 * found nothing (MEASURED Dec 19, 2026). The list's own names that begin with it (The Villages, The Woodlands,
 * The Colony, The Dalles) are found as they are typed, so they never come here: only text that found no row
 * by every other reading is read without the word, and once: the word typed twice is not a name said so.
 */
export const SEARCH_FIRST_WORD_LEFT_OUT = 'the';
/** The text without the word of `SEARCH_FIRST_WORD_LEFT_OUT` it begins with, where more follows it; null with none. */
function firstWordLeftOut(text: string): string | null {
  const words = text.split(' ');
  if (words.length < 2 || words[0]!.toLowerCase() !== SEARCH_FIRST_WORD_LEFT_OUT) return null;
  return words.slice(1).join(' ');
}
/** The rows of text as it is typed, else of the text without the ZIP code and the country it ends in. */
function rowsWithAddressEnd(places: Places, typed: string, stateNames: Readonly<Record<string, string>>): number[] {
  const rows = rowsOfSearch(places, typed, stateNames);
  if (rows.length > 0) return rows;
  const zip = zipLeftOut(typed, stateNames);
  return zip === null ? rows : rowsOfSearch(places, zip.text, stateNames).filter((i) => zip.codes.has(places.state[i]!.toLowerCase()));
}
/**
 * The short forms of a state that are neither its code nor the beginning of its name, their marks and spaces
 * left out, with the code. A state after a name is read as its code, its whole name or the beginning of its name,
 * and that reads "Calif.", "Mass.", "Tenn.", "N.Y." and the rest of the forms a newspaper and an older letter
 * write after a city. Of the forms the Government Printing Office's Style Manual approved before it took the
 * Postal Service's codes, these five were left: "Miami, Fla." found nothing (MEASURED Dec 19, 2026: 45 forms tried
 * with the largest place of each state).
 */
export const SEARCH_STATE_SHORT_FORMS: Readonly<Record<string, string>> = { fla: 'FL', ndak: 'ND', nmex: 'NM', sdak: 'SD', wva: 'WV' };
const STATE_SHORT_FORM_TYPED = /([\s,])(fla|[ns]\.?\s*dak|n\.?\s*mex|w\.?\s*va)(?=\.?(?:[\s,]|$))/gi;
/** The text with the last short form of `SEARCH_STATE_SHORT_FORMS` in it, after a name, written as the code; null with none. */
function stateShortFormCoded(typed: string): string | null {
  let last: RegExpMatchArray | null = null;
  for (const found of typed.matchAll(STATE_SHORT_FORM_TYPED)) last = found;
  if (last === null) return null;
  const code = SEARCH_STATE_SHORT_FORMS[last[2]!.toLowerCase().replace(/[^a-z]/g, '')];
  if (code === undefined) return null;
  const from = last.index! + last[1]!.length;
  return `${typed.slice(0, from)}${code}${typed.slice(from + last[2]!.length).replace(/^\./, '')}`;
}
/**
 * A state's name typed a letter wrong. The names of the states are the hardest words of an address to spell, and
 * a name with a letter wrong is read only where it is a place's: "hartford conneticut", "boston, massachusets",
 * "nashville tennesee", "pittsburgh pensylvania" and "chicago ilinois" found no row, and "massachusets" alone
 * found none (MEASURED Dec 19, 2026). Where text finds no row by every other reading, its state is read with the
 * letters of the wrong-letter reading (`wrongLetters`): one changed, one left out, one too many, or two that
 * changed places; from `SEARCH_NEAR_FROM_LETTERS` letters, two such letters from `SEARCH_NEAR_TWO_FROM_LETTERS`,
 * never the first letter of a word.
 *   - The state is where a state is read elsewhere: after the last comma, or the last word or words, before a
 *     ZIP code and the country where they are typed. The longest words that are a state go first ("charleston
 *     west virgina" is West Virginia before it is Virginia), and `SEARCH_STATE_NEAR_READINGS` of them are read.
 *   - The whole name, typed to its end: text that a state's name begins with is that state already, and is not
 *     read so. Two states as near as each other are neither.
 *   - The text is then read with the state's code after a comma, every way Search reads. A state typed alone is
 *     read as its name, and gives the places of that state.
 */
export const SEARCH_STATE_NEAR_READINGS = 2;
/** The state whose whole name `state` is but for a wrong letter or two, with its code; null with none, or with two as near. */
function stateNear(state: string, stateNames: Readonly<Record<string, string>>): { code: string; name: string } | null {
  const letters = state.replace(/ /g, '').length;
  if (letters < SEARCH_NEAR_FROM_LETTERS) return null;
  const names = Object.keys(stateNames).map((code) => ({ code, name: stateNameOf(stateNames, code) }));
  if (names.some(({ name }) => name.startsWith(state))) return null;
  const most = letters >= SEARCH_NEAR_TWO_FROM_LETTERS ? 2 : 1;
  let best: { code: string; name: string } | null = null;
  let fewest = 0;
  let two = false;
  for (const one of names) {
    if (one.name === '' || Math.abs(one.name.length - state.length) > most) continue;
    const wrong = wrongLetters(state, `${one.name} `, 0, 0, most, true, true);
    if (wrong <= 0 || (best !== null && wrong > fewest)) continue;
    two = best !== null && wrong === fewest;
    best = one;
    fewest = wrong;
  }
  return two ? null : best;
}
/** The text with its state's name, typed a letter wrong, written right: the readings to try, the longest state first. */
function stateNameRight(text: string, stateNames: Readonly<Record<string, string>>): string[] {
  const country = countryLeftOut(text);
  const zip = ZIP_TYPED_LAST.exec(country ?? text);
  const head = (zip ? zip[1]! : (country ?? text)).replace(/[\s,]+$/, '');
  const end = text.slice(head.length);
  const out: string[] = [];
  const read = (before: string, state: string): void => {
    const right = out.length < SEARCH_STATE_NEAR_READINGS ? stateNear(spaced(state), stateNames) : null;
    if (right === null) return;
    const name = before.replace(/[\s,]+$/, '');
    out.push(name === '' ? `${right.name}${end}` : `${name}, ${right.code}${end}`);
  };
  const comma = head.lastIndexOf(',');
  if (comma >= 0) {
    read(head.slice(0, comma), head.slice(comma + 1));
    return out;
  }
  read('', head);
  for (let k = LAST_WORDS.length - 1; k >= 0; k -= 1) {
    const found = LAST_WORDS[k]!.exec(head);
    if (found) read(found[1]!, found[2]!);
  }
  return out;
}
/**
 * The most of typed text that is read: its letters, the spaces between its words each counted once, and its
 * words. The longest name of the list is 44 letters and 7 words; typed with a kind of town, the longest name of
 * a state, a ZIP code of nine digits and the country it is 124 letters and 17 words. Longer text is no place of
 * the list, and it was read word by word all the same: a paragraph pasted by mistake held the page for seconds.
 * It finds nothing, at once.
 */
export const SEARCH_TYPED_MOST = 160;
export const SEARCH_TYPED_WORDS_MOST = 20;
/**
 * The last line of an address is a city, a state and a ZIP code ("Boise, ID 83702"), and typed or pasted so it
 * found nothing: the screen said there is no city by that name. Where the text ends in a state and then the
 * digits of a ZIP code, this is the text without them and the codes of the states it may name, else null.
 *   - The digits are one to five, or five, a hyphen and up to four more: a code half typed is a code, so the
 *     rows do not go and come back as it is typed.
 *   - Only after a state: its code or its name, after a comma or as the last word or words after a name. With
 *     no state the number is all that tells the towns of one name apart, and it is not read: "boise 83702" and
 *     "83702" find nothing. A state typed alone is no city: "west virginia 25301" finds nothing.
 *   - The rows are places of that state alone: "greeley co 80631" is Greeley CO and not Greeley County KS,
 *     "new me 12345" is nothing.
 *   - The number is not looked up, since the list holds no ZIP code: the rows are the rows of the name and the
 *     state, whatever the digits.
 */
const ZIP_TYPED_LAST = /^([\s\S]*?)[\s,]+(?:\d{1,5}|\d{5}-\d{0,4})\s*$/;
/**
 * The country as it is typed after the state, its marks and spaces left out. A map and an address book write a
 * city so ("Boise, ID, USA", "Boise, ID 83702, USA", "Boise, Idaho, United States"), and pasted so it found
 * nothing. Half typed is typed, so the rows do not go and come back as it is typed.
 */
export const SEARCH_COUNTRY_TYPED: readonly string[] = ['usa', 'unitedstatesofamerica'];
/** The last one, two, three or four words of text, each of letters and full stops, with the text before them. */
const LAST_WORDS: readonly RegExp[] = [1, 2, 3, 4].map((count) => new RegExp(`^([\\s\\S]*)[\\s,]+((?:[A-Za-z.]+\\s+){${count - 1}}[A-Za-z.]+)$`));
/** The text before the country typed last; null where the text ends in none. The fewest words that are one. */
function countryLeftOut(typed: string): string | null {
  const text = typed.replace(/[\s,.]+$/, '');
  for (const words of LAST_WORDS) {
    const found = words.exec(text);
    const letters = found ? found[2]!.toLowerCase().replace(/[^a-z]/g, '') : '';
    if (letters !== '' && SEARCH_COUNTRY_TYPED.some((country) => country.startsWith(letters))) return found![1]!.replace(/[\s,]+$/, '');
  }
  return null;
}
function zipLeftOut(typed: string, stateNames: Readonly<Record<string, string>>): { text: string; codes: Set<string> } | null {
  const country = countryLeftOut(typed);
  const found = ZIP_TYPED_LAST.exec(country ?? typed);
  if (!found && country === null) return null;
  const rest = (found ? found[1]! : country!).replace(/[\s,]+$/, '');
  const comma = rest.lastIndexOf(',');
  const state = spaced(comma < 0 ? rest : rest.slice(comma + 1));
  if (state === '') return null;
  const all = Object.keys(stateNames);
  const joined = state.replace(/ /g, '');
  const last = state.slice(state.lastIndexOf(' ') + 1);
  const named = (code: string): boolean => {
    const name = stateNameOf(stateNames, code);
    if (comma >= 0) return code.toLowerCase() === joined || name === state;
    return last !== state && (code.toLowerCase() === last || state.endsWith(` ${name}`));
  };
  if (comma < 0 && all.some((code) => stateNameOf(stateNames, code) === state)) return null;
  const codes = new Set(all.filter(named).map((code) => code.toLowerCase()));
  return codes.size > 0 ? { text: rest, codes } : null;
}
/** The rows of `searchPlaces` for text as it is typed. */
function rowsOfSearch(places: Places, typed: string, stateNames: Readonly<Record<string, string>>): number[] {
  const rows = rowsOfTyped(places, typed, stateNames, true);
  if (rows.length > 0) return withStateOfTheName(places, typed, stateNames, withTownsOfTheName(places, typed, stateNames, rows));
  const written = firstWordWritten(typed);
  const more = written === null ? rows : rowsOfTyped(places, written, stateNames);
  if (more.length > 0) return withTownsOfTheName(places, written!, stateNames, more);
  const run = rowsRunTogether(places, typed, stateNames);
  if (run.length > 0) return withTownsOfTheName(places, typed, stateNames, run);
  const kind = rowsKindLeftOut(places, typed, stateNames, true);
  const kinds = kind.length > 0 || written === null ? kind : rowsKindLeftOut(places, written, stateNames, true);
  if (kinds.length > 0) return kinds;
  const begun = rowsKindBefore(places, typed);
  if (begun.length > 0) return begun;
  const after = wordAfterKindWritten(typed);
  if (after !== null) {
    const whole = rowsOfTyped(places, after, stateNames);
    const rows = whole.length > 0 ? withTownsOfTheName(places, after, stateNames, whole) : rowsKindLeftOut(places, after, stateNames, true);
    if (rows.length > 0) return rows;
  }
  const state = rowsOfStateTyped(places, typed, stateNames);
  return state.length > 0 ? state : rowsNearName(places, typed, stateNames);
}
/**
 * A name typed a letter wrong. "seatle", "tuscon", "pheonix", "charlote" and "cincinatti" are no start of a name,
 * and the screen said there is no city by that name. Where the text finds no row by any reading before this one,
 * the rows are the places whose name starts as the typed name does but for one letter: one changed, one left out,
 * one too many, or two that changed places.
 *   - From `SEARCH_NEAR_FROM_LETTERS` letters; two such letters from `SEARCH_NEAR_TWO_FROM_LETTERS`.
 *   - Under `SEARCH_NEAR_START_FROM_LETTERS` letters the text must end where a word of the name ends: "bosie" is
 *     Boise, "hello" is not the start of Helotes.
 *   - Never the first letter of a typed word, and a typed letter that fits follows each one that does not: the
 *     letter typed last is not yet wrong ("portland o" is not Portland, "new york cit" is nothing). A name with a
 *     state typed after it has ended, and its last letter may be the wrong one ("bostom ma").
 *   - A whole name with a state begun after it is no name typed wrong: "garland te" is not Grand Terrace CA
 *     (`rowsStateBegun`).
 *   - A space typed is never the wrong one, and no letter is left out where a space was typed: "sea tac",
 *     "la vegas" and "de moines" find nothing, as tests/data-search-run-together.test.ts holds them.
 *   - The name is read as typed and with its words of `SEARCH_SAME_WORDS` and `SEARCH_SHORT_WORDS` written the
 *     other way ("ft wyane" is Fort Wayne, "saint luis" is St. Louis first); the fewest wrong letters count.
 *   - The name is read without the kind word typed after it, or before it with "of", too: the words the list
 *     leaves out of a name ("seatle city" is Seattle WA before Sale City GA, "edisn township" is Edison NJ,
 *     "village of oak prak" is Oak Park IL). A name with its kind after it has ended. Only where the name
 *     without its kind is no name of the list as it stands; with the same count of wrong letters the name as
 *     typed is first ("bosie city" is Boise City OK, then Boise ID).
 *   - A state's name and the kind words the search reads are no name typed wrong: "alaska," is not Akaska SD and
 *     "borough" is not Broughton IL, as tests/data-search-state-alone.test.ts and
 *     tests/data-search-place-kind.test.ts hold them.
 * The fewer wrong letters first, then the order of 9.2. A state after the name is read as it is elsewhere: after
 * a comma, or as the last word or words.
 */
export const SEARCH_NEAR_FROM_LETTERS = 5;
export const SEARCH_NEAR_START_FROM_LETTERS = 7;
export const SEARCH_NEAR_TWO_FROM_LETTERS = 9;
/**
 * How many letters of `text` from `t` are wrong against `name` from `n`: `left` at most, -1 where more. `whole`
 * says the text must end where a word of the name ends (every name form ends in a space); `ended` says the name
 * was typed to its end, so its last letter may be wrong; `atEnd` says the last letter may be wrong where the text
 * then ends where the name ends.
 */
function wrongLetters(text: string, name: string, t: number, n: number, left: number, whole: boolean, ended: boolean, atEnd = false): number {
  while (t < text.length && n < name.length && text[t] === name[n]) {
    t += 1;
    n += 1;
  }
  if (t === text.length) return whole && name[n] !== ' ' ? -1 : 0;
  if (left === 0 || t === 0 || text[t - 1] === ' ' || text[t] === ' ') return -1;
  let best = -1;
  const take = (rest: number): void => {
    if (rest >= 0 && (best < 0 || rest + 1 < best)) best = rest + 1;
  };
  const next = text[t + 1];
  const last = next === undefined;
  if (last ? (ended || (atEnd && n + 2 === name.length)) && n < name.length && name[n] !== ' ' : next === name[n + 1]) take(wrongLetters(text, name, t + 1, n + 1, left - 1, whole, ended, atEnd));
  if (text[t] === name[n + 1]) take(wrongLetters(text, name, t, n + 1, left - 1, whole, ended, atEnd));
  if (last ? ended || (atEnd && n + 1 === name.length) : next === name[n]) take(wrongLetters(text, name, t + 1, n, left - 1, whole, ended, atEnd));
  if (!last && text[t] === name[n + 1] && next === name[n]) take(wrongLetters(text, name, t + 2, n + 2, left - 1, whole, ended, atEnd));
  return best;
}
function rowsNearName(places: Places, typed: string, stateNames: Readonly<Record<string, string>>, atEnd = false): number[] {
  const comma = typed.indexOf(',');
  // A whole name with a state begun after it is read so, last of all (`rowsStateBegun`): no letter is guessed there.
  if (comma < 0 && rowsStateBegun(places, typed, stateNames).length > 0) return [];
  const nameOf = (code: string): string => stateNameOf(stateNames, code);
  const tries: { name: string; ended: boolean; fits: (code: string) => boolean }[] = [];
  if (comma >= 0) {
    const filter = spaced(typed.slice(comma + 1));
    const filterCode = filter.replace(/ /g, '');
    tries.push({ name: spaced(typed.slice(0, comma)), ended: true, fits: (code) => filter === '' || code.toLowerCase() === filterCode || nameOf(code).startsWith(filter) });
  } else {
    const words = spaced(typed).split(' ');
    tries.push({ name: words.join(' '), ended: false, fits: () => true });
    for (let k = 1; k < words.length; k += 1) {
      const tail = words.slice(-k).join(' ');
      const isCode = k === 1 && codesOf(places).has(tail);
      if (!isCode && tail.length < SEARCH_STATE_FROM_LETTERS) continue;
      tries.push({ name: words.slice(0, -k).join(' '), ended: true, fits: (code) => (isCode && code.toLowerCase() === tail) || (tail.length >= SEARCH_STATE_FROM_LETTERS && nameOf(code).startsWith(tail)) });
    }
  }
  const forms = formsOf(places);
  const order = orderOf(places);
  const states = new Set(Object.values(stateNames).map((name) => spaced(name)));
  const read = (word: string): boolean => word === SEARCH_WORD_LEFT_OUT || SEARCH_KINDS_LEFT_OUT.includes(word) || SEARCH_PLACE_KINDS_LEFT_OUT.includes(word);
  for (const { name, ended, fits } of tries) {
    if (states.has(name) || name.split(' ').every(read)) continue;
    // The name without its kind word: only where that name is no name of the list as it stands ("edison township
    // tx" is not Eidson Road TX: Edison is typed right, and Texas holds none).
    const words = name.split(' ');
    const kindLast = words.length > 1 && read(words[words.length - 1]!);
    const without = kindLast ? words.slice(0, -1).join(' ') : words.length > 2 && read(words[0]!) && words[1] === KIND_OF ? words.slice(2).join(' ') : null;
    const bare = without !== null && !forms.spaced.some((form) => form.startsWith(`${without} `)) ? without : null;
    const ways = [name, otherWay(name), longWay(name), bare]
      .filter((way): way is string => way !== null)
      .map((way) => {
        const text = spaced(way);
        const letters = text.replace(/ /g, '').length;
        return { text, most: letters >= SEARCH_NEAR_TWO_FROM_LETTERS ? 2 : 1, whole: letters < SEARCH_NEAR_START_FROM_LETTERS, reads: letters >= SEARCH_NEAR_FROM_LETTERS, ended: ended || (kindLast && way === bare), after: way === bare ? 1 : 0 };
      })
      .filter((way) => way.reads);
    if (ways.length === 0) continue;
    const firsts = new Set(ways.map((way) => way.text[0]));
    const found: { i: number; wrong: number }[] = [];
    for (let i = 0; i < places.count; i += 1) {
      const form = forms.spaced[i]!;
      if (!firsts.has(form[0]) || !fits(places.state[i]!)) continue;
      let wrong = -1;
      for (const way of ways) {
        if (form[0] !== way.text[0]) continue;
        const count = wrongLetters(way.text, form, 0, 0, way.most, way.whole, way.ended, atEnd);
        // The same count of wrong letters: the name as typed before the name without its kind.
        if (count > 0 && (wrong < 0 || count * 2 + way.after < wrong)) wrong = count * 2 + way.after;
      }
      if (wrong > 0) found.push({ i, wrong });
    }
    if (found.length === 0) continue;
    found.sort((x, y) => (x.wrong !== y.wrong ? x.wrong - y.wrong : order(x.i, y.i)));
    return found.slice(0, SEARCH_ROWS).map((f) => f.i);
  }
  return [];
}
/**
 * A state typed alone. "alaska", "kentucky", "puerto rico", "district of columbia", "tx" and "d.c." are no place
 * of the list, and the screen said there is no city by that name. Where the text finds no row by any reading
 * before this one, and is a state's code, or the letters a state's name begins with (`SEARCH_STATE_FROM_LETTERS`
 * at least, as for a state typed after a name), the rows are the places of that state, the larger population
 * first. A code is read whole, its marks ignored, and goes before a name: "dc" and "d.c." are Washington DC.
 * Text with a comma is not read so. A state with no place in the list gives no row (Guam). A state's whole name
 * that finds no place by name is read so before its last word is read as a state (`wholeName`): "west virginia"
 * is Charleston WV and the next five, where it was the places of Virginia that begin with "west".
 * Only the text as it is typed is read so. A code is one word: "n y", "s d" and "w v" are not a state. A first
 * word typed as its letter and written out is not a state's name either: "n dakota" and "s carolina" find
 * nothing, as they did (tests/data-search-first-letter.test.ts holds all five).
 * MEASURED Dec 19, 2026 on the list with the app's own state names: typed alone, 17 of the 55 names and 16 of the
 * 55 codes found no row.
 */
function rowsOfStateTyped(places: Places, typed: string, stateNames: Readonly<Record<string, string>>, wholeName = false): number[] {
  if (typed.includes(',')) return [];
  const text = spaced(typed);
  const code = typed.trim().toLowerCase().replace(/[^a-z0-9 ]/g, '');
  const coded = !wholeName && codesOf(places).has(code);
  if (!coded && text.length < SEARCH_STATE_FROM_LETTERS) return [];
  const fits = (name: string): boolean => (wholeName ? name === text : name.startsWith(text));
  const named = new Set(Object.keys(stateNames).filter((one) => fits(stateNameOf(stateNames, one))).map((one) => one.toLowerCase()));
  if (!coded && named.size === 0) return [];
  const found: number[] = [];
  for (let i = 0; i < places.count; i += 1) {
    const c = places.state[i]!.toLowerCase();
    if (coded ? c === code : named.has(c)) found.push(i);
  }
  return found.sort(orderOf(places)).slice(0, SEARCH_ROWS);
}
/**
 * The rows found, then the places of the state the text names whole, in the room that is left. A state's name is
 * the beginning of other names: "georgia" found Georgiana of Alabama and nothing else, "new hampshire" a village
 * of Ohio, "louisiana" a city of Missouri (MEASURED Dec 19, 2026: 26 of the 55 names found one to five rows so).
 * The rows found stay first and in their order; the state's places follow, the larger population first, as they
 * are given where the name finds nothing (`rowsOfStateTyped`). Only a state's whole name, typed alone, is read
 * so: not its code, not its first letters, not text with a comma. Where a row found is a place of that state
 * with the state's own name, the text is that place (New York of New York) and nothing is added.
 */
function withStateOfTheName(places: Places, typed: string, stateNames: Readonly<Record<string, string>>, rows: number[]): number[] {
  if (rows.length >= SEARCH_ROWS) return rows;
  const state = rowsOfStateTyped(places, fold(typed), stateNames, true);
  if (state.length === 0) return rows;
  const code = places.state[state[0]!]!;
  const name = spaced(typed);
  const own = rows.some((i) => places.state[i] === code && spaced(places.name[i]!) === name);
  return own ? rows : joined(rows, state);
}
/**
 * The rows found, then the towns the text names with a kind, in the room that is left. The list writes one town
 * with its kind and the next without ("Canton Township" of Pennsylvania, "Canton" of Michigan, a charter township
 * of 99,793 people), so "canton township" found the first and never the second. The rows found stay first and in
 * their order, as the other spelling of `SEARCH_JOINED_WORDS` goes after the rows as typed.
 */
function withTownsOfTheName(places: Places, typed: string, stateNames: Readonly<Record<string, string>>, rows: number[]): number[] {
  return rows.length >= SEARCH_ROWS ? rows : joined(rows, rowsKindLeftOut(places, typed, stateNames, false));
}
/**
 * The kind a town's name is typed with. The list writes a town of the county subdivisions without its kind,
 * "Edison", "Natick", "Upper Darby", as its place gazetteer writes "New York" without "city"; a visitor types
 * "edison township", "upper darby twp", "natick town", "town of natick" and "township of edison". Where the text
 * finds no row by any reading before this one, and its name ends in one of these words or begins with one and "of",
 * the name without it is looked for as a whole name: a row's own closing "Township" or "Town" is left out the same
 * way, so "clinton twp" is Clinton Township, and "saginaw township" is Saginaw, the city that stands for the
 * township beside it. A township is looked for among the states whose towns the list holds, the only ones that
 * have a row for one. A town is looked for in every state: the list leaves "town" out of the name of a place
 * wherever the gazetteer of places writes it, as it leaves out "city" (pipeline/places/bake.mjs, TYPE_WORDS), so
 * "town of gilbert" is Gilbert of Arizona. MEASURED Dec 19, 2026 on the 2024 gazetteer of places: 4,326 names in
 * 30 states end in "town". A "charter" before the kind goes with it, and a first word typed as its letter is
 * written out as before ("n hempstead town"). A state after the name is read as it is for text as typed: after
 * a comma, letters that are a state's code are that state first and then the states whose name begins so ("town
 * of gilbert, ar" is Gilbert AR, then Gilbert AZ, as "gilbert, ar" is; "town of baltimore, ma" is Baltimore MD),
 * the states that begin so only where no reading before this one found rows or the code's state has none. Where
 * the word is "town", the name written as one word with it is looked for too, and the rows of both are in one
 * order, the larger population first ("allen town" is Allentown PA, then Allen TX). A list with no towns is never
 * read so. `alone` is false where a reading before this one found rows: the towns are then added after them, and
 * no name is written as one word.
 * MEASURED Dec 19, 2026 on the list: 1,015 towns; typed with "township" after its name each found no row before.
 */
// One string, split, as `SEARCH_SAME_WORDS` is: tests/values.test.ts (40) holds a quoted word in src/data to its own list.
export const SEARCH_KINDS_LEFT_OUT: readonly string[] = 'township twp town'.split(' ');
const [KIND_JOINED, KIND_OF, BEFORE_KIND] = 'town of charter'.split(' ') as [string, string, string];
/**
 * The other kinds of a place that the list leaves out of its name (pipeline/places/bake.mjs, TYPE_WORDS), with the
 * short word for a borough: "village of oak park", "hempstead village", "west chester borough" and "state college
 * boro" are Oak Park, Hempstead, West Chester and State College. Read as "town" is: where the text finds no row by
 * any reading before this one, the name without the kind is looked for as a whole name, in every state, the larger
 * population first. Never added after rows that were found: "elk grove village" is Elk Grove Village alone.
 * MEASURED Dec 19, 2026 on the 2024 gazetteer of places: 3,719 names in 19 states end in "village" and 1,218 in 4
 * states in "borough".
 */
export const SEARCH_PLACE_KINDS_LEFT_OUT: readonly string[] = 'village borough boro'.split(' ');
/** The state codes, in lower case, of the list's county subdivisions: the rows after its places. */
const townStates = new WeakMap<Places, Set<string>>();
const townStatesOf = (places: Places): Set<string> => {
  let states = townStates.get(places);
  if (!states) {
    states = new Set();
    for (let i = cityRows(places); i < places.count; i += 1) states.add(places.state[i]!.toLowerCase());
    townStates.set(places, states);
  }
  return states;
};
function rowsKindLeftOut(places: Places, typed: string, stateNames: Readonly<Record<string, string>>, alone: boolean): number[] {
  const states = townStatesOf(places);
  if (states.size === 0) return [];
  const comma = typed.indexOf(',');
  const all = spaced(comma < 0 ? typed : typed.slice(0, comma)).split(' ');
  const words = all.length > 3 && all[0] === BEFORE_KIND && all[2] === KIND_OF ? all.slice(1) : all;
  const isKind = (word: string | undefined): boolean => word !== undefined && (SEARCH_KINDS_LEFT_OUT.includes(word) || (alone && SEARCH_PLACE_KINDS_LEFT_OUT.includes(word)));
  // Each way to read the words: a name, and the state typed after it with no comma.
  const ways: { name: string; state: string }[] = [];
  let first: number[] = [];
  let kind = words[0];
  if (words.length >= 3 && isKind(words[0]) && words[1] === KIND_OF) {
    for (let k = 0; k < words.length - 2; k += 1) ways.push({ name: words.slice(2, words.length - k).join(' '), state: words.slice(words.length - k).join(' ') });
  } else {
    let at = words.length - 1;
    while (at >= 1 && !isKind(words[at])) at -= 1;
    if (at < 1) return [];
    kind = words[at];
    const from = at > 1 && words[at - 1] === BEFORE_KIND ? at - 1 : at;
    ways.push({ name: words.slice(0, from).join(' '), state: words.slice(at + 1).join(' ') });
    if (alone && words[at] === KIND_JOINED) first = rowsOfTyped(places, `${[...words.slice(0, at - 1), `${words[at - 1]}${KIND_JOINED}`, ...words.slice(at + 1)].join(' ')}${comma < 0 ? '' : typed.slice(comma)}`, stateNames);
  }
  const nameOf = (code: string): string => stateNameOf(stateNames, code);
  const filter = comma < 0 ? null : spaced(typed.slice(comma + 1));
  const forms = formsOf(places);
  const order = orderOf(places);
  // A township where the list holds towns; a town, a village and a borough in every state.
  const within = kind !== KIND_JOINED && SEARCH_KINDS_LEFT_OUT.includes(kind!) ? states : codesOf(places);
  // A town's row that the list writes with its kind, without it: the places before the towns are never cut so.
  const closing = [SEARCH_KINDS_LEFT_OUT[0]!, KIND_JOINED].map((kind) => ` ${kind} `);
  const bare = (i: number, form: string): string => {
    const kind = i < cityRows(places) ? undefined : closing.find((one) => form.endsWith(one));
    return kind === undefined ? form : form.slice(0, form.length - kind.length + 1);
  };
  for (const { name, state } of ways) {
    if (name.length < SEARCH_FROM_LETTERS || (filter !== null && state !== '')) continue;
    const typedState = filter ?? state;
    const code = typedState.replace(/ /g, '');
    const fits: ((c: string) => boolean) | null = typedState === '' ? (): boolean => true : within.has(code) ? (c: string): boolean => c === code : filter !== null || typedState.length >= SEARCH_STATE_FROM_LETTERS ? (c: string): boolean => nameOf(c).startsWith(typedState) : null;
    if (fits === null) continue;
    const other = otherWay(name);
    const wanted = new Set([`${name} `, ...(other === null ? [] : [`${spaced(other)} `])]);
    const named = (fit: (c: string) => boolean): number[] => {
      const rows: number[] = [];
      for (let i = 0; i < places.count; i += 1) {
        const c = places.state[i]!.toLowerCase();
        if (within.has(c) && fit(c) && (wanted.has(bare(i, forms.spaced[i]!)) || wanted.has(bare(i, forms.closed[i]!)))) rows.push(i);
      }
      return rows;
    };
    const coded = named(fits);
    // After a comma, letters that are a state's code begin a state's name too, as 9.2 reads them: the code's state first.
    const begun = filter !== null && within.has(code) && (alone || coded.length === 0) ? named((c) => c !== code && nameOf(c).startsWith(typedState)).sort(order) : [];
    if (coded.length > 0) return joined([...new Set([...first, ...coded])].sort(order), begun);
    if (begun.length > 0) return [...new Set([...first, ...begun])].sort(order).slice(0, SEARCH_ROWS);
  }
  return first;
}
/**
 * A name begun after its kind. "town of gilbert", "village of schaumburg" and "borough of queens" are Gilbert,
 * Schaumburg and Queens (`rowsKindLeftOut`), but only with the name typed whole. A visitor typing "town of
 * gilbert" read from "town of gi" to "town of gilbe" that there is no city by that name, and at "town of gilber"
 * saw Gilmer TX, the wrong-letter reading of a name it took for ended (MEASURED Dec 20, 2026), where one typing
 * "city of industry" saw the names that begin so at each key (`rowsOf`). Text that finds no row as typed, run
 * together or as a whole name with its kind, has no comma, and begins with a kind Search leaves out and the
 * word after it, is read as "city of" is: the rows of the name after it, as far as it is typed.
 *   - The kinds are those of `SEARCH_KINDS_LEFT_OUT` and `SEARCH_PLACE_KINDS_LEFT_OUT`; a "charter" before the
 *     kind goes with it ("charter township of cant").
 *   - A township is looked for in the states whose towns the list holds, as its whole name is.
 *   - From `SEARCH_FROM_LETTERS` letters of the name, as any name: "town of g" finds nothing.
 *   - A list with no towns is never read so, as it is not for the whole name.
 *   - Read before a letter is taken for wrong: a name that begins as typed is nearer than one a letter off.
 *     "village of oak prak" begins no name and is still Oak Park by the wrong-letter reading.
 *   - Text that found rows as typed gives the rows it gave: "village of oak" is still Village of Oak Creek.
 */
function rowsKindBefore(places: Places, typed: string): number[] {
  if (typed.includes(',')) return [];
  const all = spaced(typed).split(' ');
  const words = all.length > 3 && all[0] === BEFORE_KIND && all[2] === KIND_OF ? all.slice(1) : all;
  const kind = words[0]!;
  if (words.length < 3 || words[1] !== KIND_OF || !(SEARCH_KINDS_LEFT_OUT.includes(kind) || SEARCH_PLACE_KINDS_LEFT_OUT.includes(kind))) return [];
  const states = townStatesOf(places);
  const name = words.slice(2).join(' ');
  if (states.size === 0 || name.length < SEARCH_FROM_LETTERS) return [];
  const within = kind !== KIND_JOINED && SEARCH_KINDS_LEFT_OUT.includes(kind) ? states : null;
  return rowsEitherWay(places, `${name}${/[a-z0-9]$/.test(fold(typed)) ? '' : '.'}`, (code) => within === null || within.has(code.toLowerCase()));
}
/**
 * A first word of a name that a visitor may write as its first letter: "n las vegas", "w. palm beach",
 * "e lansing" and "s lake tahoe" are North Las Vegas, West Palm Beach, East Lansing and South Lake Tahoe. STATED
 * https://pe.usps.com/TEXT/pub28/28apb.htm (Publication 28, Appendix B): the Postal Service abbreviates North, East,
 * South and West to N, E, S and W. MEASURED Dec 19, 2026 on the list: 918 places of two words or more begin with
 * one of the four, 170 of them of 10,000 people or more. RECKONED the same day by a stand-in on the list: each of
 * the 170 typed so found no row. Read so only where the text as typed finds no row at all, so a list that had rows
 * is the list it was ("s point" is still Sewall's Point), and one way only: a typed "north" is never read as
 * the letter.
 */
// One string, split, as `SEARCH_SAME_WORDS` is: tests/values.test.ts (40) holds a quoted word in src/data to its own list.
export const SEARCH_FIRST_LETTER_WORDS: readonly string[] = 'north south east west'.split(' ');
/** The letters of the name that must follow the letter: "n y" and "s d" are no town. */
export const SEARCH_AFTER_LETTER_FROM_LETTERS = 2;
/** The typed text with its first word, one such letter, written out; null where it does not begin so. */
function firstWordWritten(typed: string): string | null {
  const found = fold(typed).match(/^([a-z])[^a-z0-9,]+([^]*)$/);
  if (!found) return null;
  const word = SEARCH_FIRST_LETTER_WORDS.find((one) => one.startsWith(found[1]!));
  const rest = found[2]!;
  const comma = rest.indexOf(',');
  const letters = spaced(comma < 0 ? rest : rest.slice(0, comma)).replace(/ /g, '').length;
  return word === undefined || letters < SEARCH_AFTER_LETTER_FROM_LETTERS ? null : `${word} ${rest}`;
}
/**
 * The typed text that begins with a word Search leaves out and "of", with the first word of the name after them,
 * one such letter, written out: "town of n hempstead", "village of n syracuse", "charter township of w
 * bloomfield" and "city of n las vegas" are read as "town of north hempstead" and the others written so are, as
 * "n hempstead" is North Hempstead. Null where the text does not begin so. Read where the text finds no row as
 * typed, as a whole name with its kind or as a name begun after its kind ("town of s point" is still Sewall's
 * Point and the others), and before a letter is taken for wrong. After a kind that is no "city" the name is
 * read whole, not begun: "town of n hemp" finds nothing.
 */
function wordAfterKindWritten(typed: string): string | null {
  const text = fold(typed);
  const head = text.match(new RegExp(`^(?:${BEFORE_KIND}[^a-z0-9,]+)?([a-z]+)[^a-z0-9,]+${KIND_OF}[^a-z0-9,]+`));
  if (!head || !wordsLeftOut().includes(head[1]!)) return null;
  const written = firstWordWritten(text.slice(head[0].length));
  return written === null ? null : `${head[0]}${written}`;
}
/**
 * Words typed with no space between them: "lasvegas", "newyork", "saltlake city" and "stlouis" are Las Vegas, New
 * York, Salt Lake City and St. Louis. The typed letters and digits, their spaces and marks taken out, are held to
 * the words of a name run together from the start of one of its words, and must run past the end of that word. So
 * a name of one word is never found this way, and neither is text that stops inside a word ("sea tac" is still not
 * SeaTac). A word of `SEARCH_SAME_WORDS` that begins the text is read both ways ("ftworth" is Fort Worth). The
 * order is 9.2's: names found from their first word, then from a later word, the larger population first. A state
 * after a comma, or as the last word or words, is read as it is for text as typed. Read so only where the text
 * finds no row by any reading before it, so a list that had rows is the list it was.
 * MEASURED Dec 19, 2026 on the list: 1,379 places of two words or more have 10,000 people or more. RECKONED the
 * same day by a stand-in on the list: typed with no space between its words, 1,304 of them found no row.
 * Known cost: the other 75 found the rows of some other name that begins so, and 51 of those lists do not hold
 * the place ("littlerock" is Littlerock CA, as it was).
 */
function rowsRunTogether(places: Places, typed: string, stateNames: Readonly<Record<string, string>>): number[] {
  const comma = typed.indexOf(',');
  const typedName = fold(comma < 0 ? typed : typed.slice(0, comma));
  const nameOf = (code: string): string => stateNameOf(stateNames, code);
  const codes = codesOf(places);
  if (comma >= 0) {
    const filter = spaced(typed.slice(comma + 1));
    const filterCode = filter.replace(/ /g, '');
    const named = (code: string): boolean => filter === '' || nameOf(code).startsWith(filter);
    if (!codes.has(filterCode)) return rowsRun(places, typedName, named);
    const coded = (code: string): boolean => code.toLowerCase() === filterCode;
    return joined(rowsRun(places, typedName, coded), rowsRun(places, typedName, (code) => !coded(code) && named(code)));
  }
  const rows = rowsRun(places, typedName, () => true);
  const words = spaced(typedName).split(' ');
  if (rows.length > 0) {
    // As for text as typed: a last word that is a state's code, after the whole words of a name in that state, is that state first.
    const last = words[words.length - 1]!;
    if (words.length < 2 || !codes.has(last)) return rows;
    return joined(rowsRun(places, `${words.slice(0, -1).join(' ')}.`, (code) => code.toLowerCase() === last), rows);
  }
  for (let k = 1; k < words.length; k += 1) {
    const state = words.slice(-k).join(' ');
    const code = state.replace(/ /g, '');
    const fits = codes.has(code) ? (c: string): boolean => c.toLowerCase() === code : state.length >= SEARCH_STATE_FROM_LETTERS ? (c: string): boolean => nameOf(c).startsWith(state) : null;
    if (fits === null) continue;
    const again = rowsRun(places, words.slice(0, -k).join(' '), fits);
    if (again.length > 0) return again;
  }
  return rows;
}
/** A name of two words or more as its words run together, and where each of its words ends in that. */
interface RunName {
  run: string;
  ends: number[];
}
const ran = new WeakMap<Places, (RunName | null)[]>();
/** Every name so; null for a name of one word, which no text can run past. */
const runNamesOf = (places: Places): (RunName | null)[] => {
  let names = ran.get(places);
  if (!names) {
    names = formsOf(places).spaced.map((name) => {
      const words = name.trim().split(' ');
      if (words.length < 2) return null;
      const ends: number[] = [];
      for (const word of words) ends.push((ends[ends.length - 1] ?? 0) + word.length);
      return { run: words.join(''), ends };
    });
    ran.set(places, names);
  }
  return names;
};
/**
 * 0 where the text runs from the start of the name's first word past its end, 1 where from the start of a later
 * word past its end, -1 where neither. `whole`: the text must stop where a word of the name ends.
 */
function runAt(name: RunName, text: string, whole: boolean): -1 | 0 | 1 {
  for (let w = 0; w < name.ends.length - 1; w += 1) {
    const from = w === 0 ? 0 : name.ends[w - 1]!;
    const to = from + text.length;
    if (to > name.ends[w]! && name.run.startsWith(text, from) && (!whole || name.ends.includes(to))) return w === 0 ? 0 : 1;
  }
  return -1;
}
/**
 * The rows for a typed name read as words run together, among the places whose state fits, in the order of 9.2.
 * Where that finds nothing and the text ends in the word of `SEARCH_WORD_LEFT_OUT`, the text before it is read so
 * as whole words ("newyorkcity" is what "new york city" is).
 */
function rowsRun(places: Places, typedName: string, stateFits: (code: string) => boolean): number[] {
  const text = spaced(typedName).replace(/ /g, '');
  if (text.length < SEARCH_FROM_LETTERS) return [];
  const texts = [text];
  for (const [a, b] of SEARCH_SAME_WORDS) {
    if (text.startsWith(a)) texts.push(`${b}${text.slice(a.length)}`);
    if (text.startsWith(b)) texts.push(`${a}${text.slice(b.length)}`);
  }
  const names = runNamesOf(places);
  const order = orderOf(places);
  const scan = (ways: string[], whole: boolean): number[] => {
    const found: { i: number; group: number }[] = [];
    for (let i = 0; i < places.count; i += 1) {
      const name = names[i];
      if (!name || !stateFits(places.state[i]!)) continue;
      let group = -1;
      for (const way of ways) {
        const at = runAt(name, way, whole);
        if (at >= 0 && (group < 0 || at < group)) group = at;
      }
      if (group >= 0) found.push({ i, group });
    }
    found.sort((x, y) => (x.group !== y.group ? x.group - y.group : order(x.i, y.i)));
    return found.slice(0, SEARCH_ROWS).map((f) => f.i);
  };
  // Text that ends in a mark ends a word, as it does for text as typed.
  const rows = scan(texts, !/[a-z0-9]$/.test(typedName));
  const left = SEARCH_WORD_LEFT_OUT.length;
  if (rows.length > 0 || !text.endsWith(SEARCH_WORD_LEFT_OUT) || text.length - left < SEARCH_FROM_LETTERS) return rows;
  return scan(texts.map((way) => way.slice(0, -left)), true);
}
/**
 * The rows for the text as it is typed: all of `searchPlaces` but its two last readings. `wholeState` says a
 * state's whole name may be read as that state: so for the text as typed, not for a first letter written out.
 */
function rowsOfTyped(places: Places, typed: string, stateNames: Readonly<Record<string, string>>, wholeState = false): number[] {
  const comma = typed.indexOf(',');
  const typedName = fold(comma < 0 ? typed : typed.slice(0, comma));
  const nameOf = (code: string): string => stateNameOf(stateNames, code);
  if (comma >= 0) {
    const filter = spaced(typed.slice(comma + 1));
    const filterCode = filter.replace(/ /g, '');
    const named = (code: string): boolean => filter === '' || nameOf(code).startsWith(filter);
    if (!codesOf(places).has(filterCode)) return withWholeNamed(places, joined(rowsOf(places, typedName, named), rowsOtherSpelling(places, typedName, named)), typedName, filter, stateNames);
    const coded = (code: string): boolean => code.toLowerCase() === filterCode;
    const either = (code: string): boolean => coded(code) || named(code);
    const found = joined(joined(rowsOf(places, typedName, coded), rowsOf(places, typedName, (code) => !coded(code) && named(code))), rowsOtherSpelling(places, typedName, either));
    return withWholeNamed(places, found, typedName, filter, stateNames);
  }
  const all = (): boolean => true;
  const rows = rowsOf(places, typedName, all);
  const words = spaced(typedName).split(' ');
  const codes = codesOf(places);
  if (rows.length > 0) {
    const last = words[words.length - 1]!;
    const whole = words.length >= 2 && codes.has(last) ? wholeNames(places, words.slice(0, -1).join(' '), last) : [];
    return joined(whole.length > 0 ? joined(whole, rows) : rows, rowsOtherSpelling(places, typedName, all));
  }
  // A state's whole name is that state, before its last word is read as one: "west virginia" is not the places
  // of Virginia that begin with "west".
  const state = wholeState ? rowsOfStateTyped(places, typedName, stateNames, true) : [];
  if (state.length > 0) return state;
  const tried: { name: string; fits: (code: string) => boolean }[] = [];
  for (let k = 1; k < words.length; k += 1) {
    const state = words.slice(-k).join(' ');
    const code = state.replace(/ /g, '');
    const fits = codes.has(code) ? (c: string): boolean => c.toLowerCase() === code : state.length >= SEARCH_STATE_FROM_LETTERS ? (c: string): boolean => nameOf(c).startsWith(state) : null;
    if (fits === null) continue;
    const name = words.slice(0, -k).join(' ');
    const again = rowsOf(places, name, fits);
    if (again.length > 0) return withWholeNamed(places, joined(again, rowsOtherSpelling(places, name, fits)), name, state, stateNames);
    tried.push({ name, fits });
  }
  // Nothing as typed, with a state or with none: the other spelling of the whole text, then of the name before a state.
  const other = rowsOtherSpelling(places, typedName, all);
  if (other.length > 0) return other;
  for (const { name, fits } of tried) {
    const more = rowsOtherSpelling(places, name, fits);
    if (more.length > 0) return more;
  }
  return [];
}
/**
 * Words a visitor may type either way. The list writes "St. Louis", "Ste. Genevieve", "Fort Worth" and "Mount
 * Vernon"; "saint louis", "ft worth" and "mt vernon" are the same places.
 */
// One string, split: a short word alone (the one for fort) is also a string of the copy file, and
// tests/values.test.ts (40) holds a quoted copy string in src/data to its own list of the data's words.
export const SEARCH_SAME_WORDS: readonly (readonly [string, string])[] = 'st saint, ste sainte, ft fort, mt mount'.split(', ').map((pair) => pair.split(' ') as [string, string]);
const OTHER_WORD = new Map<string, string>(SEARCH_SAME_WORDS.flatMap(([a, b]) => [[a, b], [b, a]] as [string, string][]));
/** The typed name with each such word written the other way; null where it holds none. A word put in last is a whole word: a mark follows it. */
function otherWay(typedName: string): string | null {
  const words = spaced(typedName).split(' ');
  if (!words.some((word) => OTHER_WORD.has(word))) return null;
  const whole = OTHER_WORD.has(words[words.length - 1]!) || !/[a-z0-9]$/.test(typedName);
  return `${words.map((word) => OTHER_WORD.get(word) ?? word).join(' ')}${whole ? '.' : ''}`;
}
/**
 * A word tried a third way. The list writes "Sault Ste. Marie" and "Ste. Genevieve", and a visitor types the word
 * he knows: "sault st marie", "sault saint marie", "st genevieve". Where the name finds nothing as typed nor the
 * other way of `SEARCH_SAME_WORDS`, each first word of a pair here is read as its second. One way only: a name the
 * list writes "St." is never looked for as "Ste.".
 * MEASURED Dec 19, 2026 on the list: three names hold "Ste." (Sault Ste. Marie MI, Ste. Genevieve MO, Ste. Marie
 * IL) and none holds "Sainte"; "sault st marie" and "st genevieve" found no row.
 */
// One string, split, as `SEARCH_SAME_WORDS` is: tests/values.test.ts (40) holds a quoted word in src/data to its own list.
export const SEARCH_ALSO_WORDS: readonly (readonly [string, string])[] = 'st ste, saint ste'.split(', ').map((pair) => pair.split(' ') as [string, string]);
const ALSO_WORD = new Map<string, string>(SEARCH_ALSO_WORDS.map(([a, b]) => [a, b] as [string, string]));
/** The typed name with each such word written the third way; null where it holds none. A word put in last is a whole word, as in `otherWay`. */
function alsoWay(typedName: string): string | null {
  const words = spaced(typedName).split(' ');
  if (!words.some((word) => ALSO_WORD.has(word))) return null;
  const whole = ALSO_WORD.has(words[words.length - 1]!) || !/[a-z0-9]$/.test(typedName);
  return `${words.map((word) => ALSO_WORD.get(word) ?? word).join(' ')}${whole ? '.' : ''}`;
}
/**
 * Words a visitor may write short, as an address does: "sterling hts", "colorado spgs", "grand jct", "st clair
 * shrs". The short word first, then the word it stands for, each pair as the Postal Service gives it (STATED:
 * Publication 28, Appendix C1, Street Suffix Abbreviations, https://pe.usps.com/text/pub28/28apc_002.htm , read
 * Dec 19, 2026). One way only: the list writes none of them short (MEASURED the same day on its 33,089 names), so
 * the long word is never tried short. Left out on purpose: IS, PR, HL and FRY, which are too near a word or the
 * start of one. Tried only where the name finds nothing as typed, nor with its words of `SEARCH_SAME_WORDS`
 * written the other way.
 */
// One string, split, as `SEARCH_SAME_WORDS` is: tests/values.test.ts (40) holds a quoted word in src/data to its own list.
export const SEARCH_SHORT_WORDS: readonly (readonly [string, string])[] =
  'hts heights, spgs springs, jct junction, bch beach, vly valley, mtn mountain, hbr harbor, fls falls, grv grove, hls hills, cyn canyon, crk creek, ctr center, lk lake, lks lakes, pt point, prt port, rdg ridge, rpds rapids, shrs shores, vlg village, frst forest, gdns gardens, lndg landing, hvn haven, plns plains, blf bluff, blfs bluffs, frks forks, sta station, xing crossing, cors corners, ests estates, mls mills, pnes pines, vw view, mdws meadows, brg bridge'
    .split(', ')
    .map((pair) => pair.split(' ') as [string, string]);
const LONG_WORD = new Map<string, string>(SEARCH_SHORT_WORDS.map(([short, long]) => [short, long] as [string, string]));
/** The typed name with each short word written out; null where it holds none. A word written out last is a whole word: a mark follows it. */
function longWay(typedName: string): string | null {
  const words = spaced(typedName).split(' ');
  if (!words.some((word) => LONG_WORD.has(word))) return null;
  const whole = LONG_WORD.has(words[words.length - 1]!) || !/[a-z0-9]$/.test(typedName);
  return `${words.map((word) => LONG_WORD.get(word) ?? word).join(' ')}${whole ? '.' : ''}`;
}
/**
 * Words the list writes joined to the next in one town and apart in another: LaGrange GA and La Grange IL, DeSoto
 * TX and De Soto MO, DeKalb IL and De Kalb TX, Du Bois NE and DuBois PA, Le Roy NY and LeRoy KS, McKinney TX. A
 * visitor may type either: the rows as typed come first, as they did, and the rows of the other spelling take the
 * room that is left.
 */
// One string, split, as `SEARCH_SAME_WORDS` is: tests/values.test.ts (40) holds a quoted word in src/data to its own list.
export const SEARCH_JOINED_WORDS: readonly string[] = 'la le de du mc'.split(' ');
/** The word after one of them is joined to it from this many letters: "la s" is not yet Las Vegas. */
export const SEARCH_JOINED_FROM_LETTERS = 2;
/** A word that begins with one of them is written apart where this many letters or more follow: "leroy" is "le roy". */
export const SEARCH_APART_FROM_LETTERS = 3;
/** The words with each such word joined to the word after it ("la grange" is "lagrange"); null where there is none. */
function joinedWay(text: string): string | null {
  const words = text.split(' ');
  const out: string[] = [];
  for (let i = 0; i < words.length; i += 1) {
    const next = words[i + 1];
    if (SEARCH_JOINED_WORDS.includes(words[i]!) && next !== undefined && next.length >= SEARCH_JOINED_FROM_LETTERS) {
      out.push(`${words[i]}${next}`);
      i += 1;
    } else out.push(words[i]!);
  }
  return out.length < words.length ? out.join(' ') : null;
}
/**
 * The words with each word that begins with one of them written apart ("lagrange" is "la grange"); null where there
 * is none. `last` says the last word was one: it is then read as a whole word ("lamar" is not La Marque).
 */
function apartWay(text: string): { text: string; last: boolean } | null {
  const words = text.split(' ');
  const out: string[] = [];
  let apart = 0;
  let last = false;
  for (let i = 0; i < words.length; i += 1) {
    const word = words[i]!;
    const head = SEARCH_JOINED_WORDS.find((one) => word.startsWith(one) && word.length - one.length >= SEARCH_APART_FROM_LETTERS);
    out.push(head === undefined ? word : `${head} ${word.slice(head.length)}`);
    if (head === undefined) continue;
    apart += 1;
    last = i === words.length - 1;
  }
  return apart > 0 ? { text: out.join(' '), last } : null;
}
/**
 * The rows for a typed name in its other spellings of `SEARCH_JOINED_WORDS`, among the places whose state fits, in
 * the order of 9.2: joined, read to its end as typed; apart, a whole word where it is the last. None where the name
 * holds no such word.
 */
function rowsOtherSpelling(places: Places, typedName: string, stateFits: (code: string) => boolean): number[] {
  const text = spaced(typedName);
  if (typedName.length < SEARCH_FROM_LETTERS || text === '') return [];
  const ends = /[a-z0-9]$/.test(typedName) ? '' : ' ';
  const joinedText = joinedWay(text);
  const apart = apartWay(text);
  const spellings = [...(joinedText === null ? [] : [`${joinedText}${ends}`]), ...(apart === null ? [] : [`${apart.text}${apart.last ? ' ' : ends}`])];
  if (spellings.length === 0) return [];
  const forms = formsOf(places);
  const found: { i: number; group: number }[] = [];
  for (let i = 0; i < places.count; i += 1) {
    let group = -1;
    for (const spelling of spellings) {
      const at = wordAt(forms.spaced[i]!, spelling);
      if (at >= 0 && (group < 0 || at < group)) group = at;
    }
    if (group >= 0 && stateFits(places.state[i]!)) found.push({ i, group });
  }
  const order = orderOf(places);
  found.sort((a, b) => (a.group !== b.group ? a.group - b.group : order(a.i, b.i)));
  return found.slice(0, SEARCH_ROWS).map((f) => f.i);
}
/**
 * A word the list leaves out of a name: it writes "New York" and "Industry", and a visitor types "new york city"
 * and "city of industry". Tried only where the name finds nothing with it.
 */
export const SEARCH_WORD_LEFT_OUT = 'city';
/**
 * The rows for a typed name among the places whose state fits. Where the name finds nothing and ends in the
 * word "city", the name before it is looked for as whole words; where it begins "city of", the name after it.
 */
function rowsOf(places: Places, typedName: string, stateFits: (code: string) => boolean): number[] {
  const rows = rowsEitherWay(places, typedName, stateFits);
  if (rows.length > 0) return rows;
  const words = spaced(typedName).split(' ');
  if (words.length >= 2 && words[words.length - 1] === SEARCH_WORD_LEFT_OUT) {
    const before = rowsEitherWay(places, `${words.slice(0, -1).join(' ')}.`, stateFits);
    if (before.length > 0) return before;
  }
  if (words.length >= 3 && words[0] === SEARCH_WORD_LEFT_OUT && words[1] === 'of') {
    return rowsEitherWay(places, `${words.slice(2).join(' ')}${/[a-z0-9]$/.test(typedName) ? '' : '.'}`, stateFits);
  }
  return rows;
}
/**
 * The rows for a typed name as it is typed, and where that finds nothing, with its words of `SEARCH_SAME_WORDS`
 * written the other way, then with its words of `SEARCH_ALSO_WORDS` written the third way; where that finds nothing either, with its words of `SEARCH_SHORT_WORDS` written out, read
 * the same two ways ("st clair shrs" is St. Clair Shores).
 */
function rowsEitherWay(places: Places, typedName: string, stateFits: (code: string) => boolean): number[] {
  const rows = rowsBothWays(places, typedName, stateFits);
  if (rows.length > 0) return rows;
  const long = longWay(typedName);
  return long === null ? rows : rowsBothWays(places, long, stateFits);
}
function rowsBothWays(places: Places, typedName: string, stateFits: (code: string) => boolean): number[] {
  const rows = rowsAsTyped(places, typedName, stateFits);
  if (rows.length > 0) return rows;
  const other = otherWay(typedName);
  const more = other === null ? rows : rowsAsTyped(places, other, stateFits);
  if (more.length > 0) return more;
  const also = alsoWay(typedName);
  return also === null ? more : rowsAsTyped(places, also, stateFits);
}
function rowsAsTyped(places: Places, typedName: string, stateFits: (code: string) => boolean): number[] {
  const text = spaced(typedName);
  if (typedName.length < SEARCH_FROM_LETTERS || text === '') return [];
  // Text that ends in a mark ends a word: "st." is "St. Louis" and "St. Paul", never "Stockton". A space typed
  // last ends nothing: a phone's keyboard adds one of its own.
  const ends = /[a-z0-9]$/.test(typedName) ? '' : ' ';
  const textSpaced = `${text}${ends}`;
  const textClosed = `${closed(typedName)}${ends}`;
  const forms = formsOf(places);
  const found: { i: number; group: number }[] = [];
  for (let i = 0; i < places.count; i += 1) {
    const first = wordAt(forms.spaced[i]!, textSpaced);
    const second = first === 0 || (forms.closed[i] === forms.spaced[i] && textClosed === textSpaced) ? -1 : wordAt(forms.closed[i]!, textClosed);
    const group = first < 0 ? second : second < 0 ? first : Math.min(first, second);
    if (group < 0 || !stateFits(places.state[i]!)) continue;
    found.push({ i, group });
  }
  const order = orderOf(places);
  found.sort((a, b) => (a.group !== b.group ? a.group - b.group : order(a.i, b.i)));
  return found.slice(0, SEARCH_ROWS).map((f) => f.i);
}
