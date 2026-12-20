// Search: a state's name typed a letter wrong (kit/spec/DATA.md 9.2).
//
// SEEN Dec 19, 2026: a name with a letter wrong is read only where it is a place's. "hartford conneticut",
// "boston, massachusets", "nashville tennesee", "pittsburgh pensylvania" and "chicago ilinois" found no row, and
// "massachusets" alone found none. MEASURED the same day: the largest place of each state typed with the state's
// name a letter wrong, 132 texts: none found before.
//   1. how many readings are tried is pinned;
//   2. text that finds no row and names a state with a wrong letter is read with the state's name right: after
//      a name, after a comma, before a ZIP code and the country, and alone;
//   3. the longest words that are a state go first: "west virgina" is West Virginia, not Virginia;
//   4. the letters are those of the wrong-letter reading: never a first letter, from five letters, two from nine;
//   5. text a state's name begins with is that state already; text that found rows gives the rows it gave;
//   6. the texts held to no row still give none.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as places from '../src/data/places';
import { parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const found = (typed: string): number[] => searchPlaces(LIST, typed, STATE_NAMES);
const rows = (typed: string): string[] => found(typed).map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);
const READINGS = (places as Record<string, unknown>).SEARCH_STATE_NEAR_READINGS;

describe('Search: text that finds no row is read with its state\'s name, typed a letter wrong, written right (9.2)', () => {
  it('holds how many readings are tried', () => {
    expect(READINGS).toBe(2);
  });
  it.each([
    ['hartford conneticut', ['Hartford CT', 'West Hartford CT', 'East Hartford CT', 'New Hartford CT', 'New Hartford Center CT']],
    ['boston massachusets', ['Boston MA']],
    ['boston, massachusets', ['Boston MA']],
    ['BOSTON, MASSACHUSETS', ['Boston MA']],
    ['nashville tennesee', ['Nashville TN']],
    ['jackson missisippi', ['Jackson MS']],
    ['chicago, illinios', ['Chicago IL', 'Chicago Heights IL', 'Chicago Ridge IL', 'North Chicago IL', 'West Chicago IL', 'South Chicago Heights IL']],
    ['atlanta gerogia', ['Atlanta GA']],
    ['boise idaoh', ['Boise ID']],
    ['portland, oregan', ['Portland OR']],
    ['dallas texass', ['Dallas TX', 'Lake Dallas TX']],
    ['anchorage alsaka', ['Anchorage AK']],
    ['honolulu hawiai', ['Honolulu HI', 'East Honolulu HI']],
    ['kansas city misouri', ['Kansas City MO', 'North Kansas City MO']],
    ['kansas city kanses', ['Kansas City KS']],
    ['st louis misouri', ['St. Louis MO', 'Lake St. Louis MO']],
    ['ft worth texsa', ['Fort Worth TX']],
    ['town of gilbert arizna', ['Gilbert AZ']],
  ])('"%s" gives %j', (typed, want) => {
    expect(rows(typed)).toEqual(want);
  });
  it('a state of two and three words is read so', () => {
    expect(rows('raleigh north carolna')).toEqual(['Raleigh NC']);
    expect(rows('fargo nroth dakota')).toEqual(['Fargo ND', 'West Fargo ND']);
    expect(rows('santa fe new mexco')).toEqual(['Santa Fe NM', 'Santa Fe Foothills NM', 'Eldorado at Santa Fe NM']);
    expect(rows('albany new yrok')).toEqual(['Albany NY']);
    expect(rows('washington district of columbai')).toEqual(['Washington DC']);
  });
  it('the longest words that are a state go first', () => {
    expect(rows('charleston west virgina')).toEqual(['Charleston WV', 'South Charleston WV']);
    expect(rows('charleston, west virgina')).toEqual(['Charleston WV', 'South Charleston WV']);
    expect(rows('richmond virgina')[0]).toBe('Richmond VA');
  });
  it('before a ZIP code and the country', () => {
    expect(rows('boston, massachusets 02101')).toEqual(['Boston MA']);
    expect(rows('boston massachusets usa')).toEqual(['Boston MA']);
    expect(rows('boston, massachusets, usa')).toEqual(['Boston MA']);
    expect(rows('miami, flordia 33101')).toEqual(rows('miami, florida 33101'));
  });
  it('a state typed alone gives the places of that state', () => {
    expect(rows('massachusets')).toEqual(['Boston MA', 'Worcester MA', 'Springfield MA', 'Cambridge MA', 'Lowell MA', 'Brockton MA']);
    expect(rows('pensylvania')).toEqual(['Philadelphia PA', 'Pittsburgh PA', 'Allentown PA', 'Reading PA', 'Erie PA', 'Upper Darby PA']);
    expect(rows('massachusets 02101')).toEqual([]);
  });
  it('two wrong letters from nine letters, one under it', () => {
    expect(rows('boston masachusets')).toEqual(['Boston MA']);
    expect(rows('boston masachuset')).toEqual([]);
    expect(rows('houston texs')).toEqual([]);
    expect(rows('boise idho')).toEqual([]);
    expect(rows('salt lake city utha')).toEqual([]);
  });
  it('never the first letter of a word, and no letter left out where a space was typed', () => {
    expect(rows('los angeles kalifornia')).toEqual([]);
    expect(rows('kalifornia')).toEqual([]);
    expect(rows('san juan puert rico')).toEqual([]);
  });
  it('a name that state does not hold finds nothing', () => {
    expect(rows('xyz kansass')).toEqual([]);
    expect(rows('honolulu, massachusets')).toEqual([]);
  });
  it('text a state\'s name begins with is that state already', () => {
    expect(rows('nashville tennesse')).toEqual(rows('nashville tennessee'));
    expect(rows('nashville tennessee')).toEqual(['Nashville TN']);
  });
  it('text that found rows gives the rows it gave', () => {
    expect(rows('conneticut')).toEqual(['Connecticut Farms NJ']);
    expect(rows('tennesee')).toEqual(['Tennessee Ridge TN', 'Tennessee IL']);
    expect(rows('ilinois')).toEqual(['Illinois City IL']);
    expect(rows('boise idaho')).toEqual(['Boise ID']);
    expect(rows('boise')).toEqual(['Boise ID', 'Boise City OK']);
  });
  it('the texts held to no row still give none', () => {
    for (const typed of ['n dakota', 's carolina', 'new me 12345', 'west virginia 25301', 'sea tac', 'la vegas', 'alaska,', 'zz', 'guam']) expect(rows(typed), typed).toEqual([]);
  });
  it('every state: its largest place, typed with the state\'s name with a middle letter left out, is first', () => {
    const largest = new Map<string, number>();
    for (let i = 0; i < LIST.count; i += 1) {
      const code = placeAt(LIST, i).state;
      const held = largest.get(code);
      if (held === undefined || (LIST.population[i] ?? 0) > (LIST.population[held] ?? 0)) largest.set(code, i);
    }
    const names = Object.values(STATE_NAMES).map((name) => name.toLowerCase());
    let read = 0;
    for (const [code, name] of Object.entries(STATE_NAMES)) {
      const place = largest.get(code);
      const low = name.toLowerCase();
      const k = Math.floor(low.length / 2);
      if (place === undefined || low.replace(/[^a-z]/g, '').length < 6 || low[k] === ' ' || low[k - 1] === ' ' || low[k + 1] === ' ') continue;
      const wrong = `${low.slice(0, k)}${low.slice(k + 1)}`;
      if (names.some((one) => one.startsWith(wrong))) continue;
      read += 1;
      expect(found(`${placeAt(LIST, place).name} ${wrong}`)[0], `${placeAt(LIST, place).name} ${wrong}`).toBe(place);
    }
    expect(read).toBeGreaterThanOrEqual(40);
  });
});
