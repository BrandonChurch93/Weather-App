// Search: a word of a name written short, as an address writes it, is found (kit/spec/DATA.md 9.2).
//
// SEEN Dec 19, 2026: "sterling hts", "cleveland hts", "colorado spgs" and "grand jct" gave no rows and the screen
// said there is no city by that name. The list writes every such word out.
//   1. a name that finds nothing as typed is read with its short words written out; the pairs are the Postal
//      Service's (STATED: Publication 28, Appendix C1, https://pe.usps.com/text/pub28/28apc_002.htm);
//   2. with the other spellings the search already reads ("st clair shrs"), and with a state after it; a state's
//      code after it puts the place of that state first, as it does with the word written out ("hidden lk co");
//   3. the word written out last is a whole word, and more of the name may follow it ("elk grv");
//   4. one way only, and only where the name found nothing: the list writes no such word short, and text that
//      found rows is the list it was;
//   5. the texts held to no row still give none.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as places from '../src/data/places';
import { parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const rows = (typed: string): string[] => searchPlaces(LIST, typed, STATE_NAMES).map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);
const PAIRS = ((places as Record<string, unknown>).SEARCH_SHORT_WORDS ?? []) as readonly (readonly [string, string])[];

describe('Search: a word written short (9.2)', () => {
  it.each([
    ['sterling hts', ['Sterling Heights MI']],
    ['cleveland hts', ['Cleveland Heights OH']],
    ['colorado spgs', ['Colorado Springs CO']],
    ['grand jct', ['Grand Junction CO', 'Grand Junction IA', 'Grand Junction TN']],
    ['idaho fls', ['Idaho Falls ID']],
    ['simi vly', ['Simi Valley CA']],
    ['farmington hls', ['Farmington Hills MI']],
    ['council blfs', ['Council Bluffs IA']],
    ['high pt', ['High Point NC', 'High Point FL']],
    ['old brg', ['Old Bridge NJ']],
  ])('"%s" gives %j', (typed, found) => {
    expect(rows(typed)).toEqual(found);
  });
  it('in any letter case, with its mark, and with a space typed last', () => {
    expect(rows('Cleveland Hts.')).toEqual(['Cleveland Heights OH']);
    expect(rows('STERLING HTS ')).toEqual(['Sterling Heights MI']);
  });
  it('a short word in the middle or at the start of the name', () => {
    expect(rows('salt lk city')).toEqual(['Salt Lake City UT']);
    expect(rows('mtn view')[0]).toBe('Mountain View CA');
    expect(rows('pt pleasant')).toEqual(['Point Pleasant NJ', 'Point Pleasant Beach NJ', 'Point Pleasant WV']);
    expect(rows('lk frst')[0]).toBe('Lake Forest CA');
  });
  it('with the other spellings the search reads', () => {
    expect(rows('st clair shrs')).toEqual(['St. Clair Shores MI']);
    expect(rows('saint clair shrs')).toEqual(['St. Clair Shores MI']);
    expect(rows('prt st lucie')).toEqual(['Port St. Lucie FL']);
    expect(rows('prt saint lucie')).toEqual(['Port St. Lucie FL']);
  });
  it('with a state after it, typed with a comma or without', () => {
    expect(rows('sterling hts mi')).toEqual(['Sterling Heights MI']);
    expect(rows('sterling hts, mi')).toEqual(['Sterling Heights MI']);
    expect(rows('colorado spgs co')).toEqual(['Colorado Springs CO']);
    expect(rows('arlington hts il')).toEqual(['Arlington Heights IL']);
    expect(rows('grand jct, co')).toEqual(['Grand Junction CO']);
    expect(rows('sterling hts, tx')).toEqual([]);
  });
  it('a state code after it puts the place of that state first, as with the word written out', () => {
    expect(rows('hidden lk co')).toEqual(['Hidden Lake CO', 'Hidden Lake Colony MT']);
    expect(rows('hidden lk co')).toEqual(rows('hidden lake co'));
    expect(rows('frst la')).toEqual(rows('forest la'));
    expect(rows('frst la')[0]).toBe('Forest LA');
    expect(rows('ctr mo')).toEqual(['Center MO', 'Center Moriches NY']);
    expect(rows('vly pa')[0]).toBe('Valley PA');
  });
  it('the word written out last is a whole word, and more of the name may follow it', () => {
    expect(rows('elk grv')).toEqual(['Elk Grove CA', 'Elk Grove Village IL', 'Elk Grove PA']);
    expect(rows('palm bch')[0]).toBe('Palm Beach Gardens FL');
    expect(rows('palm bch')).toContain('Palm Beach FL');
  });
  it('the pairs are the Postal Service short word and the word it stands for', () => {
    expect(PAIRS.map((pair) => pair.join(' ')).join(', ')).toBe(
      'hts heights, spgs springs, jct junction, bch beach, vly valley, mtn mountain, hbr harbor, fls falls, grv grove, hls hills, cyn canyon, crk creek, ctr center, lk lake, lks lakes, pt point, prt port, rdg ridge, rpds rapids, shrs shores, vlg village, frst forest, gdns gardens, lndg landing, hvn haven, plns plains, blf bluff, blfs bluffs, frks forks, sta station, xing crossing, cors corners, ests estates, mls mills, pnes pines, vw view, mdws meadows, brg bridge',
    );
  });
  it('the list writes none of them short, so the long word is never tried short', () => {
    const short = new Set(PAIRS.map(([word]) => word));
    expect(short.size).toBe(38);
    const written: string[] = [];
    for (let i = 0; i < LIST.count; i += 1) {
      const name = placeAt(LIST, i).name;
      if (name.toLowerCase().split(/[^a-z]+/).some((word) => short.has(word))) written.push(name);
    }
    expect(written).toEqual([]);
  });
  it('each pair finds the largest place of the list that holds its long word', () => {
    expect(PAIRS.length).toBe(38);
    for (const [short, long] of PAIRS) {
      let best = -1;
      for (let i = 0; i < LIST.count; i += 1) {
        const place = placeAt(LIST, i);
        if (!place.name.toLowerCase().split(' ').includes(long)) continue;
        if (best < 0 || (place.population ?? 0) > (placeAt(LIST, best).population ?? 0)) best = i;
      }
      expect(best, long).toBeGreaterThanOrEqual(0);
      const place = placeAt(LIST, best);
      const typed = `${place.name.toLowerCase().split(' ').map((word) => (word === long ? short : word)).join(' ')} ${place.state.toLowerCase()}`;
      expect(rows(typed), typed).toContain(`${place.name} ${place.state}`);
    }
  });
  it('text that found rows gives the rows it gave', () => {
    expect(rows('sta').slice(0, 2)).toEqual(['Staten Island NY', 'Stamford CT']);
    expect(rows('sterling heights')).toEqual(['Sterling Heights MI']);
    expect(rows('colorado springs')).toEqual(['Colorado Springs CO']);
    expect(rows('st. louis, mo')).toEqual(['St. Louis MO', 'Lake St. Louis MO']);
    expect(rows('fort wa')[0]).toBe('Fort Wayne IN');
    expect(rows('boise')).toEqual(['Boise ID', 'Boise City OK']);
  });
  it('a short word that names nothing gives no row', () => {
    expect(rows('hts cleveland')).toEqual([]);
    expect(rows('boise hts')).toEqual([]);
    expect(rows('zzzz spgs')).toEqual([]);
  });
  it('the texts held to no row give none', () => {
    // 'new york cit' stood here: a word Search leaves out, begun after a whole name, is read now
    // (data-search-word-begun.test.ts).
    for (const typed of ['sea tac', 'la vegas', 'de moines', 'la jolla', 'zz', 'boise xx', 'b id', 'zzzz id', 'egas', 'n lasvegas', 'seattle, tx']) expect(rows(typed), typed).toEqual([]);
  });
});
