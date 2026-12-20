// Search: the first letter or two of a state after the whole name of a place find that place (kit/spec/DATA.md 9.2).
//
// SEEN Dec 20, 2026: the 150 places of the most people were typed key by key as "name st" and as "name" and the
// state's whole name. A state typed with no comma is read from its code, or from 3 letters of its name, so the
// keys between found no row: at "boise i", on the way to "boise id", the screen said there is no city by that
// name, and at "los angeles c" on the way to "los angeles california" (MEASURED: 143 of the 150 typed with the code lost their rows at one key, 144 with the name at 223 keys).
//   1. text that finds no row, has no comma and ends in a word of one or two letters is read as the places
//      whose whole name is the words before it, in the states whose code or name begins with that word;
//   2. so the rows do not empty while a state is typed after a name;
//   3. the words before must be a whole name: a state begins where a name has ended;
//   4. text that found rows gives the rows it gave, and text with a comma is not read so.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SEARCH_STATE_FROM_LETTERS, parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const found = (typed: string): number[] => searchPlaces(LIST, typed, STATE_NAMES);
const rows = (typed: string): string[] => found(typed).map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);
const LARGEST = Array.from({ length: LIST.count }, (_, i) => i)
  .sort((a, b) => (LIST.population[b] ?? 0) - (LIST.population[a] ?? 0))
  .slice(0, 100);

describe('Search: a state begun after the whole name of a place (9.2)', () => {
  it.each([
    ['boise i', ['Boise ID']],
    ['portland o', ['Portland OR']],
    ['new york n', ['New York NY']],
    ['new york ne', ['New York NY']],
    ['los angeles c', ['Los Angeles CA']],
    ['salt lake city u', ['Salt Lake City UT']],
    ['washington d', ['Washington DC']],
    ['san juan p', ['San Juan PR']],
    ['hilo h', ['Hilo HI']],
    ['york p', ['York PA']],
    ['paris t', ['Paris TX', 'Paris TN']],
    ['st louis m', ['St. Louis MO', 'St. Louis MI']],
    ['St. Louis M', ['St. Louis MO', 'St. Louis MI']],
    ['o fallon i', ["O'Fallon IL"]],
    ['ofallon m', ["O'Fallon MO"]],
    ['BOISE I', ['Boise ID']],
    ['  boise   i ', ['Boise ID']],
  ])('"%s" gives %j', (typed, wanted) => {
    expect(rows(typed)).toEqual(wanted);
  });
  it('a state is read from its code or from 3 letters of its name, as before; this reads the keys before that', () => {
    expect(SEARCH_STATE_FROM_LETTERS).toBe(3);
    expect(rows('boise id')).toEqual(['Boise ID']);
    expect(rows('boise ida')).toEqual(['Boise ID']);
  });
  it('the rows do not empty while the state is typed after one of the 100 largest places, as a code or a name', () => {
    let keys = 0;
    let firstKeyWithThePlace = 0;
    const emptied: string[] = [];
    for (const i of LARGEST) {
      const { name, state } = placeAt(LIST, i);
      if (found(`${name} ${state[0]}`).includes(i)) firstKeyWithThePlace += 1;
      for (const whole of [`${name} ${state}`, `${name} ${STATE_NAMES[state]}`].map((text) => text.toLowerCase())) {
        for (let length = name.length + 2; length <= whole.length; length += 1) {
          const typed = whole.slice(0, length);
          if (typed.endsWith(' ')) continue;
          keys += 1;
          if (found(typed).length === 0) emptied.push(typed);
        }
      }
    }
    // MEASURED Dec 20, 2026 on the 150 largest before the reading: 143 of the 150 typed with the code lost their
    // rows at its first letter, and 144 typed with the state's name lost them at 223 keys. With it: none.
    expect(keys).toBe(998);
    expect(emptied).toEqual([]);
    // The first letter of the state after the name: 94 of the 100 hold the place. The other 6 find a longer name
    // by its letters, as they did ("denver c" is Denver City TX), and text that found rows gives the rows it gave.
    expect(firstKeyWithThePlace).toBeGreaterThanOrEqual(94);
    expect(rows('denver c')).toEqual(['Denver City TX']);
  });
  it('the words before must be the whole name of a place', () => {
    for (const typed of ['sea t', 'b id', 'b i', 'zzzz i', 'seatle w', 'bois i', 'new yor n', 'hello t']) expect(rows(typed), typed).toEqual([]);
  });
  it('a state that does not hold the place, and a word that begins no state, give no row', () => {
    // 'new york cit' and 'seattle b' stood here: a word Search leaves out ("city", "borough"), begun after a whole
    // name, is read now (data-search-word-begun.test.ts).
    for (const typed of ['boise xx', 'boise x', 'boise a', 'boise 8', 'boise i8', 'new york cix', 'seattle x', 'mesa az x']) expect(rows(typed), typed).toEqual([]);
  });
  it('text with a comma is not read so: after a comma the state filters as it did', () => {
    expect(rows('boise, i')).toEqual(['Boise ID']);
    for (const typed of ['boise, x', 'boise i, x', 'seattle, tx']) expect(rows(typed), typed).toEqual([]);
  });
  it('text that found rows gives the rows it gave', () => {
    expect(rows('la s')).toEqual(['La Selva Beach CA', 'La Salle CO', 'La Sal UT', 'La Salle MN']);
    expect(rows('boise')[0]).toBe('Boise ID');
    expect(rows('greeley co')[0]).toBe('Greeley CO');
    expect(rows('portland or')[0]).toBe('Portland OR');
    expect(rows('portland me')[0]).toBe('Portland ME');
  });
});
