// Search: a state typed after the name is a state, with a comma or with none, with its marks or with none (9.2).
//
// STATED (DATA 9.2): "Text after a comma filters by state code or state name."
// READ before this file: with no comma the whole text was looked for in the name, so "boise id", "seattle wa",
// "portland oregon", "st louis mo" and "washington dc" gave no rows and the screen said there is no city by that
// name; after a comma the state was compared sign for sign, so "Washington, D.C." gave no rows either.
// The list is the real one, data/places/places.json; the state names are the app's own (src/data/states.ts).
//   1. text that finds nothing as a name is tried again with its last word, or last words, as the state: a state
//      code, or 3 letters or more that begin a state's name;
//   2. this happens only where the text found nothing: rows that were found are the rows shown;
//   3. after a comma the marks of a state are ignored ("d.c." is DC), and the rest is as it was.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SEARCH_STATE_FROM_LETTERS, parsePlaces, placeAt, searchPlaces } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REAL = parsePlaces(JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown);
const rows = (typed: string): string[] => searchPlaces(REAL, typed, STATE_NAMES).map((i) => `${placeAt(REAL, i).name} ${placeAt(REAL, i).state}`);

describe('Search: a state typed after the name with no comma (9.2)', () => {
  it.each([
    ['boise id', ['Boise ID']],
    ['seattle wa', ['Seattle WA']],
    ['denver co', ['Denver CO']],
    ['washington dc', ['Washington DC']],
    ['san juan pr', ['San Juan PR']],
    ['st louis mo', ['St. Louis MO', 'Lake St. Louis MO']],
    ['portland me', ['Portland ME', 'South Portland ME']],
    ['kansas city mo', ['Kansas City MO', 'North Kansas City MO']],
    ['coeur d\u2019alene id', ["Coeur d'Alene ID"]],
    ['nampa id ', ['Nampa ID']],
  ])('"%s": the last word is the state code', (typed, found) => {
    expect(rows(typed)).toEqual(found);
  });
  it.each([
    ['portland oregon', ['Portland OR']],
    ['portland ore', ['Portland OR']],
    ['boise idaho', ['Boise ID']],
    ['boise ida', ['Boise ID']],
    ['paris texas', ['Paris TX']],
    ['salt lake city utah', ['Salt Lake City UT']],
    ['las vegas new mexico', ['Las Vegas NM']],
    ['new york new york', ['New York NY', 'New York Mills NY']],
  ])('"%s": the last word or words begin a state name', (typed, found) => {
    expect(rows(typed)).toEqual(found);
  });
  it('"Washington D.C." with its marks and no comma', () => {
    expect(rows('Washington D.C.')).toEqual(['Washington DC']);
    expect(rows('washington d.c')).toEqual(['Washington DC']);
  });
  it('names the fewest letters of a state name that are read as one', () => {
    expect(SEARCH_STATE_FROM_LETTERS).toBe(3);
  });
  // 'boise i' and 'portland o' stood here: one or two letters still name no state, and after the whole name of a
  // place they are read as its state begun (data-search-state-begun.test.ts).
  it.each(['boise xx', 'b id', 'zzzz id', 'bois i', 'portlan o'])('"%s" is no place and no state: no rows', (typed) => {
    expect(rows(typed)).toEqual([]);
  });
});

describe('Search: text that finds a name is never read as a name and a state (9.2)', () => {
  it('"fort wa" is Fort Wayne and the Fort Washingtons, not a Fort of Washington state', () => {
    expect(rows('fort wa')).toEqual(['Fort Wayne IN', 'Fort Washington MD', 'Fort Walton Beach FL', 'Fort Washington PA', 'Fort Washakie WY', 'Fort Washington CA']);
  });
  it('"new me" is the names that begin so, not the News of Maine', () => {
    expect(rows('new me')).toEqual(['New Meadows ID', 'New Melle MO']);
  });
  it('"Sea" gives the six of the spec', () => {
    expect(rows('Sea')).toEqual(['Seattle WA', 'SeaTac WA', 'Seaside CA', 'Seal Beach CA', 'Searcy AR', 'Seagoville TX']);
  });
});

describe('Search: after a comma the marks of a state are ignored (9.2)', () => {
  it('"Washington, D.C." gives Washington DC', () => {
    expect(rows('Washington, D.C.')).toEqual(['Washington DC']);
    expect(rows('washington, d c')).toEqual(['Washington DC']);
  });
  it('a code and a name after a comma filter as before', () => {
    expect(rows('Sea, OR')).toEqual(['Seaside OR']);
    expect(rows('sea, oregon')).toEqual(['Seaside OR']);
    expect(rows('st. louis, mo')).toEqual(['St. Louis MO', 'Lake St. Louis MO']);
    expect(rows('boise, id')).toEqual(['Boise ID']);
    expect(rows('sea,')).toEqual(rows('sea'));
  });
  it('a state after a comma that no place of the name is in gives no rows', () => {
    expect(rows('seattle, tx')).toEqual([]);
  });
});
