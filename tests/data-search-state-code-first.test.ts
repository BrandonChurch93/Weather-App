// Search: a state's code typed after a name is that state first (9.2).
//
// STATED (DATA 9.2): "Text after a comma filters by state code or state name."
// MEASURED before this file, on the real list (data/places/places.json), for the 4,091 places of 10,000 people or
// more, each typed as its name and its state's code:
//   1. with no comma, 15 were not in the rows at all, because the whole text also begins another name:
//      "greeley co" gave Greeley County KS and not Greeley CO (114,363 people); "taylor mi" gave Taylor Mill KY;
//      "washington pa" gave three Washington Parks;
//   2. after a comma, a code that also begins another state's name let that state in ahead: "jackson, mi" gave
//      Jackson MS, then Jackson MI, then Jackson MO.
// Held here:
//   1. text that finds a name and ends in a state's code, where the words before the code are the whole name of a
//      place in that state: that place is first, and the rows found follow it;
//   2. after a comma, a code the list holds is that state first, then the states whose names begin with it;
//   3. everything else is as it was: "new me" and "fort wa" are names, a code no place is in adds nothing.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SEARCH_ROWS, parsePlaces, placeAt, searchPlaces } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REAL = parsePlaces(JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown);
const rows = (typed: string): string[] => searchPlaces(REAL, typed, STATE_NAMES).map((i) => `${placeAt(REAL, i).name} ${placeAt(REAL, i).state}`);
const states = (typed: string): string[] => searchPlaces(REAL, typed, STATE_NAMES).map((i) => placeAt(REAL, i).state);

describe('Search: a name typed whole with its state code, where the text also begins another name (9.2)', () => {
  it.each([
    ['greeley co', 'Greeley CO', 'Greeley County KS'],
    ['taylor mi', 'Taylor MI', 'Taylor Mill KY'],
    ['littleton co', 'Littleton CO', 'Littleton Common MA'],
    ['dalton ga', 'Dalton GA', 'Dalton Gardens ID'],
    ['central la', 'Central LA', 'Central Lake MI'],
    ['walker mi', 'Walker MI', 'Walker Mill MD'],
    ['wilmington ma', 'Wilmington MA', 'Wilmington Manor DE'],
    ['mount pleasant mi', 'Mount Pleasant MI', 'Mount Pleasant Mills PA'],
    ['baldwin pa', 'Baldwin PA', 'Baldwin Park CA'],
    ['hanover pa', 'Hanover PA', 'Hanover Park IL'],
    ['livingston ca', 'Livingston CA', 'Rutgers University-Livingston Campus NJ'],
    ['washington pa', 'Washington PA', 'Washington Park IL'],
    ['parker sc', 'Parker SC', 'Parker School MT'],
    ['crowley la', 'Crowley LA', 'Crowley Lake CA'],
    ['bell ca', 'Bell CA', 'Bell Canyon CA'],
  ])('"%s": %s is first, and %s, found by the whole text, follows', (typed, place, found) => {
    const got = rows(typed);
    expect(got[0]).toBe(place);
    expect(got.slice(1)).toContain(found);
    expect(got.length).toBeLessThanOrEqual(SEARCH_ROWS);
    expect(new Set(got).size).toBe(got.length);
  });
  it('the name may be written the other way: "mt pleasant mi"', () => {
    expect(rows('mt pleasant mi')[0]).toBe('Mount Pleasant MI');
  });
  it('letter case and a space typed last change nothing', () => {
    expect(rows('Greeley CO')).toEqual(rows('greeley co'));
    expect(rows('greeley co ')).toEqual(rows('greeley co'));
  });
  it('every place of 25,000 people or more is in the rows of its name and its state code, with a comma and with none', () => {
    const missed: string[] = [];
    let read = 0;
    for (let i = 0; i < REAL.count; i += 1) {
      if ((REAL.population[i] ?? 0) < 25000) continue;
      read += 1;
      const place = `${REAL.name[i]} ${REAL.state[i]}`;
      for (const typed of [`${REAL.name[i]!.toLowerCase()} ${REAL.state[i]!.toLowerCase()}`, `${REAL.name[i]!.toLowerCase()}, ${REAL.state[i]!.toLowerCase()}`]) {
        if (!rows(typed).includes(place)) missed.push(typed);
      }
    }
    expect(read).toBeGreaterThan(1000);
    expect(missed).toEqual([]);
  }, 60000);
});

