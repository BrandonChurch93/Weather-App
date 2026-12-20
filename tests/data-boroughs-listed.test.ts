// The five boroughs of New York are in the place list (kit/spec/DATA.md 9.1, 9.2).
//
// SEEN Dec 19, 2026: "brooklyn" gave Brooklyn Park, Minnesota first and no row of New York; "queens ny" gave
// Queensbury; "bronx" gave Bronxville alone; "staten island" gave no row. The place gazetteer holds New York as one
// city. The gazetteer of county subdivisions holds its five boroughs, each one a row of functional status G.
// STATED by the Census Bureau:
//   https://www.census.gov/library/reference/code-lists/functional-status-codes.html
//     G is an "Active government that is subordinate to another unit of government".
//   https://www.census.gov/geographies/reference-files/2010/geo/state-local-geo-guides-2010/new-york.html
//     "The five boroughs that comprise New York city (one borough in each of the five counties) are not considered
//     to be functioning governmental units." "New York city is coextensive with the five boroughs (MCDs)."
// MEASURED Dec 19, 2026 on the two public files of the block: in the twelve states five rows have status G, these
// five. The estimates file has no row of level 061 for them. A borough's people are its county's (level 050), and
// the bake stops unless the part of New York in that county (level 157) holds every one of them. The five sum to
// 8,478,072, the people the list gives New York.
// Held here:
//   1. the five rows, copied by hand from the two files;
//   2. no place has their name and state, and the places are the places they were;
//   3. Search finds each by its name, with its state, with its kind and with a ZIP code after its state;
//   4. a storm and the Map read the places alone;
//   5. the whole file is under the 0.6 MB of 13 row 13.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { headlineCities } from '../src/data/mapWords';
import { cityRows, namesNear, nextTown, parsePlaces, placeAt, placeId, searchPlaces, stormPlace, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';
import { zoneOfPlace } from '../src/data/zones';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data/places/places.json'), 'utf8');
type Columns = { geoid: string[]; name: string[]; state: string[]; latitude: number[]; longitude: number[]; population: number[]; landSqMi: number[]; zone: number[] };
type Block = { status: string[]; partStatus?: string; count: Record<string, number>; columns: Columns };
const FILE = JSON.parse(TEXT) as { zones: string[]; columns: Columns; subdivisions: Block };
const ALONE = parsePlaces(JSON.parse(TEXT) as unknown);
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const TOWNS = FILE.subdivisions.columns;
const rowsIn = (list: typeof LIST, typed: string): string[] => searchPlaces(list, typed, STATE_NAMES).map((i) => `${placeAt(list, i).name} ${placeAt(list, i).state}`);
const rows = (typed: string): string[] => rowsIn(LIST, typed);

// Copied by hand: GEOID, name and internal point (to 4 decimals) and land from the gazetteer's rows "Bronx borough",
// "Brooklyn borough", "Manhattan borough", "Queens borough" and "Staten Island borough"; the people from the
// estimates file's county rows (July 1, 2024): Bronx, Kings, New York, Queens and Richmond Counties.
const FIVE: [string, string, number, number, number, number][] = [
  ['3600508510', 'Bronx', 40.8487, -73.8529, 1384724, 42.176],
  ['3604710022', 'Brooklyn', 40.635, -73.9506, 2617631, 69.377],
  ['3606144919', 'Manhattan', 40.7766, -73.9702, 1660664, 22.658],
  ['3608160323', 'Queens', 40.6547, -73.8412, 2316841, 108.724],
  ['3608570915', 'Staten Island', 40.5613, -74.1399, 498212, 57.523],
];

describe('The place list: the five boroughs of New York (9.1)', () => {
  it('the block names the status G beside A, B and C, and counts five (the bake\'s own rules: tests/places-towns.test.mjs)', () => {
    expect(FILE.subdivisions.status).toEqual(['A', 'B', 'C']);
    expect(FILE.subdivisions.partStatus).toBe('G');
    expect(FILE.subdivisions.count.parts).toBe(5);
  });
  it.each(FIVE)('%s %s NY: its point, its county\'s people and its land are the files\'', (geoid, name, latitude, longitude, people, land) => {
    const i = TOWNS.geoid.indexOf(geoid);
    expect(i).toBeGreaterThanOrEqual(0);
    expect([TOWNS.name[i], TOWNS.state[i], TOWNS.latitude[i], TOWNS.longitude[i], TOWNS.population[i], TOWNS.landSqMi[i]]).toEqual([name, 'NY', latitude, longitude, people, land]);
    expect(FILE.zones[TOWNS.zone[i]!]).toBe('America/New_York');
    expect(zoneOfPlace(placeId(name, 'NY'))).toBe('America/New_York');
  });
  it('the five hold the people the list gives New York, 8,478,072, and its land to a hundredth of a square mile', () => {
    const city = FILE.columns.name.findIndex((name, i) => name === 'New York' && FILE.columns.state[i] === 'NY');
    expect(FILE.columns.geoid[city]).toBe('3651000');
    expect(FIVE.reduce((sum, row) => sum + row[4], 0)).toBe(8478072);
    expect(FILE.columns.population[city]).toBe(8478072);
    expect(Math.abs(FIVE.reduce((sum, row) => sum + row[5], 0) - FILE.columns.landSqMi[city]!)).toBeLessThan(0.01);
  });
  it('no place has the name and state of a borough, and the places are the places they were', () => {
    const places = new Set(FILE.columns.name.map((name, i) => `${name}|${FILE.columns.state[i]}`));
    for (const [, name] of FIVE) expect(places.has(`${name}|NY`), name).toBe(false);
    expect([ALONE.count, LIST.cities, cityRows(LIST)]).toEqual([32074, 32074, 32074]);
    for (const field of ['name', 'state', 'latitude', 'longitude', 'population'] as const) expect(LIST[field].slice(0, 32074)).toEqual(ALONE[field]);
  });
  it('the ids are the names with the state: staten-island-ny', () => {
    expect(FIVE.map(([, name]) => placeId(name, 'NY'))).toEqual(['bronx-ny', 'brooklyn-ny', 'manhattan-ny', 'queens-ny', 'staten-island-ny']);
  });
});

describe('Search: a borough is found (9.2)', () => {
  it('the places alone do not hold them: "brooklyn" is Brooklyn Park MN, "bronx" Bronxville, "staten island" and "queens ny" nothing', () => {
    expect(rowsIn(ALONE, 'brooklyn')[0]).toBe('Brooklyn Park MN');
    expect(rowsIn(ALONE, 'queens ny')).toEqual([]);
    expect(rowsIn(ALONE, 'bronx')).toEqual(['Bronxville NY']);
    expect(rowsIn(ALONE, 'staten island')).toEqual([]);
    expect(rowsIn(ALONE, 'manhattan')[0]).toBe('Manhattan KS');
  });
  it.each([
    ['brooklyn', ['Brooklyn NY', 'Brooklyn Park MN']],
    ['manhattan', ['Manhattan NY', 'Manhattan KS']],
    ['queens', ['Queens NY', 'Queensbury NY']],
    ['bronx', ['Bronx NY', 'Bronxville NY']],
    ['staten island', ['Staten Island NY']],
  ])('"%s" begins %j, the larger first', (typed, first) => {
    expect(rows(typed).slice(0, first.length)).toEqual(first);
  });
  it.each([
    ['brooklyn, ny', 'Brooklyn NY'], ['Brooklyn, New York', 'Brooklyn NY'], ['BROOKLYN NY', 'Brooklyn NY'], ['brooklyn ny', 'Brooklyn NY'],
    ['manhattan, ny', 'Manhattan NY'], ['bronx, new york', 'Bronx NY'], ['queens ny', 'Queens NY'], ['staten island, new york', 'Staten Island NY'],
    ['staten island, ny 10301', 'Staten Island NY'], ['manhattan, ny, usa', 'Manhattan NY'],
  ])('with its state: "%s" gives %s first', (typed, first) => {
    expect(rows(typed)[0]).toBe(first);
  });
  it.each([
    ['bronx borough', 'Bronx NY'], ['brooklyn borough', 'Brooklyn NY'], ['borough of queens', 'Queens NY'], ['queens borough ny', 'Queens NY'],
    ['statenisland', 'Staten Island NY'], ['staten is ny', 'Staten Island NY'], ['brookyln', 'Brooklyn NY'], ['manhatten', 'Manhattan NY'], ['staten iland', 'Staten Island NY'],
  ])('with its kind, run together, short or with a wrong letter: "%s" gives %s first', (typed, first) => {
    expect(rows(typed)[0]).toBe(first);
  });
  it('the other places of the name keep their rows: Manhattan KS by its state, Brooklyn Park and Queensbury by their names', () => {
    expect(rows('manhattan ks')).toEqual(['Manhattan KS']);
    expect(rows('brooklyn park')).toEqual(['Brooklyn Park MN', 'Brooklyn Park MD']);
    expect(rows('queensbury')).toEqual(['Queensbury NY']);
  });
  it('"new york" gives the rows it gave, the city first', () => {
    for (const typed of ['new york', 'new york city', 'new york, ny', 'new york ny']) expect(rows(typed), typed).toEqual(rowsIn(ALONE, typed));
    expect(rows('new york')[0]).toBe('New York NY');
  });
  it('the first letters of a borough give it among the names that begin so, the larger first', () => {
    expect(rows('st')).toEqual(['Staten Island NY', 'Stockton CA', 'St. Paul MN', 'St. Louis MO', 'St. Petersburg FL', 'Stamford CT']);
    expect(rows('br').slice(0, 3)).toEqual(['Brooklyn NY', 'Bronx NY', 'Brownsville TX']);
    expect(rows('ma').slice(0, 2)).toEqual(['Manhattan NY', 'Madison WI']);
  });
  it('a county is not a borough, and a kind alone finds nothing', () => {
    for (const typed of ['kings county', 'new york county', 'borough', 'zzzz borough']) expect(rows(typed), typed).toEqual([]);
  });
});

describe('The boroughs: a storm and the Map read the places alone (9.1)', () => {
  it('a storm over each borough has the place, the next town and the names near it that it had', () => {
    for (const [, , latitude, longitude] of FIVE) {
      const box: [number, number][] = [[longitude - 0.05, latitude - 0.05], [longitude + 0.05, latitude - 0.05], [longitude + 0.05, latitude + 0.05], [longitude - 0.05, latitude + 0.05], [longitude - 0.05, latitude - 0.05]];
      expect(stormPlace(LIST, { polygons: [box] }, null)).toEqual(stormPlace(ALONE, { polygons: [box] }, null));
      expect(stormPlace(LIST, { polygons: [] }, { latitude, longitude })).toEqual(stormPlace(ALONE, { polygons: [] }, { latitude, longitude }));
      expect(namesNear(LIST, { latitude, longitude })).toEqual(namesNear(ALONE, { latitude, longitude }));
      for (const going of [0, 90, 180, 270]) {
        const from = { latitude: latitude - 0.43 * Math.cos((going * Math.PI) / 180), longitude: longitude - (0.43 * Math.sin((going * Math.PI) / 180)) / Math.cos((latitude * Math.PI) / 180) };
        expect(nextTown(LIST, from, going)).toEqual(nextTown(ALONE, from, going));
      }
    }
  });
  it('the Map\'s cities are what they were', () => {
    expect(headlineCities([], LIST)).toEqual(headlineCities([], ALONE));
  });
});

describe('The boroughs: the size of the place list (13 row 13)', () => {
  it('the whole file is under 0.6 MB with gzip', () => {
    expect(gzipSync(TEXT, { level: 9 }).length).toBeLessThan(600000);
  });
});
