// Search: a name begun after its kind (kit/spec/DATA.md 9.2).
//
// SEEN Dec 20, 2026: "town of gilbert", "village of schaumburg" and "borough of queens" find Gilbert, Schaumburg
// and Queens, the kind before the name left out, but only with the name typed whole. Typed key by key, the
// screen said from "town of gi" on that there is no city by that name, or showed a name a letter off that it
// took for ended: Gilby ND at "town of gilbe", Gilmer TX at "town of gilber", China Grove NC at "town of
// chica", House NM at "town of houst". One typing "city of industry" saw the names that begin so at each key.
//   1. text that finds no row as typed, run together or as a whole name with its kind, has no comma and begins
//      with a kind Search leaves out and "of", is the names that begin as the words after it do;
//   2. it is read before a letter is taken for wrong: a name that begins as typed is nearer than one a letter off;
//   3. a township among the states whose towns the list holds; a "charter" before the kind goes with it;
//   4. from two letters of the name; a list with no towns is never read so;
//   5. text that found rows as typed, or as a whole name, gives the rows it gave.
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
/**
 * Each name typed after its kind, key by key from two letters of the name to the key before the last: the keys
 * there were, those that found no row, those whose rows hold the place, and the texts that hold it typed whole.
 */
const typedAfter = (texts: [number, string, string][]): { keys: number; none: string[]; withThePlace: number; whole: number } => {
  let keys = 0;
  let withThePlace = 0;
  let whole = 0;
  const none: string[] = [];
  for (const [i, head, tail] of texts) {
    const text = `${head} ${tail}`;
    if (found(text).includes(i)) whole += 1;
    for (let length = head.length + 3; length < text.length; length += 1) {
      const typed = text.slice(0, length);
      if (typed.endsWith(' ')) continue;
      keys += 1;
      const got = found(typed);
      if (got.length === 0) none.push(typed);
      else if (got.includes(i)) withThePlace += 1;
    }
  }
  return { keys, none, withThePlace, whole };
};

