// Search: a state begun after a comma, where its first letters are another state's code, after a name typed with
// a town kind (kit/spec/DATA.md 9.2).
//
// SEEN Dec 20, 2026: "baltimore, ma" finds Baltimore MD, the state begun ("ma" is Maryland on the way), and
// "town of baltimore, ma" found no row: the screen said there is no city by that name. The two letters are the
// code of Massachusetts, which holds no Baltimore, and the reading of a name typed with its kind stopped there.
// So "town of new york, ne", "village of baltimore, ma", "baltimore borough, ma", and the same texts with no comma.
//   1. after a whole name typed with a town kind (before it with "of", or after it), letters after a comma that
//      are a state's code, where that state holds no place of the name, begin a state's name, as they do after a
//      name typed with no kind;
//   2. the same text with no comma is read so too;
//   3. where the code's state holds the name, that place is shown first, as it was;
//   4. the name is whole and no letter is guessed: a name that is no place's finds nothing;
//   5. letters that are no state's code, and three letters or more, are read as they were.
// Not read here, and not held to anything: whether, with the code's state holding the name, the states that
// begin so follow it ("gilbert, ar" shows Gilbert AR and then Gilbert AZ; "town of gilbert, ar" shows Gilbert AR).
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
/** The first two letters of the name of a place's state, where they are another state's code. */
const keyOf = (i: number): string | null => {
  const two = plain(STATE_NAMES[placeAt(LIST, i).state] ?? '').slice(0, 2);
  return CODES.has(two) && two !== placeAt(LIST, i).state.toLowerCase() ? two : null;
};
/** The places whose state begins with another state's code, the largest first. */
const KEYED = Array.from({ length: LIST.count }, (_, i) => i)
  .sort(byPeople)
  .filter((i) => i < FROM && keyOf(i) !== null);
