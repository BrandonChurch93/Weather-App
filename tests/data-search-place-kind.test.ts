// Search: a village or a borough typed with its kind is found (kit/spec/DATA.md 9.2).
//
// SEEN Dec 19, 2026: the list leaves the kind out of a place's name (pipeline/places/bake.mjs, TYPE_WORDS: city,
// town, village, borough), and Search looked for every typed word in the name. "new york city" was mended, and
// "town of gilbert"; "village of oak park", "hempstead village", "schaumburg village", "west chester borough",
// "borough of west chester" and "state college boro" still gave no rows, and the screen said there is no city by
// that name. MEASURED the same day on the 2024 gazetteer of places: 3,719 names in 19 states end in "village" and
// 1,218 in 4 states in "borough".
//   1. a name that finds nothing and ends in "village", "borough" or "boro", or begins with one of them and "of",
//      is looked for without it, as a whole name, in every state, the larger population first;
//   2. a state after the name is read as before, and a first word typed as its letter;
//   3. only where the typed text found nothing: Elk Grove Village, Greenwood Village, The Villages and Village of
//      the Branch give the rows they gave, and no row is added after them;
//   4. a list with no towns is not read so, as it is not for a town.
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
const ALONE = parsePlaces(JSON.parse(TEXT) as unknown);
const rowsIn = (list: typeof LIST, typed: string): string[] => searchPlaces(list, typed, STATE_NAMES).map((i) => `${placeAt(list, i).name} ${placeAt(list, i).state}`);
const rows = (typed: string): string[] => rowsIn(LIST, typed);

describe('Search: a village or a borough typed with its kind (9.2)', () => {
  it('names the kinds', () => {
    expect((places as unknown as { SEARCH_PLACE_KINDS_LEFT_OUT?: readonly string[] }).SEARCH_PLACE_KINDS_LEFT_OUT).toEqual(['village', 'borough', 'boro']);
    expect(places.SEARCH_KINDS_LEFT_OUT).toEqual(['township', 'twp', 'town']);
  });
  it.each([
    ['village of oak park', ['Oak Park IL', 'Oak Park MI', 'Oak Park CA', 'Oak Park GA']],
    ['oak park village', ['Oak Park IL', 'Oak Park MI', 'Oak Park CA', 'Oak Park GA']],
    ['Village of Oak Park', ['Oak Park IL', 'Oak Park MI', 'Oak Park CA', 'Oak Park GA']],
    ['hempstead village', ['Hempstead NY', 'Hempstead TX']],
    ['schaumburg village', ['Schaumburg IL']],
    ['west chester borough', ['West Chester PA', 'West Chester IA']],
    ['borough of west chester', ['West Chester PA', 'West Chester IA']],
    ['state college boro', ['State College PA']],
    ['juneau borough', ['Juneau AK', 'Juneau WI']],
    ['king of prussia village', ['King of Prussia PA']],
  ])('"%s" gives %j', (typed, found) => {
    expect(rows(typed)).toEqual(found);
  });
  it.each([
    ['oak park village il', 'Oak Park IL'],
    ['village of hempstead ny', 'Hempstead NY'],
    ['village of schaumburg, il', 'Schaumburg IL'],
    ['Village of Schaumburg, Illinois', 'Schaumburg IL'],
    ['fort lee boro nj', 'Fort Lee NJ'],
    ['ft lee borough, nj', 'Fort Lee NJ'],
    ['borough of west chester pa', 'West Chester PA'],
  ])('with a state: "%s" gives %s alone', (typed, only) => {
    expect(rows(typed)).toEqual([only]);
  });
  it('"princeton borough" is the larger Princeton first, and Princeton NJ is in the rows', () => {
    expect(rows('princeton borough')[0]).toBe('Princeton TX');
    expect(rows('princeton borough')).toContain('Princeton NJ');
    expect(rows('princeton borough nj')).toEqual(['Princeton NJ']);
  });
  it('text that found rows gives the rows it gave, and nothing after them', () => {
    expect(rows('elk grove village')).toEqual(['Elk Grove Village IL']);
    expect(rows('greenwood village')).toEqual(['Greenwood Village CO']);
    expect(rows('the villages')).toEqual(['The Villages FL']);
    expect(rows('village of the branch')).toEqual(['Village of the Branch NY']);
    expect(rows('lake village')[0]).toBe('Lake Village AR');
    expect(rows('village')[0]).toBe('Village Green-Green Ridge PA');
  });
  it('a kind alone, or with a name the list does not hold, finds nothing', () => {
    // 'village of zz' was 'village of of' until Dec 20, 2026: a name begun after its kind is read now, and "of"
    // begins O'Fallon (tests/data-search-kind-before-begun.test.ts).
    for (const typed of ['borough', 'a village', 'village of zz', 'old village', 'zzzz borough', 'zzzz village']) expect(rows(typed), typed).toEqual([]);
  });
  it('the town kinds are read as they were', () => {
    expect(rows('edison township')).toEqual(['Edison NJ']);
    expect(rows('town of gilbert')[0]).toBe('Gilbert AZ');
    expect(rows('gilbert township az')).toEqual([]);
    expect(rows('new york city')).toEqual(['New York NY', 'New York Mills NY', 'New York Mills MN', 'West New York NJ']);
  });
  it('a list with no towns is not read so', () => {
    for (const typed of ['village of oak park', 'west chester borough']) expect(rowsIn(ALONE, typed), typed).toEqual([]);
    expect(rowsIn(ALONE, 'elk grove village')).toEqual(['Elk Grove Village IL']);
  });
});
