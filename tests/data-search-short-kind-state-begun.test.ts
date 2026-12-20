// Search: a state begun after a name typed with "twp" keeps the row the list writes with "Township"
// (kit/spec/DATA.md 9.2).
//
// SEEN Dec 20, 2026: "shelby twp" finds Shelby Township MI first, and so does "shelby twp mi". The key between,
// "shelby twp m", found Shelby MI alone, and "clinton twp m" found Clinton of four states and not Clinton Township
// MI, the largest row the list writes so. A state begun after a name typed with its kind is read as the same text
// with a comma is, and the rows kept were those whose whole name is the name: the row the list writes with the
// kind whole, "Shelby Township", was not among them.
//   1. a name, the short kind and a state begun keep the rows of the same text with a comma whose whole name is
//      the name, or the name with the kind written whole after it, in the order they stand there;
//   2. so with "charter" before the short kind, after a first "the", and typed as a visitor writes it;
//   3. every row of the state's code typed whole is there one key before;
//   4. a name with no such row gives the rows it gave, and so does a name typed with the kind whole;
//   5. the largest towns the list writes with their kind hold their place on each key of their state begun;
//   6. the table of state names is read no more often than the limit of each text.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SEARCH_KINDS_LEFT_OUT, SEARCH_STATE_FROM_LETTERS, cityRows, parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const found = (typed: string): number[] => searchPlaces(LIST, typed, STATE_NAMES);
const label = (i: number): string => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`;
const rows = (typed: string): string[] => found(typed).map(label);
const byPeople = (a: number, b: number): number => (LIST.population[b] ?? 0) - (LIST.population[a] ?? 0);
const FROM = cityRows(LIST);
/** A name as a visitor types it: no accent, small letters, a space for each mark. */
const plain = (name: string): string =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const KIND = SEARCH_KINDS_LEFT_OUT[0] ?? '';
const SHORT = SEARCH_KINDS_LEFT_OUT[1] ?? '';
const WRITTEN = new RegExp(` ${KIND}$`, 'i');
/** The towns the list writes with "Township" after their name, the largest first. */
const TOWNS = Array.from({ length: LIST.count - FROM }, (_, k) => FROM + k)
  .filter((i) => WRITTEN.test(placeAt(LIST, i).name))
  .sort(byPeople);
const bare = (i: number): string => plain(placeAt(LIST, i).name.replace(WRITTEN, ''));
/** The beginnings of a row's state a visitor types on the way to it: of its code, and of its name. */
const begunOf = (i: number): string[] => {
  const code = placeAt(LIST, i).state.toLowerCase();
  const name = (STATE_NAMES[placeAt(LIST, i).state] ?? '').toLowerCase();
  const begun = new Set([code.slice(0, 1)]);
  if (name !== '') begun.add(name.slice(0, 1));
  if (name !== '' && name.slice(0, 2) !== code) begun.add(name.slice(0, 2));
  return [...begun];
};
/** Each key of a state begun after the text of each town: the keys, those with no row, those that hold the town, those that hold it first, and those of the code's first letter that hold every row of the code typed whole. */
const typedWithStateBegun = (list: number[], form: string): { keys: number; none: string[]; withThePlace: number; first: number; codeKeys: number; withTheRowsOfTheCode: number } => {
  const out = { keys: 0, none: [] as string[], withThePlace: 0, first: 0, codeKeys: 0, withTheRowsOfTheCode: 0 };
  for (const i of list) {
    const code = placeAt(LIST, i).state.toLowerCase();
    const text = form.replace('{n}', bare(i));
    const whole = found(`${text} ${code}`);
    for (const begun of begunOf(i)) {
      expect(begun.length).toBeLessThan(SEARCH_STATE_FROM_LETTERS);
      const got = found(`${text} ${begun}`);
      out.keys += 1;
      if (got.length === 0) out.none.push(`${text} ${begun}`);
      if (got.includes(i)) out.withThePlace += 1;
      if (got[0] === i) out.first += 1;
      if (begun !== code.slice(0, 1)) continue;
      out.codeKeys += 1;
      if (whole.length > 0 && whole.every((row) => got.includes(row))) out.withTheRowsOfTheCode += 1;
    }
  }
  return out;
};
/** The table of state names, counting each read of a name. */
const readsOf = (typed: string): number => {
  let reads = 0;
  const table = new Proxy(STATE_NAMES, {
    get(target, key, receiver): unknown {
      if (typeof key === 'string') reads += 1;
      return Reflect.get(target, key, receiver) as unknown;
    },
  });
  searchPlaces(LIST, typed, table);
  return reads;
};

const SHELBY = ['Shelby Township MI', 'Shelby MI'];
const CLINTON = ['Clinton Township MI', 'Clinton MA', 'Clinton MI', 'Clinton ME', 'Clinton MN'];
const FRANKLIN = ['Franklin Township NJ', 'Franklin NH', 'Franklin NJ', 'Franklin NY'];

describe('Search: a state begun after a name typed with "twp" keeps the row written with "Township" (9.2)', () => {
  it('the kind, its short word, and the rows the list writes with the kind', () => {
    expect([KIND, SHORT]).toEqual(['township', 'twp']);
    expect(TOWNS.length).toBe(62);
    expect([...new Set(TOWNS.map((i) => placeAt(LIST, i).state))].sort()).toEqual(['MI', 'NJ', 'PA']);
    expect(TOWNS.slice(0, 3).map(label)).toEqual(['Clinton Township MI', 'Shelby Township MI', 'Franklin Township NJ']);
  });
  it.each([
    ['shelby twp m', SHELBY],
    ['clinton twp m', CLINTON],
    ['franklin twp n', FRANKLIN],
    ['franklin twp ne', FRANKLIN],
    ['washington twp n', ['Washington Township NJ', 'Washington NJ']],
    ['canton twp p', ['Canton Township PA', 'Canton PA']],
  ])('"%s" holds the row written with the kind', (typed, wanted) => {
    expect(rows(typed)).toEqual(wanted);
  });
  it.each([
    ['shelby charter twp m', SHELBY],
    ['clinton charter twp m', CLINTON],
    ['gaines charter twp m', ['Gaines Township MI', 'Gaines MI']],
    ['the shelby twp m', SHELBY],
    ['the clinton twp m', CLINTON],
  ])('"%s": with "charter" before the short kind, and after a first "the"', (typed, wanted) => {
    expect(rows(typed)).toEqual(wanted);
  });
  it('the rows of the same text with a comma, those named so, in the order they stand there', () => {
    const named = (name: string) => (row: string): boolean => new RegExp(`^${name}( Township)? [A-Z]{2}$`).test(row);
    expect(rows('clinton twp m')).toEqual(rows('clinton twp, m').filter(named('Clinton')));
    expect(rows('shelby twp m')).toEqual(rows('shelby twp, m').filter(named('Shelby')));
    expect(rows('franklin twp n')).toEqual(rows('franklin twp, n').filter(named('Franklin')));
    expect(rows('canton twp p')).toEqual(rows('canton twp, p').filter(named('Canton')));
  });
  it('every row of the code typed whole is there one key before', () => {
    for (const [begun, whole] of [
      ['shelby twp m', 'shelby twp mi'],
      ['clinton twp m', 'clinton twp mi'],
      ['franklin twp n', 'franklin twp nj'],
      ['canton twp p', 'canton twp pa'],
      ['shelby charter twp m', 'shelby charter twp mi'],
    ] as const) {
      expect(rows(whole).length, whole).toBeGreaterThan(0);
      expect(rows(begun), begun).toEqual(expect.arrayContaining(rows(whole)));
    }
    expect(rows('clinton twp mi')).toEqual(['Clinton Township MI', 'Clinton MI']);
    expect(rows('shelby twp mi')).toEqual(SHELBY);
  });
  it('typed as a visitor writes it', () => {
    expect(rows('Shelby Twp M')).toEqual(SHELBY);
    expect(rows('shelby  twp  m')).toEqual(SHELBY);
    expect(rows(' shelby twp m')).toEqual(SHELBY);
    expect(rows('shelby twp. m')).toEqual(SHELBY);
  });
  it('a name with no such row gives the rows it gave', () => {
    expect(rows('edison twp n')).toEqual(['Edison NJ']);
    expect(rows('macomb twp m')).toEqual(['Macomb MI']);
    expect(rows('canton twp m')).toEqual(['Canton MI', 'Canton MA', 'Canton MN']);
    expect(rows('canton charter twp m')).toEqual(['Canton MI', 'Canton MA', 'Canton MN']);
    expect(rows('clinton twp n')).toEqual(['Clinton NJ', 'Clinton NY']);
    expect(rows('new york city n')).toEqual(['New York NY']);
    expect(rows('town of natick m')).toEqual(['Natick MA']);
  });
  it('a name typed with the kind whole gives the rows it gave', () => {
    expect(rows('clinton township m')).toEqual(['Clinton Township MI']);
    expect(rows('shelby township m')).toEqual(['Shelby Township MI']);
    expect(rows('clinton twp')[0]).toBe('Clinton Township MI');
    expect(rows('shelby twp')).toEqual(SHELBY);
  });
  it('no state begun so, no row', () => {
    for (const typed of ['clinton twp x', 'shelby twp q', 'shelby twp 8', 'zzzz twp m', 'twp m']) expect(rows(typed), typed).toEqual([]);
  });
  // MEASURED Dec 20, 2026 on the code before: of the 70 keys, none held the town.
  it('the 40 largest towns written with the kind, typed with "twp", on each key of their state begun', () => {
    const typed = typedWithStateBegun(TOWNS.slice(0, 40), `{n} ${SHORT}`);
    expect(typed.keys).toBe(70);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(70);
    expect(typed.first).toBe(62);
    expect(typed.codeKeys).toBe(40);
    expect(typed.withTheRowsOfTheCode).toBe(40);
  });
  // MEASURED Dec 20, 2026 on the code before: of the 15 keys, none held the town.
  it('the towns of Michigan among them, typed with "charter twp"', () => {
    const typed = typedWithStateBegun(
      TOWNS.filter((i) => placeAt(LIST, i).state === 'MI').slice(0, 20),
      `{n} charter ${SHORT}`,
    );
    expect(typed.keys).toBe(15);
    expect(typed.none).toEqual([]);
    expect(typed.withThePlace).toBe(15);
    expect(typed.first).toBe(12);
    expect(typed.withTheRowsOfTheCode).toBe(15);
  });
  it('the table of state names is read no more often than four times its 55 names', () => {
    const most = 4 * Object.keys(STATE_NAMES).length;
    expect(most).toBe(220);
    for (const typed of ['clinton twp m', 'shelby twp m', 'canton twp p', 'clinton charter twp m', 'the clinton twp m', 'edison twp n', 'zzzz twp m']) expect(readsOf(typed), typed).toBeLessThanOrEqual(most);
  });
});
