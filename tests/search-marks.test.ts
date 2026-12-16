// Search (kit DATA 9.2) asked the marks of a name of the visitor: "st louis" found nothing, since the list writes
// "St. Louis". MEASURED on the list, Dec 16, 2026, 1:45 AM MT: 506 of 32,074 names hold a period, a hyphen, an
// apostrophe or a bracket (4,272,011 people). The typed words now find a name from the start of one of its words,
// whatever marks stand between them.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parsePlaces, searchPlaces } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const places = parsePlaces(JSON.parse(readFileSync(join(__dirname, '..', 'data/places/places.json'), 'utf8')));
const rows = (typed: string): string[] => searchPlaces(places, typed, STATE_NAMES).map((i) => `${places.name[i]} ${places.state[i]}`);

describe('Search: the marks of a name are not asked of the visitor', () => {
  it('finds a name with a period by its words', () => {
    expect(rows('st louis')[0]).toBe('St. Louis MO');
    expect(rows('st paul')[0]).toBe('St. Paul MN');
    expect(rows('st petersburg')[0]).toBe('St. Petersburg FL');
    expect(rows('port st lucie')[0]).toBe('Port St. Lucie FL');
    expect(rows('st. louis')[0]).toBe('St. Louis MO');
  });
  it('finds a name with a hyphen by its words', () => {
    expect(rows('winston salem')[0]).toBe('Winston-Salem NC');
    expect(rows('wilkes barre')[0]).toBe('Wilkes-Barre PA');
    expect(rows('winston-salem')[0]).toBe('Winston-Salem NC');
  });
  it('finds a name with an apostrophe written joined, parted or as the list has it', () => {
    for (const typed of ['ofallon', 'o fallon', "o'fallon", 'o\u2019fallon']) expect(rows(typed).slice(0, 2), typed).toEqual(["O'Fallon MO", "O'Fallon IL"]);
    for (const typed of ['coeur dalene', 'coeur d alene', "coeur d'alene"]) expect(rows(typed)[0], typed).toBe("Coeur d'Alene ID");
    for (const typed of ['lees summit', "lee's summit"]) expect(rows(typed)[0], typed).toBe("Lee's Summit MO");
  });
  it('a mark typed last closes its word', () => {
    expect(rows('st')[0]).toBe('Stockton CA');
    expect(rows('st.')[0]).toBe('St. Paul MN');
    expect(rows('st.').every((row) => /\bSt\. /.test(row))).toBe(true);
  });
  it('marks alone find nothing', () => {
    for (const typed of ['..', '--', "''", '. -']) expect(rows(typed), typed).toEqual([]);
  });
  it('keeps the rows of the kit', () => {
    expect(rows('Sea')).toEqual(['Seattle WA', 'SeaTac WA', 'Seaside CA', 'Seal Beach CA', 'Searcy AR', 'Seagoville TX']);
    expect(rows('Sea, OR')[0]).toBe('Seaside OR');
    expect(rows('Wash')[0]).toBe('Washington DC');
    expect(rows('Nash')[0]).toBe('Nashville TN');
    expect(rows('Baton')[0]).toBe('Baton Rouge LA');
    expect(rows('canon city')[0]).toBe('Cañon City CO');
  });
});
