// The towns and townships the place list did not hold (kit/spec/DATA.md 9.1, 9.2).
//
// SEEN Dec 19, 2026: "edison" gave Edison of Georgia (1,208 people) and four more, and not Edison, New Jersey
// (110,002); "natick", "north hempstead", "upper darby" and "lower merion" gave no row. The place gazetteer holds
// cities, villages, boroughs and census places. In twelve states (CT, ME, MA, MI, MN, NH, NJ, NY, PA, RI, VT, WI)
// a town or township is a government of its own, and it stands in the gazetteer of county subdivisions.
// STATED by the Census Bureau's glossary (https://www.census.gov/programs-surveys/geography/about/glossary.html):
// the minor civil divisions of these twelve states "also serve as general-purpose local governments that can
// perform the same governmental functions as incorporated places".
// MEASURED Dec 19, 2026 from the two public files below: 8,389 active governments in the twelve states, 1,599 of
// 5,000 people or more; 620 of those have the name of a place of their state: 536 lie within 10 miles of it and are
// left to it, and of the 84 farther off 67 are listed with their kind after their name
// (tests/data-towns-same-name-elsewhere.test.ts); 48 have the name of a larger town of their state, which stands;
// 1,015 are listed. With them stand the five boroughs of New York, which the same gazetteer holds
// (tests/data-boroughs-listed.test.ts): 1,020 rows.
//   https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_cousubs_national.zip
//   https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/cities/totals/sub-est2024.csv
// Held here:
//   1. the file's block `subdivisions`: its fields, its counts, and rows copied from the two files by hand;
//   2. the places of 9.1 are the places they were, and a storm and the Map read them alone;
//   3. Search finds a town by its name, with its state, in any letter case;
//   4. two rows never share a name and a state, or an id;
//   5. a block that is not whole leaves the places alone;
//   6. a town's clock is its own zone's;
//   7. the whole file is under the 0.6 MB of 13 row 13.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { headlineCities } from '../src/data/mapWords';
import { cityRows, namesNear, nextTown, parsePlaces, placeAt, placeId, searchPlaces, stormPlace, withSubdivisions } from '../src/data/places';
import { shippedPlaces } from '../src/data/shipped';
import { STATE_NAMES } from '../src/data/states';
import { SUBDIVISION_ZONES, zoneOfPlace } from '../src/data/zones';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data/places/places.json'), 'utf8');
type Columns = { geoid: string[]; name: string[]; state: string[]; latitude: number[]; longitude: number[]; population: number[]; landSqMi: number[]; zone: number[] };
type Block = { credit: string; sources: string[]; states: string[]; status: string[]; fromPeople: number; order: string; count: Record<string, number>; fields: string[]; columns: Columns };
const FILE = JSON.parse(TEXT) as { zones: string[]; fields: string[]; count: Record<string, number>; columns: Columns; subdivisions: Block };
const ALONE = parsePlaces(JSON.parse(TEXT) as unknown);
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const TOWNS = FILE.subdivisions?.columns;
const rowsIn = (list: typeof LIST, typed: string): string[] => searchPlaces(list, typed, STATE_NAMES).map((i) => `${placeAt(list, i).name} ${placeAt(list, i).state}`);
const rows = (typed: string): string[] => rowsIn(LIST, typed);
const TWELVE = ['CT', 'ME', 'MA', 'MI', 'MN', 'NH', 'NJ', 'NY', 'PA', 'RI', 'VT', 'WI'];

