// Search: "the" before a name the list writes without it (kit/spec/DATA.md 9.2).
//
// SEEN Dec 19, 2026, on the list with the boroughs of New York in it: "bronx" is Bronx NY, and "the bronx", the
// name as it is said, found no row. The list writes the word where the Census Bureau's name has it (The Villages,
// The Woodlands, The Colony, The Dalles), and those are found as they are typed.
//   1. the word is pinned;
//   2. text that finds no row and begins with the word is read without it;
//   3. a name of the list that begins with the word is found as before, and never read without it;
//   4. text that found rows gives the rows it gave;
//   5. the word alone, the word run into the name, and a name the list does not hold find what they found.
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
const rows = (typed: string): string[] => searchPlaces(LIST, typed, STATE_NAMES).map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);
const WORD = (places as Record<string, unknown>).SEARCH_FIRST_WORD_LEFT_OUT;

describe('Search: text that finds no row is read without the "the" it begins with (9.2)', () => {
  it('holds the word', () => {
    expect(WORD).toBe('the');
  });
  it.each([
    ['the bronx', ['Bronx NY', 'Bronxville NY']],
    ['The Bronx', ['Bronx NY', 'Bronxville NY']],
    ['THE BRONX, NY', ['Bronx NY', 'Bronxville NY']],
    ['the bronx, new york', ['Bronx NY', 'Bronxville NY']],
    ['the bronx ny 10451', ['Bronx NY', 'Bronxville NY']],
    ['the  bronx', ['Bronx NY', 'Bronxville NY']],
    ['the borough of queens', ['Queens NY']],
    ['the boise', ['Boise ID', 'Boise City OK']],
    ['the city of boise', ['Boise ID', 'Boise City OK']],
    ['the village of the branch', ['Village of the Branch NY']],
  ])('"%s" gives %j', (typed, found) => {
    expect(rows(typed)).toEqual(found);
  });
  it('it is the text without the word, read every way Search reads: the rows are the same', () => {
    for (const rest of ['bronx', 'bronx ny', 'boise', 'town of gilbert', 'town of', 'edison township', 'lasvegas', 'miami, fla.', 'n las vegas', 'brookyln']) {
      expect(rows(rest).length, rest).toBeGreaterThan(0);
      expect(rows(`the ${rest}`), rest).toEqual(rows(rest));
    }
  });
  it('the word is left out once: typed twice it is no name said so, and finds nothing', () => {
    expect(rows('the the bronx')).toEqual([]);
  });
});

describe('Search: a name of the list that begins with "the" is found as it is typed (9.2)', () => {
  it.each([
    ['the villages', ['The Villages FL']],
    ['the woodlands tx', ['The Woodlands TX']],
    ['the dalles', ['The Dalles OR']],
    ['the colony', ['The Colony TX']],
  ])('"%s" gives %j', (typed, found) => {
    expect(rows(typed)).toEqual(found);
  });
  it('the word alone gives the names that begin with it, the larger first', () => {
    expect(rows('the')).toEqual(['The Woodlands TX', 'The Villages FL', 'The Hammocks FL', 'The Colony TX', 'The Acreage FL', 'The Crossings FL']);
    expect(rows('the ')).toEqual(rows('the'));
  });
  it('text that found rows is never read without the word: "the b" is not "b", "the br" is not "br"', () => {
    expect(rows('the b')).toEqual(['Village of the Branch NY', 'Ingleside on the Bay TX']);
    expect(rows('the br')).toEqual(['Village of the Branch NY']);
    expect(rows('br')[0]).toBe('Brooklyn NY');
  });
  it('every name of the list that begins with the word is first in its own rows, typed whole with its state', () => {
    let read = 0;
    for (let i = 0; i < LIST.count; i += 1) {
      if (!/^the /i.test(LIST.name[i]!)) continue;
      read += 1;
      expect(searchPlaces(LIST, `${LIST.name[i]}, ${LIST.state[i]}`, STATE_NAMES)[0], LIST.name[i]).toBe(i);
    }
    expect(read).toBeGreaterThan(20);
  });
});

describe('Search: what found nothing with the word and finds nothing without it (9.2)', () => {
  it.each(['the zz', 'the big apple', 'thebronx', 'the, bronx', 'the nyc', 'the zzzz township', 'the 83702'])('"%s" finds nothing', (typed) => {
    expect(rows(typed)).toEqual([]);
  });
  it('the texts held to no row give none', () => {
    // 'new york cit' stood here: a word Search leaves out, begun after a whole name, is read now
    // (data-search-word-begun.test.ts).
    for (const typed of ['sea tac', 'la vegas', 'de moines', 'zz', 'boise xx', 'seattle, tx', 'nyc', 'borough', 'old township', 'saint zz', '83702', 'boise, usa', 'usa', 'fla.'])
      expect(rows(typed), typed).toEqual([]);
  });
  it('a list with no rows is read without harm', () => {
    const none = parsePlaces({ fields: ['geoid', 'name', 'state', 'latitude', 'longitude', 'population', 'landSqMi', 'zone'], columns: { geoid: [], name: [], state: [], latitude: [], longitude: [], population: [], landSqMi: [], zone: [] } } as unknown);
    expect(searchPlaces(none, 'the bronx', STATE_NAMES)).toEqual([]);
  });
});
