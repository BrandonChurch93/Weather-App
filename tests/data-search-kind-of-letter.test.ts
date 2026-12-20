// Search: after a kind and "of", the first word of a name typed as its letter is written out (kit/spec/DATA.md 9.2).
//
// SEEN Dec 20, 2026: "n hempstead" finds North Hempstead NY, the letter written out, and "town of north
// hempstead" finds it, the kind left out. "town of n hempstead" found no row, and the screen said there is no
// city by that name. So "village of n syracuse", "township of w orange", "charter township of w bloomfield",
// "borough of s plainfield" and "city of n las vegas".
//   1. text that begins with a word Search leaves out and "of", then one letter of north, south, east or west
//      and two letters or more of a name, is read as the same text with the word written out;
//   2. only where the text finds no row as typed, as a whole name with its kind, or as a name begun after its
//      kind: "town of s point" is still Sewall's Point and the others;
//   3. before a letter is taken for wrong, and no letter is taken for wrong in the text written out;
//   4. one way only: a typed "north" is never read as the letter;
//   5. after "city of" the name may be begun, as it may with the word written out ("city of n las" is North Las
//      Vegas); after a town's kind the name is read whole.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SEARCH_FIRST_LETTER_WORDS, cityRows, parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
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
/** A name of two words or more that begins with north, south, east or west, with that word as its letter; null where it is not so. */
const lettered = (name: string): string | null => {
  const words = name.split(' ');
  const first = words[0] ?? '';
  return words.length >= 2 && SEARCH_FIRST_LETTER_WORDS.includes(first) && words.slice(1).join('').length >= 2 ? `${first[0]} ${words.slice(1).join(' ')}` : null;
};
/** The places whose name begins so, the largest first. */
const CITIES = Array.from({ length: FROM }, (_, i) => i)
  .filter((i) => lettered(plain(placeAt(LIST, i).name)) !== null)
  .sort(byPeople);
