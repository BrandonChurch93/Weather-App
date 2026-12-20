// Search: "saint louis" is St. Louis, "ft worth" is Fort Worth, "mt vernon" is Mount Vernon (9.2).
//
// READ before this file: the list writes "St." (225 names), "Fort" (135) and "Mount" (158), and Search looked for the
// typed words as they were typed, so "saint louis", "saint paul", "ft worth" (Fort Worth, over a million people),
// "ft lauderdale", "ft collins" and "mt vernon" gave no rows and the screen said there is no city by that name.
// The list is the real one, data/places/places.json; the state names are the app's own.
//   1. a name that finds nothing as it is typed is tried with each word of SEARCH_SAME_WORDS written the other way;
//   2. the word put in is a whole word: "saint" is the St. names and never Stockton;
//   3. only where the typed name found nothing: "st", "fort" and "mount" give the rows they gave;
//   4. it holds with a state after the name, with a comma or with none.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SEARCH_SAME_WORDS, parsePlaces, placeAt, searchPlaces } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REAL = parsePlaces(JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown);
const rows = (typed: string): string[] => searchPlaces(REAL, typed, STATE_NAMES).map((i) => `${placeAt(REAL, i).name} ${placeAt(REAL, i).state}`);

describe('Search: a word the list writes another way (9.2)', () => {
  it('names the words', () => {
    expect(SEARCH_SAME_WORDS).toEqual([['st', 'saint'], ['ste', 'sainte'], ['ft', 'fort'], ['mt', 'mount']]);
  });
  it.each([
    ['saint louis', 'St. Louis MO'],
    ['Saint Paul', 'St. Paul MN'],
    ['saint petersburg', 'St. Petersburg FL'],
    ['saint george', 'St. George UT'],
    ['ft worth', 'Fort Worth TX'],
    ['ft. worth', 'Fort Worth TX'],
    ['FT. WORTH', 'Fort Worth TX'],
    ['Ft Lauderdale', 'Fort Lauderdale FL'],
    ['ft collins', 'Fort Collins CO'],
    ['ft myers', 'Fort Myers FL'],
    ['ft wayne', 'Fort Wayne IN'],
    ['mt vernon', 'Mount Vernon NY'],
    ['mt. vernon', 'Mount Vernon NY'],
    ['mt pleasant', 'Mount Pleasant SC'],
    ['mt juliet', 'Mount Juliet TN'],
    ['sainte genevieve', 'Ste. Genevieve MO'],
  ])('"%s" gives %s first', (typed, first) => {
    expect(rows(typed)[0]).toBe(first);
  });
  it('the rows are those of the name as the list writes it', () => {
    expect(rows('saint louis')).toEqual(rows('st. louis'));
    expect(rows('ft worth')).toEqual(rows('fort worth'));
    expect(rows('mt vernon')).toEqual(rows('mount vernon'));
  });
  it('a word inside the name is read the same way', () => {
    expect(rows('port saint lucie')).toEqual(['Port St. Lucie FL']);
    expect(rows('lake saint louis')).toEqual(['Lake St. Louis MO']);
    expect(rows('west saint paul')).toEqual(['West St. Paul MN']);
  });
  it('a name being typed gives rows on the way', () => {
    expect(rows('saint p')).toEqual(['St. Paul MN', 'St. Petersburg FL', 'St. Peters MO', 'St. Peter MN', 'St. Pete Beach FL', 'St. Paul Park MN']);
    expect(rows('ft w').slice(0, 2)).toEqual(['Fort Worth TX', 'Fort Wayne IN']);
    expect(rows('ft sm')).toEqual(['Fort Smith AR', 'Fort Smith MT']);
  });
});

describe('Search: the word put in is a whole word (9.2)', () => {
  it('"saint" is the St. names, never Stockton', () => {
    const found = rows('saint');
    expect(found).toEqual(['St. Paul MN', 'St. Louis MO', 'St. Petersburg FL', 'St. George UT', 'St. Charles MO', 'St. Cloud MN']);
  });
  it('"ft" is the Fort names, never Fortuna', () => {
    const found = rows('ft');
    expect(found).toHaveLength(6);
    for (const name of found) expect(name).toMatch(/^Fort /);
  });
});

describe('Search: only where the typed name found nothing (9.2)', () => {
  it('"st" gives Stockton and the St. names as before', () => {
    expect(rows('st')).toEqual(['Stockton CA', 'St. Paul MN', 'St. Louis MO', 'St. Petersburg FL', 'Stamford CT', 'Sterling Heights MI']);
  });
  it('"fort" and "mount" give the names that begin so, Mountain View among them', () => {
    expect(rows('fort')[0]).toBe('Fort Worth TX');
    expect(rows('mount')).toContain('Mountain View CA');
  });
  it('"ste" gives the names that begin so', () => {
    expect(rows('ste')[0]).toBe('Sterling Heights MI');
  });
  it('a name that is no place either way gives no rows', () => {
    expect(rows('ft xx')).toEqual([]);
    expect(rows('saint zz')).toEqual([]);
  });
});

describe('Search: with a state after the name (9.2)', () => {
  it('with a comma', () => {
    expect(rows('ft worth, tx')).toEqual(['Fort Worth TX']);
    expect(rows('saint paul, mn')).toEqual(['St. Paul MN', 'St. Paul Park MN', 'West St. Paul MN', 'South St. Paul MN', 'North St. Paul MN']);
  });
  it('with none', () => {
    expect(rows('ft worth tx')).toEqual(['Fort Worth TX']);
    expect(rows('saint louis mo')).toEqual(['St. Louis MO', 'Lake St. Louis MO']);
    expect(rows('ft collins colorado')).toEqual(['Fort Collins CO']);
  });
});
