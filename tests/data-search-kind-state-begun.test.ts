// Search: a state begun after a name typed with its kind before it (kit/spec/DATA.md 9.2).
//
// SEEN Dec 20, 2026: "town of natick" finds Natick MA and "town of natick ma" finds it, and the key between,
// "town of natick m", found no row: the screen said there is no city by that name. So "city of boise i",
// "borough of west chester p", "charter township of canton m" and "canton charter township m". With the kind
// after the name the key kept its rows ("natick town m", "new york city n").
//   1. text that finds no row by every reading before this one, has no comma, and ends in a word of one or two
//      letters that begins a state, after the whole name of a place typed with its kind before it, is that
//      place in the states that begin so;
//   2. it is read as the same text with a comma is ("town of natick, m"), and holds the places of that whole
//      name: "city of new york n" is New York NY, not New York Mills;
//   3. a "charter" typed with the kind goes with it, before or after the name;
//   4. the name is whole and no letter is guessed; a state begins so; a township is a town of the list;
//   5. text that found rows gives the rows it gave.
// Not read here, and not held to anything: two letters that are another state's code ("town of baltimore ma" is
// looked for in Massachusetts), as they are after a comma.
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
const ALL = Array.from({ length: LIST.count }, (_, i) => i).sort(byPeople);
const FROM = cityRows(LIST);
/** The places, and the towns after them, the largest first. */
const CITIES = ALL.filter((i) => i < FROM);
const TOWNS = ALL.filter((i) => i >= FROM);
const MICHIGAN = TOWNS.filter((i) => placeAt(LIST, i).state === 'MI');
/** A name as a visitor types it: no accent, small letters, a space for each mark. */
const plain = (name: string): string =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const name = (i: number): string => plain(placeAt(LIST, i).name);
/** A town's name without the kind the list writes after it. */
const bare = (i: number): string => plain(placeAt(LIST, i).name.replace(/ (Township|Town)$/, ''));
const CODES = new Set(Object.keys(STATE_NAMES).map((code) => code.toLowerCase()));
/**
 * The keys on the way to a place's state, typed after its name: the first letter of its code, and the first
 * letter and the first two of its state's name. Not two letters that are a state's code: those are read as the
 * code.
 */
const begunOf = (i: number): string[] => {
  const code = placeAt(LIST, i).state.toLowerCase();
  const state = plain(STATE_NAMES[placeAt(LIST, i).state] ?? '');
  return [...new Set([code.slice(0, 1), state.slice(0, 1), state.slice(0, 2)])].filter((begun) => /^[a-z]+$/.test(begun) && !CODES.has(begun));
};
/**
 * Each name typed with its kind, and each key of its state after it: the keys there were, those that found no
 * row, those whose rows hold the place, and the texts that hold it with the state's code typed whole.
 */
