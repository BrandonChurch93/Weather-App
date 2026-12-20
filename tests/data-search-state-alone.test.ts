// Search: a state typed alone gives the places of that state (kit/spec/DATA.md 9.2).
//
// SEEN Dec 19, 2026: "alaska", "kentucky", "massachusetts", "puerto rico", "district of columbia", "tx", "nj" and
// "dc" are no place of the list, so they gave no rows and the screen said there is no city by that name.
// MEASURED the same day on the list with the app's own state names: typed alone, 17 of the 55 names and 16 of the
// 55 codes found no row.
//   1. text that finds no row by any other reading, and is a state's code or the letters a state's name begins
//      with (three or more, as for a state typed after a name), gives the places of that state, larger first;
//   2. a code is read whole and its marks are ignored: "d.c." is Washington DC;
//   3. only where the typed text found nothing: "texas" is still Texas City, "washington" is still Washington DC,
//      "new" and "north" are the lists they were;
//   4. text with a comma is not read so; a state with no place in the list gives no row (Guam);
//   5. the texts held to no row still give none;
//   6. a state's whole name is that state before its last word is read as one: "west virginia" gave the places of
//      Virginia that begin with "west" (West Springfield VA first) and now gives Charleston WV and the next five;
//      only the text as typed is read so;
//   7. a code is one word: "n y", "s d", "w v" are no state; a first word typed as its letter and written out is
//      no state's name: "n dakota" and "s carolina" find nothing, as tests/data-search-first-letter.test.ts holds.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SEARCH_ROWS, SEARCH_STATE_FROM_LETTERS, parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const rows = (typed: string): string[] => searchPlaces(LIST, typed, STATE_NAMES).map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);

describe('Search: a state typed alone (9.2)', () => {
  it.each([
    ['alaska', ['Anchorage AK', 'Fairbanks AK', 'Juneau AK', 'Badger AK', 'Knik-Fairview AK', 'College AK']],
    ['kentucky', ['Louisville KY', 'Lexington KY', 'Bowling Green KY', 'Owensboro KY', 'Covington KY', 'Georgetown KY']],
    ['puerto rico', ['San Juan PR', 'Bayamón PR', 'Carolina PR', 'Ponce PR', 'Caguas PR', 'Guaynabo PR']],
    ['new mexico', ['Albuquerque NM', 'Las Cruces NM', 'Rio Rancho NM', 'Santa Fe NM', 'Roswell NM', 'Farmington NM']],
    ['district of columbia', ['Washington DC']],
  ])('"%s" gives %j', (typed, found) => {
    expect(rows(typed)).toEqual(found);
  });
  it('in any letter case, and with a space typed last', () => {
    expect(rows('Alaska')).toEqual(rows('alaska'));
    expect(rows('ALASKA ')).toEqual(rows('alaska'));
    expect(rows('Puerto Rico')).toEqual(rows('puerto rico'));
  });
  it.each([
    ['tx', ['Houston TX', 'San Antonio TX', 'Dallas TX', 'Fort Worth TX', 'Austin TX', 'El Paso TX']],
    ['nj', ['Newark NJ', 'Jersey City NJ', 'Paterson NJ', 'Elizabeth NJ', 'Edison NJ', 'Hamilton NJ']],
    ['dc', ['Washington DC']],
    ['d.c.', ['Washington DC']],
    ['D.C', ['Washington DC']],
  ])('a code: "%s" gives %j', (typed, found) => {
    expect(rows(typed)).toEqual(found);
  });
  it('the letters a name begins with, three or more: "kentuc", "massachu", "pennsy"', () => {
    expect(SEARCH_STATE_FROM_LETTERS).toBe(3);
    expect(rows('kentuc')).toEqual(rows('kentucky'));
    expect(rows('massachu')[0]).toBe('Boston MA');
    expect(rows('pennsy')[0]).toBe('Philadelphia PA');
    expect(rows('uta')[0]).toBe('Salt Lake City UT');
  });
  it('every state and territory that has a place in the list gives rows by its name, and six at most', () => {
    const none = Object.entries(STATE_NAMES).filter(([, name]) => rows(name).length === 0).map(([code]) => code);
    expect(none.sort()).toEqual(['GU', 'MP', 'VI']);
    for (const name of Object.values(STATE_NAMES)) expect(rows(name).length, name).toBeLessThanOrEqual(SEARCH_ROWS);
  });
  it('"west virginia" is West Virginia, not "west" in Virginia', () => {
    expect(rows('west virginia')).toEqual(['Charleston WV', 'Huntington WV', 'Morgantown WV', 'Parkersburg WV', 'Wheeling WV', 'Martinsburg WV']);
    expect(rows('West Virginia')).toEqual(rows('west virginia'));
    expect(rows('west, virginia')[0]).toBe('West Springfield VA');
    expect(rows('west point virginia')).toEqual(['West Point VA']);
    expect(rows('virginia')[0]).toBe('Virginia Beach VA');
  });
  it('a code is one word, and a first word typed as its letter is no state: they find what they did', () => {
    for (const typed of ['n y', 's d', 'w v', 'd c', 'n dakota', 's carolina', 'n. dakota']) expect(rows(typed), typed).toEqual([]);
    expect(rows('w virginia')[0]).toBe('West Springfield VA');
    expect(rows('n.y.')[0]).toBe('New York NY');
    expect(rows('tx.')).toEqual(rows('tx'));
    expect(rows(' nj ')).toEqual(rows('nj'));
  });
  it('a state with no place in the list gives no row', () => {
    expect(rows('guam')).toEqual([]);
    expect(rows('mp')).toEqual([]);
  });
  it('text that found rows gives the rows it gave', () => {
    expect(rows('texas')[0]).toBe('Texas City TX');
    expect(rows('washington')[0]).toBe('Washington DC');
    expect(rows('wyoming')[0]).toBe('Wyoming MI');
    expect(rows('new').slice(0, 2)).toEqual(['New York NY', 'New Orleans LA']);
    expect(rows('north')[0]).toBe('North Las Vegas NV');
    expect(rows('ut')[0]).toBe('Utica NY');
    expect(rows('ala')[0]).toBe('Alameda CA');
    expect(rows('boise')).toEqual(['Boise ID', 'Boise City OK']);
    expect(rows('new hampshire')[0]).toBe('New Hampshire OH');
    expect(rows('portland oregon')).toEqual(['Portland OR']);
    expect(rows('boise id')).toEqual(['Boise ID']);
  });
  it('text with a comma is not read so', () => {
    expect(rows('alaska,')).toEqual([]);
    expect(rows(', tx')).toEqual([]);
    expect(rows('seattle, tx')).toEqual([]);
  });
  it('the texts held to no row give none', () => {
    // 'new york cit' stood here: a word Search leaves out, begun after a whole name, is read now
    // (data-search-word-begun.test.ts).
    for (const typed of ['sea tac', 'la vegas', 'de moines', 'la jolla', 'zz', 'boise xx', 'b id', 'zzzz id', 'egas', 'n lasvegas', 'zzzz']) expect(rows(typed), typed).toEqual([]);
  });
});
