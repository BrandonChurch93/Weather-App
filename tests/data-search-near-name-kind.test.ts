// Search: a name typed a letter wrong, with its kind (kit/spec/DATA.md 9.2).
//
// SEEN Dec 19, 2026, on the reading of tests/data-search-near-name.test.ts: "seatle city" gave Sale City GA alone,
// two letters off, and "edisn township" gave no row. The list leaves the kind out of a name, and the search reads
// a name typed with its kind; a name with a letter wrong was not read so.
//   1. the name is read without the kind word typed after it, or before it with "of", too;
//   2. a name with its kind after it has ended: its last letter may be the wrong one;
//   3. only where the name without its kind is no name of the list as it stands: "edison township tx" finds
//      nothing, as tests/data-search-town-kind.test.ts holds it;
//   4. with the same count of wrong letters the name as typed is first;
//   5. text that found rows is the list it was, and the texts held to no row give none.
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

describe('Search: a name typed a letter wrong, with its kind (9.2)', () => {
  it.each([
    ['seatle city', ['Seattle WA', 'Sale City GA']],
    ['city of seatle', ['Seattle WA']],
    ['seatle city wa', ['Seattle WA']],
    ['edisn township nj', ['Edison NJ']],
    ['edisn twp, nj', ['Edison NJ']],
    ['natik town', ['Natick MA']],
    ['west chestr borough', ['West Chester PA', 'West Chester IA']],
    ['village of oak prak', ['Oak Park IL', 'Oak Park MI', 'Oak Park CA', 'Oak Park Heights MN', 'Oak Park GA']],
  ])('"%s" gives %j', (typed, found) => {
    expect(rows(typed)).toEqual(found);
  });
  it('the largest of the name is first', () => {
    expect(rows('edisn township')[0]).toBe('Edison NJ');
    expect(rows('edisn twp')[0]).toBe('Edison NJ');
    expect(rows('town of gilbrt')[0]).toBe('Gilbert AZ');
  });
  it('a name with its kind after it has ended: its last letter may be the wrong one', () => {
    expect(rows('seattlw city')[0]).toBe('Seattle WA');
    expect(rows('edisom township')[0]).toBe('Edison NJ');
  });
  it('with the same count of wrong letters the name as typed is first', () => {
    expect(rows('bosie city').slice(0, 2)).toEqual(['Boise City OK', 'Boise ID']);
    expect(rows('jersy city')[0]).toBe('Jersey City NJ');
    expect(rows('oklahma city')[0]).toBe('Oklahoma City OK');
    expect(rows('kansas cty')).toEqual(['Kansas City MO', 'Kansas City KS']);
  });
  it('only where the name without its kind is no name of the list as it stands', () => {
    expect(rows('edison township tx')).toEqual([]);
    expect(rows('edison township texas')).toEqual([]);
    expect(rows('gilbert township az')).toEqual([]);
    expect(rows('gilbert twp, az')).toEqual([]);
    expect(rows('west chester township oh')).toEqual([]);
  });
  it('the texts held to no row give none', () => {
    // 'new york cit' stood here: a word Search leaves out, begun after a whole name, is read now
    // (data-search-word-begun.test.ts).
    // 'village of zz' was 'village of of' until Dec 20, 2026: a name begun after its kind is read now, and "of"
    // begins O'Fallon (tests/data-search-kind-before-begun.test.ts).
    for (const typed of ['old township', 'zz city', 'city of zz', 'a village', 'village of zz', 'old village', 'zzzz borough', 'zzzz village', 'borough', 'sea tac', 'la vegas', 'de moines', 'alaska,'])
      expect(rows(typed), typed).toEqual([]);
  });
  it('text that found rows gives the rows it gave', () => {
    expect(rows('boise city')).toEqual(['Boise City OK']);
    expect(rows('edison township')).toEqual(['Edison NJ']);
    expect(rows('seatle')).toEqual(['Seattle WA']);
    expect(rows('new york city')).toEqual(['New York NY', 'New York Mills NY', 'New York Mills MN', 'West New York NJ']);
    expect(rows('village of oak park')[0]).toBe('Oak Park IL');
  });
});
