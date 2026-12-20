// Search: a city pasted as a map or an address book writes it, with the country last (kit/spec/DATA.md 9.2).
//
// SEEN Dec 19, 2026, on the list as it stands: "Boise, ID, USA", "Boise, ID 83702, USA" and "Boise, Idaho, United
// States" gave no row, and the screen said there is no city by that name and to try a city in the United States.
//   1. text that finds no row and ends in the country after a state, or after a state and a ZIP code, is read
//      without the country;
//   2. the country half typed is typed: the rows stay as it is typed;
//   3. only after a state, and after a name, as the ZIP code is;
//   4. no other word is left out, and the country is left out once;
//   5. the rows are places of that state alone.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parsePlaces, placeAt, SEARCH_COUNTRY_TYPED, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const rows = (typed: string): string[] => searchPlaces(LIST, typed, STATE_NAMES).map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);

describe('Search: the country typed after the state is not read (9.2)', () => {
  it('holds the forms of the country', () => {
    expect(SEARCH_COUNTRY_TYPED).toEqual(['usa', 'unitedstatesofamerica']);
  });

  it.each([
    ['boise, id, usa', 'boise, id', 'Boise ID'],
    ['Boise, ID, USA', 'boise, id', 'Boise ID'],
    ['Boise, ID 83702, USA', 'boise, id', 'Boise ID'],
    ['boise, id 83702-1234, usa', 'boise, id', 'Boise ID'],
    ['Boise, ID  83702, United States', 'boise, id', 'Boise ID'],
    ['boise id 83702 usa', 'boise id', 'Boise ID'],
    ['boise, idaho, united states', 'boise, idaho', 'Boise ID'],
    ['Boise, Idaho, United States of America', 'boise, idaho', 'Boise ID'],
    ['boise id usa', 'boise id', 'Boise ID'],
    ['boise idaho usa', 'boise idaho', 'Boise ID'],
    ['boise, id, u.s.a.', 'boise, id', 'Boise ID'],
    ['boise, id, U.S.', 'boise, id', 'Boise ID'],
    ['boise, id, U. S. A.', 'boise, id', 'Boise ID'],
    ['boise, id us', 'boise, id', 'Boise ID'],
    ['boise, id, usa ', 'boise, id', 'Boise ID'],
    ['new york, ny, usa', 'new york, ny', 'New York NY'],
    ['new york new york usa', 'new york new york', 'New York NY'],
    ['washington, d.c., usa', 'washington, d.c.', 'Washington DC'],
    ['washington dc usa', 'washington dc', 'Washington DC'],
    ['st. louis, mo, usa', 'st. louis, mo', 'St. Louis MO'],
    ['portland oregon united states', 'portland oregon', 'Portland OR'],
    ['west, tx, usa', 'west, tx', 'West Odessa TX'],
  ])('"%s" is read as "%s"', (typed, without, first) => {
    expect(rows(without)[0]).toBe(first);
    expect(rows(typed)).toEqual(rows(without));
  });

  it('keeps the rows as the country is typed', () => {
    const want = rows('boise, id');
    expect(want).toEqual(['Boise ID']);
    for (const country of ['usa', 'united states of america']) {
      for (let n = 1; n <= country.length; n += 1) {
        const typed = `boise, id, ${country.slice(0, n)}`;
        expect(rows(typed), typed).toEqual(want);
      }
    }
  });

  it.each([
    ['boise, usa'],
    ['boise usa'],
    ['usa'],
    ['united states'],
    ['idaho, usa'],
    ['idaho usa'],
    ['id, usa'],
    ['west virginia usa'],
    ['boise, xx, usa'],
    ['seattle, tx, usa'],
    ['new me usa'],
    // 'salt lake city u' stood here: no country is read in it still, and "u" after the whole name of a place is
    // its state begun, Utah (data-search-state-begun.test.ts).
  ])('"%s" finds nothing: the country is read only after a name and its state', (typed) => {
    expect(rows(typed)).toEqual([]);
  });

  it.each([
    ['boise, id, canada'],
    ['boise, id, uk'],
    ['boise, id, usb'],
    ['boise, id, usa usa'],
    ['boise, id, us 83702'],
    ['123 main st, boise, id 83702, usa'],
  ])('"%s" finds nothing: no other word is left out, and the country once', (typed) => {
    expect(rows(typed)).toEqual([]);
  });

  it('gives places of the state typed alone', () => {
    expect(rows('greeley co usa')).toEqual(['Greeley CO']);
    expect(rows('greeley co 80631 usa')).toEqual(['Greeley CO']);
    expect(rows('kansas city mo un')).toEqual(rows('kansas city mo'));
  });

  it('finds every 500th place by its name, its state code and the country, as without the country', () => {
    let read = 0;
    for (let i = 0; i < LIST.count; i += 500) {
      const place = placeAt(LIST, i);
      // The state is typed to its end, so the rows are its places alone ("jackson, mi" goes on to Mississippi).
      const without = rows(`${place.name}, ${place.state}`).filter((row) => row.endsWith(` ${place.state}`));
      expect(without.length, `${place.name}, ${place.state}`).toBeGreaterThan(0);
      expect(rows(`${place.name}, ${place.state}, USA`), `${place.name}, ${place.state}, USA`).toEqual(without);
      read += 1;
    }
    expect(read).toBeGreaterThan(60);
  }, 20_000);
});
