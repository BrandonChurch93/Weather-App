// Search: text longer than any place of the list is not read (kit/spec/DATA.md 9.2).
//
// MEASURED Dec 19, 2026, on the list as it stands: text was read word by word however long it was. A sentence of
// 979 letters, pasted, took 619 to 646 ms to find nothing on the build machine, and one of 4,900 letters was not
// through when its run was cut at 12 seconds. The page waits on the rows.
//   1. the most that is read is pinned: 160 letters, the spaces between words counted once, and 20 words;
//   2. every place of the list fits, typed the longest way a place is typed;
//   3. text over either finds nothing, at once;
//   4. text at the most is read as it was.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parsePlaces, placeAt, SEARCH_TYPED_MOST, SEARCH_TYPED_WORDS_MOST, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const rows = (typed: string): string[] => searchPlaces(LIST, typed, STATE_NAMES).map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);
const SENTENCE = 'what is the weather in boise idaho united states ';

describe('Search: text longer than any place of the list is not read (9.2)', () => {
  it('holds the most that is read', () => {
    expect(SEARCH_TYPED_MOST).toBe(160);
    expect(SEARCH_TYPED_WORDS_MOST).toBe(20);
  });

  it('fits every place of the list, typed with a kind, the longest state, a long ZIP code and the country', () => {
    const state = Object.values(STATE_NAMES).reduce((longest, name) => (name.length > longest.length ? name : longest), '');
    let most = 0;
    let words = 0;
    for (let i = 0; i < LIST.count; i += 1) {
      const typed = `${placeAt(LIST, i).name} charter township, ${state} 12345-6789, United States of America`;
      most = Math.max(most, typed.length);
      words = Math.max(words, typed.split(/[ ,]+/).length);
    }
    expect(most).toBeGreaterThan(100);
    expect(most).toBeLessThanOrEqual(SEARCH_TYPED_MOST);
    expect(words).toBeLessThanOrEqual(SEARCH_TYPED_WORDS_MOST);
  });

  it('finds the longest name of the list typed with its state', () => {
    let longest = 0;
    for (let i = 1; i < LIST.count; i += 1) if (placeAt(LIST, i).name.length > placeAt(LIST, longest).name.length) longest = i;
    const place = placeAt(LIST, longest);
    expect(rows(`${place.name}, ${STATE_NAMES[place.state]}`)).toContain(`${place.name} ${place.state}`);
  });

  it('reads text of 160 letters and not of 161', () => {
    const at = `boise, id${'.'.repeat(SEARCH_TYPED_MOST - 'boise, id'.length)}`;
    expect(at.length).toBe(160);
    expect(rows(at)).toEqual(['Boise ID']);
    expect(rows(`${at}.`)).toEqual([]);
  });

  it('counts the spaces between two words once', () => {
    expect(rows(`boise,${' '.repeat(200)}id`)).toEqual(['Boise ID']);
    expect(rows(`${' '.repeat(200)}boise${' '.repeat(200)}`)).toEqual(rows('boise'));
  });

  it('finds nothing for text of more than 20 words', () => {
    expect(rows('a '.repeat(21))).toEqual([]);
    expect(rows(SENTENCE.repeat(3))).toEqual([]);
  });

  it('finds nothing at once for a paragraph pasted by mistake', () => {
    for (const typed of [SENTENCE.repeat(20), SENTENCE.repeat(100), 'a '.repeat(2500), 'usa '.repeat(1200)]) {
      const from = performance.now();
      expect(rows(typed)).toEqual([]);
      expect(performance.now() - from, `${typed.length} letters`).toBeLessThan(200);
    }
  });
});
