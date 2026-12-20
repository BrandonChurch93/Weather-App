// Search: a town typed with its kind is found (kit/spec/DATA.md 9.2).
//
// SEEN Dec 19, 2026: the list writes a town of the county subdivisions without its kind, "Edison", "Natick",
// "Upper Darby", and Search looked for every typed word in the name, so "edison township", "edison twp",
// "natick town", "town of natick", "township of washington" and "upper darby twp" gave no rows and the screen said
// there is no city by that name. It is the way "new york city" went before the word "city" was left out.
// The list is the real one, data/places/places.json, with its towns; the state names are the app's own.
//   1. a name that finds nothing and ends in "township", "twp" or "town" is looked for without it, as a whole name;
//   2. so is a name that begins "town of" or "township of"; a "charter" beside the kind goes with it;
//   3. a town's row written with its kind ("Clinton Township") is found by the other kinds too ("clinton twp");
//   4. a township only among the states whose towns the list holds, a town in every state (the list leaves "town"
//      out of a place's name as it leaves out "city"); only where the typed text found nothing;
//   5. "allen town" is Allentown and Allen: the name written as one word with "town" is looked for too, and the
//      rows of both are in one order, the larger population first;
//   6. it holds with a state after the name, with a comma or with none, and with a first word typed as its letter;
//   7. a list with no towns is never read so;
//   8. where the text found rows, fewer than six, the towns it names with a kind go after them
//      (tests/data-search-town-kind-after-rows.test.ts).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as places from '../src/data/places';
import { cityRows, parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const ALONE = parsePlaces(JSON.parse(TEXT) as unknown);
const rowsIn = (list: typeof LIST, typed: string): string[] => searchPlaces(list, typed, STATE_NAMES).map((i) => `${placeAt(list, i).name} ${placeAt(list, i).state}`);
const rows = (typed: string): string[] => rowsIn(LIST, typed);
const FROM = cityRows(LIST);
const TOWNS = Array.from({ length: LIST.count - FROM }, (_, k) => FROM + k);
const bare = (i: number): string => LIST.name[i]!.replace(/ (Township|Town)$/, '');

describe('Search: a town typed with its kind (9.2)', () => {
  it('names the kinds', () => {
    expect((places as unknown as { SEARCH_KINDS_LEFT_OUT?: readonly string[] }).SEARCH_KINDS_LEFT_OUT).toEqual(['township', 'twp', 'town']);
  });
  it.each([
    ['edison township', 'Edison NJ'],
    ['edison twp', 'Edison NJ'],
    ['Edison Twp., NJ', 'Edison NJ'],
    ['EDISON TOWNSHIP', 'Edison NJ'],
    ['edison township nj', 'Edison NJ'],
    ['edison township new jersey', 'Edison NJ'],
    ['edison township, new j', 'Edison NJ'],
    ['township of edison', 'Edison NJ'],
    ['township of edison new jersey', 'Edison NJ'],
    ['natick town', 'Natick MA'],
    ['town of natick', 'Natick MA'],
    ['town of natick ma', 'Natick MA'],
    ['Town of Natick, MA', 'Natick MA'],
    ['north hempstead town', 'North Hempstead NY'],
    ['town of north hempstead, ny', 'North Hempstead NY'],
    ['upper darby twp', 'Upper Darby PA'],
    ['cherry hill township nj', 'Cherry Hill NJ'],
    ['white bear township', 'White Bear MN'],
    ['middle township', 'Middle NJ'],
    ['hamilton twp nj', 'Hamilton NJ'],
  ])('"%s" gives %s alone', (typed, only) => {
    expect(rows(typed)).toEqual([only]);
  });
  it('the other spelling of a word and a first word typed as its letter are read as before', () => {
    expect(rows('ft edward town')).toEqual(['Fort Edward NY']);
    expect(rows('saint albans town')).toEqual(['St. Albans WV', 'St. Albans VT']);
    expect(rows('st. albans town vt')).toEqual(['St. Albans VT']);
    expect(rows('n hempstead town')).toEqual(['North Hempstead NY']);
    expect(rows('e brunswick twp')).toEqual(['East Brunswick NJ']);
    expect(rows('w bloomfield township mi')).toEqual(['West Bloomfield MI']);
  });
  it('a "charter" beside the kind goes with it', () => {
    expect(rows('canton charter township')[0]).toBe('Canton MI');
    expect(rows('charter township of canton')).toEqual(rows('canton charter township'));
    expect(rows('canton charter township mi')).toEqual(['Canton MI']);
    expect(rows('canton twp')).toEqual(rows('canton charter township'));
  });
  it('a row written with its kind is found by the other kinds, the larger population first', () => {
    expect(rows('clinton twp')[0]).toBe('Clinton Township MI');
    expect(rows('clinton twp mi')).toEqual(['Clinton Township MI', 'Clinton MI']);
    expect(rows('washington twp nj')).toEqual(['Washington Township NJ', 'Washington NJ']);
    expect(rows('township of washington')).toEqual(rows('washington twp'));
    expect(rows('town of washington')).toEqual(['Washington DC', 'Washington Township NJ', 'Washington UT', 'Washington MI', 'Washington IL', 'Washington MO']);
  });
  it('a place that stands for the town beside it is the row: "saginaw township" is Saginaw', () => {
    expect(rows('saginaw township')[0]).toBe('Saginaw MI');
    expect(rows('saginaw charter township mi')).toEqual(['Saginaw MI']);
    expect(rows('town of hempstead')).toEqual(['Hempstead NY', 'Hempstead TX']);
  });
  it('a place is never cut: "old township" is not Old Town, and "old town twp" is', () => {
    expect(rows('old township')).toEqual([]);
    expect(rows('old town twp')).toEqual(['Old Town ME']);
  });
  it('a township only among the states whose towns the list holds', () => {
    expect(rows('edison township tx')).toEqual([]);
    expect(rows('edison township texas')).toEqual([]);
    expect(rows('west chester township oh')).toEqual([]);
    expect(rows('edison township, ga')).toEqual([]);
    expect(rows('town of pecos')[0]).toBe('Town of Pecos TX');
  });
  it('"town" after a name: the name written as one word with it is looked for too, the larger population first', () => {
    expect(rows('allen town')).toEqual(['Allentown PA', 'Allen TX', 'Allen PA', 'Allentown NJ', 'Allentown FL', 'Allen OK']);
    expect(rows('allen town')).toContain('Allen PA');
    expect(rows('allen town pa')).toEqual(['Allentown PA', 'Allen PA']);
    expect(rows('morris town')[0]).toBe('Morristown TN');
    expect(rows('water town ma')[0]).toBe('Watertown MA');
    expect(rows('middle town')[0]).toBe('Middletown NJ');
    expect(rows('allen township')).toEqual(['Allen PA', 'Allen MI']);
  });
  it('text that found rows gives the rows it gave, first and in their order', () => {
    expect(rows('clinton township')[0]).toBe('Clinton Township MI');
    expect(rows('washington township').slice(0, 2)).toEqual(['Washington Township NJ', 'Washington Township PA']);
    expect(rows('old town')).toEqual(['Old Town ME', 'Old Town NM']);
    expect(rows('new town')).toEqual(['New Town ND']);
    expect(rows('charles town')).toEqual(['Charles Town WV']);
    expect(rows('township')[0]).toBe('Clinton Township MI');
    expect(rows('new york city')).toEqual(['New York NY', 'New York Mills NY', 'New York Mills MN', 'West New York NJ']);
    expect(rows('s point')[1]).toBe("Sewall's Point FL");
  });
  it('a kind alone, or with a name the list does not hold, finds no town', () => {
    // 'town of zz' was 'town of of' until Dec 20, 2026: a name begun after its kind is read now, and "of" begins
    // O'Fallon (tests/data-search-kind-before-begun.test.ts).
    for (const typed of ['twp', 'a township', 'a town of', 'town of zz', 'of township', 'my township', 'zzzz township', 'edison township 08817']) expect(rows(typed), typed).toEqual([]);
  });
  // MEASURED Dec 19, 2026 on the list, all 1,015 towns: in the rows with "township", "twp", "town of" and
  // "township of" and the state, each one; first in 1,014, 1,009, 1,009 and 1,009. Each search that reaches this
  // reading has been through every reading before it, so the test walks every eighth town.
  it('every eighth town of the list is in the rows typed with "township" or "twp" and its state, and by "town of"', () => {
    const forms: ((name: string, state: string) => string)[] = [
      (name, state) => `${name} township ${state}`,
      (name, state) => `${name} twp ${state}`,
      (name, state) => `town of ${name}, ${state}`,
    ];
    expect(TOWNS.length).toBe(1020);
    const walked = TOWNS.filter((_, k) => k % 8 === 0);
    expect(walked.length).toBe(128);
    for (const form of forms) {
      const missing = walked.filter((i) => !searchPlaces(LIST, form(bare(i), LIST.state[i]!), STATE_NAMES).includes(i)).map((i) => `${LIST.name[i]} ${LIST.state[i]}`);
      expect(missing, form('x', 'st')).toEqual([]);
    }
  }, 60_000);
  it('a list with no towns is never read so', () => {
    for (const typed of ['edison township', 'natick town', 'town of natick', 'allen town', 'old town twp', 'clinton twp']) expect(rowsIn(ALONE, typed), typed).toEqual([]);
    expect(rowsIn(ALONE, 'old town')).toEqual(['Old Town ME', 'Old Town NM']);
  });
});
