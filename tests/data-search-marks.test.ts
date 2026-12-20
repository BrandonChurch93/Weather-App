// Search: the marks in a name are not letters. A visitor who types "st louis" finds St. Louis (9.2).
//
// STATED (DATA 9.2): "Letter case and accents are ignored." "First, places whose display name starts with the typed
// text; after them, places where a later word of the name starts with it."
// READ before this file: `searchPlaces` looked for the typed text inside the name sign for sign, so "st louis" (no
// period), "winston salem" (no hyphen), "ofallon" and "o\u2019fallon" (the apostrophe an iPhone's keyboard types) gave
// no rows at all; and a later word was compared alone, so "d'alene" gave no rows and "st. lucie" did not give Port
// St. Lucie (258,575 people), nor "las vegas" North Las Vegas.
// The list is the real one, data/places/places.json (32,074 places).
//   1. a period, a hyphen or an apostrophe left out, or typed curled, finds the place;
//   2. a later word of the name is where typed text of more than one word may start;
//   3. what was found before is found as before: "Sea", "Rouge", a state after a comma, one letter;
//   4. text that ends in a mark ends a word ("st." is no Stockton); a space typed last ends nothing.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parsePlaces, placeAt, searchPlaces, type Places } from '../src/data/places';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REAL = parsePlaces(JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown);
const rows = (typed: string, list: Places = REAL): string[] => searchPlaces(list, typed).map((i) => `${placeAt(list, i).name} ${placeAt(list, i).state}`);
const few = (names: [string, string, number][]): Places =>
  parsePlaces({ columns: { name: names.map((n) => n[0]), state: names.map((n) => n[1]), latitude: names.map(() => 40), longitude: names.map(() => -100), population: names.map((n) => n[2]) } });

describe('Search: a mark left out or typed another way still finds the place (9.2)', () => {
  it.each([
    ['st louis', 'St. Louis MO'],
    ['St Paul', 'St. Paul MN'],
    ['st petersburg', 'St. Petersburg FL'],
    ['port st lucie', 'Port St. Lucie FL'],
    ['winston salem', 'Winston-Salem NC'],
    ['wilkes barre', 'Wilkes-Barre PA'],
    ['coeur dalene', "Coeur d'Alene ID"],
    ['coeur d\u2019alene', "Coeur d'Alene ID"],
    ['ofallon', "O'Fallon MO"],
    ['o\u2019fallon', "O'Fallon MO"],
    ['o\u2018fallon', "O'Fallon MO"],
    ['lees summit', "Lee's Summit MO"],
  ])('"%s" gives %s first', (typed, first) => {
    expect(rows(typed)[0]).toBe(first);
  });
  it('typed with its marks, a name is found as before', () => {
    expect(rows('St. Louis')[0]).toBe('St. Louis MO');
    expect(rows('winston-salem')).toEqual(['Winston-Salem NC']);
    expect(rows("o'fallon")).toEqual(["O'Fallon MO", "O'Fallon IL"]);
    expect(rows("lee's summit")).toEqual(["Lee's Summit MO"]);
  });
});

describe('Search: typed text of more than one word may start at a later word of the name (9.2)', () => {
  it('"las vegas" gives North Las Vegas after the two that start with it', () => {
    expect(rows('las vegas')).toEqual(['Las Vegas NV', 'Las Vegas NM', 'North Las Vegas NV']);
  });
  it('"st. lucie" gives Port St. Lucie after the one that starts with it', () => {
    expect(rows('st. lucie')).toEqual(['St. Lucie Village FL', 'Port St. Lucie FL']);
  });
  it('"palm beach" gives West Palm Beach after the three that start with it', () => {
    expect(rows('palm beach')).toEqual(['Palm Beach Gardens FL', 'Palm Beach FL', 'Palm Beach Shores FL', 'West Palm Beach FL', 'Royal Palm Beach FL', 'North Palm Beach FL']);
  });
  it('"d\'alene" and "alene" both give Coeur d\'Alene', () => {
    expect(rows("d'alene")).toEqual(["Coeur d'Alene ID"]);
    expect(rows('d\u2019alene')).toEqual(["Coeur d'Alene ID"]);
    expect(rows('alene')).toContain("Coeur d'Alene ID");
  });
  it('text inside a word is still no match', () => {
    expect(rows('ouis')).not.toContain('St. Louis MO');
    expect(rows('egas')).toEqual([]);
  });
});

describe('Search: what was found before is found as before (9.2)', () => {
  it('"Sea" gives the six of the spec, in its order', () => {
    expect(rows('Sea')).toEqual(['Seattle WA', 'SeaTac WA', 'Seaside CA', 'Seal Beach CA', 'Searcy AR', 'Seagoville TX']);
  });
  it('a name that starts with the text comes before a later word that does', () => {
    expect(rows('Rouge').slice(0, 2)).toEqual(['Rougemont NC', 'Baton Rouge LA']);
    expect(rows('Baton')).toEqual(['Baton Rouge LA']);
  });
  it('a state after a comma still filters, and one letter still asks nothing', () => {
    expect(rows('Sea, OR')[0]).toBe('Seaside OR');
    expect(rows('st louis, mo')).toEqual(['St. Louis MO', 'Lake St. Louis MO']);
    expect(rows('S')).toEqual([]);
    expect(rows('--')).toEqual([]);
  });
  it('accents and case are ignored as before', () => {
    const list = few([['Cañon City', 'CO', 17000], ['Canon', 'GA', 800]]);
    expect(rows('canon', list)).toEqual(['Cañon City CO', 'Canon GA']);
    expect(rows('CAÑON', list)).toEqual(['Cañon City CO', 'Canon GA']);
  });
});

describe('Search: text that ends in a mark ends a word; a space typed last ends nothing (9.2)', () => {
  it('"st." gives only names whose first word is St.', () => {
    const found = rows('st.');
    expect(found).toHaveLength(6);
    for (const name of found) expect(name).toMatch(/^St\. /);
  });
  it('"st" gives Stockton too', () => {
    expect(rows('st')).toContain('Stockton CA');
  });
  it('"sea " with the space a keyboard adds gives the rows of "sea"', () => {
    expect(rows('sea ')).toEqual(rows('sea'));
    expect(rows('seattle ')[0]).toBe('Seattle WA');
  });
  it('"winston-" gives the Winstons and Winston-Salem, never Winstonville', () => {
    const list = few([['Winston-Salem', 'NC', 250000], ['Winston', 'OR', 5000], ['Winstonville', 'MS', 150]]);
    expect(rows('winston-', list)).toEqual(['Winston-Salem NC', 'Winston OR']);
    expect(rows('winston', list)).toEqual(['Winston-Salem NC', 'Winston OR', 'Winstonville MS']);
  });
});
