// Search: "charter" begun after a name is read as the charter township of that name (kit/spec/DATA.md 9.2).
//
// SEEN Dec 20, 2026: "canton charter township" finds Canton MI, the kind and the "charter" before it left out.
// Typed key by key it found no row from "canton ch" to "canton charter tow" and from "canton charter towns" to
// "canton charter townshi", and the screen said there is no city by that name.
//   1. text with no comma that ends, after a name, in the beginning of "charter" from two letters, in the word
//      whole, or in the word and the beginning of a town's kind, gives the rows of the name typed with "charter
//      township";
//   2. only where the text finds no row as typed: a list that had rows is the list it was;
//   3. only where a row of Michigan is among those rows, a town or the city that stands for its township: every
//      charter township of the Census Bureau's file lies there (pipeline/places/bake.mjs);
//   4. the name is whole, no letter is guessed, and no comma is in the text;
//   5. the text is read without a first "the" too, as the whole text is;
//   6. the table of state names is read no more often than the limit of each text.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SEARCH_BEFORE_KIND_STATE, SEARCH_FROM_LETTERS, SEARCH_KINDS_LEFT_OUT, cityRows, parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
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
/** A row's name as typed, without the kind the list writes after a town's. */
const bare = (i: number): string => plain(placeAt(LIST, i).name.replace(/ (Township|Town)$/, ''));
const inState = (i: number): boolean => placeAt(LIST, i).state === SEARCH_BEFORE_KIND_STATE;
/** The towns of the one state, the largest first, and its places. */
const TOWNS = Array.from({ length: LIST.count - FROM }, (_, k) => FROM + k)
  .filter(inState)
  .sort(byPeople);