describe('Search: a name begun after its kind (9.2)', () => {
  // Each found no row on commit 72.
  it.each([
    ['town of gi', ['Gilbert AZ', 'Gilroy CA', 'Gillette WY', 'Gibsonton FL', 'Gig Harbor WA', 'Gibsonville NC']],
    ['town of gilb', ['Gilbert AZ', 'Gilberts IL', 'Gilbertsville PA', 'Gilbert MN', 'Gilbert IA', 'Gilbert Creek WV']],
    ['town of housto', ['Houston TX', 'Houston MS', 'Houston AK', 'Houston MO', 'Houston PA', 'Houston MN']],
    ['town of natic', ['Natick MA']],
    ['village of scha', ['Schaumburg IL', 'Schall Circle FL', 'Schaefferstown PA', 'Schaller IA', 'Schaghticoke NY', 'Schaefer Lake IN']],
    ['village of schaumbur', ['Schaumburg IL']],
    ['village of oak p', ['Oak Park IL', 'Oak Park MI', 'Oak Park CA', 'Oak Point TX', 'Oak Park Heights MN', 'Oak Park GA']],
    ['village of oak pa', ['Oak Park IL', 'Oak Park MI', 'Oak Park CA', 'Oak Park Heights MN', 'Oak Park GA', 'Level Park-Oak Park MI']],
    ['borough of qu', ['Queens NY', 'Quincy MA', 'Queen Creek AZ', 'Quincy IL', 'Queensbury NY', 'Quartz Hill CA']],
    ['borough of que', ['Queens NY', 'Queen Creek AZ', 'Queensbury NY', 'Quebradillas PR', 'Questa NM', 'Queens Gate PA']],
    ['borough of west c', ['West Covina CA', 'West Chicago IL', 'West Chester PA', 'West Carson CA', 'West Columbia SC', 'West Carrollton OH']],
    ['borough of west chest', ['West Chester PA', 'West Chester IA', 'Olde West Chester OH']],
    ['boro of state co', ['State College PA']],
    ['township of ed', ['Edison NJ', 'Eden Prairie MN', 'Edina MN', 'Edgewater NJ', 'Edgewater Park NJ', 'Edgerton WI']],
    ['township of edis', ['Edison NJ']],
    ['township of bost', ['Boston MA', 'Boston NY', 'Boston MI', 'Boston PA', 'North Boston NY', 'New Boston NH']],
    ['township of clint', ['Clinton Township MI', 'Clinton MA', 'Clintonville WI', 'Clinton CT', 'Clinton NJ', 'Clinton MI']],
    ['charter township of ca', ['Cambridge MA', 'Canton MI', 'Camden NJ', 'Carteret NJ', 'Caledonia WI', 'Canton MA']],
    ['charter town of cant', ['Canton MI', 'Canton OH', 'Canton GA', 'Canton MA', 'Canton IL', 'Canton MS']],
    ['charter village of scha', ['Schaumburg IL', 'Schall Circle FL', 'Schaefferstown PA', 'Schaller IA', 'Schaghticoke NY', 'Schaefer Lake IN']],
    ['town of st lou', ['St. Louis MO', 'St. Louis Park MN', 'St. Louis MI', 'St. Louisville OH', 'St. Louis OK', 'Lake St. Louis MO']],
    ['town of saint lo', ['St. Louis MO', 'St. Louis Park MN', 'St. Louis MI', 'St. Louisville OH', 'St. Louis OK', 'Lake St. Louis MO']],
    ['town of ft wor', ['Fort Worth TX']],
    ['town of mt ver', ['Mount Vernon NY', 'Mount Vernon WA', 'Mount Vernon OH', 'Mount Vernon IL', 'Mount Vernon VA', 'Mount Vernon IN']],
    ['the town of gilb', ['Gilbert AZ', 'Gilberts IL', 'Gilbertsville PA', 'Gilbert MN', 'Gilbert IA', 'Gilbert Creek WV']],
    ['town of the vill', ['The Villages FL', 'The Village OK', 'The Village of Indian Hill OH']],
    ['town of new y', ['New York NY', 'New York Mills NY', 'New York Mills MN', 'West New York NJ']],
    ['borough of bron', ['Bronx NY', 'Bronxville NY', 'Bronson MI', 'Bronson FL', 'Bronte TX', 'Bronwood GA']],
    ['town of hemp', ['Hempstead NY', 'Hempfield PA', 'Hempstead TX', 'Hemphill TX', 'North Hempstead NY', 'East Hempfield PA']],
    ['town of mckin', ['McKinney TX', 'McKinleyville CA', 'McKinley Heights OH', 'McKinney Acres TX', 'McKinley MN', 'McKinnon WY']],
    ['town of lagr', ['LaGrange GA', 'LaGrange NY', 'LaGrange OH', 'Lagrange IN', 'LaGrange WY', 'Lagro IN']],
    ['town of la gr', ['La Grange IL', 'La Grange Park IL', 'La Grande OR', 'La Grange KY', 'La Grange TX', 'La Grange NC']],
    ['town of ofal', ["O'Fallon MO", "O'Fallon IL"]],
    ["town of o'fal", ["O'Fallon MO", "O'Fallon IL"]],
    ['town of coeur d', ["Coeur d'Alene ID"]],
    ['town of winston s', ['Winston-Salem NC']],
    ['town of las veg', ['Las Vegas NV', 'Las Vegas NM', 'North Las Vegas NV']],
    ['town of of', ["O'Fallon MO", "O'Fallon IL", 'Offutt AFB NE', 'Offerman GA', 'Offerle KS', 'City of Orange NJ']],
    ['village of of', ["O'Fallon MO", "O'Fallon IL", 'Offutt AFB NE', 'Offerman GA', 'Offerle KS', 'City of Orange NJ']],
  ])('"%s" gives %j', (typed, wanted) => {
    expect(rows(typed)).toEqual(wanted);
  });
  // Each showed a name a letter off on commit 72, named after the rows.
  it.each([
    ['town of gilbe', ['Gilbert AZ', 'Gilberts IL', 'Gilbertsville PA', 'Gilbert MN', 'Gilbert IA', 'Gilbert Creek WV']], // Gilby ND
    ['town of gilber', ['Gilbert AZ', 'Gilberts IL', 'Gilbertsville PA', 'Gilbert MN', 'Gilbert IA', 'Gilbert Creek WV']], // Gilmer TX
    ['town of chica', ['Chicago IL', 'Chicago Heights IL', 'Chicago Ridge IL', 'Chical NM', 'North Chicago IL', 'East Chicago IN']], // China Grove NC
    ['town of chicag', ['Chicago IL', 'Chicago Heights IL', 'Chicago Ridge IL', 'North Chicago IL', 'East Chicago IN', 'West Chicago IL']], // Chical NM
    ['town of houst', ['Houston TX', 'Houston MS', 'Houston AK', 'Houston MO', 'Houston PA', 'Houston MN']], // House NM
    ['town of phila', ['Philadelphia PA', 'Philadelphia MS', 'Philadelphia NY', 'Philadelphia TN', 'Philadelphia MO', 'Philadelphia IN']], // Philo IL
    ['town of san jos', ['San Jose CA', 'San Jos\u00e9 PR', 'San Jose NM', 'San Jose AZ', 'San Jose IL', 'South San Jose Hills CA']], // San Jon NM
    ['town of north hemp', ['North Hempstead NY']], // North Hampton OH
    ['town of weather', ['Weatherford TX', 'Weatherford OK', 'Weatherly PA', 'Weatherby Lake MO', 'Weatherby MO']], // Wethersfield CT
  ])('"%s" gives %j, the names that begin so', (typed, wanted) => {
    expect(rows(typed)).toEqual(wanted);
  });
  it('"town of gilbert" and "village of schaumburg" typed key by key show the place first at every key from two letters', () => {
    for (const typed of ['town of gi', 'town of gil', 'town of gilb', 'town of gilbe', 'town of gilber', 'town of gilbert']) expect(rows(typed)[0], typed).toBe('Gilbert AZ');
    for (const typed of ['village of sch', 'village of scha', 'village of schau', 'village of schaum', 'village of schaumb', 'village of schaumbu', 'village of schaumbur', 'village of schaumburg']) expect(rows(typed)[0], typed).toBe('Schaumburg IL');
    for (const typed of ['borough of qu', 'borough of que', 'borough of quee', 'borough of queen', 'borough of queens']) expect(rows(typed)[0], typed).toBe('Queens NY');
  });
  // MEASURED Dec 20, 2026 on commit 72: of the 378 keys, 316 found no row, 44 showed other rows than these, and
  // none showed the place.
  it('the 60 largest places, typed after "town of": no key finds no row', () => {
    const texts: [number, string, string][] = CITIES.slice(0, 60).map((i) => [i, 'town of', name(i)]);
    expect(texts.length).toBe(60);
    const typed = typedAfter(texts);
    expect(typed.keys).toBe(378);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(360);
    expect(typed.whole).toBe(60);
  });
  // MEASURED Dec 20, 2026 on commit 72: of the 194 keys, 152 found no row, 27 showed other rows than these, and
  // none showed the place.
  it('the 30 largest places, typed after "village of": no key finds no row', () => {
    const texts: [number, string, string][] = CITIES.slice(0, 30).map((i) => [i, 'village of', name(i)]);
    expect(texts.length).toBe(30);
    const typed = typedAfter(texts);
    expect(typed.keys).toBe(194);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(179);
    expect(typed.whole).toBe(29);
  });
  // MEASURED Dec 20, 2026 on commit 72: of the 194 keys, 167 found no row, 22 showed other rows than these, and
  // none showed the place.
  it('the 30 largest places, typed after "borough of": no key finds no row', () => {
    const texts: [number, string, string][] = CITIES.slice(0, 30).map((i) => [i, 'borough of', name(i)]);
    expect(texts.length).toBe(30);
    const typed = typedAfter(texts);
    expect(typed.keys).toBe(194);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(189);
    expect(typed.whole).toBe(30);
  });
  // MEASURED Dec 20, 2026 on commit 72: of the 266 keys, 208 found no row, 52 showed other rows than these, and
  // none showed the place.
  it('the 40 largest towns, typed after "township of": no key finds no row', () => {
    const texts: [number, string, string][] = TOWNS.slice(0, 40).map((i) => [i, 'township of', bare(i)]);
    expect(texts.length).toBe(40);
    const typed = typedAfter(texts);
    expect(typed.keys).toBe(266);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(260);
    expect(typed.whole).toBe(40);
  });
  // MEASURED Dec 20, 2026 on commit 72: of the 108 keys, 85 found no row, 22 showed other rows than these, and
  // none showed the place.
  it('the 15 towns after them, typed after "twp of": no key finds no row', () => {
    const texts: [number, string, string][] = TOWNS.slice(40, 55).map((i) => [i, 'twp of', bare(i)]);
    expect(texts.length).toBe(15);
    const typed = typedAfter(texts);
    expect(typed.keys).toBe(108);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(101);
    expect(typed.whole).toBe(15);
  });
  // MEASURED Dec 20, 2026 on commit 72: of the 94 keys, 80 found no row, 8 showed other rows than these, and
  // none showed the place.
  it('the 15 places after the 30 largest, typed after "boro of": no key finds no row', () => {
    const texts: [number, string, string][] = CITIES.slice(30, 45).map((i) => [i, 'boro of', name(i)]);
    expect(texts.length).toBe(15);
    const typed = typedAfter(texts);
    expect(typed.keys).toBe(94);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(88);
    expect(typed.whole).toBe(15);
  });
  // MEASURED Dec 20, 2026 on commit 72: of the 100 keys, 99 found no row, 0 showed other rows than these, and
  // none showed the place.
  it('the 15 largest towns of Michigan, typed after "charter township of": no key finds no row', () => {
    const texts: [number, string, string][] = TOWNS.filter((i) => placeAt(LIST, i).state === 'MI').slice(0, 15).map((i) => [i, 'charter township of', bare(i)]);
    expect(texts.length).toBe(15);
    const typed = typedAfter(texts);
    expect(typed.keys).toBe(100);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(99);
    expect(typed.whole).toBe(15);
  });
  // MEASURED Dec 20, 2026 on commit 72: of the 223 keys, 162 found no row, 37 showed other rows than these, and
  // none showed the place.
  it('30 small places, the 3,001st to the 3,030th by people, typed after "town of": no key finds no row', () => {
    const texts: [number, string, string][] = CITIES.slice(3000, 3030).map((i) => [i, 'town of', name(i)]);
    expect(texts.length).toBe(30);
    const typed = typedAfter(texts);
    expect(typed.keys).toBe(223);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(137);
    expect(typed.whole).toBe(30);
  });
  // MEASURED Dec 20, 2026 on commit 72: of the 200 keys, 140 found no row, 44 showed other rows than these, and
  // none showed the place.
  it('the 30 largest towns, typed after "town of": no key finds no row', () => {
    const texts: [number, string, string][] = TOWNS.slice(0, 30).map((i) => [i, 'town of', bare(i)]);
    expect(texts.length).toBe(30);
    const typed = typedAfter(texts);
    expect(typed.keys).toBe(200);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(168);
    expect(typed.whole).toBe(30);
  });
  it('it is read as "city of" is, and as the name alone', () => {
    expect(rows('town of gilb')).toEqual(rows('city of gilb'));
    expect(rows('town of gilb')).toEqual(rows('gilb'));
  });
  it('a township is looked for in the states whose towns the list holds', () => {
    expect(rows('town of gilb')[0]).toBe('Gilbert AZ');
    expect(rows('township of gilb')).toEqual(['Gilbertsville PA', 'Gilbert MN', 'Gilberton PA', 'Gilbertsville NY']);
    expect(rows('twp of edi')).toEqual(['Edison NJ', 'Edina MN', 'Edinboro PA', 'Edie PA', 'Edinburg PA']);
  });
  it('a "charter" before the kind goes with it', () => {
    expect(rows('charter township of cant')).toEqual(['Canton MI', 'Canton MA', 'Canton CT', 'Canton Township PA', 'Canton NY', 'Canterbury CT']);
    expect(rows('charter township of')).toEqual([]);
  });
  it('from two letters of the name, with no comma, and the kind and the word after it first', () => {
    // 'town of natick x' was 'town of natick m' until the next commit of Dec 20, 2026: a state begun after a name
    // typed with its kind is read now (tests/data-search-kind-state-begun.test.ts).
    for (const typed of ['town of g', 'borough of q', 'town of zz', 'village of zz', 'town of zzzz', 'town of gilb.', 'town of gilb, az', 'town of gilb, a', 'town of gilb az', 'a town of gil', 'my town of gilb', 'of gilb', 'town gilb', 'hamlet of gilb', 'county of gilb', 'town of 12', 'town of gilb 85233', 'borough of', 'township of', 'boro of', 'town of mc kin', 'town of n hemp', 'town of sanjos', 'town of lasveg', 'town of natick x']) expect(rows(typed), typed).toEqual([]);
  });
  it('capitals, spaces and a mark between read the same', () => {
    for (const typed of ['Town Of Gilb', 'TOWN OF GILB', 'town of  gilb', 'town of gilb ', 'town-of-gilb']) expect(rows(typed), typed).toEqual(rows('town of gilb'));
  });
  it('a list with no towns is never read so', () => {
    for (const typed of ['town of gilb', 'village of scha', 'borough of que', 'township of ed']) expect(rowsAlone(typed), typed).toEqual([]);
    expect(rowsAlone('city of gilb')).toEqual(rows('city of gilb'));
  });
  it('text that found rows as typed, or as a whole name, gives the rows it gave', () => {
    expect(rows('town of gilbert')).toEqual(['Gilbert AZ', 'Gilbert MN', 'Gilbert IA', 'Gilbert SC', 'Gilbert LA', 'Gilbert WV']);
    expect(rows('town of gilbert.')).toEqual(['Gilbert AZ', 'Gilbert MN', 'Gilbert IA', 'Gilbert SC', 'Gilbert LA', 'Gilbert WV']);
    expect(rows('town of chicago')).toEqual(['Chicago IL']);
    expect(rows('town of houston')).toEqual(['Houston TX', 'Houston MS', 'Houston AK', 'Houston MO', 'Houston PA', 'Houston MN']);
    expect(rows('town of natick')).toEqual(['Natick MA']);
    expect(rows('town of natik')).toEqual(['Natick MA']);
    expect(rows('town of natick ma')).toEqual(['Natick MA']);
    expect(rows('village of schaumburg')).toEqual(['Schaumburg IL']);
    expect(rows('village of oak')).toEqual(['Village of Oak Creek AZ']);
    expect(rows('village of oak park')).toEqual(['Oak Park IL', 'Oak Park MI', 'Oak Park CA', 'Oak Park GA']);
    expect(rows('village of oak prak')).toEqual(['Oak Park IL', 'Oak Park MI', 'Oak Park CA', 'Oak Park Heights MN', 'Oak Park GA']);
    expect(rows('borough of queens')).toEqual(['Queens NY']);
    expect(rows('borough of west chester')).toEqual(['West Chester PA', 'West Chester IA']);
    expect(rows('boro of state college')).toEqual(['State College PA']);
    expect(rows('township of edison')).toEqual(['Edison NJ']);
    expect(rows('twp of edison')).toEqual(['Edison NJ']);
    expect(rows('charter township of canton')).toEqual(['Canton MI', 'Canton MA', 'Canton CT', 'Canton Township PA', 'Canton NY', 'Canton PA']);
    expect(rows('city of ind')).toEqual(['Indianapolis IN', 'Independence MO', 'Indio CA', 'Indian Trail NC', 'Independence MI', 'Independence KY']);
    expect(rows('town o')).toEqual(['Town of Pecos TX', 'Town of Pines IN']);
    expect(rows('town of')).toEqual(['Town of Pecos TX', 'Town of Pines IN']);
    expect(rows('village of')).toEqual(['Village of Oak Creek AZ', 'Village of Grosse Pointe Shores MI', 'Village of Four Seasons MO', 'Village of the Branch NY', 'Village of Clarkston MI', 'Village of Minnetonka Beach MN']);
  });
});
