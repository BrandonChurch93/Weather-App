// Search: a word Search leaves out, begun after the whole name of a place, keeps the place (kit/spec/DATA.md 9.2).
//
// SEEN Dec 20, 2026: "new york city" is New York, the word after the name left out, and a town typed with its
// kind is the town ("edison township"). The keys before the word was whole found no row: typing "new york city",
// the screen said at "new york c", "new york ci" and "new york cit" that there is no city by that name
// (MEASURED in one hold on commit 69: of the 100 largest places typed with "city" after the name, 89 lost every row
// on the way, at 232 of 300 keys; of the largest towns typed with "township", 88 of 93, at 502 of 651 keys).
//   1. text that finds no row, has no comma and ends in the beginning of a word Search leaves out ("city", the
//      kinds of a town, "village", "borough") is read with that word whole;
//   2. the rows kept are the places whose whole name is the words before it;
//   3. a state begun after such a word is read too ("new york city n");
//   4. text that found rows gives the rows it gave, and text with a comma is not read so.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SEARCH_KINDS_LEFT_OUT, SEARCH_PLACE_KINDS_LEFT_OUT, SEARCH_WORD_LEFT_OUT, cityRows, parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const found = (typed: string): number[] => searchPlaces(LIST, typed, STATE_NAMES);
const rows = (typed: string): string[] => found(typed).map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);
const byPeople = (a: number, b: number): number => (LIST.population[b] ?? 0) - (LIST.population[a] ?? 0);
const ALL = Array.from({ length: LIST.count }, (_, i) => i);
const CITIES = ALL.filter((i) => i < cityRows(LIST)).sort(byPeople).slice(0, 100);
/** Of the 100 largest towns, the 93 the list names without the kind: "clinton township township" is no text to type. */
const TOWNS = ALL.filter((i) => i >= cityRows(LIST)).sort(byPeople).slice(0, 100).filter((i) => !placeAt(LIST, i).name.toLowerCase().endsWith(` ${SEARCH_KINDS_LEFT_OUT[0]!}`));
/** The keys after the name, up to and not with the whole text, that found no row; and how many keys there were. */
const emptied = (list: number[], after: string): { keys: number; none: string[]; withThePlace: number } => {
  let keys = 0;
  let withThePlace = 0;
  const none: string[] = [];
  for (const i of list) {
    const name = placeAt(LIST, i).name.toLowerCase();
    const whole = `${name} ${after}`;
    for (let length = name.length + 2; length < whole.length; length += 1) {
      const got = found(whole.slice(0, length));
      keys += 1;
      if (got.length === 0) none.push(whole.slice(0, length));
      if (got.includes(i)) withThePlace += 1;
    }
  }
  return { keys, none, withThePlace };
};

describe('Search: a word Search leaves out, begun after the whole name of a place (9.2)', () => {
  it('the words are those Search leaves out', () => {
    expect([SEARCH_WORD_LEFT_OUT, ...SEARCH_KINDS_LEFT_OUT, ...SEARCH_PLACE_KINDS_LEFT_OUT]).toEqual(['city', 'township', 'twp', 'town', 'village', 'borough', 'boro']);
  });
  it.each([
    ['new york c', ['New York NY']],
    ['new york ci', ['New York NY']],
    ['new york cit', ['New York NY']],
    ['NEW YORK CIT', ['New York NY']],
    ['seattle c', ['Seattle WA']],
    ['seattle cit', ['Seattle WA']],
    ['los angeles ci', ['Los Angeles CA', 'Los Angeles TX']],
    ['st louis ci', ['St. Louis MO', 'St. Louis MI', 'St. Louis OK']],
    ['saint louis cit', ['St. Louis MO', 'St. Louis MI', 'St. Louis OK']],
    ['ofallon cit', ["O'Fallon MO", "O'Fallon IL"]],
    ['edison t', ['Edison NJ']],
    ['edison tow', ['Edison NJ']],
    ['edison towns', ['Edison NJ']],
    ['edison townshi', ['Edison NJ']],
    ['edison tw', ['Edison NJ']],
    ['natick to', ['Natick MA']],
    ['hempstead vil', ['Hempstead NY', 'Hempstead TX']],
    ['west chester bor', ['West Chester PA', 'West Chester IA']],
    ['state college bo', ['State College PA']],
  ])('"%s" gives %j', (typed, wanted) => {
    expect(rows(typed)).toEqual(wanted);
  });
  it('"new york city" typed key by key holds New York at every key, and with the state after it', () => {
    const whole = 'new york city ny';
    for (let length = 'new york'.length; length <= whole.length; length += 1) expect(rows(whole.slice(0, length))[0], whole.slice(0, length)).toBe('New York NY');
    for (const typed of ['new york city n', 'new york city ne', 'new york city new', 'new york city new york']) expect(rows(typed)[0], typed).toBe('New York NY');
  });
  it('the word whole reads as it did: the rows of the name, and not only the place of that whole name', () => {
    expect(rows('new york city')).toEqual(['New York NY', 'New York Mills NY', 'New York Mills MN', 'West New York NJ']);
    expect(rows('edison township')).toEqual(['Edison NJ']);
    expect(rows('edison town')).toEqual(['Edison NJ', 'Edison GA', 'Edison OH', 'Edison WA', 'Edison NE', 'Edison CA']);
  });
  it('the 100 largest places typed with "city" after the name, key by key', () => {
    const { keys, none, withThePlace } = emptied(CITIES, SEARCH_WORD_LEFT_OUT);
    // MEASURED Dec 20, 2026: 232 of the 300 keys found no row on commit 69. None does now, and each of the 232
    // holds the place. 244 hold it in all; the other 56 found rows of another name before, and give them still.
    expect(keys).toBe(300);
    expect(none).toEqual([]);
    expect(withThePlace).toBeGreaterThanOrEqual(244);
  });
  it('the largest towns typed with "township" after the name, key by key', () => {
    const { keys, none, withThePlace } = emptied(TOWNS, SEARCH_KINDS_LEFT_OUT[0]!);
    // MEASURED Dec 20, 2026: 502 of the 651 keys found no row on commit 69. None does now, and each of the 502
    // holds the town. 595 hold it in all; the other 56 found rows of another name before, and give them still.
    expect(TOWNS.length).toBe(93);
    expect(keys).toBe(651);
    expect(none).toEqual([]);
    expect(withThePlace).toBeGreaterThanOrEqual(595);
  });
  it('the words before must be the whole name of a place', () => {
    for (const typed of ['zz c', 'zz cit', 'sea ci', 'hello c', 'hello cit', 'bos cit', 'new yor cit', 'weather t', 'rain c']) expect(rows(typed), typed).toEqual([]);
  });
  it('a word that begins none of them, and text with a comma, find nothing as before', () => {
    for (const typed of ['new york x', 'new york cix', 'boise xx', 'new york cit, ny', 'new york cit,']) expect(rows(typed), typed).toEqual([]);
  });
  it('text that found rows gives the rows it gave', () => {
    expect(rows('sea c')).toEqual(['Sea Cliff NY']);
    expect(rows('boise c')).toEqual(['Boise City OK']);
    expect(rows('boise i')).toEqual(['Boise ID']);
    expect(rows('denver c')).toEqual(['Denver City TX']);
  });
});
