// Search: a town typed with the word "town" is found in every state (kit/spec/DATA.md 9.2).
//
// SEEN Dec 19, 2026, in my own reading of an hour before: "town of gilbert" gave Gilbert of Minnesota (1,655
// people) alone and never Gilbert of Arizona (an incorporated town of 288,790); "town of cary" and "town of
// jupiter" gave no rows. The word "town" was read only among the twelve states whose county subdivisions the list
// holds. But the list leaves "town" out of the name of a place in every state, as it leaves out "city"
// (pipeline/places/bake.mjs, TYPE_WORDS). MEASURED the same day on the 2024 gazetteer of places: 4,326 names in 30
// states end in "town".
//   1. "town" after a name, or "town of" before it, is read in every state, the larger population first;
//   2. "township" and "twp" are read where they were: among the states whose towns the list holds;
//   3. a state after the name is read as before;
//   4. with "town" after a name, the name written as one word with it is in the same order as the town of the name.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const rows = (typed: string): string[] => searchPlaces(LIST, typed, STATE_NAMES).map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);

describe('Search: "town" is read in every state (9.2)', () => {
  it('"town of gilbert" is Gilbert of Arizona first', () => {
    expect(rows('town of gilbert')).toEqual(['Gilbert AZ', 'Gilbert MN', 'Gilbert IA', 'Gilbert SC', 'Gilbert LA', 'Gilbert WV']);
    expect(rows('Town of Gilbert')).toEqual(rows('town of gilbert'));
  });
  it.each([
    ['town of cary', ['Cary NC', 'Cary IL', 'Cary MS']],
    ['town of jupiter', ['Jupiter FL']],
    ['castle rock town', ['Castle Rock CO', 'Castle Rock WA']],
    ['town of hempstead', ['Hempstead NY', 'Hempstead TX']],
  ])('"%s" gives %j', (typed, found) => {
    expect(rows(typed)).toEqual(found);
  });
  it('"town of parker" is Parker of Colorado first', () => {
    expect(rows('town of parker')[0]).toBe('Parker CO');
  });
  it.each([
    ['gilbert town az', 'Gilbert AZ'],
    ['town of gilbert az', 'Gilbert AZ'],
    ['town of gilbert, arizona', 'Gilbert AZ'],
    ['Town of Gilbert, AZ', 'Gilbert AZ'],
    ['town of castle rock co', 'Castle Rock CO'],
    ['town of cary north carolina', 'Cary NC'],
  ])('with a state: "%s" gives %s alone', (typed, only) => {
    expect(rows(typed)).toEqual([only]);
  });
  it('"township" and "twp" are read where the list holds towns: no township of Arizona or Texas', () => {
    expect(rows('gilbert township az')).toEqual([]);
    expect(rows('gilbert twp, az')).toEqual([]);
    expect(rows('edison township tx')).toEqual([]);
    expect(rows('edison township')).toEqual(['Edison NJ']);
  });
  it('the name written as one word with "town" and the town of the name are in one order, the larger first', () => {
    expect(rows('allen town')).toEqual(['Allentown PA', 'Allen TX', 'Allen PA', 'Allentown NJ', 'Allentown FL', 'Allen OK']);
    expect(rows('cary town')).toEqual(['Cary NC', 'Cary IL', 'Carytown MO', 'Cary MS']);
    expect(rows('york town').slice(0, 2)).toEqual(['York PA', 'Yorktown NY']);
    expect(rows('allen town pa')).toEqual(['Allentown PA', 'Allen PA']);
  });
  it('text that found rows gives the rows it gave', () => {
    expect(rows('old town')).toEqual(['Old Town ME', 'Old Town NM']);
    expect(rows('new town')).toEqual(['New Town ND']);
    expect(rows('charles town')).toEqual(['Charles Town WV']);
    expect(rows('town of pecos')[0]).toBe('Town of Pecos TX');
  });
});
