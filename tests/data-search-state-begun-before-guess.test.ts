// Search: a state begun after a whole name is read before a letter is taken for wrong (kit/spec/DATA.md 9.2).
//
// SEEN Dec 20, 2026: "garland t" finds Garland TX and "garland tex" finds it, and the key between, "garland te",
// showed Grand Terrace CA alone. The wrong-letter reading ran first and took two letters of the text for wrong.
// So "stamford c" (Stafford Courthouse VA), "hartford co" (Hartford (Croton) OH), "brockton m", "clifton ne" and
// "broomfield c". MEASURED on commit 74: of 858 keys of a state typed after the 600 largest names, 7 showed such
// a guess and not the place.
//   1. where the text is the whole name of a place with a state begun after it, no letter is taken for wrong:
//      the rows are that place in the states that begin so;
//   2. so with the kind typed ("city of garland te"), and with "the" before the name ("the garland te"), which
//      is read without that word here as it is by the readings before;
//   3. a name typed wrong is found as it was where the text does not read so ("garland ter", "bostom ma");
//   4. no letter is guessed beside a state begun: "garlnd te" and "bostom m" find nothing, as they did;
//   5. text that found rows with no letter guessed gives the rows it gave.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { cityRows, parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
/** The list without its towns. */
const ALONE = parsePlaces(JSON.parse(TEXT) as unknown);
const found = (typed: string): number[] => searchPlaces(LIST, typed, STATE_NAMES);
const label = (i: number): string => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`;
const rows = (typed: string): string[] => found(typed).map(label);
const rowsAlone = (typed: string): string[] => searchPlaces(ALONE, typed, STATE_NAMES).map((i) => `${placeAt(ALONE, i).name} ${placeAt(ALONE, i).state}`);
const byPeople = (a: number, b: number): number => (LIST.population[b] ?? 0) - (LIST.population[a] ?? 0);
const FROM = cityRows(LIST);
/** The places, the largest first. */
const CITIES = Array.from({ length: LIST.count }, (_, i) => i)
  .sort(byPeople)
  .filter((i) => i < FROM);
/** A name as a visitor types it: no accent, small letters, a space for each mark. */
const plain = (name: string): string =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
/**
 * The keys on the way to a place's state, typed after its name: the first letter of its code, and the first
 * letter and the first two of its state's name. Not its own code: that is the state typed whole.
 */
const begunOf = (i: number): string[] => {
  const code = placeAt(LIST, i).state.toLowerCase();
  const state = plain(STATE_NAMES[placeAt(LIST, i).state] ?? '');
  return [...new Set([code.slice(0, 1), state.slice(0, 1), state.slice(0, 2)])].filter((begun) => /^[a-z]+$/.test(begun) && begun !== code);
};
/** Each text with each key of its place's state after it: the keys, those with no row, those that hold the place. */
const typedWithState = (texts: [number, string][]): { keys: number; none: string[]; withThePlace: number; first: number } => {
  let keys = 0;
  let withThePlace = 0;
  let first = 0;
  const none: string[] = [];
  for (const [i, text] of texts) {
    for (const begun of begunOf(i)) {
      const typed = `${text} ${begun}`;
      keys += 1;
      const got = found(typed);
      if (got.length === 0) none.push(typed);
      else if (got.includes(i)) withThePlace += 1;
      if (got[0] === i) first += 1;
    }
  }
  return { keys, none, withThePlace, first };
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

describe('Search: a state begun after a whole name is read before a letter is taken for wrong (9.2)', () => {
  // Each showed the guess on commit 74, and not the place.
  it.each([
    ['garland te', ['Garland TX', 'Garland TN'], 'Grand Terrace CA'],
    ['stamford c', ['Stamford CT'], 'Stafford Courthouse VA'],
    ['stamford co', ['Stamford CT'], 'Stafford Courthouse VA'],
    ['hartford co', ['Hartford CT'], 'Hartford (Croton) OH'],
    ['brockton m', ['Brockton MA', 'Brockton MT'], 'Bruceton Mills WV'],
    ['clifton ne', ['Clifton NJ'], 'Clinton NE'],
    ['broomfield c', ['Broomfield CO'], 'Brookfield Center OH'],
  ])('"%s" is the name typed, in the states that begin so', (typed, want, guess) => {
    expect(rows(typed)).toEqual(want);
    expect(rows(typed)).not.toContain(guess);
  });

  it.each([
    ['city of garland te', ['Garland TX', 'Garland TN']],
    ['town of garland te', ['Garland TX', 'Garland TN']],
    ['borough of garland te', ['Garland TX', 'Garland TN']],
    ['the garland te', ['Garland TX', 'Garland TN']],
    ['the hartford co', ['Hartford CT']],
    ['the stamford c', ['Stamford CT']],
  ])('"%s", typed with a kind or with "the", reads the same', (typed, want) => {
    expect(rows(typed)).toEqual(want);
  });

  it.each(['Garland Te', 'GARLAND TE', 'garland  te', 'garland te ', ' garland te', 'garland te.'])('"%s" reads as "garland te" does', (typed) => {
    expect(rows(typed)).toEqual(['Garland TX', 'Garland TN']);
  });

  // Each found no row on commit 74: the state begun was read after the text as typed alone.
  it.each([
    ['the boise i', ['Boise ID']],
    ['the bronx n', ['Bronx NY']],
    ['the bronx ne', ['Bronx NY']],
    ['the garland t', ['Garland TX', 'Garland TN']],
    ['the city of boise i', ['Boise ID']],
    ['the town of natick m', ['Natick MA']],
  ])('"%s" is read without its first word', (typed, want) => {
    expect(rows(typed)).toEqual(want);
  });

  it.each([
    ['garland texas', 'garland', 'Garland TX'],
    ['city of garland texas', 'city of garland', 'Garland TX'],
    ['dallas texas', 'dallas', 'Dallas TX'],
    ['memphis tennessee', 'memphis', 'Memphis TN'],
    ['boise idaho', 'boise', 'Boise ID'],
    ['miami florida', 'miami', 'Miami FL'],
    ['los angeles california', 'los angeles', 'Los Angeles CA'],
  ])('"%s", typed key by key from the name on, shows the place first at every key', (text, from, want) => {
    const notFirst: string[] = [];
    for (let length = from.length; length <= text.length; length += 1) {
      const typed = text.slice(0, length);
      if (!typed.endsWith(' ') && rows(typed)[0] !== want) notFirst.push(typed);
    }
    expect(notFirst).toEqual([]);
  });

  it('the 600 largest places, each key of the state after the name: none finds no row, and 815 of 858 hold the place', () => {
    // On commit 74: 808 held the place, 803 showed it first.
    const got = typedWithState(CITIES.slice(0, 600).map((i): [number, string] => [i, plain(placeAt(LIST, i).name)]));
    expect(got.keys).toBe(858);
    expect(got.none).toEqual([]);
    expect(got.withThePlace).toBeGreaterThanOrEqual(815);
    expect(got.first).toBeGreaterThanOrEqual(810);
  });

  it('the 120 largest, typed after "city of": none finds no row, and 176 of 185 hold the place', () => {
    // On commit 74: 175.
    const got = typedWithState(CITIES.slice(0, 120).map((i): [number, string] => [i, `city of ${plain(placeAt(LIST, i).name)}`]));
    expect(got.keys).toBe(185);
    expect(got.none).toEqual([]);
    expect(got.withThePlace).toBeGreaterThanOrEqual(176);
  });

  it('the 200 largest, typed after "the": no key of the state finds no row, and 289 of 303 hold the place', () => {
    // On commit 74: 288 keys found no row, and none held the place.
    const got = typedWithState(CITIES.slice(0, 200).map((i): [number, string] => [i, `the ${plain(placeAt(LIST, i).name)}`]));
    expect(got.keys).toBe(303);
    expect(got.none).toEqual([]);
    expect(got.withThePlace).toBeGreaterThanOrEqual(289);
  });

  it.each([
    ['garland ter', 'Grand Terrace CA'],
    ['grnd terrace', 'Grand Terrace CA'],
    ['garnd terrace', 'Grand Terrace CA'],
    ['grand terace', 'Grand Terrace CA'],
    ['hartford cr', 'Hartford (Croton) OH'],
    ['bostom ma', 'Boston MA'],
    ['seatle wa', 'Seattle WA'],
    ['seatle', 'Seattle WA'],
    ['bostom', 'Boston MA'],
    ['santa fee', 'Santa Fe NM'],
    ['stafford c', 'Stafford Courthouse VA'],
    ['clinton ne', 'Clinton NE'],
  ])('"%s" does not read so, and is found as it was: %s first', (typed, first) => {
    expect(rows(typed)[0]).toBe(first);
  });

  it.each(['garlnd te', 'bostom m', 'seatle w', 'sea t', 'boise x', 'the boise x', 'the garlnd te'])('"%s" finds nothing: no letter is guessed beside a state begun', (typed) => {
    expect(rows(typed)).toEqual([]);
  });

  it.each([
    ['garland t', ['Garland TX', 'Garland TN']],
    ['garland tex', ['Garland TX']],
    ['garland tx', ['Garland TX']],
    ['garland, te', ['Garland TX', 'Garland TN']],
    ['garland city te', ['Garland TX', 'Garland TN']],
    ['boise i', ['Boise ID']],
    ['portland ma', ['Portland ME']],
    ['new york ne', ['New York NY']],
    ['dallas te', ['Dallas TX']],
    ['stamford con', ['Stamford CT']],
    ['the dalles o', ['The Dalles OR']],
    ['the colony t', ['The Colony TX']],
    ['the bronx', ['Bronx NY', 'Bronxville NY']],
  ])('"%s" gives the rows it gave', (typed, want) => {
    expect(rows(typed)).toEqual(want);
  });

  it('a list with no towns reads the same', () => {
    expect(rowsAlone('garland te')).toEqual(['Garland TX', 'Garland TN']);
    expect(rowsAlone('city of garland te')).toEqual(['Garland TX', 'Garland TN']);
    expect(rowsAlone('hartford co')).toEqual(['Hartford CT']);
    expect(rowsAlone('the boise i')).toEqual(['Boise ID']);
  });

  it('the same text asked again, between other texts, gives the same rows', () => {
    const before = rows('garland te');
    rows('boise i');
    rows('the bronx n');
    rows('garland t');
    expect(rows('garland te')).toEqual(before);
    expect(rows('boise i')).toEqual(['Boise ID']);
    expect(rowsAlone('garland te')).toEqual(before);
  });

  it('no such text reads the table of state names more than four times over', () => {
    const most = 4 * Object.keys(STATE_NAMES).length;
    for (const typed of ['garland te', 'city of garland te', 'borough of garland te', 'hartford co', 'the garland te', 'the boise i', 'the town of natick m', 'garlnd te', 'bostom m', 'boise x']) expect(readsOf(typed), typed).toBeLessThanOrEqual(most);
  });
});