const typedWithState = (texts: [number, string][]): { keys: number; none: string[]; withThePlace: number; whole: number } => {
  let keys = 0;
  let withThePlace = 0;
  let whole = 0;
  const none: string[] = [];
  for (const [i, text] of texts) {
    if (found(`${text} ${placeAt(LIST, i).state.toLowerCase()}`).includes(i)) whole += 1;
    for (const begun of begunOf(i)) {
      const typed = `${text} ${begun}`;
      keys += 1;
      const got = found(typed);
      if (got.length === 0) none.push(typed);
      else if (got.includes(i)) withThePlace += 1;
    }
  }
  return { keys, none, withThePlace, whole };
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

describe('Search: a state begun after a name typed with its kind before it (9.2)', () => {
  // Each found no row on commit 73.
  it.each([
    ['town of natick m', ['Natick MA']],
    ['city of boise i', ['Boise ID']],
    ['borough of west chester p', ['West Chester PA']],
    ['boro of state college p', ['State College PA']],
    ['city of industry c', ['Industry CA']],
    ['town of gilbert a', ['Gilbert AZ', 'Gilbert AR']],
    ['township of edison n', ['Edison NJ']],
    ['twp of edison n', ['Edison NJ']],
    ['village of oak park i', ['Oak Park IL']],
    ['city of new york n', ['New York NY']],
    ['city of new york ne', ['New York NY']],
    ['city of dallas t', ['Dallas TX']],
    ['city of dallas te', ['Dallas TX']],
    ['town of boise city o', ['Boise City OK']],
    ['city of boise city o', ['Boise City OK']],
    ['town of st louis m', ['St. Louis MO', 'St. Louis MI']],
    ['town of saint louis m', ['St. Louis MO', 'St. Louis MI']],
    ['city of st. louis m', ['St. Louis MO', 'St. Louis MI']],
    ['city of ft worth t', ['Fort Worth TX']],
    ["town of o'fallon m", ["O'Fallon MO"]],
    ['town of o fallon m', ["O'Fallon MO"]],
    ['town of chicago i', ['Chicago IL']],
    ['village of chicago i', ['Chicago IL']],
    ['city of chicago i', ['Chicago IL']],
    ['city of portland o', ['Portland OR']],
    ['town of portland m', ['Portland ME', 'Portland MI']],
    ['city of washington d', ['Washington DC']],
    ['city of kansas city m', ['Kansas City MO']],
    ['city of kansas city k', ['Kansas City KS']],
    ['city of baltimore m', ['Baltimore MD']],
    ['town of baltimore m', ['Baltimore MD']],
    ['township of franklin n', ['Franklin NH', 'Franklin NJ', 'Franklin NY']],
    ['borough of queens n', ['Queens NY']],
    ['town of north hempstead n', ['North Hempstead NY']],
  ])('"%s" gives %j', (typed, wanted) => {
    expect(rows(typed)).toEqual(wanted);
  });
  it.each([
    ['town of natick m', 'town of natick, m'],
    ['city of boise i', 'city of boise, i'],
    ['borough of west chester p', 'borough of west chester, p'],
    ['charter township of canton m', 'charter township of canton, m'],
    ['canton charter township m', 'canton charter township, m'],
    ['village of oak park i', 'village of oak park, i'],
    ['town of gilbert a', 'town of gilbert, a'],
    ['township of edison n', 'township of edison, n'],
    ['city of new york n', 'city of new york, n'],
    ['town of st louis m', 'town of st louis, m'],
  ])('"%s" gives the rows of "%s" that are named so whole, in their order', (typed, withComma) => {
    const got = rows(typed);
    expect(got.length).toBeGreaterThan(0);
    expect(rows(withComma).filter((row) => got.includes(row))).toEqual(got);
  });
  it.each([
    ['town of natick massachusetts', 'town of natick', 'Natick MA'], // 1 of its keys did not on commit 73
    ['city of boise idaho', 'city of boise', 'Boise ID'], // 1 of its keys did not on commit 73
    ['borough of west chester pennsylvania', 'borough of west chester', 'West Chester PA'], // 2 of its keys did not on commit 73
    ['village of oak park illinois', 'village of oak park', 'Oak Park IL'], // 1 of its keys did not on commit 73
    ['city of dallas texas', 'city of dallas', 'Dallas TX'], // 2 of its keys did not on commit 73
    ['charter township of canton michigan', 'charter township of canton', 'Canton MI'], // 1 of its keys did not on commit 73
    ['city of new york new york', 'city of new york', 'New York NY'], // 2 of its keys did not on commit 73
    ['township of edison new jersey', 'township of edison', 'Edison NJ'], // 2 of its keys did not on commit 73
    ['city of chicago illinois', 'city of chicago', 'Chicago IL'], // 1 of its keys did not on commit 73
    ['city of seattle washington', 'city of seattle', 'Seattle WA'], // 1 of its keys did not on commit 73
  ])('"%s" typed key by key from "%s" on shows %s first at every key', (text, from, wanted) => {
    for (let length = from.length; length <= text.length; length += 1) {
      const typed = text.slice(0, length);
      if (!typed.endsWith(' ')) expect(rows(typed)[0], typed).toBe(wanted);
    }
  });
  // MEASURED Dec 20, 2026 on commit 73: of the 80 keys, 75 found no row, and none showed the place.
  it('the 60 largest places, typed after "town of", each key of its state after it: no key finds no row', () => {
    const texts: [number, string][] = CITIES.slice(0, 60).map((i) => [i, `town of ${name(i)}`]);
    expect(texts.length).toBe(60);
    const typed = typedWithState(texts);
    expect(typed.keys).toBe(80);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(75);
    expect(typed.whole).toBe(60);
  });
  // MEASURED Dec 20, 2026 on commit 73: of the 80 keys, 75 found no row, and none showed the place.
  it('the 60 largest places, typed after "city of", each key of its state after it: no key finds no row', () => {
    const texts: [number, string][] = CITIES.slice(0, 60).map((i) => [i, `city of ${name(i)}`]);
    expect(texts.length).toBe(60);
    const typed = typedWithState(texts);
    expect(typed.keys).toBe(80);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(75);
    expect(typed.whole).toBe(60);
  });
  // MEASURED Dec 20, 2026 on commit 73: of the 37 keys, 36 found no row, and none showed the place.
  it('the 30 places after them, typed after "village of", each key of its state after it: no key finds no row', () => {
    const texts: [number, string][] = CITIES.slice(60, 90).map((i) => [i, `village of ${name(i)}`]);
    expect(texts.length).toBe(30);
    const typed = typedWithState(texts);
    expect(typed.keys).toBe(37);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(36);
    expect(typed.whole).toBe(30);
  });
  // MEASURED Dec 20, 2026 on commit 73: of the 39 keys, 38 found no row, and none showed the place.
  it('the 30 places after those, typed after "borough of", each key of its state after it: no key finds no row', () => {
    const texts: [number, string][] = CITIES.slice(90, 120).map((i) => [i, `borough of ${name(i)}`]);
    expect(texts.length).toBe(30);
    const typed = typedWithState(texts);
    expect(typed.keys).toBe(39);
    expect(typed.none).toEqual([]);
    // 39 was 38 until the next commit of Dec 20, 2026: "borough of garland te" showed Grand Terrace CA, a letter
    // guessed, and is Garland TX now (tests/data-search-state-begun-before-guess.test.ts).
    expect(typed.withThePlace).toBe(39);
    expect(typed.whole).toBe(30);
  });
  // MEASURED Dec 20, 2026 on commit 73: of the 45 keys, 45 found no row, and none showed the place.
  it('the 40 largest towns, typed after "township of", each key of its state after it: no key finds no row', () => {
    const texts: [number, string][] = TOWNS.slice(0, 40).map((i) => [i, `township of ${bare(i)}`]);
    expect(texts.length).toBe(40);
    const typed = typedWithState(texts);
    expect(typed.keys).toBe(45);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(42);
    expect(typed.whole).toBe(40);
  });
  // MEASURED Dec 20, 2026 on commit 73: of the 15 keys, 15 found no row, and none showed the place.
  it('the 15 largest towns of Michigan, typed after "charter township of", each key of its state after it: no key finds no row', () => {
    const texts: [number, string][] = MICHIGAN.slice(0, 15).map((i) => [i, `charter township of ${bare(i)}`]);
    expect(texts.length).toBe(15);
    const typed = typedWithState(texts);
    expect(typed.keys).toBe(15);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(13);
    expect(typed.whole).toBe(15);
  });
  // MEASURED Dec 20, 2026 on commit 73: of the 15 keys, 15 found no row, and none showed the place.
  it('the 15 largest towns of Michigan, typed before "charter township", each key of its state after it: no key finds no row', () => {
    const texts: [number, string][] = MICHIGAN.slice(0, 15).map((i) => [i, `${bare(i)} charter township`]);
    expect(texts.length).toBe(15);
    const typed = typedWithState(texts);
    expect(typed.keys).toBe(15);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(13);
    expect(typed.whole).toBe(15);
  });
  // MEASURED Dec 20, 2026 on commit 73: of the 34 keys, 33 found no row, and none showed the place.
  it('30 small places, the 3,001st to the 3,030th by people, typed after "town of", each key of its state after it: no key finds no row', () => {
    const texts: [number, string][] = CITIES.slice(3000, 3030).map((i) => [i, `town of ${name(i)}`]);
    expect(texts.length).toBe(30);
    const typed = typedWithState(texts);
    expect(typed.keys).toBe(34);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(33);
    expect(typed.whole).toBe(30);
  });
  it('a "charter" typed with the kind goes with it, before or after the name', () => {
    expect(rows('charter township of canton m')).toEqual(['Canton MI', 'Canton MA', 'Canton MN']);
    expect(rows('canton charter township m')).toEqual(rows('charter township of canton m'));
    expect(rows('canton charter twp m')).toEqual(rows('charter township of canton m'));
    expect(rows('charter of canton m')).toEqual([]);
    expect(rows('charter township of m')).toEqual([]);
  });
  it('the name is whole, no letter is guessed, a state begins so, and the kind is one Search leaves out', () => {
    for (const typed of ['town of natick x', 'town of natick 8', 'town of zzzz m', 'town of nati m', 'town of natik m', 'hamlet of natick m', 'town natick m', 'of natick m', 'town of m', 'town of natick us', 'town of natick usa', 'canton charter township x']) expect(rows(typed), typed).toEqual([]);
  });
  it('a township is a town of the list', () => {
    expect(rows('township of edison n')).toEqual(['Edison NJ']);
    for (const typed of ['township of gilbert a', 'township of chicago i']) expect(rows(typed), typed).toEqual([]);
  });
  it('capitals, spaces and a mark between read the same', () => {
    for (const typed of ['Town Of Natick M', 'TOWN OF NATICK M', 'town of natick  m', 'town of natick m ', 'town of natick m.', 'town-of-natick m']) expect(rows(typed), typed).toEqual(['Natick MA']);
  });
  it('a list with no towns reads "city of" so, and no other kind', () => {
    expect(rowsAlone('city of boise i')).toEqual(['Boise ID']);
    expect(rowsAlone('city of new york n')).toEqual(['New York NY']);
    for (const typed of ['town of gilbert a', 'village of oak park i', 'township of edison n', 'town of natick m']) expect(rowsAlone(typed), typed).toEqual([]);
  });
  it('no such text reads the table of state names more than four times over', () => {
    const most = 4 * Object.keys(STATE_NAMES).length;
    for (const typed of ['town of natick m', 'town of natick x', 'town of zzzz m', 'city of boise i', 'charter township of canton m', 'canton charter township m', 'village of oak park i', 'city of new york ne']) expect(readsOf(typed), typed).toBeLessThanOrEqual(most);
  });
  it('text that found rows gives the rows it gave', () => {
    expect(rows('town of natick ma')).toEqual(['Natick MA']);
    expect(rows('town of natick mas')).toEqual(['Natick MA']);
    expect(rows('town of natick, m')).toEqual(['Natick MA']);
    expect(rows('city of boise id')).toEqual(['Boise ID']);
    expect(rows('new york city n')).toEqual(['New York NY']);
    expect(rows('boise city i')).toEqual(['Boise ID']);
    expect(rows('natick town m')).toEqual(['Natick MA']);
    expect(rows('town of north s')).toEqual(['North Salt Lake UT', 'North Strabane PA', 'North Smithfield RI', 'North St. Paul MN', 'North Star DE', 'North Springfield VA']);
    expect(rows('city of orange n')).toEqual(['City of Orange NJ']);
    expect(rows('town of gilbert ar')).toEqual(['Gilbert AR']);
    expect(rows('town of gilbert az')).toEqual(['Gilbert AZ']);
    expect(rows('city of chicago in')).toEqual(['East Chicago IN', 'New Chicago IN']);
    expect(rows('kansas city city m')).toEqual(['Kansas City MO']);
    expect(rows('village of gilbert ar')).toEqual(['Gilbert AR']);
    expect(rows('city of denver co')).toEqual(['Denver CO']);
    expect(rows('town of denver co')).toEqual(['Denver CO']);
    expect(rows('city of industry ca')).toEqual(['Industry CA']);
    expect(rows('town of chicago il')).toEqual(['Chicago IL']);
  });
});