describe('The place list: the county subdivisions beside the places (9.1)', () => {
  it('the block names its two public files, its twelve states, its statuses and its floor of 5,000 people', () => {
    const block = FILE.subdivisions;
    expect(block.credit).toBe('U.S. Census Bureau');
    expect(block.sources).toEqual([
      'https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_cousubs_national.zip',
      'https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/cities/totals/sub-est2024.csv',
    ]);
    expect(block.states).toEqual(TWELVE);
    expect(block.status).toEqual(['A', 'B', 'C']);
    expect(block.fromPeople).toBe(5000);
    expect(block.fields).toEqual(FILE.fields);
    expect(Object.keys(block.columns)).toEqual(FILE.fields);
  });
  it('the counts are the ones measured: 36,421 rows, 12,045 in the twelve states, 8,389 governments, 1,599 of 5,000 or more, 1,015 listed and five boroughs', () => {
    expect(FILE.subdivisions.count).toEqual({ gazetteer: 36421, states: 12045, governments: 8389, noEstimate: 0, fromPeople: 1599, placeStands: 536, placeElsewhere: 84, sameName: 48, parts: 5, subdivisions: 1020 });
    for (const field of FILE.fields) expect((TOWNS as unknown as Record<string, unknown[]>)[field]!.length).toBe(1020);
  });
  it('by state: PA 295, MI 154, NJ 146, NY 140 with the boroughs, MA 105, CT 80, NH 33, RI 24, ME 16, WI 16, VT 6, MN 5', () => {
    const by: Record<string, number> = {};
    for (const state of TOWNS.state) by[state] = (by[state] ?? 0) + 1;
    expect(by).toEqual({ PA: 295, MI: 154, NJ: 146, NY: 140, MA: 105, CT: 80, NH: 33, RI: 24, ME: 16, WI: 16, VT: 6, MN: 5 });
  });
  // Copied by hand from the gazetteer (GEOID, name, land area, point to 4 decimals) and the estimates file (July 1, 2024).
  it.each([
    ['3402320230', 'Edison', 'NJ', 40.5044, -74.3488, 110002, 30.082, 'America/New_York'], // "Edison township", 40.504396, -74.348843
    ['2501743895', 'Natick', 'MA', 42.2848, -71.3488, 37316, 14.959, 'America/New_York'], // "Natick town", 42.284822, -71.348811
    ['3605953000', 'North Hempstead', 'NY', 40.8034, -73.6784, 237692, 53.543, 'America/New_York'], // "North Hempstead town", 40.803357, -73.678402
    ['2616313120', 'Canton', 'MI', 42.3075, -83.4858, 99793, 36.13, 'America/New_York'], // "Canton charter township", 42.307541, -83.485775
    ['3402129310', 'Hamilton', 'NJ', 40.2063, -74.6753, 93911, 39.448, 'America/New_York'], // "Hamilton township" of Mercer County, 40.206266, -74.675274
  ] as const)('%s is %s %s', (geoid, name, state, latitude, longitude, population, landSqMi, zone) => {
    const i = TOWNS.geoid.indexOf(geoid);
    expect(i).toBeGreaterThanOrEqual(0);
    expect([TOWNS.name[i], TOWNS.state[i], TOWNS.latitude[i], TOWNS.longitude[i], TOWNS.population[i], TOWNS.landSqMi[i], FILE.zones[TOWNS.zone[i]!]]).toEqual([name, state, latitude, longitude, population, landSqMi, zone]);
  });
  it('each row: a GEOID of 10 digits, in order, each once; one of the twelve states; 5,000 people or more; a point to 4 decimals', () => {
    const decimals = (x: number): number => (String(x).split('.')[1] ?? '').length;
    for (let i = 0; i < TOWNS.name.length; i += 1) {
      expect(TOWNS.geoid[i]).toMatch(/^\d{10}$/);
      if (i > 0) expect(TOWNS.geoid[i]! > TOWNS.geoid[i - 1]!).toBe(true);
      expect(TWELVE).toContain(TOWNS.state[i]);
      expect(Number.isInteger(TOWNS.population[i]) && TOWNS.population[i]! >= 5000).toBe(true);
      expect(decimals(TOWNS.latitude[i]!) <= 4 && decimals(TOWNS.longitude[i]!) <= 4).toBe(true);
      expect(TOWNS.latitude[i]! > 38 && TOWNS.latitude[i]! < 48 && TOWNS.longitude[i]! > -98 && TOWNS.longitude[i]! < -66).toBe(true);
      expect(TOWNS.landSqMi[i]! > 0).toBe(true);
    }
  });
  it('no name ends in its kind, but the 67 whose name a place elsewhere in its state has: those end in "Township" or "Town"', () => {
    expect(TOWNS.name.filter((name) => /(^| )[a-z][^ ]*$/.test(name) || / (charter|plantation)$/i.test(name))).toEqual([]);
    expect(TOWNS.name.filter((name) => / (township|town)$/i.test(name)).length).toBe(67);
  });
  it('a name of two parts stays whole: Parsippany-Troy Hills NJ, Manchester-by-the-Sea MA', () => {
    expect(rows('parsippany-troy hills')).toEqual(['Parsippany-Troy Hills NJ']);
    expect(rows('manchester-by-the-sea')).toEqual(['Manchester-by-the-Sea MA']);
  });
});