const CITIES = Array.from({ length: FROM }, (_, i) => i).sort(byPeople);
const WORD = 'charter';
const KIND = SEARCH_KINDS_LEFT_OUT[0] ?? '';
/** Each key of `tail` typed after the name, from `SEARCH_FROM_LETTERS` letters of it: the keys, those with no row, those that hold the place, those that give the rows of the whole text. */
const typedThrough = (list: number[], tail: string): { keys: number; none: string[]; withThePlace: number; asWhole: number } => {
  let keys = 0;
  let withThePlace = 0;
  let asWhole = 0;
  const none: string[] = [];
  for (const i of list) {
    const head = `${bare(i)} `;
    const whole = JSON.stringify(found(`${head}${tail}`));
    for (let k = SEARCH_FROM_LETTERS; k <= tail.length; k += 1) {
      if (tail[k - 1] === ' ') continue;
      const typed = `${head}${tail.slice(0, k)}`;
      const got = found(typed);
      keys += 1;
      if (got.length === 0) none.push(typed);
      if (got.includes(i)) withThePlace += 1;
      if (JSON.stringify(got) === whole) asWhole += 1;
    }
  }
  return { keys, none, withThePlace, asWhole };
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

describe('Search: "charter" begun after a name is the charter township of that name (9.2)', () => {
  const CANTON = ['Canton MI', 'Canton MA', 'Canton CT', 'Canton Township PA', 'Canton NY', 'Canton PA'];
  it('the word, the kind written after it, and the one state', () => {
    expect(KIND).toBe('township');
    expect(SEARCH_BEFORE_KIND_STATE).toBe('MI');
    expect(TOWNS.length).toBe(154);
    expect(rows(`canton ${WORD} ${KIND}`)).toEqual(CANTON);
  });
  // Each found no row on commit 78.
  it.each([
    'canton ch',
    'canton cha',
    'canton char',
    'canton chart',
    'canton charte',
    'canton charter',
    'canton charter t',
    'canton charter to',
    'canton charter tow',
    'canton charter tw',
    'canton charter towns',
    'canton charter townsh',
    'canton charter townshi',
  ])('"%s" gives the rows of "canton charter township"', (typed) => {
    expect(rows(typed)).toEqual(CANTON);
  });
  it('typed as a visitor writes it', () => {
    expect(rows('Canton Charter')).toEqual(CANTON);
    expect(rows('canton  ch')).toEqual(CANTON);
    expect(rows(' canton charter tow ')).toEqual(CANTON);
  });
  it('a town the list writes with its kind', () => {
    expect(rows('clinton ch')).toEqual(rows('clinton charter township'));
    expect(rows('clinton ch')[0]).toBe('Clinton Township MI');
    expect(rows('shelby ch')).toEqual(['Shelby Township MI', 'Shelby MI']);
  });
  it('the largest towns of Michigan, each key of "charter township" after the name', () => {
    const typed = typedThrough(TOWNS.slice(0, 40), `${WORD} ${KIND}`);
    expect(typed.keys).toBe(560);
    expect(typed.none).toEqual([]);
    // Two keys had rows before and have them still: "harrison cha" (Harbison Canyon CA) and "cascade ch"
    // (Cascade-Chipita Park CO).
    expect(typed.withThePlace).toBe(558);
    // "charter town" is a whole kind of its own and gives its own rows, as it did.
    expect(typed.asWhole).toBe(523);
  });
  it('and each key of "charter twp"', () => {
    const typed = typedThrough(TOWNS.slice(40, 60), `${WORD} twp`);
    expect(typed.keys).toBe(180);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(180);
    expect(typed.asWhole).toBe(180);
  });
  it('a city of Michigan stands for the township around it', () => {
    expect(rows('ypsilanti charter t')).toEqual(['Ypsilanti MI']);
    expect(rows('ann arbor charter')).toEqual(['Ann Arbor MI']);
    expect(rows('west bloomfield charter')).toEqual(['West Bloomfield MI']);
    const typed = typedThrough(CITIES.filter(inState).slice(0, 20), `${WORD} ${KIND}`);
    expect(typed.keys).toBe(280);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(280);
  });
  it('only where a row of Michigan is among the rows', () => {
    expect(rows('houston charter township')).toEqual(['Houston PA', 'Houston MN']);
    for (const typed of ['houston ch', 'houston charter', 'houston charter tow', 'new york ch', 'phoenix ch', 'denver charter', 'amherst charter']) expect(rows(typed), typed).toEqual([]);
    // The 120 largest places of the list, the word begun after each: 17 lists, each with a row of the one state
    // ("detroit ch" is Detroit MI, "charlotte ch" is Charlotte MI). One more had rows before: "garland ch".
    const lists = CITIES.slice(0, 120).map((i) => found(`${plain(placeAt(LIST, i).name)} ch`));
    expect(lists.filter((list) => list.length > 0).length).toBe(18);
    expect(lists.filter((list) => list.some(inState)).length).toBe(17);
    expect(rows('detroit ch')).toEqual(['Detroit MI']);
    expect(rows('charlotte ch')).toEqual(['Charlotte MI']);
  });
  it('a list that had rows is the list it was', () => {
    expect(rows('canton c')).toEqual(['Canton City (Hensel) ND']);
    expect(rows('canton charter town')).toEqual(['Canton MI', 'Canton OH', 'Canton GA', 'Canton MA', 'Canton IL', 'Canton MS']);
    expect(rows('canton charter twp')).toEqual(CANTON);
    expect(rows('charter')).toEqual(['Charter Oak CA', 'Charter Oak IA']);
    expect(rows('ch')[0]).toBe('Chicago IL');
  });
  it('the name is whole, no letter is guessed, and no comma is in the text', () => {
    for (const typed of ['cant ch', 'zzzz ch', 'canton chx', 'canton charters', 'canton charter x', 'canton charter township of', 'canton ch, mi', 'canton, ch', 'charter t', 'ch t']) expect(rows(typed), typed).toEqual([]);
  });
  it('the text is read without a first "the" too', () => {
    expect(rows('the canton charter township')).toEqual(CANTON);
    expect(rows('the canton ch')).toEqual(CANTON);
    expect(rows('the canton charter tow')).toEqual(CANTON);
  });
  it('the table of state names is read no more often than four times its 55 names', () => {
    const most = 4 * Object.keys(STATE_NAMES).length;
    expect(most).toBe(220);
    for (const typed of ['canton ch', 'canton charter', 'canton charter t', 'canton charter tow', 'zzzzzz ch', 'zzzzzz charter t', 'houston ch']) expect(readsOf(typed), typed).toBeLessThanOrEqual(most);
  });
});
