// Search: letters typed in full width (kit/spec/DATA.md 9.2).
//
// SEEN Dec 19, 2026: a keyboard set to Japanese, Chinese or Korean types Latin letters, digits, the comma and the
// space in full width. Each is another character than the plain one, and a name typed so found no row: not
// "boise", not "new york", not "boise, id".
//   1. the form typed text is read in is pinned;
//   2. text typed in full width gives the rows of the same text typed plain, read every way Search reads;
//   3. a ligature is its letters;
//   4. the form changes no letter of a name of the list, so a name typed plain is read as it was;
//   5. text in another script, one wide letter, and text over the length Search reads find nothing.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as places from '../src/data/places';
import { SEARCH_TYPED_MOST, parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const rows = (typed: string): string[] => searchPlaces(LIST, typed, STATE_NAMES).map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);
const FORM = (places as Record<string, unknown>).SEARCH_TYPED_FORM;

/** Text as a keyboard in full width types it: each letter, digit and mark of ASCII in its wide form, the space as the wide space. */
const wide = (plain: string): string =>
  [...plain].map((c) => (c === ' ' ? '\u3000' : c >= '!' && c <= '~' ? String.fromCodePoint(c.codePointAt(0)! + 0xfee0) : c)).join('');

describe('Search: text typed in full width is read as the plain text (9.2)', () => {
  it('holds the form', () => {
    expect(FORM).toBe('NFKC');
  });
  it('the helper of this test types what such a keyboard types', () => {
    expect(wide('Boise, ID 83702')).toBe('\uff22\uff4f\uff49\uff53\uff45\uff0c\u3000\uff29\uff24\u3000\uff18\uff13\uff17\uff10\uff12');
  });
  it.each([
    ['boise', ['Boise ID', 'Boise City OK']],
    ['Boise, ID', ['Boise ID']],
    ['boise idaho', ['Boise ID']],
    ['boise id 83702', ['Boise ID']],
    ['new york', ['New York NY', 'New York Mills NY', 'New York Mills MN', 'West New York NJ']],
    ['St. Louis', ['St. Louis MO', 'St. Louis Park MN', 'St. Louis MI', 'St. Louisville OH', 'St. Louis OK', 'Lake St. Louis MO']],
    ["coeur d'alene", ["Coeur d'Alene ID"]],
    ['lasvegas', ['Las Vegas NV', 'Las Vegas NM', 'North Las Vegas NV']],
    ['edison township', ['Edison NJ']],
    ['the bronx', ['Bronx NY', 'Bronxville NY']],
    ['MIAMI, FLA.', ['Miami FL', 'Miami Gardens FL', 'Miami Beach FL', 'Miami Lakes FL', 'Miami Springs FL', 'Miami Shores FL']],
    ['brookyln', ['Brooklyn NY', 'Brooklyn Park MN', 'Brooklyn Center MN', 'Brooklyn Park MD', 'Brooklyn OH', 'Brooklyn IN']],
    ['alaska', ['Anchorage AK', 'Fairbanks AK', 'Juneau AK', 'Badger AK', 'Knik-Fairview AK', 'College AK']],
    ['bo', ['Boston MA', 'Boise ID', 'Boulder CO', 'Boca Raton FL', 'Boynton Beach FL', 'Bowling Green KY']],
  ])('"%s" typed in full width gives %j, as typed plain', (plain, found) => {
    expect(rows(plain)).toEqual(found);
    expect(rows(wide(plain))).toEqual(found);
  });
  it('part of the text in full width is read the same', () => {
    expect(rows('\uff42o')).toEqual(rows('bo'));
    expect(rows('boise\u3000id')).toEqual(['Boise ID']);
    expect(rows('boise\uff0c id')).toEqual(['Boise ID']);
    expect(rows('ca\u00f1on\u3000city')).toEqual(['Ca\u00f1on City CO']);
  });
  it('a ligature is its letters', () => {
    expect(rows('\ufb02orence, sc')).toEqual(['Florence SC']);
    expect(rows('\ufb01llmore, ca')).toEqual(rows('fillmore, ca'));
    expect(rows('fillmore, ca')).toEqual(['Fillmore CA']);
  });
  it('an accent typed as its own mark after the letter is read as before', () => {
    expect(rows('can\u0303on city')).toEqual(['Ca\u00f1on City CO']);
    expect(rows('canon city')).toEqual(['Ca\u00f1on City CO']);
  });
  it('the form changes no letter of a name of the list: a name typed plain is read as it was', () => {
    expect(typeof FORM).toBe('string');
    let changed = 0;
    for (let i = 0; i < LIST.count; i++) if (LIST.name[i]!.normalize(FORM as string).normalize('NFD') !== LIST.name[i]!.normalize('NFD')) changed++;
    expect(LIST.count).toBeGreaterThan(33000);
    expect(changed).toBe(0);
  });
  it('a name the list writes with an accent as its own mark is found typed either way, and in full width', () => {
    expect(rows('Utqia\u0121vik')).toEqual(['Utqia\u0067\u0307vik AK']);
    expect(rows('Utqiag\u0307vik')).toEqual(['Utqia\u0067\u0307vik AK']);
    expect(rows(wide('utqiagvik'))).toEqual(['Utqia\u0067\u0307vik AK']);
  });
  it('text in another script, one wide letter and wide digits alone find nothing', () => {
    expect(rows('\u30dc\u30a4\u30b7')).toEqual([]);
    expect(rows('\uff8e\uff9e\uff72\uff7c')).toEqual([]);
    expect(rows(wide('b'))).toEqual([]);
    expect(rows(wide('83702'))).toEqual(rows('83702'));
    expect(rows('\u3000\u3000')).toEqual([]);
    expect(rows(wide(', id'))).toEqual(rows(', id'));
  });
  it('the length Search reads is counted in the form: wide text over it, and a character that is many in the form, find nothing', () => {
    expect(rows(wide('a'.repeat(SEARCH_TYPED_MOST + 1)))).toEqual([]);
    expect('\ufdfa'.normalize('NFKC').length).toBe(18);
    expect(rows('\ufdfa'.repeat(SEARCH_TYPED_MOST))).toEqual([]);
    expect(rows(`${wide('boise')}${'\u3000'.repeat(SEARCH_TYPED_MOST)}`)).toEqual(['Boise ID', 'Boise City OK']);
  });
});