describe('The place list: the places of 9.1 are the places they were', () => {
  it('32,074 places; with the towns and the boroughs after them 33,094 rows, the first 32,074 the places', () => {
    expect(FILE.columns.name.length).toBe(32074);
    expect(FILE.count.places).toBe(32074);
    expect([ALONE.count, ALONE.cities, cityRows(ALONE)]).toEqual([32074, undefined, 32074]);
    expect([LIST.count, LIST.cities, cityRows(LIST)]).toEqual([33094, 32074, 32074]);
    for (const field of ['name', 'state', 'latitude', 'longitude', 'population'] as const) expect(LIST[field].slice(0, 32074)).toEqual(ALONE[field]);
    expect(LIST.land!.length).toBe(33094);
  });
  it('the file as it was is the file up to the block: the same text, byte for byte', () => {
    const at = TEXT.indexOf(',"subdivisions":');
    expect(at).toBeGreaterThan(0);
    const before = JSON.parse(`${TEXT.slice(0, at)}}`) as Record<string, unknown>;
    expect(Object.keys(before)).toEqual(Object.keys(FILE).filter((key) => key !== 'subdivisions'));
    expect(TEXT.slice(at).startsWith(',"subdivisions":{"credit":')).toBe(true);
  });
  it('no two rows of the whole list share a name and a state, or an id', () => {
    const names = new Set<string>();
    const ids = new Set<string>();
    for (let i = 0; i < LIST.count; i += 1) {
      names.add(`${LIST.name[i]}|${LIST.state[i]}`);
      ids.add(placeId(LIST.name[i]!, LIST.state[i]!));
    }
    expect([names.size, ids.size]).toEqual([33094, 33094]);
  });
  it('a storm reads the places alone: its place, its next town and the names near it are what they were', () => {
    // Round the largest towns listed: North Hempstead NY, Edison NJ, Canton MI, Upper Darby PA, Natick MA.
    const spots: [number, number][] = [[40.8034, -73.6784], [40.5044, -74.3488], [42.3075, -83.4858], [39.949, -75.2891], [42.2848, -71.3488]];
    for (const [latitude, longitude] of spots) {
      const box: [number, number][] = [[longitude - 0.05, latitude - 0.05], [longitude + 0.05, latitude - 0.05], [longitude + 0.05, latitude + 0.05], [longitude - 0.05, latitude + 0.05], [longitude - 0.05, latitude - 0.05]];
      expect(stormPlace(LIST, { polygons: [box] }, null)).toEqual(stormPlace(ALONE, { polygons: [box] }, null));
      expect(stormPlace(LIST, { polygons: [] }, { latitude, longitude })).toEqual(stormPlace(ALONE, { polygons: [] }, { latitude, longitude }));
      expect(namesNear(LIST, { latitude, longitude })).toEqual(namesNear(ALONE, { latitude, longitude }));
      for (const going of [0, 45, 90, 135, 180, 225, 270, 315]) {
        // From 30 miles before the town on the way to it, so the town lies ahead.
        const from = { latitude: latitude - 0.43 * Math.cos((going * Math.PI) / 180), longitude: longitude - (0.43 * Math.sin((going * Math.PI) / 180)) / Math.cos((latitude * Math.PI) / 180) };
        expect(nextTown(LIST, from, going)).toEqual(nextTown(ALONE, from, going));
      }
    }
  });
  it('the Map reads the places alone: its cities are what they were', () => {
    expect(headlineCities([], LIST)).toEqual(headlineCities([], ALONE));
    // A town a visitor saved is on the Map as any saved place is.
    const saved = [{ id: 'edison-nj', name: 'Edison', state: 'NJ', latitude: 40.5044, longitude: -74.3488 }];
    expect(headlineCities(saved, LIST).filter((city) => city.id === 'edison-nj')).toEqual([{ ...saved[0], population: 0 }]);
  });
});

