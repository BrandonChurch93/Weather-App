// Search: a name of the list that holds a comma is found typed as the list writes it (kit/spec/DATA.md 9.2).
//
// SEEN Dec 20, 2026: every row of the list was typed as its name, a comma and its state code (33,094 texts). One
// found no row: "Islamorada, Village of Islands, FL". Its name holds a comma, as the Census Bureau writes it, and
// text after a comma is read as the state. So the name as its own row shows it found nothing, with the state or
// without it.
//   1. text with a comma that finds no row, whose words before the first comma are the words before the comma
//      of such a name, is read with that comma as a space;
//   2. so the name is found typed as written, with its state as a code or a name, with a ZIP code and the
//      country, and while it is being typed;
//   3. a state that does not hold it still gives no row;
//   4. text that found rows gives the rows it gave, and no other text with a comma is read so.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const found = (typed: string): number[] => searchPlaces(LIST, typed, STATE_NAMES);
const rows = (typed: string): string[] => found(typed).map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);
const WITH_COMMA = Array.from({ length: LIST.count }, (_, i) => i).filter((i) => placeAt(LIST, i).name.includes(','));
const ISLAMORADA = ['Islamorada, Village of Islands FL'];

describe('Search: a name of the list that holds a comma is found typed as it is written (9.2)', () => {
  it('the list holds such a name', () => {
    expect(WITH_COMMA.map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`)).toEqual(ISLAMORADA);
  });
  it('every such name is first typed as written: alone, with its state code, and with its state name', () => {
    for (const i of WITH_COMMA) {
      const { name, state } = placeAt(LIST, i);
      for (const typed of [name, name.toLowerCase(), name.toUpperCase(), `${name}, ${state}`, `${name} ${state}`, `${name}, ${STATE_NAMES[state]}`, `${name.toLowerCase()}, ${state.toLowerCase()}`])
        expect(found(typed)[0], typed).toBe(i);
    }
  });
  it.each([
    'Islamorada, Village of Islands, FL',
    'Islamorada, Village of Islands, Florida',
    'Islamorada, Village of Islands, FL 33036',
    'Islamorada, Village of Islands, FL, USA',
    'islamorada , village of islands',
  ])('"%s" gives the one row', (typed) => {
    expect(rows(typed)).toEqual(ISLAMORADA);
  });
  it('while the name is being typed past its comma', () => {
    for (const typed of ['islamorada, v', 'islamorada, village', 'islamorada, village of', 'islamorada, village of isl']) expect(rows(typed), typed).toEqual(ISLAMORADA);
  });
  it('a state that does not hold it gives no row, and neither does the name typed the other way round', () => {
    for (const typed of ['islamorada, tx', 'islamorada, texas', 'Islamorada, Village of Islands, TX', 'village of islands, islamorada']) expect(rows(typed), typed).toEqual([]);
  });
  it('text that found rows gives the rows it gave', () => {
    for (const typed of ['islamorada', 'islamorada,', 'islamorada, fl', 'islamorada, florida', 'islamorada fl', 'village of islands', 'islamorada village of islands, fl'])
      expect(rows(typed), typed).toEqual(ISLAMORADA);
  });
  it('no other text with a comma is read so', () => {
    for (const typed of ['the, bronx', 'seattle, tx', 'seatle, tx', 'boise, usa', 'boise, zz', 'new, york', 'san, diego', 'alaska,']) expect(rows(typed), typed).toEqual([]);
  });
});
