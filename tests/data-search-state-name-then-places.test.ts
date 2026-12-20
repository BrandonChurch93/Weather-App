// Search: a state's whole name that finds a few rows by name is followed by the places of that state
// (kit/spec/DATA.md 9.2).
//
// SEEN Dec 19, 2026: a state typed alone gives the places of that state only where the text finds no row, and a
// state's name is the beginning of other names. "georgia" gave Georgiana AL and nothing else, "new hampshire" a
// village of Ohio, "louisiana" a city of Missouri, "illinois" Illinois City alone. MEASURED the same day: 26 of
// the 55 state names, typed whole, found one to five rows so.
//   1. the rows found stay first and in their order; the places of the state follow, the larger population first;
//   2. a place is never given twice;
//   3. only a state's whole name typed alone: not a code, not its first letters, not text with a comma;
//   4. where a row found is a place of that state with the state's own name, nothing is added (New York);
//   5. text that found six rows gives the rows it gave, and a state that found nothing gives what it gave.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SEARCH_ROWS, parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const found = (typed: string): number[] => searchPlaces(LIST, typed, STATE_NAMES);
const rows = (typed: string): string[] => found(typed).map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);
const plain = (name: string): string => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

describe('Search: a state named whole is followed by its places where the name found fewer rows than are shown (9.2)', () => {
  it.each([
    ['georgia', ['Georgiana AL', 'Atlanta GA', 'Columbus GA', 'Augusta GA', 'Macon GA', 'Savannah GA']],
    ['new hampshire', ['New Hampshire OH', 'Manchester NH', 'Nashua NH', 'Concord NH', 'Dover NH', 'Rochester NH']],
    ['louisiana', ['Louisiana MO', 'New Orleans LA', 'Baton Rouge LA', 'Shreveport LA', 'Metairie LA', 'Lafayette LA']],
    ['illinois', ['Illinois City IL', 'Chicago IL', 'Aurora IL', 'Naperville IL', 'Joliet IL', 'Rockford IL']],
    ['texas', ['Texas City TX', 'Texas MI', 'Houston TX', 'San Antonio TX', 'Dallas TX', 'Fort Worth TX']],
    ['nevada', ['Nevada MO', 'Nevada IA', 'Nevada City CA', 'Nevada TX', 'Nevada OH', 'Las Vegas NV']],
    ['maine', ['Maine NY', 'Maine WI', 'Maineville OH', 'Mainesburg PA', 'Portland ME', 'Lewiston ME']],
  ])('"%s" gives %j', (typed, want) => {
    expect(rows(typed)).toEqual(want);
  });
  it('a place found by name and largest in its state is given once: Idaho Falls is not twice in "idaho"', () => {
    expect(rows('idaho')).toEqual(['Idaho Falls ID', 'Idaho Springs CO', 'Idaho City ID', 'Boise ID', 'Meridian ID', 'Nampa ID']);
  });
  it('letter case and spaces are ignored', () => {
    expect(rows('Georgia')).toEqual(rows('georgia'));
    expect(rows('GEORGIA ')).toEqual(rows('georgia'));
    expect(rows('New  Hampshire')).toEqual(rows('new hampshire'));
  });
  it('every state named whole: the rows with the name in them first, then places of that state, larger first, none twice', () => {
    let followed = 0;
    for (const [code, name] of Object.entries(STATE_NAMES)) {
      const typed = plain(name);
      const got = found(typed);
      expect(new Set(got).size, name).toBe(got.length);
      expect(got.length, name).toBeLessThanOrEqual(SEARCH_ROWS);
      const named = (i: number): boolean => plain(placeAt(LIST, i).name).includes(typed);
      const first = got.findIndex((i) => !named(i));
      if (first < 0) continue;
      const after = got.slice(first);
      for (const i of after) expect(placeAt(LIST, i).state, `${name}: ${placeAt(LIST, i).name}`).toBe(code);
      for (let k = 1; k < after.length; k += 1) expect(LIST.population[after[k - 1]!] ?? 0, name).toBeGreaterThanOrEqual(LIST.population[after[k]!] ?? 0);
      if (first > 0) {
        followed += 1;
        expect(got.length, name).toBe(SEARCH_ROWS);
      }
    }
    expect(followed).toBe(25);
  });
  it('a place of the state with the state\'s own name is that place: nothing is added to "new york"', () => {
    expect(rows('new york')).toEqual(['New York NY', 'New York Mills NY', 'New York Mills MN', 'West New York NJ']);
    expect(rows('New York')).toEqual(rows('new york'));
  });
  it('a code, the first letters of a name, and text with a comma are not read so', () => {
    expect(rows('ga')).toEqual(['Garland TX', 'Garden Grove CA', 'Gainesville FL', 'Gastonia NC', 'Gaithersburg MD', 'Gary IN']);
    expect(rows('georg')).not.toContain('Atlanta GA');
    expect(rows('georgi')).toEqual(['Georgiana AL']);
    expect(rows('georgia,')).toEqual(['Georgiana AL']);
    expect(rows('georgia, ')).toEqual(['Georgiana AL']);
    expect(rows('tex')).not.toContain('Houston TX');
    expect(rows('georgia ga')).toEqual([]);
  });
  it('text that found six rows gives the rows it gave', () => {
    expect(rows('washington')).toEqual(['Washington DC', 'Washington Township NJ', 'Washington UT', 'Washington MI', 'Washington IL', 'Washington MO']);
    expect(rows('hawaii')).toEqual(['Hawaiian Gardens CA', 'Hawaiian Paradise Park HI', 'Hawaiian Ocean View HI', 'Hawaiian Beaches HI', 'Hawaiian Acres HI', 'Royal Hawaiian Estates HI']);
    expect(rows('virginia')[0]).toBe('Virginia Beach VA');
    expect(rows('kansas').slice(0, 2)).toEqual(['Kansas City MO', 'Kansas City KS']);
  });
  it('a state that found no row by name gives what it gave, and a name that is no state is as it was', () => {
    expect(rows('alaska')).toEqual(['Anchorage AK', 'Fairbanks AK', 'Juneau AK', 'Badger AK', 'Knik-Fairview AK', 'College AK']);
    expect(rows('west virginia')).toEqual(['Charleston WV', 'Huntington WV', 'Morgantown WV', 'Parkersburg WV', 'Wheeling WV', 'Martinsburg WV']);
    expect(rows('guam')).toEqual([]);
    expect(rows('boise')).toEqual(['Boise ID', 'Boise City OK']);
    expect(rows('georgetown').length).toBe(SEARCH_ROWS);
  });
});