describe('Search: a town or township is found (9.2)', () => {
  it.each([
    ['edison', 'Edison NJ'],
    ['natick', 'Natick MA'],
    ['north hempstead', 'North Hempstead NY'],
    ['upper darby', 'Upper Darby PA'],
    ['lower merion', 'Lower Merion PA'],
    ['cherry hill', 'Cherry Hill NJ'],
    ['bensalem', 'Bensalem PA'],
    ['greenburgh', 'Greenburgh NY'],
    ['ramapo', 'Ramapo NY'],
    ['macomb', 'Macomb MI'],
    ['brick', 'Brick NJ'],
  ])('"%s" gives %s first, and the places alone did not hold it', (typed, first) => {
    expect(rows(typed)[0]).toBe(first);
    expect(rowsIn(ALONE, typed)).not.toContain(first);
  });
  it.each(['Edison, NJ', 'EDISON, nj', 'edison nj', 'edison new jersey', 'eDiSoN', 'edison, new jersey'])('in any letter case, with its state: "%s" gives Edison NJ first', (typed) => {
    expect(rows(typed)[0]).toBe('Edison NJ');
  });
  it('"edison" keeps the rows it had after the town', () => {
    expect(rowsIn(ALONE, 'edison')).toEqual(['Edison GA', 'Edison OH', 'Edison WA', 'Edison NE', 'Edison CA']);
    expect(rows('edison')).toEqual(['Edison NJ', 'Edison GA', 'Edison OH', 'Edison WA', 'Edison NE', 'Edison CA']);
  });
  it('typed with no space between its words: "northhempstead", "upperdarby", "cherryhill nj"', () => {
    expect(rows('northhempstead')).toEqual(['North Hempstead NY']);
    expect(rows('upperdarby')).toEqual(['Upper Darby PA']);
    expect(rows('cherryhill nj')[0]).toBe('Cherry Hill NJ');
  });
  it('the order is 9.2 as it stands, the larger first: "canton" is Canton MI (99,793) before Canton OH', () => {
    expect(rows('canton').slice(0, 2)).toEqual(['Canton MI', 'Canton OH']);
    expect(rows('hamilton').slice(0, 2)).toEqual(['Hamilton NJ', 'Hamilton OH']);
    expect(rows('amherst').slice(0, 2)).toEqual(['Amherst NY', 'Amherst Town MA']);
  });
  it('every one of the 1,020, typed with its state code or with a comma and its state, is in the rows, and first but for 16', () => {
    const notFirst = new Set<string>();
    const absent: string[] = [];
    for (let i = LIST.cities!; i < LIST.count; i += 1) {
      const me = `${LIST.name[i]} ${LIST.state[i]}`;
      for (const typed of [`${LIST.name[i]} ${LIST.state[i]!.toLowerCase()}`, `${LIST.name[i]}, ${LIST.state[i]}`]) {
        const found = searchPlaces(LIST, typed, STATE_NAMES);
        if (!found.includes(i)) absent.push(typed);
        else if (found[0] !== i) notFirst.add(me);
      }
    }
    expect(absent).toEqual([]);
    // Each stands second, under a larger place of its state whose name begins with its own (Eastham under Easthampton).
    expect([...notFirst].sort()).toEqual(['Allen PA', 'Eastham MA', 'Harris PA', 'Hazle PA', 'Madison MI', 'Middle NJ', 'Newbury MA', 'Niagara NY', 'Rose MI', 'Saratoga NY', 'Union PA', 'White Bear MN', 'White PA', 'Wilkins PA', 'Williams MI', 'Williams PA']);
  });
  it('typed alone, 975 of the 1,020 are in the six rows; the other 45 stand under larger places of other states and need their state', () => {
    let within = 0;
    for (let i = LIST.cities!; i < LIST.count; i += 1) if (searchPlaces(LIST, LIST.name[i]!, STATE_NAMES).includes(i)) within += 1;
    expect(within).toBe(975);
    expect(rows('canton')).not.toContain('Canton CT');
    expect(rows('canton ct')[0]).toBe('Canton CT');
  });
});

