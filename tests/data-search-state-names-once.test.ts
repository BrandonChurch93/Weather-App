// Search: a state's name is made ready once for a table of names, not once for every place looked at.
//
// MEASURED Dec 19, 2026, on the list as it stands (33,089 rows): text that finds nothing is read every way Search
// has, and each way asked the table for the state's name of every place it looked at and folded it again. "zzzz
// qqqq" read the table 10,446 times, "what is the weather" 35,352 times, the sentence "what is the weather going
// to be like in the morning" folded a name 122,646 times and took 60 ms a key on this machine; a phone is slower.
// A visitor types Search a key at a time, so each key paid it.
//   1. a table of names is read a few times for each name it holds, however long the text;
//   2. the rows are the rows they were, and the texts held to no row give none;
//   3. the names made ready belong to their own table: a second table is read on its own.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const NAMES = Object.keys(STATE_NAMES).length;
const named = (found: number[]): string[] => found.map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);
const rows = (typed: string): string[] => named(searchPlaces(LIST, typed, STATE_NAMES));

/** A table that counts how often a name of it is read. */
const counted = (): { table: Readonly<Record<string, string>>; reads: () => number } => {
  let reads = 0;
  const table = new Proxy(STATE_NAMES, {
    get(target, key, receiver): unknown {
      if (typeof key === 'string') reads += 1;
      return Reflect.get(target, key, receiver) as unknown;
    },
  });
  return { table, reads: () => reads };
};

// 'new york cit' stood in the list: it finds New York now (data-search-word-begun.test.ts). 'new york cix' and
// 'hello t' stand for it: the first ends in no word begun, the second in one after no whole name.
const NOTHING = ['zzzz qqqq', 'what is the weather', 'boise weather', 'new york cix', 'hello t', 'la jolla', 'sea tac', 'what is the weather going to be like in the morning'];
const SOMETHING = ['boise', 'seattle wa', 'st. louis, mo', 'seatle city', 'san fransisco', 'edison township', 'west virginia', 'sterling hts'];

describe('Search: a state name is made ready once for a table', () => {
  it('holds a table of every state and territory the list names', () => {
    expect(NAMES).toBeGreaterThanOrEqual(50);
  });

  it.each(NOTHING)('"%s" reads the table a few times for each name, not once for every place', (typed) => {
    const { table, reads } = counted();
    expect(searchPlaces(LIST, typed, table)).toEqual([]);
    expect(reads()).toBeLessThanOrEqual(4 * NAMES);
  });

  it('reads no more as the text grows longer', () => {
    const { table, reads } = counted();
    for (const typed of NOTHING) searchPlaces(LIST, typed, table);
    for (const typed of SOMETHING) searchPlaces(LIST, typed, table);
    expect(reads()).toBeLessThanOrEqual(4 * NAMES + (NOTHING.length + SOMETHING.length) * NAMES);
  });

  it.each(SOMETHING)('"%s" gives the rows it gives with the table as it is', (typed) => {
    const { table } = counted();
    const found = named(searchPlaces(LIST, typed, table));
    expect(found.length).toBeGreaterThan(0);
    expect(found).toEqual(rows(typed));
    expect(named(searchPlaces(LIST, typed, table))).toEqual(found);
  });

  it('reads a second table on its own', () => {
    const other: Readonly<Record<string, string>> = { ...STATE_NAMES, WA: 'Evergreen', OR: 'Washington' };
    expect(rows('seattle washington')[0]).toBe('Seattle WA');
    expect(named(searchPlaces(LIST, 'seattle evergreen', other))[0]).toBe('Seattle WA');
    expect(named(searchPlaces(LIST, 'portland washington', other))[0]).toBe('Portland OR');
    expect(rows('seattle evergreen')).toEqual([]);
    expect(rows('portland washington')).toEqual([]);
    expect(named(searchPlaces(LIST, 'seattle washington', other))).toEqual([]);
    expect(rows('seattle washington')[0]).toBe('Seattle WA');
  });
});
