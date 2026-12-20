// Search: a place whose whole name is typed with its whole state is among the rows (kit/spec/DATA.md 9.2).
//
// MEASURED Dec 19, 2026, on the list as it stands (33,089 rows): the rows are the first six by 9.2, names that
// start with the text, the larger population first. A small place whose name begins six larger names of its state
// was in none of them, and nothing more could be typed: "west, tx" gave West Odessa, West University Place, West
// Livingston, Weston Lakes, Westway and West Columbia. West, Texas (2,597 people) could be reached by no text at
// all; so too Bell FL, Penn PA and Wood PA.
//   1. where the rows are full and the place whose whole name and whole state are typed is not in them, it takes
//      the last row; the rows before it are the rows of 9.2 as they were;
//   2. the state is a code of the list or a state's whole name, after a comma or as the last word or words;
//   3. a state half typed, or none, is as it was: it can be typed further;
//   4. rows that were not full are the rows they were, in the order they had;
//   5. every place of the list is found by its name and its state code.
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
const plain = (name: string): string => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

describe('Search: the whole name of a place typed with its whole state (9.2)', () => {
  it('finds West, Texas in the last row, the five rows before it as they were', () => {
    expect(rows('west, tx')).toEqual(['West Odessa TX', 'West University Place TX', 'West Livingston TX', 'Weston Lakes TX', 'Westway TX', 'West TX']);
  });

  it.each(['west, tx', 'West, TX', 'west tx', 'west, texas', 'west texas', 'West, TX 76691', 'west tx 76691'])('"%s" holds West TX', (typed) => {
    const found = rows(typed);
    expect(found).toHaveLength(6);
    expect(found[5]).toBe('West TX');
  });

  it.each([
    ['bell, fl', 'Bell FL'],
    ['bell fl', 'Bell FL'],
    ['bell, florida', 'Bell FL'],
    ['penn, pa', 'Penn PA'],
    ['penn pa', 'Penn PA'],
    ['penn, pennsylvania', 'Penn PA'],
    ['wood, pa', 'Wood PA'],
    ['wood pa', 'Wood PA'],
  ])('"%s" holds %s in the last row', (typed, place) => {
    const found = rows(typed);
    expect(found).toHaveLength(6);
    expect(found[5]).toBe(place);
    expect(found.slice(0, 5)).not.toContain(place);
  });

  it.each(['west', 'west,', 'west, t', 'west, te'])('"%s", with no state or half of one, is as it was: West TX is not in it', (typed) => {
    const found = rows(typed);
    expect(found).toHaveLength(6);
    expect(found).not.toContain('West TX');
  });

  it.each([
    ['dix, il', ['Dixon IL', 'Dixmoor IL', 'Dix IL']],
    ['lee, fl', ['Leesburg FL', 'Lee FL']],
    ['eastham, ma', ['Easthampton MA', 'Eastham MA', 'North Eastham MA']],
    ['greeley co', ['Greeley CO', 'Greeley County KS']],
    ['springfield, il', ['Springfield IL']],
  ])('"%s", rows that were not full, are the rows they were', (typed, want) => {
    expect(rows(typed)).toEqual(want);
  });

  it('finds every place whose name begins six or more other names of its state, by its name and its state code', () => {
    const byState = new Map<string, number[]>();
    const names: string[] = [];
    for (let i = 0; i < LIST.count; i += 1) {
      const place = placeAt(LIST, i);
      names.push(plain(place.name));
      const list = byState.get(place.state) ?? [];
      list.push(i);
      byState.set(place.state, list);
    }
    const crowded: number[] = [];
    for (const list of byState.values()) {
      for (const i of list) {
        let others = 0;
        for (const j of list) if (j !== i && names[j]!.startsWith(names[i]!)) others += 1;
        if (others >= 6) crowded.push(i);
      }
    }
    expect(crowded.length).toBeGreaterThanOrEqual(4);
    const found = crowded.map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);
    expect(found).toEqual(expect.arrayContaining(['West TX', 'Bell FL', 'Penn PA', 'Wood PA']));
    for (const i of crowded) {
      const place = placeAt(LIST, i);
      expect(searchPlaces(LIST, `${place.name}, ${place.state}`, STATE_NAMES), `${place.name}, ${place.state}`).toContain(i);
      expect(searchPlaces(LIST, `${place.name} ${place.state}`, STATE_NAMES), `${place.name} ${place.state}`).toContain(i);
    }
  }, 20_000);

  it('finds every 100th place of the list by its name and its state code', () => {
    let read = 0;
    for (let i = 0; i < LIST.count; i += 100) {
      const place = placeAt(LIST, i);
      expect(searchPlaces(LIST, `${place.name}, ${place.state}`, STATE_NAMES), `${place.name}, ${place.state}`).toContain(i);
      read += 1;
    }
    expect(read).toBeGreaterThan(300);
  }, 20_000);

  it.each(['sea tac', 'la vegas', 'de moines', 'boise xx', 'seattle, tx', 'zzzz id', ', tx', 'alaska,', 'west, d.c.', 'west, zz', 'new me 12345'])('"%s" still finds nothing', (typed) => {
    expect(rows(typed)).toEqual([]);
  });
});