describe('Search: one row a name and a state (9.1)', () => {
  it('a place stands before a town of its name: Hempstead NY is the village of 9.1, and North Hempstead is new', () => {
    const village = rowsIn(ALONE, 'hempstead ny')[0];
    expect(village).toBe('Hempstead NY');
    expect(rows('hempstead ny')[0]).toBe('Hempstead NY');
    expect(searchPlaces(LIST, 'hempstead ny', STATE_NAMES)[0]).toBeLessThan(LIST.cities!);
    expect(rows('hempstead')).toContain('North Hempstead NY');
  });
  it('of two towns of one name in one state the larger stands: Hamilton NJ is the one of 93,911 people', () => {
    const i = searchPlaces(LIST, 'hamilton nj', STATE_NAMES)[0]!;
    expect([LIST.name[i], LIST.state[i], LIST.population[i], LIST.latitude[i], LIST.longitude[i]]).toEqual(['Hamilton', 'NJ', 93911, 40.2063, -74.6753]);
    const monroe = searchPlaces(LIST, 'monroe nj', STATE_NAMES)[0]!;
    expect([LIST.name[monroe], LIST.population[monroe]]).toEqual(['Monroe', 50157]);
  });
});

describe('Search: the texts held before the towns came give the rows they gave', () => {
  it.each(['new me', 'fort wa', 'Sea', 'st. louis, mo', 'saint paul, mn', 'new york city, ny', 'greeley co', 'de mo', 's point', 'n city', 'n la', 'lamar', 'Sea, OR', 'Nash', 'Baton', 'lasvegas', 'mountpleasant mi', 'littlerock'])('"%s"', (typed) => {
    expect(rowsIn(ALONE, typed).length).toBeGreaterThan(0);
    expect(rows(typed)).toEqual(rowsIn(ALONE, typed));
  });
  // 'new york cit' stood here: a word Search leaves out, begun after a whole name, is read now
  // (data-search-word-begun.test.ts).
  it.each(['sea tac', 'la vegas', 'de moines', 'la jolla', 'zz', 'boise xx', 'b id', 'zzzz id', 'egas', 'n lasvegas', 'seattle, tx'])('"%s" still finds nothing', (typed) => {
    expect(rows(typed)).toEqual([]);
  });
  it('"Wash" is Washington DC first, as tools/places.mjs holds; a town of 5,000 or more may stand in the rows after', () => {
    expect(rows('Wash')[0]).toBe('Washington DC');
    expect(rows('Wash')).toContain('Washington MI');
  });
});

describe('The place list: a block that is not whole leaves the places alone', () => {
  const raw = (): Record<string, unknown> => JSON.parse(TEXT) as Record<string, unknown>;
  const block = (list: Record<string, unknown>): { columns: Record<string, unknown[]> } => list.subdivisions as { columns: Record<string, unknown[]> };
  it('no block: the list is given back as it came', () => {
    const list = raw();
    delete list.subdivisions;
    expect(withSubdivisions(list)).toBe(list);
    expect(parsePlaces(withSubdivisions(list)).count).toBe(32074);
  });
  it.each([
    ['a field missing', (list: Record<string, unknown>) => { delete block(list).columns.longitude; }],
    ['a field shorter than the names', (list: Record<string, unknown>) => { block(list).columns.population!.pop(); }],
    ['a name that is no text', (list: Record<string, unknown>) => { block(list).columns.name![3] = 7; }],
    ['an empty name', (list: Record<string, unknown>) => { block(list).columns.name![3] = ''; }],
    ['a state that is no text', (list: Record<string, unknown>) => { block(list).columns.state![3] = null; }],
    ['a point that is no number', (list: Record<string, unknown>) => { block(list).columns.latitude![3] = '40.5'; }],
    ['a point that is not finite', (list: Record<string, unknown>) => { block(list).columns.longitude![3] = Number.NaN; }],
    ['people that are text', (list: Record<string, unknown>) => { block(list).columns.population![3] = 'many'; }],
    ['no rows', (list: Record<string, unknown>) => { for (const field of Object.keys(block(list).columns)) block(list).columns[field] = []; }],
    ['columns that are a list', (list: Record<string, unknown>) => { (list.subdivisions as Record<string, unknown>).columns = []; }],
    ['a block that is text', (list: Record<string, unknown>) => { list.subdivisions = 'towns'; }],
  ])('%s', (_name, spoil) => {
    const list = raw();
    spoil(list);
    expect(withSubdivisions(list)).toBe(list);
    const read = parsePlaces(withSubdivisions(list));
    expect([read.count, read.cities]).toEqual([32074, undefined]);
  });
  it.each([null, 7, 'text', [], {}, { columns: 7 }])('what is no list at all is given back: %j', (value) => {
    expect(withSubdivisions(value)).toBe(value);
  });
  it('the list read is not the list given: the file\'s own lists are not made longer', () => {
    const list = raw();
    const names = (list.columns as Record<string, unknown[]>).name!;
    withSubdivisions(list);
    expect(names.length).toBe(32074);
  });
  it('`cities` is read only where it is a whole number within the list', () => {
    const base = { columns: { name: ['A', 'B'], state: ['NJ', 'NJ'], latitude: [40, 41], longitude: [-74, -75], population: [1, 2] } };
    expect(parsePlaces({ ...base, cities: 1 }).cities).toBe(1);
    for (const cities of [-1, 3, 1.5, '1', null, Number.NaN]) expect(parsePlaces({ ...base, cities }).cities).toBeUndefined();
  });
});

