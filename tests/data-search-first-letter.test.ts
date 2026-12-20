// Search: a first word written as its first letter (9.2).
//
// MEASURED in the list (data/places/places.json): 918 places of two words or more begin with North, South, East or West,
// 170 of them of 10,000 people or more (North Las Vegas NV, West Palm Beach FL, East Los Angeles CA, South Bend IN).
// STATED https://pe.usps.com/TEXT/pub28/28apb.htm (Publication 28, Appendix B): the Postal Service abbreviates
// North, East, South and West to N, E, S and W. A visitor may type a town so.
// RECKONED before this file, by a stand-in on the real list: each of the 170, typed with the letter ("n las vegas"), with its
// state after it ("n las vegas nv") and with a comma ("n las vegas, nv"), gave no row.
// Held here:
//   1. the words are north, south, east and west, and two letters or more of the name must follow the letter;
//   2. text that finds no row at all is read once more with its first word, one such letter, written out;
//   3. the text so written is read by every rule there was: st and ft, a last word city, a state with a comma or with none;
//   4. a list that had rows is the list it was: the letter is read so only where nothing at all is found;
//   5. one way only: a typed word is never read as the letter, and a letter that is not the first word is no word.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as placesModule from '../src/data/places';
import { parsePlaces, placeAt, searchPlaces } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REAL = parsePlaces(JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown);
const rows = (typed: string): string[] => searchPlaces(REAL, typed, STATE_NAMES).map((i) => `${placeAt(REAL, i).name} ${placeAt(REAL, i).state}`);
const constants = placesModule as unknown as Record<string, unknown>;
const WORDS = ['north', 'south', 'east', 'west'];

describe('Search: the first words a visitor may write as a letter (9.2)', () => {
  it('are north, south, east and west', () => {
    expect(constants['SEARCH_FIRST_LETTER_WORDS']).toEqual(WORDS);
  });
  it('are read so where 2 letters or more of the name follow', () => {
    expect(constants['SEARCH_AFTER_LETTER_FROM_LETTERS']).toBe(2);
  });
});

describe('Search: a name typed with the letter (9.2)', () => {
  it.each([
    ['n las vegas', ['North Las Vegas NV']],
    ['w palm beach', ['West Palm Beach FL']],
    ['e lansing', ['East Lansing MI']],
    ['s lake tahoe', ['South Lake Tahoe CA']],
    ['n charleston', ['North Charleston SC']],
    ['w valley city', ['West Valley City UT']],
    ['e los angeles', ['East Los Angeles CA']],
    ['s bend', ['South Bend IN', 'South Bend WA', 'South Bend NE']],
    ['n port', ['North Port FL']],
    ['w des moines', ['West Des Moines IA']],
    ['e orange', ['East Orange NJ']],
    ['n little rock', ['North Little Rock AR']],
    ['s san francisco', ['South San Francisco CA']],
    ['w hartford', ['West Hartford CT']],
    ['n miami beach', ['North Miami Beach FL']],
    ['s ogden', ['South Ogden UT']],
    ['w new york', ['West New York NJ']],
    ['e hampton', ['East Hampton North NY', 'East Hampton CT', 'East Hampton NY']],
    ['n alamo', ['North Alamo TX']],
  ])('"%s" finds it', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });

  it.each([
    ['N. Las Vegas', ['North Las Vegas NV']],
    ['n.las vegas', ['North Las Vegas NV']],
    ['n  miami beach', ['North Miami Beach FL']],
    [' n las vegas', ['North Las Vegas NV']],
    ['W. Palm Beach', ['West Palm Beach FL']],
    ['n \u00e1lamo', ['North Alamo TX']],
    ['s lake tahoe ', ['South Lake Tahoe CA']],
    ['s lake tahoe.', ['South Lake Tahoe CA']],
    ['s bend.', ['South Bend IN', 'South Bend WA', 'South Bend NE']],
  ])('capitals, marks and spaces are as they are elsewhere: "%s"', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });

  it.each([
    ['n las', ['North Las Vegas NV']],
    ['w palm', ['West Palm Beach FL']],
    ['e la', ['East Lansing MI', 'East Lake FL', 'East Lake-Orient Park FL', 'East Lansdowne PA']],
    ['n yo', ['North York PA']],
  ])('part of the name is enough from two letters: "%s"', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });
});

