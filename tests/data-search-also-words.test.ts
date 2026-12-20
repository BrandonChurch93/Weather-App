// Search: "Ste." of a name typed as the word a visitor knows (kit/spec/DATA.md 9.2).
//
// MEASURED Dec 19, 2026, on the list as it stands: three names hold "Ste." (Sault Ste. Marie MI, Ste. Genevieve MO
// and Ste. Marie IL) and none holds "Sainte". "ste" and "sainte" found them; "sault st marie", "sault st. marie",
// "sault saint marie", "st genevieve" and "saint genevieve" found no row, and the screen said there is no city by
// that name.
//   1. the pairs are pinned: the typed word, then the word tried for it;
//   2. a name that finds nothing as typed, nor the other way of SEARCH_SAME_WORDS, is tried with them;
//   3. so too with a state after the name;
//   4. a name that finds rows as typed, or the other way, keeps them;
//   5. text that names no place finds nothing, as it did.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parsePlaces, placeAt, SEARCH_ALSO_WORDS, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const rows = (typed: string): string[] => searchPlaces(LIST, typed, STATE_NAMES).map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);

describe('Search: "Ste." of a name typed "st" or "saint" (9.2)', () => {
  it('holds the pairs: the typed word, then the word tried for it', () => {
    expect(SEARCH_ALSO_WORDS).toEqual([['st', 'ste'], ['saint', 'ste']]);
  });

  it('the list holds three names with "Ste." and none with "Sainte"', () => {
    const names: string[] = [];
    for (let i = 0; i < LIST.count; i += 1) {
      const place = placeAt(LIST, i);
      if (/\b(Ste\.?|Sainte)(\s|$)/.test(place.name)) names.push(`${place.name} ${place.state}`);
    }
    expect(names.sort()).toEqual(['Sault Ste. Marie MI', 'Ste. Genevieve MO', 'Ste. Marie IL']);
  });

  for (const typed of ['sault st marie', 'sault st. marie', 'Sault St. Marie', 'sault saint marie', 'sault st', 'sault saint', 'sault st mar']) {
    it(`"${typed}" finds Sault Ste. Marie MI`, () => {
      expect(rows(typed)).toEqual(['Sault Ste. Marie MI']);
    });
  }

  for (const typed of ['st genevieve', 'st. genevieve', 'St. Genevieve', 'saint genevieve', 'st gen', 'saint genev']) {
    it(`"${typed}" finds Ste. Genevieve MO`, () => {
      expect(rows(typed)).toEqual(['Ste. Genevieve MO']);
    });
  }

  for (const [typed, found] of [
    ['sault st marie, mi', 'Sault Ste. Marie MI'],
    ['sault st. marie, michigan', 'Sault Ste. Marie MI'],
    ['sault st marie mi', 'Sault Ste. Marie MI'],
    ['sault saint marie michigan', 'Sault Ste. Marie MI'],
    ['st. genevieve, mo', 'Ste. Genevieve MO'],
    ['st genevieve mo', 'Ste. Genevieve MO'],
    ['saint genevieve, missouri', 'Ste. Genevieve MO'],
    ['saint marie il', 'Ste. Marie IL'],
    ['st. marie, il', 'Ste. Marie IL'],
    ['St. Genevieve, MO 63670', 'Ste. Genevieve MO'],
    ['Sault St. Marie, MI, USA', 'Sault Ste. Marie MI'],
  ] as const) {
    it(`"${typed}" finds ${found}`, () => {
      expect(rows(typed)).toEqual([found]);
    });
  }

  it('a name that finds rows as typed keeps them: "st marie" and "st. marie" are the names the list writes "St."', () => {
    expect(rows('st marie')).toEqual(['St. Maries ID', 'St. Marie MT']);
    expect(rows('st. marie')).toEqual(['St. Maries ID', 'St. Marie MT']);
  });

  it('a name that finds rows the other way keeps them', () => {
    expect(rows('saint louis')[0]).toBe('St. Louis MO');
    expect(rows('saint paul, mn')[0]).toBe('St. Paul MN');
    expect(rows('saint cloud')).toEqual(['St. Cloud MN', 'St. Cloud FL', 'St. Cloud WI', 'St. Cloud MO']);
  });

  it('the words the list writes are read as they were', () => {
    expect(rows('ste. genevieve')).toEqual(['Ste. Genevieve MO']);
    expect(rows('sainte genevieve')).toEqual(['Ste. Genevieve MO']);
    expect(rows('sault ste marie')).toEqual(['Sault Ste. Marie MI']);
    expect(rows('sault sainte marie')).toEqual(['Sault Ste. Marie MI']);
    expect(rows('ste marie')).toEqual(['Ste. Marie IL', 'Sault Ste. Marie MI']);
  });

  for (const typed of ['saint zz', 'st zz', 'st. genevieve, il', 'sault st marie, tx', 'saint genevieve xx']) {
    it(`"${typed}" finds nothing`, () => {
      expect(rows(typed)).toEqual([]);
    });
  }
});