describe('The place list as the app loads it', () => {
  it('holds the towns after the places', async () => {
    const list = parsePlaces(await shippedPlaces());
    expect([list.count, list.cities]).toEqual([33094, 32074]);
    expect(searchPlaces(list, 'natick', STATE_NAMES).map((i) => `${list.name[i]} ${list.state[i]}`)).toEqual(['Natick MA']);
  });
});

describe('A town\'s clock (DATA section 3)', () => {
  it('each of the 1,020 has the zone the list gives it', () => {
    const wrong: string[] = [];
    for (let i = 0; i < TOWNS.name.length; i += 1) {
      const id = placeId(TOWNS.name[i]!, TOWNS.state[i]!);
      if (zoneOfPlace(id) !== FILE.zones[TOWNS.zone[i]!]) wrong.push(id);
    }
    expect(wrong).toEqual([]);
  });
  it('the towns whose zone is not their state\'s first one are the ones zones.ts names: Breitung MI, on Central time', () => {
    const first: Record<string, number> = {};
    const counts: Record<string, Record<number, number>> = {};
    for (let i = 0; i < FILE.columns.state.length; i += 1) ((counts[FILE.columns.state[i]!] ??= {})[FILE.columns.zone[i]!] = (counts[FILE.columns.state[i]!]![FILE.columns.zone[i]!] ?? 0) + 1);
    for (const [state, of] of Object.entries(counts)) first[state] = Number(Object.entries(of).sort((a, b) => b[1] - a[1] || Number(a[0]) - Number(b[0]))[0]![0]);
    const made: Record<string, number> = {};
    for (let i = 0; i < TOWNS.name.length; i += 1) if (TOWNS.zone[i] !== first[TOWNS.state[i]!]) made[placeId(TOWNS.name[i]!, TOWNS.state[i]!)] = TOWNS.zone[i]!;
    expect(made).toEqual({ 'breitung-mi': 1 });
    expect(SUBDIVISION_ZONES).toEqual(made);
    expect(zoneOfPlace('breitung-mi')).toBe('America/Chicago');
    expect(zoneOfPlace('canton-mi')).toBe('America/New_York');
    expect(zoneOfPlace('edison-nj')).toBe('America/New_York');
  });
});

describe('The size of the place list (13 row 13)', () => {
  it('the whole file, towns and all, is under 0.6 MB with gzip; the towns cost under 24,000 bytes of it', () => {
    const whole = gzipSync(TEXT, { level: 9 }).length;
    const alone = gzipSync(`${TEXT.slice(0, TEXT.indexOf(',"subdivisions":'))}}\n`, { level: 9 }).length;
    expect(whole).toBeLessThan(600000);
    expect(whole - alone).toBeGreaterThan(0);
    expect(whole - alone).toBeLessThan(24000);
  });
});
