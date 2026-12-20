// Search: a word the list writes another way, begun, keeps the rows of the word whole (kit/spec/DATA.md 9.2).
//
// SEEN Dec 20, 2026: the list writes "St. Louis" and "Cleveland Heights"; "saint louis" and "cleveland hts" are the
// same places, but only with the word typed whole. Typing "saint louis" key by key, the screen showed the rows of
// "sa" and "sai", then said at "sain" that there is no city by that name, then showed St. Louis again (MEASURED in
// one hold on commit 70: each of the 60 largest St. names typed so lost every row at that key; of the 250 largest
// names that end in a word an address writes short, typed with the short word, 124 lost every row on the way).
//   1. text that finds no row, has no comma and ends in two letters or more that begin "saint", "sainte" or a
//      short word of an address after a name, is read with that word whole;
//   2. the words before it are read as they are typed or the other way, with no letter wrong;
//   3. a short word of an address stands after a name, and a mark typed last ends a word;
//   4. text that found rows gives the rows it gave.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SEARCH_FORM_BEGUN_FROM_LETTERS, SEARCH_SHORT_WORDS, parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const found = (typed: string): number[] => searchPlaces(LIST, typed, STATE_NAMES);
const label = (i: number): string => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`;
const rows = (typed: string): string[] => found(typed).map(label);
const byPeople = (a: number, b: number): number => (LIST.population[b] ?? 0) - (LIST.population[a] ?? 0);
const ALL = Array.from({ length: LIST.count }, (_, i) => i).sort(byPeople);
/** A name as a visitor types it: small letters, a space for each mark. */
const plain = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
/** Each text typed key by key from its second letter: the keys that found no row, and how many keys there were. */
const typedOut = (texts: [number, string][]): { keys: number; none: string[]; wholeWithThePlace: number } => {
  let keys = 0;
  let wholeWithThePlace = 0;
  const none = new Set<string>();
  for (const [i, whole] of texts) {
    if (found(whole).includes(i)) wholeWithThePlace += 1;
    for (let length = 2; length < whole.length; length += 1) {
      const typed = whole.slice(0, length);
      if (typed.endsWith(' ')) continue;
      keys += 1;
      if (found(typed).length === 0) none.add(typed);
    }
  }
  return { keys, none: [...none], wholeWithThePlace };
};
/** The 60 largest places the list writes with "St." first, each typed with the word whole: "saint paul". */
const SAINTS: [number, string][] = ALL.filter((i) => placeAt(LIST, i).name.startsWith('St. ')).slice(0, 60).map((i) => [i, plain(placeAt(LIST, i).name).replace(/^st /, 'saint ')]);
/** The 250 largest places whose name ends in a word an address writes short, each typed with the short word: "colorado spgs". */
const LONG_TO_SHORT = new Map<string, string>(SEARCH_SHORT_WORDS.map(([short, long]) => [long, short] as [string, string]));
const SHORTS: [number, string][] = ALL.flatMap((i): [number, string][] => {
  const words = plain(placeAt(LIST, i).name).split(' ');
  const short = LONG_TO_SHORT.get(words[words.length - 1]!);
  return words.length < 2 || short === undefined ? [] : [[i, [...words.slice(0, -1), short].join(' ')]];
}).slice(0, 250);

describe('Search: a word the list writes another way, begun (9.2)', () => {
  it('is read from two letters', () => {
    expect(SEARCH_FORM_BEGUN_FROM_LETTERS).toBe(2);
  });
  it('"sain" is the St. names, the largest first, as "saint" is', () => {
    expect(rows('sain')).toEqual(['St. Paul MN', 'St. Louis MO', 'St. Petersburg FL', 'St. George UT', 'St. Charles MO', 'St. Cloud MN']);
    expect(rows('sain')).toEqual(rows('saint'));
    expect(rows('sai')).toEqual(['Sailor Springs IL', 'Sail Harbor CT']);
  });
  it.each([
    ['sault sa', ['Sault Ste. Marie MI']],
    ['sault sai', ['Sault Ste. Marie MI']],
    ['sault sain', ['Sault Ste. Marie MI']],
    ['cleveland ht', ['Cleveland Heights OH']],
    ['sterling ht', ['Sterling Heights MI']],
    ['arlington ht', ['Arlington Heights IL', 'Arlington Heights PA', 'Arlington Heights WA', 'Arlington Heights OH']],
    ['chicago ht', ['Chicago Heights IL', 'South Chicago Heights IL']],
    ['colorado spg', ['Colorado Springs CO']],
    ['grand jc', ['Grand Junction CO', 'Grand Junction IA', 'Grand Junction TN']],
    ['palm bc', ['Palm Beach Gardens FL', 'Palm Beach FL', 'Palm Beach Shores FL', 'West Palm Beach FL', 'Royal Palm Beach FL', 'North Palm Beach FL']],
    ['manhattan bc', ['Manhattan Beach CA', 'Manhattan Beach MN']],
    ['lk fr', ['Lake Forest CA', 'Lake Forest IL', 'Lake Forest Park WA', 'Fawn Lake Forest PA']],
    ['lk frs', ['Lake Forest CA', 'Lake Forest IL', 'Lake Forest Park WA', 'Fawn Lake Forest PA']],
    ['simi vl', ['Simi Valley CA']],
    ['twin fl', ['Twin Falls ID']],
    ['rolling md', ['Rolling Meadows IL']],
    ['oak rd', ['Oak Ridge TN', 'Oak Ridge FL', 'Oak Ridge NC', 'Oak Ridge North TX', 'Oak Ridge TX', 'Oak Ridge MO']],
    ['park hl', ['Park Hills MO', 'Park Hills KY']],
    ['sugar mt', ['Sugar Mountain NC']],
    ['new hv', ['New Haven CT', 'New Haven IN', 'New Haven MI', 'New Haven MO', 'New Haven WV', 'New Haven KY']],
    ['miami gd', ['Miami Gardens FL']],
    ['fox xi', ['Fox Crossing WI']],
    ['bridge vl', ['Lost Bridge Village AR']],
  ])('"%s" gives %j', (typed, wanted) => {
    expect(rows(typed)).toEqual(wanted);
  });
  it('"saint louis" typed key by key shows rows at every key', () => {
    const whole = 'saint louis';
    for (let length = 2; length <= whole.length; length += 1) expect(rows(whole.slice(0, length)).length, whole.slice(0, length)).toBeGreaterThan(0);
    for (const typed of ['saint l', 'saint lo', 'saint loui', 'saint louis']) expect(rows(typed)[0], typed).toBe('St. Louis MO');
  });
  it('the 60 largest St. names typed with the word whole, key by key', () => {
    const { keys, none, wholeWithThePlace } = typedOut(SAINTS);
    // MEASURED Dec 20, 2026: each of the 60 found no row at "sain" on commit 70, and at no other key.
    expect(SAINTS.length).toBe(60);
    expect(wholeWithThePlace).toBe(60);
    expect(keys).toBe(590);
    expect(none).toEqual([]);
  });
  it('the 250 largest names that end in a word an address writes short, typed short, key by key', () => {
    const { keys, none, wholeWithThePlace } = typedOut(SHORTS);
    // MEASURED Dec 20, 2026: 138 of the keys found no row on commit 70, in 124 of the 250 names ("colorado spg",
    // "virginia bc", "sterling ht"). One is left: one letter of the short word begins nothing.
    expect(SHORTS.length).toBe(250);
    expect(wholeWithThePlace).toBe(250);
    expect(keys).toBe(1858);
    expect(none).toEqual(['fox x']);
  });
  it('the words before are read with no letter wrong: a slip and a word half typed are two guesses', () => {
    expect(rows('hello spgs')[0]).toBe('Holly Springs NC');
    for (const typed of ['hello sp', 'hungry hb', 'sterlng ht', 'harbor ht', 'bronx st']) expect(rows(typed), typed).toEqual([]);
  });
  it('a short word of an address stands after a name', () => {
    for (const typed of ['ht', 'xi', 'frs']) expect(rows(typed), typed).toEqual([]);
  });
  it('a mark or a comma after the letters, and letters that begin no such word, find nothing as before', () => {
    for (const typed of ['sain.', 'cleveland ht.', 'sain, mo', 'sain mo', 'sain 63101', 'sainx', 'hello sa', 'hello sain', 'zzzz sa', 'boise fl', 'boise ht', 'boise h', 'cleveland x', 'fox x', 'the sain']) expect(rows(typed), typed).toEqual([]);
  });
  it('capitals, a space typed after and a mark between the words read the same', () => {
    expect(rows('SAIN')).toEqual(rows('sain'));
    expect(rows(' sain ')).toEqual(rows('sain'));
    expect(rows('Cleveland Ht')).toEqual(['Cleveland Heights OH']);
    expect(rows('cleveland-ht')).toEqual(['Cleveland Heights OH']);
  });
  it('text that found rows gives the rows it gave', () => {
    expect(rows('sai')).toEqual(['Sailor Springs IL', 'Sail Harbor CT']);
    expect(rows('port sain')).toEqual(['Port Sanilac MI']);
    expect(rows('west sain')).toEqual(['West Sand Lake NY']);
    expect(rows('lake sain')).toEqual(['Lake San Marcos CA', 'Lake Santee IN', 'Lake Santeetlah NC']);
    expect(rows('sain louis')).toEqual(['San Luis Obispo CA', 'San Luis AZ', 'San Luis CO', 'San Luis NM']);
    expect(rows('stone mt')).toEqual(['Big Stone Colony MT']);
    expect(rows('cedar ct')).toEqual(['Cedar City UT']);
    expect(rows('saintx')).toEqual(['St. Xavier MT']);
    expect(rows('idaho fl')).toEqual(['Idaho Falls ID']);
    expect(rows('cleveland h')).toEqual(['Cleveland Heights OH']);
    expect(rows('sault s')).toEqual(['Sault Ste. Marie MI']);
    expect(rows('saint')).toEqual(['St. Paul MN', 'St. Louis MO', 'St. Petersburg FL', 'St. George UT', 'St. Charles MO', 'St. Cloud MN']);
    expect(rows('saint l')).toEqual(['St. Louis MO', 'St. Louis Park MN', 'St. Louis MI', 'St. Leo FL', 'St. Lawrence PA', 'St. Leonard MD']);
    expect(rows('sterlng hts')).toEqual(['Sterling Heights MI']);
    expect(rows('hungry hbr')).toEqual(['Hungry Horse MT']);
    expect(rows('st clair sh')).toEqual(['St. Clair Shores MI']);
    expect(rows('miami shr')).toEqual(['Miami Springs FL', 'Miami Shores FL']);
  });
});