/** Each text with its place's key after it: those with no row, those that hold the place, those that show it first. */
const typedWithKey = (texts: [number, string][], between: string): { none: string[]; withThePlace: number; first: number } => {
  let withThePlace = 0;
  let first = 0;
  const none: string[] = [];
  for (const [i, text] of texts) {
    const typed = `${text}${between}${keyOf(i)}`;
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

describe('Search: a state begun with another state\'s code, after a name typed with a town kind (9.2)', () => {
  // Each found no row on commit 75.
  it.each([
    ['town of baltimore, ma', ['Baltimore MD']],
    ['baltimore town, ma', ['Baltimore MD']],
    ['village of baltimore, ma', ['Baltimore MD']],
    ['baltimore borough, ma', ['Baltimore MD']],
    ['town of new york, ne', ['New York NY']],
    ['town of portland, ma', ['Portland ME']],
    ['town of phoenix, ar', ['Phoenix AZ']],
    ['town of hartford, co', ['Hartford CT']],
    ['town of minneapolis, mi', ['Minneapolis MN']],
    ['town of reno, ne', ['Reno NV']],
    ['town of albuquerque, ne', ['Albuquerque NM']],
    ['town of north hempstead, ne', ['North Hempstead NY']],
    ['north hempstead town, ne', ['North Hempstead NY']],
  ])('"%s" is the place in the state begun', (typed, wanted) => {
    expect(rows(typed)).toEqual(wanted);
  });

  it.each([
    ['town of las vegas, ne', ['Las Vegas NV', 'Las Vegas NM']],
    ['las vegas town, ne', ['Las Vegas NV', 'Las Vegas NM']],
    ['town of manchester, ne', ['Manchester NH', 'Manchester NJ', 'Manchester NY']],
    ['town of newark, ne', ['Newark NJ', 'Newark NY']],
  ])('"%s" is each place of the name in the states that begin so, the larger first', (typed, wanted) => {
    expect(rows(typed)).toEqual(wanted);
  });

  // The same with no comma: each found no row on commit 75.
  it.each([
    ['town of baltimore ma', ['Baltimore MD']],
    ['baltimore town ma', ['Baltimore MD']],
    ['borough of baltimore ma', ['Baltimore MD']],
    ['baltimore boro ma', ['Baltimore MD']],
    ['new york town ne', ['New York NY']],
    ['town of phoenix ar', ['Phoenix AZ']],
    ['town of kansas city mi', ['Kansas City MO']],
    ['town of minneapolis mi', ['Minneapolis MN']],
    ['town of reno ne', ['Reno NV']],
    ['town of las vegas ne', ['Las Vegas NV', 'Las Vegas NM']],
    ['north hempstead town ne', ['North Hempstead NY']],
    ['town of hempstead ne', ['Hempstead NY']],
    ['the town of baltimore ma', ['Baltimore MD']],
  ])('"%s", with no comma, is read so too', (typed, wanted) => {
    expect(rows(typed)).toEqual(wanted);
  });

  // Each showed a place of another name on commit 75, a letter taken for wrong.
  it.each([
    ['town of hartford co', ['Hartford CT'], 'Hartford (Croton) OH'],
    ['town of stamford co', ['Stamford CT'], 'Stafford Courthouse VA'],
    ['village of bristol co', ['Bristol CT'], 'Bristow Cove AL'],
  ])('"%s" is %j, and no longer a place of another name', (typed, wanted, guess) => {
    expect(rows(typed)).toEqual(wanted);
    expect(rows(typed)).not.toContain(guess);
  });

  it.each([
    ['Town of Baltimore, Ma'],
    ['TOWN OF BALTIMORE, MA'],
    ['town of baltimore,ma'],
    ['town of baltimore , ma'],
    ['town of baltimore, ma '],
    ['the town of baltimore, ma'],
  ])('"%s" is Baltimore MD, in any case and spacing', (typed) => {
    expect(rows(typed)).toEqual(['Baltimore MD']);
  });

  it.each([
    ['town of clinton, ma', 'Clinton MA'],
    ['town of franklin, ne', 'Franklin NE'],
    ['town of henderson, ne', 'Henderson NE'],
    ['henderson town ne', 'Henderson NE'],
    ['town of gilbert, ar', 'Gilbert AR'],
    ['town of jackson, mi', 'Jackson MI'],
    ['town of st louis, mi', 'St. Louis MI'],
    ['village of utica, ne', 'Utica NE'],
    ['concord borough, ne', 'Concord NE'],
    ['town of natick, ma', 'Natick MA'],
  ])('"%s" shows %s first: the code\'s state holds the name', (typed, wanted) => {
    expect(rows(typed)[0]).toBe(wanted);
  });

  it.each([
    ['town of baltimore, md', ['Baltimore MD']],
    ['town of baltimore, mar', ['Baltimore MD']],
    ['town of las vegas, nev', ['Las Vegas NV']],
    ['town of las vegas, new', ['Las Vegas NM']],
    ['town of memphis, te', ['Memphis TN', 'Memphis TX']],
    ['town of charlotte, no', ['Charlotte NC']],
    ['edison township, ne', ['Edison NJ']],
    ['township of edison ne', ['Edison NJ']],
    ['charter township of canton, ma', ['Canton MA']],
    ['town of natick, m', ['Natick MA']],
  ])('"%s" gives the rows it gave', (typed, wanted) => {
    expect(rows(typed)).toEqual(wanted);
  });

  it.each([['town of natick, ne'], ['town of natick, mi'], ['town of zzzz, ma'], ['town of baltimore, mas'], ['town of baltimore, me'], ['town of baltimore, m a']])(
    '"%s" finds nothing: no state that begins so holds the name',
    (typed) => {
      expect(rows(typed)).toEqual([]);
    },
  );

  it('the rows are those of the same text with a letter more of the state, where one state begins so', () => {
    expect(rows('town of baltimore, ma')).toEqual(rows('town of baltimore, mar'));
    expect(rows('town of phoenix, ar')).toEqual(rows('town of phoenix, ari'));
    expect(rows('town of hartford, co')).toEqual(rows('town of hartford, con'));
    expect(rows('rochester town, ne')).toEqual(rows('rochester town, new'));
    expect(rows('elizabeth town, ne')).toEqual(rows('elizabeth town, new'));
  });

  it('the first row is the first row of the name typed with no kind', () => {
    for (const [kind, bare] of [
      ['town of baltimore, ma', 'baltimore, ma'],
      ['town of new york, ne', 'new york, ne'],
      ['town of portland, ma', 'portland, ma'],
      ['town of las vegas, ne', 'las vegas, ne'],
      ['town of phoenix, ar', 'phoenix, ar'],
      ['town of manchester, ne', 'manchester, ne'],
      ['town of newark, ne', 'newark, ne'],
    ] as const) expect(rows(kind)[0], kind).toBe(rows(bare)[0]);
  });

  it('the 100 largest places of such states, typed after "town of": none finds no row, with a comma and with none', () => {
    // On commit 75: 74 found no row with a comma and 72 with none; 12 held the place, each way.
    const texts = KEYED.slice(0, 100).map((i): [number, string] => [i, `town of ${plain(placeAt(LIST, i).name)}`]);
    expect(texts.length).toBe(100);
    for (const between of [', ', ' ']) {
      const got = typedWithKey(texts, between);
      expect(got.none, between).toEqual([]);
      expect(got.withThePlace, between).toBeGreaterThanOrEqual(86);
      expect(got.first, between).toBeGreaterThanOrEqual(86);
    }
  });

  it('the same 100, typed before "town": none finds no row, with a comma and with none', () => {
    // On commit 75: 72 found no row with a comma and 73 with none.
    const texts = KEYED.slice(0, 100).map((i): [number, string] => [i, `${plain(placeAt(LIST, i).name)} town`]);
    for (const between of [', ', ' ']) {
      const got = typedWithKey(texts, between);
      expect(got.none, between).toEqual([]);
      expect(got.withThePlace, between).toBeGreaterThanOrEqual(85);
    }
  });

  it('the next 50 after "village of" and 50 more before "borough": none finds no row', () => {
    // On commit 75: 45 and 44 of the village texts found no row, and 39 and 39 of the borough texts.
    const village = KEYED.slice(100, 150).map((i): [number, string] => [i, `village of ${plain(placeAt(LIST, i).name)}`]);
    const borough = KEYED.slice(150, 200).map((i): [number, string] => [i, `${plain(placeAt(LIST, i).name)} borough`]);
    expect(village.length + borough.length).toBe(100);
    for (const between of [', ', ' ']) {
      const v = typedWithKey(village, between);
      const b = typedWithKey(borough, between);
      expect(v.none, between).toEqual([]);
      expect(b.none, between).toEqual([]);
      expect(v.withThePlace, between).toBeGreaterThanOrEqual(48);
      expect(b.withThePlace, between).toBeGreaterThanOrEqual(47);
    }
  });

  it('no such text reads the table of state names more than four times over', () => {
    const most = 4 * Object.keys(STATE_NAMES).length;
    for (const typed of ['town of baltimore, ma', 'town of baltimore ma', 'baltimore town, ma', 'baltimore town ma', 'village of baltimore, ma', 'town of natick, ne', 'town of zzzz, ma', 'town of natick, ma']) expect(readsOf(typed), typed).toBeLessThanOrEqual(most);
  });
});