describe('Search: the text so written is read by every rule there was (9.2)', () => {
  it.each([
    ['e st louis', ['East St. Louis IL']],
    ['w st paul', ['West St. Paul MN']],
    ['s st. paul', ['South St. Paul MN']],
    ['n ft myers', ['North Fort Myers FL']],
    ['n las vegas city', ['North Las Vegas NV']],
  ])('the other words: "%s"', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });

  it.each([
    ['n las vegas nv', ['North Las Vegas NV']],
    ['s bend in', ['South Bend IN']],
    ['w palm beach fl', ['West Palm Beach FL']],
    ['e lansing michigan', ['East Lansing MI']],
    ['n charleston sc', ['North Charleston SC']],
    ['n little rock arkansas', ['North Little Rock AR']],
  ])('a state with no comma: "%s"', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });

  it.each([
    ['n las vegas, nv', ['North Las Vegas NV']],
    ['s bend, in', ['South Bend IN']],
    ['w palm beach, florida', ['West Palm Beach FL']],
    ['e lansing, mi', ['East Lansing MI']],
    ['n charleston, s', ['North Charleston SC']],
  ])('a state after a comma: "%s"', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });

  it.each([['n las vegas, ca'], ['n las vegas ca'], ['e mt vernon']])('and finds nothing where the word finds nothing: "%s"', (typed) => {
    expect(rows(typed)).toEqual([]);
  });
});

describe('Search: a list that had rows is the list it was (9.2)', () => {
  it.each([
    ['n la', ["Fountain N' Lakes MO"]],
    ['n l', ["Fountain N' Lakes MO"]],
    ['s point', ["Morgan's Point Resort TX", "Sewall's Point FL", "Morgan's Point TX", "Clark's Point AK"]],
    ['n city', ["Town 'n' Country FL", "Hill 'n Dale FL", "Fountain N' Lakes MO", 'S.N.P.J. PA']],
    ['n la, mi', ["Fountain N' Lakes MO"]],
    ['e. lopez', ['E. Lopez TX']],
    ['n country', ["Town 'n' Country FL"]],
    ['s summit', ["Lee's Summit MO"]],
  ])('a letter that is a word of a name in the list: "%s"', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });

  it.each([
    ['north las vegas', ['North Las Vegas NV']],
    ['west palm beach', ['West Palm Beach FL']],
    ['east lansing', ['East Lansing MI']],
    ['south bend', ['South Bend IN', 'South Bend WA', 'South Bend NE']],
  ])('the word typed whole: "%s"', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });
});

describe('Search: what is not read as the word (9.2)', () => {
  it.each([
    ['n y'],
    ['s d'],
    ['w v'],
    ['s f'],
    ['n'],
    ['e'],
    ['e '],
    ['n, ca'],
    ['n ,ca'],
    ['nlas vegas'],
    ['x las vegas'],
    ['a las vegas'],
    ['ne las vegas'],
    ['n lasvegas'],
    ['n hollywood'],
    ['n dakota'],
    ['s carolina'],
  ])('"%s" finds nothing, as it did', (typed) => {
    expect(rows(typed)).toEqual([]);
  });
});

describe('Search: every place of 10,000 people or more that begins with one of the words (9.2)', () => {
  const big: { letter: string; word: string; state: string }[] = [];
  for (let i = 0; i < REAL.count; i += 1) {
    const place = placeAt(REAL, i);
    const words = place.name.toLowerCase().split(' ');
    if (words.length >= 2 && WORDS.includes(words[0]!) && (REAL.population[i] ?? 0) >= 10000) {
      big.push({ letter: `${words[0]![0]} ${words.slice(1).join(' ')}`, word: place.name.toLowerCase(), state: place.state.toLowerCase() });
    }
  }
  it('is 170 places', () => {
    expect(big.length).toBe(170);
  });
  it('typed with the letter gives the rows the word gives, and they are rows', () => {
    for (const { letter, word } of big) {
      const found = rows(word);
      expect(found.length, word).toBeGreaterThan(0);
      expect(rows(letter), letter).toEqual(found);
    }
  });
  it('and so with its state, with a comma and with none', () => {
    for (const { letter, word, state } of big) {
      expect(rows(`${letter}, ${state}`), `${letter}, ${state}`).toEqual(rows(`${word}, ${state}`));
      expect(rows(`${letter} ${state}`), `${letter} ${state}`).toEqual(rows(`${word} ${state}`));
    }
  });
});
