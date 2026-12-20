// Search: "new york city" is New York, and "city of industry" is Industry (9.2).
//
// READ before this file: the list writes "New York" (8 million people) and "Industry", and Search looked for
// every typed word in the name, so "new york city" and "city of industry" gave no rows and the screen said
// there is no city by that name. The list is the real one, data/places/places.json; the state names are the
// app's own.
//   1. a name that finds nothing and ends in the word "city" is looked for without it, as whole words;
//   2. a name that finds nothing and begins "city of" is looked for without those two words;
//   3. only where the typed name found nothing: Oklahoma City, Kansas City, New City, City of the Sun and
//      "city" alone give the rows they gave;
//   4. it holds with a state after the name, with a comma or with none, and with "saint" for "St.".
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SEARCH_WORD_LEFT_OUT, parsePlaces, placeAt, searchPlaces } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REAL = parsePlaces(JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown);
const rows = (typed: string): string[] => searchPlaces(REAL, typed, STATE_NAMES).map((i) => `${placeAt(REAL, i).name} ${placeAt(REAL, i).state}`);

describe('Search: the word "city" after a name the list writes without it (9.2)', () => {
  it('names the word', () => {
    expect(SEARCH_WORD_LEFT_OUT).toBe('city');
  });
  it('"new york city" gives the rows of "new york"', () => {
    expect(rows('new york city')).toEqual(['New York NY', 'New York Mills NY', 'New York Mills MN', 'West New York NJ']);
    expect(rows('New York City')).toEqual(rows('new york'));
  });
  it.each([
    ['los angeles city', 'Los Angeles CA'],
    ['honolulu city', 'Honolulu HI'],
    ['saint louis city', 'St. Louis MO'],
    ['ft worth city', 'Fort Worth TX'],
  ])('"%s" gives %s first', (typed, first) => {
    expect(rows(typed)[0]).toBe(first);
  });
  it('the name before it is whole words: "new york city" in New Jersey is West New York', () => {
    expect(rows('new york city nj')).toEqual(['West New York NJ']);
  });
  it('with a state after the name', () => {
    expect(rows('new york city ny')).toEqual(['New York NY', 'New York Mills NY']);
    expect(rows('new york city, ny')).toEqual(['New York NY', 'New York Mills NY']);
    expect(rows('new york city new york')).toEqual(['New York NY', 'New York Mills NY']);
  });
});

describe('Search: "city of" before a name (9.2)', () => {
  it('"city of industry" gives the places named Industry', () => {
    expect(rows('city of industry')).toEqual(['Industry PA', 'Industry IL', 'Industry TX', 'Industry CA', 'North Industry OH']);
  });
  it('with a state after the name', () => {
    expect(rows('city of industry ca')).toEqual(['Industry CA']);
    expect(rows('city of industry, ca')).toEqual(['Industry CA']);
  });
  it('with a word the list writes another way', () => {
    expect(rows('city of ft worth')).toEqual(['Fort Worth TX']);
    expect(rows('city of new york')[0]).toBe('New York NY');
  });
});

describe('Search: only where the typed name found nothing (9.2)', () => {
  it('a name the list writes with "City" gives the rows it gave', () => {
    expect(rows('oklahoma city')).toEqual(['Oklahoma City OK']);
    expect(rows('kansas city')).toEqual(['Kansas City MO', 'Kansas City KS', 'North Kansas City MO']);
    expect(rows('boise city')).toEqual(['Boise City OK']);
    expect(rows('new city')).toEqual(['New City NY']);
  });
  it('a name the list writes with "City of" gives the rows it gave', () => {
    expect(rows('city of')).toEqual(['City of Creede CO', 'City of the Sun NM']);
    expect(rows('city of the sun')).toEqual(['City of the Sun NM']);
  });
  it('"city" alone gives the names that hold the word', () => {
    expect(rows('city')).toEqual(['City View SC', 'City of Creede CO', 'City of the Sun NM', 'Oklahoma City OK', 'Kansas City MO', 'Jersey City NJ']);
  });
  it('a name that is no place either way gives no rows', () => {
    expect(rows('zz city')).toEqual([]);
    expect(rows('city of zz')).toEqual([]);
  });
  // 'new york cit' stood here with no rows, under "the word half typed is not the word": the word begun after
  // the whole name of a place is read now, so the keys on the way to "new york city" hold New York
  // (data-search-word-begun.test.ts). Half typed after no whole name, and half typed as no such word, it is not.
  it('the word half typed after no whole name is not the word', () => {
    expect(rows('new yor cit')).toEqual([]);
    expect(rows('zz cit')).toEqual([]);
    expect(rows('new york cix')).toEqual([]);
  });
});