const letterOf = (i: number): string => lettered(plain(placeAt(LIST, i).name)) ?? '';
/** Each text: those with no row, those that hold the place, those that give the rows of the text written out. */
const typedWith = (texts: [number, string, string][]): { none: string[]; withThePlace: number; asWritten: number } => {
  let withThePlace = 0;
  let asWritten = 0;
  const none: string[] = [];
  for (const [i, typed, written] of texts) {
    const got = found(typed);
    if (got.length === 0) none.push(typed);
    if (got.includes(i)) withThePlace += 1;
    if (JSON.stringify(got) === JSON.stringify(found(written))) asWritten += 1;
  }
  return { none, withThePlace, asWritten };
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

describe('Search: after a kind and "of", a first word typed as its letter is written out (9.2)', () => {
  // Each found no row on commit 77.
  it.each([
    ['town of n hempstead', ['North Hempstead NY']],
    ['town of n. hempstead', ['North Hempstead NY']],
    ['Town of N. Hempstead, New York', ['North Hempstead NY']],
    ['town of n hempstead, ny', ['North Hempstead NY']],
    ['town of n hempstead ny', ['North Hempstead NY']],
    ['the town of n hempstead', ['North Hempstead NY']],
    ['town of s kingstown', ['South Kingstown RI']],
    ['town of w hartford', ['West Hartford CT']],
    ['town of n andover', ['North Andover MA']],
    ['town of e st louis', ['East St. Louis IL']],
    ['village of n syracuse', ['North Syracuse NY']],
    ['borough of s plainfield', ['South Plainfield NJ']],
    ['township of w orange', ['West Orange NJ']],
    ['charter township of w bloomfield', ['West Bloomfield MI']],
    ['city of n las vegas', ['North Las Vegas NV']],
    ['city of n. las vegas', ['North Las Vegas NV']],
    ['city of w palm beach', ['West Palm Beach FL']],
    ['city of e lansing, mi', ['East Lansing MI']],
  ])('"%s" is %j', (typed, wanted) => {
    expect(rows(typed)).toEqual(wanted);
  });

  it('the rows are those of the text with the word written out', () => {
    for (const [typed, written] of [
      ['town of n hempstead', 'town of north hempstead'],
      ['town of e hampton', 'town of east hampton'],
      ['borough of s plainfield', 'borough of south plainfield'],
      ['village of n syracuse', 'village of north syracuse'],
      ['city of n las vegas', 'city of north las vegas'],
      ['township of w orange', 'township of west orange'],
      ['town of n hempstead, ny', 'town of north hempstead, ny'],
    ] as const) {
      expect(rows(typed).length, typed).toBeGreaterThan(0);
      expect(rows(typed), typed).toEqual(rows(written));
    }
  });

  it('a state after the name is read as it is after the name written out', () => {
    for (const typed of ['town of n hempstead, n', 'town of n hempstead, ny', 'town of n hempstead, new', 'town of n hempstead, new y', 'town of n hempstead ny', 'town of n hempstead new', 'town of n hempstead new york']) expect(rows(typed), typed).toEqual(['North Hempstead NY']);
    expect(rows('town of n hempstead, nj')).toEqual([]);
    expect(rows('city of e lansing, michigan')).toEqual(['East Lansing MI']);
  });

  it('under two letters of the name the letter is no word, as it is with no kind', () => {
    for (const typed of ['town of n', 'town of n h', 'city of n', 'city of n y', 'village of e', 'town of n, ny']) expect(rows(typed), typed).toEqual([]);
    expect(rows('n h')).toEqual([]);
  });

  it('text that found rows gives the rows it gave', () => {
    // "s point" is a word and a letter of Sewall's Point, read before the letter is written out.
    const kept = ["Morgan's Point Resort TX", "Sewall's Point FL", "Morgan's Point TX", "Clark's Point AK"];
    expect(rows('town of s point')).toEqual(kept);
    expect(rows('city of s point')).toEqual(kept);
    expect(rows('s point')).toEqual(kept);
  });

  it('only a kind Search leaves out and "of" are read so, and only the four letters', () => {
    for (const typed of ['port of n hempstead', 'town n hempstead', 'town of a hempstead', 'town of s diego', 'town of n orleans']) expect(rows(typed), typed).toEqual([]);
  });

  it('no letter is taken for wrong in the text written out, as with no kind', () => {
    expect(rows('n hempsted')).toEqual([]);
    expect(rows('town of n hempsted')).toEqual([]);
    expect(rows('town of north hempsted')).toEqual(['North Hempstead NY']);
  });

  it('after "city of" the name may be begun', () => {
    expect(rows('city of n las')).toEqual(['North Las Vegas NV']);
    expect(rows('city of n las')).toEqual(rows('city of north las'));
    expect(rows('city of n yo')).toEqual(rows('city of north yo'));
  });

  it('a typed "north" is never read as the letter, and a name typed whole is the rows it was', () => {
    expect(rows('town of north hempstead')).toEqual(['North Hempstead NY']);
    expect(rows('town of hempstead')[0]).toBe('Hempstead NY');
    expect(rows('n hempstead')).toEqual(['North Hempstead NY']);
    expect(rows('n hempstead town')).toEqual(['North Hempstead NY']);
  });

  it('the 100 largest places whose name begins with north, south, east or west, after "town of": each holds the place', () => {
    // On commit 77 none of the 100 found a row.
    const got = typedWith(CITIES.slice(0, 100).map((i): [number, string, string] => [i, `town of ${letterOf(i)}`, `town of ${plain(placeAt(LIST, i).name)}`]));
    expect(got.none).toEqual([]);
    expect(got.withThePlace).toBe(100);
    expect(got.asWritten).toBe(100);
  });

  it('the same 100 after "city of" and the next 70 after "village of": each holds the place', () => {
    // On commit 77 none of the 170 found a row.
    const city = typedWith(CITIES.slice(0, 100).map((i): [number, string, string] => [i, `city of ${letterOf(i)}`, `city of ${plain(placeAt(LIST, i).name)}`]));
    const village = typedWith(CITIES.slice(100, 170).map((i): [number, string, string] => [i, `village of ${letterOf(i)}`, `village of ${plain(placeAt(LIST, i).name)}`]));
    expect(city.none).toEqual([]);
    expect(city.withThePlace).toBe(100);
    expect(city.asWritten).toBe(100);
    expect(village.none).toEqual([]);
    expect(village.withThePlace).toBe(70);
    expect(village.asWritten).toBe(70);
  });

  it('the 50 largest with their state after a comma, and with their state after a space: each is first', () => {
    for (const mark of [', ', ' ']) {
      const first = CITIES.slice(0, 50).filter((i) => found(`town of ${letterOf(i)}${mark}${placeAt(LIST, i).state.toLowerCase()}`)[0] === i);
      expect(first.length, JSON.stringify(mark)).toBe(50);
    }
  });

  it('no such text reads the table of state names more than four times over', () => {
    const most = 4 * Object.keys(STATE_NAMES).length;
    for (const typed of ['town of n hempstead', 'town of n hempstead, ny', 'town of n hemp', 'city of n las vegas', 'village of n syracuse']) expect(readsOf(typed), typed).toBeLessThanOrEqual(most);
  });
});
