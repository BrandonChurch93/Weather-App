// A town whose name a place elsewhere in its state has (kit/spec/DATA.md 9.1, 9.2).
//
// SEEN Dec 19, 2026: "clinton mi" gave the village of Clinton, Michigan (2,485 people, Lenawee County) and no row for
// Clinton charter township (101,359 people, Macomb County, 65 miles away). A place stood for every town of its name
// in its state, so 84 towns of 5,000 people or more whose namesake lies more than 10 miles off had no row.
// The rule (pipeline/places/bake.mjs): a place stands for a town of its name where it lies within 10 miles of the
// town's point, the app's own line between here and the next town (NEXT_TOWN_MILES); farther off the town is another
// community and is listed with its kind after its name: "Township" (a charter township too) or "Town". Of two such
// towns of one name in one state the larger stands, as 9.1 keeps the larger of two places.
// MEASURED Dec 19, 2026 from the 2024 gazetteer of county subdivisions and the July 1, 2024 estimates: of the 620
// towns whose name a place of their state has, 536 lie within 10 miles of it and are left to it; 84 lie farther; 67
// of those are listed, and 17 have the name and kind of a larger one.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { headlineCities } from '../src/data/mapWords';
import { NEXT_TOWN_MILES, cityRows, milesBetween, parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
type Columns = { geoid: string[]; name: string[]; state: string[]; latitude: number[]; longitude: number[]; population: number[]; landSqMi: number[]; zone: number[] };
const FILE = JSON.parse(TEXT) as { zones: string[]; columns: Columns; subdivisions: { placeMiles: number; count: Record<string, number>; columns: Columns } };
const PLACES = FILE.columns;
const TOWNS = FILE.subdivisions.columns;
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const ALONE = parsePlaces(JSON.parse(TEXT) as unknown);
const rows = (typed: string): string[] => searchPlaces(LIST, typed, STATE_NAMES).map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);
const KIND = / (Township|Town)$/;
const placeOf = new Map(PLACES.name.map((name, i) => [`${name}|${PLACES.state[i]}`, i]));
const withKind = TOWNS.name.map((_, i) => i).filter((i) => KIND.test(TOWNS.name[i]!));

describe('The place list: a town whose name a place elsewhere in its state has (9.1)', () => {
  it('the line is 10 miles, the app\'s own line between here and the next town', () => {
    expect(FILE.subdivisions.placeMiles).toBe(10);
    expect(FILE.subdivisions.placeMiles).toBe(NEXT_TOWN_MILES[0]);
  });
  it('the counts are the ones measured: 536 left to a place within 10 miles, 84 with a place farther off, 48 left to a larger town, 1,015 listed, 67 of them with their kind; 1,020 rows with the five boroughs', () => {
    const { placeStands, placeElsewhere, sameName, subdivisions, fromPeople, parts } = FILE.subdivisions.count;
    expect([placeStands, placeElsewhere, sameName, parts, subdivisions]).toEqual([536, 84, 48, 5, 1020]);
    expect(fromPeople! - placeStands! - sameName! + parts!).toBe(subdivisions);
    expect(withKind.length).toBe(67);
    expect(TOWNS.name.length).toBe(1020);
  });
  // Copied by hand from the gazetteer (GEOID, name, point to 4 decimals) and the estimates file (July 1, 2024).
  it.each([
    ['2609916520', 'Clinton Township', 'MI', 42.5903, -82.917, 101359], // "Clinton charter township", 42.590344, -82.916952; the village of Clinton is 64.6 miles away
    ['2609972820', 'Shelby Township', 'MI', 42.6731, -83.0366, 80425], // "Shelby charter township", 42.673107, -83.03656; the village of Shelby is 179.9 miles away
    ['3403524900', 'Franklin Township', 'NJ', 40.4769, -74.5504, 69862], // "Franklin township" of Somerset County, 40.476872, -74.550447; the borough of Franklin is 43.7 miles away
    ['3401577180', 'Washington Township', 'NJ', 39.7484, -75.0691, 49756], // "Washington township" of Gloucester County, 39.748424, -75.069092; the borough of Washington is 69.9 miles away
    ['3400776220', 'Voorhees Township', 'NJ', 39.8486, -74.9528, 31473], // "Voorhees township", 39.84857, -74.952843; the census place Voorhees is 50.1 miles away
    ['3607177992', 'Wallkill Town', 'NY', 41.4894, -74.4005, 31401], // "Wallkill town", 41.489363, -74.400492; the census place Wallkill is 14.7 miles away
  ] as const)('%s is %s %s', (geoid, name, state, latitude, longitude, population) => {
    const i = TOWNS.geoid.indexOf(geoid);
    expect(i).toBeGreaterThanOrEqual(0);
    expect([TOWNS.name[i], TOWNS.state[i], TOWNS.latitude[i], TOWNS.longitude[i], TOWNS.population[i]]).toEqual([name, state, latitude, longitude, population]);
  });
  it('each town listed with its kind has a place of its name alone in its state, more than 10 miles from it', () => {
    const wrong: string[] = [];
    for (const i of withKind) {
      const p = placeOf.get(`${TOWNS.name[i]!.replace(KIND, '')}|${TOWNS.state[i]}`);
      if (p === undefined || milesBetween(TOWNS.latitude[i]!, TOWNS.longitude[i]!, PLACES.latitude[p]!, PLACES.longitude[p]!) <= 10) wrong.push(`${TOWNS.name[i]} ${TOWNS.state[i]}`);
    }
    expect(wrong).toEqual([]);
  });
  it('each other town has no place of its name in its state', () => {
    expect(TOWNS.name.filter((name, i) => !KIND.test(name) && placeOf.has(`${name}|${TOWNS.state[i]}`))).toEqual([]);
  });
  it('the kind is one word after the name, in one of two forms, and never "Charter"', () => {
    expect(TOWNS.name.filter((name) => /charter/i.test(name) || /(Township|Town) (Township|Town)$/.test(name) || /(^| )[a-z][^ ]*$/.test(name))).toEqual([]);
    expect([withKind.filter((i) => TOWNS.name[i]!.endsWith(' Township')).length, withKind.filter((i) => TOWNS.name[i]!.endsWith(' Town')).length]).toEqual([62, 5]);
  });
  it('a place within 10 miles stands for its town: no Hempstead Town NY, no Saginaw Township MI', () => {
    const names = new Set(TOWNS.name.map((name, i) => `${name} ${TOWNS.state[i]}`));
    for (const name of ['Hempstead Town NY', 'Hempstead NY', 'Saginaw Township MI', 'Saginaw MI', 'Brookhaven Town NY']) expect(names.has(name)).toBe(false);
    expect(rows('hempstead ny')[0]).toBe('Hempstead NY');
    expect(rows('saginaw mi')[0]).toBe('Saginaw MI');
  });
  it('the places are the places they were, and a storm and the Map still read them alone', () => {
    expect([ALONE.count, LIST.cities, cityRows(LIST), LIST.count]).toEqual([32074, 32074, 32074, 32074 + 1020]);
    expect(headlineCities([], LIST)).toEqual(headlineCities([], ALONE));
  });
});

