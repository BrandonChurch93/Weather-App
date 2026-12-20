// Search: the towns a text names with a kind go after the rows it found (kit/spec/DATA.md 9.2).
//
// SEEN Dec 19, 2026: the list writes one town with its kind and the next without. "Canton Township" is the one of
// Pennsylvania (its namesake borough lies more than 10 miles off); "Canton" of Michigan is a charter township of
// 99,793 people. "canton township" found the row written so and stopped: Canton Township PA alone. A visitor in
// Canton, Michigan, in Monroe, New Jersey (50,157) or in Middletown, New Jersey (66,940) who typed the name the
// town goes by saw one row, of another state.
// MEASURED the same day on the list, each of the 1,015 towns typed with "township" and no state: 34 were not in
// the rows; typed with "town", 47.
//   1. the rows found stay first, in their order;
//   2. the towns of the name, read without the kind, take the room that is left, the larger population first;
//   3. six rows at most, as ever; a list that had six rows is the list it was;
//   4. text that names no kind is not touched; a list with no towns is not touched.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SEARCH_ROWS, parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const ALONE = parsePlaces(JSON.parse(TEXT) as unknown);
const rowsIn = (list: typeof LIST, typed: string): string[] => searchPlaces(list, typed, STATE_NAMES).map((i) => `${placeAt(list, i).name} ${placeAt(list, i).state}`);
const rows = (typed: string): string[] => rowsIn(LIST, typed);

describe('Search: the towns of the name after the rows found (9.2)', () => {
  it('"canton township" is Canton Township PA, then Canton MI and the other towns of the name', () => {
    expect(rows('canton township')).toEqual(['Canton Township PA', 'Canton MI', 'Canton MA', 'Canton CT', 'Canton NY', 'Canton PA']);
    expect(rows('Canton Township')).toEqual(rows('canton township'));
    expect(rows('canton town')).toEqual(['Canton Township PA', 'Canton MI', 'Canton OH', 'Canton GA', 'Canton MA', 'Canton IL']);
  });
  it.each([
    ['monroe township', 'Monroe Township PA', 'Monroe NJ'],
    ['middletown township', 'Middletown Township PA', 'Middletown NJ'],
    ['washington township', 'Washington Township NJ', 'Washington MI'],
    ['clinton township', 'Clinton Township MI', 'Clinton NJ'],
  ])('"%s" keeps %s first and holds %s', (typed, first, held) => {
    expect(rows(typed)[0]).toBe(first);
    expect(rows(typed)).toContain(held);
    expect(rows(typed).length).toBeLessThanOrEqual(SEARCH_ROWS);
  });
  it('the rows found stay first and in their order', () => {
    expect(rows('washington township').slice(0, 2)).toEqual(['Washington Township NJ', 'Washington Township PA']);
    expect(rows('east hampton town')).toEqual(['East Hampton Town NY', 'East Hampton CT', 'East Hampton NY']);
  });
  it('with a state the town and the place of the name are both there', () => {
    expect(rows('clinton township mi')).toEqual(['Clinton Township MI', 'Clinton MI']);
    expect(rows('washington township nj')).toEqual(['Washington Township NJ', 'Washington NJ']);
    expect(rows('Clinton Township, MI')).toEqual(['Clinton Township MI', 'Clinton MI']);
  });
  it('rows found by words run together are followed the same way', () => {
    expect(rows('south union town pa')).toEqual(['South Uniontown PA', 'South Union PA']);
  });
  it('a list that had six rows is the list it was', () => {
    expect(rows('township')).toEqual(['Clinton Township MI', 'Shelby Township MI', 'Franklin Township NJ', 'Washington Township NJ', 'Middletown Township PA', 'Marlboro Township NJ']);
    expect(rows('town').length).toBe(SEARCH_ROWS);
  });
  it('text that names no town of the list is the list it was', () => {
    expect(rows('old town')).toEqual(['Old Town ME', 'Old Town NM']);
    expect(rows('new town')).toEqual(['New Town ND']);
    expect(rows('charles town')).toEqual(['Charles Town WV']);
    expect(rows('boise')).toEqual(['Boise ID', 'Boise City OK']);
    expect(rows('wash')).toEqual(['Washington DC', 'Washington Township NJ', 'Washington UT', 'Washington MI', 'Washougal WA', 'Washington IL']);
    expect(rows('new york city')).toEqual(['New York NY', 'New York Mills NY', 'New York Mills MN', 'West New York NJ']);
  });
  it('a town of the name in another state goes after the row found: "town of pecos" is Town of Pecos TX, then Pecos NM', () => {
    expect(rows('town of pecos')).toEqual(['Town of Pecos TX', 'Pecos NM']);
  });
  it('text that found nothing before is read as it was: no name is written as one word after rows were found', () => {
    expect(rows('allen town')).toEqual(['Allentown PA', 'Allen TX', 'Allen PA', 'Allentown NJ', 'Allentown FL', 'Allen OK']);
    expect(rows('edison township')).toEqual(['Edison NJ']);
  });
  it('a list with no towns is not touched', () => {
    expect(rowsIn(ALONE, 'old town')).toEqual(['Old Town ME', 'Old Town NM']);
    expect(rowsIn(ALONE, 'canton township')).toEqual([]);
  });
});