describe('Search: what was a name is a name still (9.2)', () => {
  it('"new me" is the names that begin so: no place of Maine is named New', () => {
    expect(rows('new me')).toEqual(['New Meadows ID', 'New Melle MO']);
  });
  it('"fort wa" begins with Fort Wayne: no place of Washington is named Fort', () => {
    expect(rows('fort wa')[0]).toBe('Fort Wayne IN');
    expect(rows('fort wa')).toHaveLength(6);
  });
  it('"greeley" alone and "greeley county" are read as before', () => {
    expect(rows('greeley')[0]).toBe('Greeley CO');
    expect(rows('greeley county')).toEqual(['Greeley County KS']);
  });
  it('a last word that is no code is no state: "greeley c" is the names that begin so', () => {
    for (const row of rows('greeley c')) expect(row.toLowerCase().includes('greeley c')).toBe(true);
  });
  it('text that finds no name is read with its state as before', () => {
    expect(rows('boise id')).toEqual(['Boise ID']);
    expect(rows('portland me')).toEqual(['Portland ME', 'South Portland ME']);
    expect(rows('zzzz id')).toEqual([]);
  });
});

describe('Search: after a comma a code the list holds is that state first (9.2)', () => {
  it('"jackson, mi" is Michigan first, then the states whose names begin with mi', () => {
    const got = rows('jackson, mi');
    expect(got[0]).toBe('Jackson MI');
    expect(got).toContain('Jackson MS');
    expect(got).toContain('Jackson MO');
    expect(got.length).toBeLessThanOrEqual(SEARCH_ROWS);
  });
  it.each([
    ['milford, ma', ['Milford MA'], 'Milford Mill MD'],
    ['rochester, mi', ['Rochester Hills MI', 'Rochester MI'], 'Rochester MN'],
    ['farmington, mi', ['Farmington Hills MI', 'Farmington MI'], 'Farmington MN'],
  ])('"%s": %j first, %s after', (typed, first, after) => {
    const got = rows(typed);
    expect(got.slice(0, first.length)).toEqual(first);
    expect(got.slice(first.length)).toContain(after);
  });
  it('the rows of the code come before every other row, for every code that begins another state name', () => {
    const begins = Object.keys(STATE_NAMES).filter((code) => Object.entries(STATE_NAMES).some(([other, name]) => other !== code && name.toLowerCase().startsWith(code.toLowerCase())));
    expect(begins).toContain('MI');
    expect(begins).toContain('MA');
    let read = 0;
    for (let i = 0; i < REAL.count; i += 1) {
      if ((REAL.population[i] ?? 0) < 50000 || !begins.includes(REAL.state[i]!)) continue;
      read += 1;
      const got = states(`${REAL.name[i]!.toLowerCase()}, ${REAL.state[i]!.toLowerCase()}`);
      const lastOfCode = got.lastIndexOf(REAL.state[i]!);
      const firstOther = got.findIndex((state) => state !== REAL.state[i]);
      expect(got[0], `${REAL.name[i]}, ${REAL.state[i]}`).toBe(REAL.state[i]);
      if (firstOther >= 0) expect(firstOther, `${REAL.name[i]}, ${REAL.state[i]}`).toBeGreaterThan(lastOfCode);
    }
    expect(read).toBeGreaterThan(100);
  }, 60000);
  it('letters that are no code filter by the names that begin with them, as before', () => {
    expect(new Set(states('jackson, mis'))).toEqual(new Set(['MS', 'MO']));
    expect(rows('jackson, mis')[0]).toBe('Jackson MS');
    expect(new Set(states('jackson, mississippi'))).toEqual(new Set(['MS']));
    expect(new Set(states('jackson, michigan'))).toEqual(new Set(['MI']));
    for (const state of states('portland, o')) expect(['OH', 'OK', 'OR']).toContain(state);
  });
  it('a code and a name after a comma give what they gave', () => {
    expect(rows('Sea, OR')).toEqual(['Seaside OR']);
    expect(rows('st. louis, mo')).toEqual(['St. Louis MO', 'Lake St. Louis MO']);
    expect(rows('boise, id')).toEqual(['Boise ID']);
    expect(rows('sea,')).toEqual(rows('sea'));
    expect(rows('seattle, tx')).toEqual([]);
  });
});
