// Search: the last line of an address, a city, a state and a ZIP code (kit/spec/DATA.md 9.2).
//
// SEEN Dec 19, 2026, on the list as it stands: "boise, id 83702", "new york, ny 10001" and "washington, d.c. 20001"
// gave no row, and the screen said there is no city by that name. That is how a city is written on every letter
// and in every address book, and how it is pasted.
//   1. text that finds no row and ends in a state and then the digits of a ZIP code is read without the digits;
//   2. a code half typed is a code: the rows stay as the digits are typed;
//   3. only after a state, and after a name: with no state the number is all that tells the towns of one name
//      apart, and the list holds no ZIP code to read it by;
//   4. the rows are places of that state alone;
//   5. the number is not looked up: the rows are the rows of the name and the state;
//   6. text that found rows is the list it was.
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

describe('Search: a ZIP code typed after the state is not read (9.2)', () => {
  it.each([
    ['boise, id 83702', 'boise, id', 'Boise ID'],
    ['Boise, ID 83702', 'boise, id', 'Boise ID'],
    ['boise id 83702', 'boise id', 'Boise ID'],
    ['boise, idaho 83702', 'boise, idaho', 'Boise ID'],
    ['boise, id, 83702', 'boise, id', 'Boise ID'],
    ['boise, id  83702 ', 'boise, id', 'Boise ID'],
    ['Boise, ID 83702-1234', 'boise, id', 'Boise ID'],
    ['new york, ny 10001', 'new york, ny', 'New York NY'],
    ['new york new york 10001', 'new york new york', 'New York NY'],
    ['washington, d.c. 20001', 'washington, d.c.', 'Washington DC'],
    ['washington dc 20001', 'washington dc', 'Washington DC'],
    ['st. louis, mo 63101', 'st. louis, mo', 'St. Louis MO'],
    ['york pa 17401', 'york pa', 'York PA'],
    ['portland oregon 97201', 'portland oregon', 'Portland OR'],
    ['charleston west virginia 25301', 'charleston west virginia', 'Charleston WV'],
    ['charleston, west virginia 25301', 'charleston, west virginia', 'Charleston WV'],
    ['kansas city kansas 66101', 'kansas city kansas', 'Kansas City KS'],
    ['kansas city mo 64106', 'kansas city mo', 'Kansas City MO'],
    ['san juan, pr 00901', 'san juan, pr', 'San Juan PR'],
    ['honolulu, hi 96815', 'honolulu, hi', 'Honolulu HI'],
    ['anchorage alaska 99501', 'anchorage alaska', 'Anchorage AK'],
  ])('"%s" gives the rows of "%s"', (typed, without, first) => {
    expect(rows(without)[0]).toBe(first);
    expect(rows(typed)).toEqual(rows(without));
  });

  it.each([
    ['edison township, nj 08817', 'Edison NJ'],
    ['city of industry ca 91746', 'Industry CA'],
    ['n las vegas nv 89030', 'North Las Vegas NV'],
    ['lasvegas nv 89101', 'Las Vegas NV'],
    ['seatle, wa 98101', 'Seattle WA'],
    ['sterling hts mi 48310', 'Sterling Heights MI'],
  ])('"%s" is read every way the text without the code is: %s first', (typed, first) => {
    expect(rows(typed)[0]).toBe(first);
  });

  it('keeps the rows as the code is typed', () => {
    const want = rows('boise, id');
    expect(want).toEqual(['Boise ID']);
    for (const digits of ['8', '83', '837', '8370', '83702', '83702-', '83702-1', '83702-12', '83702-123', '83702-1234']) {
      expect(rows(`boise, id ${digits}`)).toEqual(want);
      expect(rows(`boise id ${digits}`)).toEqual(want);
    }
  });

  it.each([
    '83702',
    'boise 83702',
    'springfield 62701',
    'new york 10001',
    'washington 20001',
    'id 83702',
    ', id 83702',
    'hawaii 96815',
    'alaska, 99501',
    'west virginia 25301',
    'new mexico 87501',
    'la 70112',
    'boise xx 83702',
    'seattle, tx 98101',
    'zzzz id 83702',
    'boise, id 837021',
    'boise, id 83702-12345',
    'boise, id 837-02',
    'boise, id 83702 x',
    'boise, id 83702 83702',
    'boise,id83702',
    '123 main st, boise, id 83702',
  ])('"%s" finds nothing', (typed) => {
    expect(rows(typed)).toEqual([]);
  });

  it('gives places of the state alone', () => {
    expect(rows('greeley co')).toEqual(['Greeley CO', 'Greeley County KS']);
    expect(rows('greeley co 80631')).toEqual(['Greeley CO']);
    expect(rows('new me').length).toBeGreaterThan(0);
    expect(rows('new me 12345')).toEqual([]);
    for (const typed of ['york pa 17401', 'kansas city mo 64106', 'new orleans la 70112']) {
      const found = rows(typed);
      expect(found.length).toBeGreaterThan(0);
      expect(found.every((row) => row.endsWith(typed.split(' ').slice(-2)[0]!.toUpperCase()))).toBe(true);
    }
  });

  it('does not look the number up: the rows are the rows of the name and the state', () => {
    expect(rows('boise, id 90210')).toEqual(['Boise ID']);
    expect(rows('beverly hills, ca 83702')).toEqual(rows('beverly hills, ca'));
  });

  it('reads every 500th place of the list with its state and a code as it reads it with its state, the rows of that state', () => {
    let read = 0;
    for (let i = 0; i < LIST.count; i += 500) {
      const place = placeAt(LIST, i);
      const without = rows(`${place.name}, ${place.state}`);
      expect(without).toContain(`${place.name} ${place.state}`);
      expect(rows(`${place.name}, ${place.state} 12345`)).toEqual(without.filter((row) => row.endsWith(` ${place.state}`)));
      read += 1;
    }
    expect(read).toBeGreaterThan(60);
  });

  it.each([
    ['kickapoo site 1 ks', ['Kickapoo Site 1 KS']],
    ['route 7', ['Route 7 Gateway CT']],
    ['ninety six sc', ['Ninety Six SC']],
  ])('"%s", a name with a number in it, is the list it was', (typed, want) => {
    expect(rows(typed)).toEqual(want);
  });

  // 'new york cit' stood here: a word Search leaves out, begun after a whole name, is read now
  // (data-search-word-begun.test.ts).
  it.each(['sea tac', 'la vegas', 'de moines', 'la jolla', 'boise xx', 'b id', 'zzzz id', 'seattle, tx', 'alaska,', ', tx', 'n y', 's d', 'w v', 'n dakota', 'nyc'])(
    '"%s", held to no row, still finds nothing',
    (typed) => {
      expect(rows(typed)).toEqual([]);
    },
  );
});