describe('Search: a town whose name a place elsewhere in its state has is found (9.2)', () => {
  it.each([
    ['clinton mi', ['Clinton Township MI', 'Clinton MI']],
    ['shelby mi', ['Shelby Township MI', 'Shelby MI']],
    ['voorhees nj', ['Voorhees Township NJ', 'Voorhees NJ']],
    ['marlboro nj', ['Marlboro Township NJ', 'Marlboro NJ']],
    ['northampton pa', ['Northampton Township PA', 'Northampton PA']],
    ['raritan nj', ['Raritan Township NJ', 'Raritan NJ']],
    ['wallkill', ['Wallkill Town NY', 'Wallkill NY']],
  ])('"%s" gives the town and the place, the larger first', (typed, found) => {
    expect(rows(typed)).toEqual(found);
  });
  it.each([
    ['clinton township', 'Clinton Township MI'],
    ['Clinton Township, MI', 'Clinton Township MI'],
    ['CLINTON TOWNSHIP mi', 'Clinton Township MI'],
    ['clinton township michigan', 'Clinton Township MI'],
    ['clintontownship', 'Clinton Township MI'],
    ['shelby township', 'Shelby Township MI'],
    ['franklin township nj', 'Franklin Township NJ'],
    ['washington township nj', 'Washington Township NJ'],
    ['middletown township', 'Middletown Township PA'],
    ['east hampton town', 'East Hampton Town NY'],
  ])('typed with its kind, in any letter case: "%s" gives %s first', (typed, first) => {
    expect(rows(typed)[0]).toBe(first);
  });
  it('of two such towns of one name and one state the larger stands: Washington Township NJ is the one of 49,756 people', () => {
    const i = searchPlaces(LIST, 'washington township nj', STATE_NAMES)[0]!;
    expect([LIST.name[i], LIST.state[i], LIST.population[i], LIST.latitude[i], LIST.longitude[i]]).toEqual(['Washington Township', 'NJ', 49756, 39.7484, -75.0691]);
    expect(rows('washington township').slice(0, 2)).toEqual(['Washington Township NJ', 'Washington Township PA']);
  });
  it('every one of the 67, typed with its state, is in the rows, and first', () => {
    const wrong: string[] = [];
    for (const t of withKind) {
      const i = ALONE.count + t;
      for (const typed of [`${LIST.name[i]} ${LIST.state[i]!.toLowerCase()}`, `${LIST.name[i]}, ${LIST.state[i]}`]) if (searchPlaces(LIST, typed, STATE_NAMES)[0] !== i) wrong.push(typed);
    }
    expect(wrong).toEqual([]);
  });
  it('"Wash" is still Washington DC first, as tools/places.mjs holds', () => {
    expect(rows('Wash')).toEqual(['Washington DC', 'Washington Township NJ', 'Washington UT', 'Washington MI', 'Washougal WA', 'Washington IL']);
  });
  it('a town left to the place within 10 miles is found by the place: "saginaw mi" is Saginaw MI alone', () => {
    expect(rows('saginaw mi')).toEqual(['Saginaw MI']);
  });
});
