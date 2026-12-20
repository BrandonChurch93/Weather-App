// Search: after a name typed with a town kind and a comma, a state's code is that state first and then the states
// whose name begins so (kit/spec/DATA.md 9.2).
//
// SEEN Dec 20, 2026: "gilbert, ar" shows Gilbert AR and then Gilbert AZ, Arizona on the way, and "town of gilbert,
// ar" showed Gilbert AR alone. A visitor typing "town of gilbert, arizona" saw Gilbert AZ at "a", lost it at "ar"
// and had it back at "ari". So "town of jackson, mi" on the way to Mississippi, "town of billings, mo" to
// Montana, "village of utica, ne" to New York.
//   1. after a whole name typed with a town kind and a comma, letters that are a state's code show the places of
//      the name in that state first, then those in the states whose name begins so, the larger first, as the
//      name typed with no kind does;
//   2. only where the text found no row by a reading before this one: the towns added after rows that were
//      found are the towns they were (tests/data-search-town-kind-after-rows.test.ts holds "Clinton Township,
//      MI");
//   3. with no comma the letters are the code alone, as they are with no kind ("town of gilbert ar");
//   4. the first row is the row it was, and no row is lost.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { cityRows, parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const found = (typed: string): number[] => searchPlaces(LIST, typed, STATE_NAMES);
const label = (i: number): string => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`;
const rows = (typed: string): string[] => found(typed).map(label);
const byPeople = (a: number, b: number): number => (LIST.population[b] ?? 0) - (LIST.population[a] ?? 0);
const FROM = cityRows(LIST);
/** A name as a visitor types it: no accent, small letters, a space for each mark. */
const plain = (name: string): string =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const CODES = new Set(Object.keys(STATE_NAMES).map((code) => code.toLowerCase()));
const codeOf = (i: number): string => placeAt(LIST, i).state.toLowerCase();
/** The first two letters of the name of a place's state, where they are another state's code. */
const keyOf = (i: number): string | null => {
  const two = plain(STATE_NAMES[placeAt(LIST, i).state] ?? '').slice(0, 2);
  return CODES.has(two) && two !== codeOf(i) ? two : null;
};
/** The codes that begin the name of another state: "ma" begins Maine and Maryland. */
const BEGINS = new Set([...CODES].filter((code) => Object.keys(STATE_NAMES).some((other) => other.toLowerCase() !== code && plain(STATE_NAMES[other] ?? '').startsWith(code))));
/** The places, the largest first. */
const CITIES = Array.from({ length: LIST.count }, (_, i) => i)
  .sort(byPeople)
  .filter((i) => i < FROM);
/** The places whose state begins with another state's code. */
const KEYED = CITIES.filter((i) => keyOf(i) !== null);
/** The places of the states whose code begins another state's name. */
const OWN = CITIES.filter((i) => BEGINS.has(codeOf(i)));
/** Each text with a key after a comma: those with no row, those that hold the place, those that show it first. */
const typedWith = (texts: [number, string][], key: (i: number) => string | null): { none: string[]; withThePlace: number; first: number } => {
  let withThePlace = 0;
  let first = 0;
  const none: string[] = [];
  for (const [i, text] of texts) {
    const typed = `${text}, ${key(i)}`;
    const got = found(typed);
    if (got.length === 0) none.push(typed);
    else if (got.includes(i)) withThePlace += 1;
    if (got[0] === i) first += 1;
  }
  return { none, withThePlace, first };
};
/** How many times a search reads the table of state names. */
const readsOf = (typed: string): number => {
  let reads = 0;
  const table = new Proxy(STATE_NAMES, {
    get(target, key, receiver): unknown {
      if (typeof key === 'string') reads += 1;
      return Reflect.get(target, key, receiver) as unknown;
    },
  });
  searchPlaces(LIST, typed, table);
  return reads;
};

describe('Search: a code after a town kind and a comma is its state first, then the states that begin so (9.2)', () => {
  // Each showed its first row alone on commit 76.
  it.each([
    ['town of gilbert, ar', ['Gilbert AR', 'Gilbert AZ']],
    ['gilbert town, ar', ['Gilbert AR', 'Gilbert AZ']],
    ['town of henderson, ne', ['Henderson NE', 'Henderson NV', 'Henderson NY']],
    ['town of jackson, mi', ['Jackson MI', 'Jackson MS', 'Jackson MO', 'Jackson MN']],
    ['town of st louis, mi', ['St. Louis MI', 'St. Louis MO']],
    ['town of billings, mo', ['Billings MO', 'Billings MT']],
    ['town of clinton, ma', ['Clinton MA', 'Clinton MD', 'Clinton ME']],
    ['town of lincoln, ne', ['Lincoln NE', 'Lincoln NH']],
    ['town of auburn, ma', ['Auburn MA', 'Auburn ME']],
    ['village of utica, ne', ['Utica NE', 'Utica NY']],
    ['concord borough, ne', ['Concord NE', 'Concord NH', 'Concord NY']],
    ['canton township, mi', ['Canton MI', 'Canton MN']],
    ['plymouth township, mi', ['Plymouth MI', 'Plymouth MN']],
  ])('"%s" is %j', (typed, wanted) => {
    expect(rows(typed)).toEqual(wanted);
  });

  it.each([
    ['town of gilbert, ', 'arizona', 'Gilbert AZ'],
    ['gilbert town, ', 'arizona', 'Gilbert AZ'],
    ['town of jackson, ', 'mississippi', 'Jackson MS'],
    ['town of billings, ', 'montana', 'Billings MT'],
    ['town of st louis, ', 'missouri', 'St. Louis MO'],
    ['town of henderson, ', 'nevada', 'Henderson NV'],
    ['town of columbia, ', 'missouri', 'Columbia MO'],
    ['town of rochester, ', 'minnesota', 'Rochester MN'],
    ['village of utica, ', 'new york', 'Utica NY'],
    ['concord borough, ', 'new hampshire', 'Concord NH'],
  ])('"%s%s" typed through holds %s at every key of the state', (head, state, place) => {
    const missed: string[] = [];
    for (let k = 1; k <= state.length; k += 1) {
      if (state[k - 1] === ' ') continue;
      const typed = `${head}${state.slice(0, k)}`;
      if (!rows(typed).includes(place)) missed.push(typed);
    }
    expect(missed).toEqual([]);
  });

  it('the rows are those of the name typed with no kind, where it shows whole names alone', () => {
    for (const [kind, bare] of [
      ['town of gilbert, ar', 'gilbert, ar'],
      ['town of henderson, ne', 'henderson, ne'],
      ['town of billings, mo', 'billings, mo'],
      ['town of clinton, ma', 'clinton, ma'],
      ['town of auburn, ma', 'auburn, ma'],
      ['village of utica, ne', 'utica, ne'],
    ] as const) expect(rows(kind), kind).toEqual(rows(bare));
  });

  it('with no comma the letters are the code alone, as they are with no kind', () => {
    for (const [kind, bare] of [
      ['town of gilbert ar', 'gilbert ar'],
      ['town of jackson mi', 'jackson mi'],
      ['henderson town ne', 'henderson ne'],
    ] as const) {
      expect(rows(kind), kind).toEqual(rows(bare));
      expect(rows(kind).length, kind).toBe(1);
    }
  });

  it.each([
    ['town of gilbert, ari', ['Gilbert AZ']],
    ['town of natick, ma', ['Natick MA']],
    ['town of boston, ma', ['Boston MA']],
    ['town of omaha, ne', ['Omaha NE']],
    ['town of denver, co', ['Denver CO']],
    ['town of baltimore, ma', ['Baltimore MD']],
    ['town of las vegas, ne', ['Las Vegas NV', 'Las Vegas NM']],
    ['elizabeth town, ne', ['Elizabeth NJ', 'Elizabethtown NY']],
    ['allen town, pa', ['Allentown PA', 'Allen PA']],
  ])('"%s" gives the rows it gave', (typed, wanted) => {
    expect(rows(typed)).toEqual(wanted);
  });

  it('the 100 largest places of the states that begin with another state\'s code, after "town of": each holds the place', () => {
    // On commit 76: 86 held the place; the other 14 showed the place of the code's state alone.
    const got = typedWith(
      KEYED.slice(0, 100).map((i): [number, string] => [i, `town of ${plain(placeAt(LIST, i).name)}`]),
      keyOf,
    );
    expect(got.none).toEqual([]);
    expect(got.withThePlace).toBe(100);
    expect(got.first).toBeGreaterThanOrEqual(86);
  });

  it('the next 50 after "village of" and 50 more before "borough": each holds the place', () => {
    // On commit 76: 48 and 47.
    const village = typedWith(
      KEYED.slice(100, 150).map((i): [number, string] => [i, `village of ${plain(placeAt(LIST, i).name)}`]),
      keyOf,
    );
    const borough = typedWith(
      KEYED.slice(150, 200).map((i): [number, string] => [i, `${plain(placeAt(LIST, i).name)} borough`]),
      keyOf,
    );
    expect(village.withThePlace).toBe(50);
    expect(borough.withThePlace).toBe(50);
  });

  it('the 100 largest places of the states whose code begins another state, typed with their own code: each is first', () => {
    const got = typedWith(
      OWN.slice(0, 100).map((i): [number, string] => [i, `town of ${plain(placeAt(LIST, i).name)}`]),
      codeOf,
    );
    expect(got.none).toEqual([]);
    expect(got.first).toBe(100);
  });

  it('no such text reads the table of state names more than four times over', () => {
    const most = 4 * Object.keys(STATE_NAMES).length;
    for (const typed of ['town of gilbert, ar', 'town of clinton, ma', 'clinton town, ma', 'town of henderson, ne', 'town of natick, ma', 'canton charter township, mi']) expect(readsOf(typed), typed).toBeLessThanOrEqual(most);
  });
});
