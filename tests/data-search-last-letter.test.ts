// Search: a name typed to its end with a slip on its last letter (kit/spec/DATA.md 9.2).
//
// SEEN Dec 19 and 20, 2026: the wrong-letter reading never read the letter typed last, since the visitor may
// still be typing. So a slip on the last key of a name found no row: "bostom", "cincinnaty", "seattlr", "santa
// fee", "boisee". The same name with a state after it was found ("bostom ma"): only the state said it had ended.
// MEASURED: of the 300 largest names of five letters or more, typed with the last letter changed, 2 were found
// first and 278 found nothing.
//   1. text that finds no row by every reading before is read last as a name typed to its end: the letter typed
//      last may be the wrong one, changed or one too many, where the text then ends where the name ends;
//   2. not where it ends inside the name, and not at the end of a word that is not the name's last: "charlesx",
//      "salt lakr" and a plain word one letter past a first word find nothing;
//   3. a letter typed after a space is still not read: the visitor is still typing;
//   4. the other rules of the wrong-letter reading hold: from five letters, two from nine, never a first letter;
//   5. text that found rows gives the rows it gave.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const found = (typed: string): number[] => searchPlaces(LIST, typed, STATE_NAMES);
const rows = (typed: string): string[] => found(typed).map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);

describe('Search: a name typed to its end with a slip on its last letter is read last of all (9.2)', () => {
  it.each([
    ['bostom', 'Boston MA'],
    ['denvet', 'Denver CO'],
    ['houstom', 'Houston TX'],
    ['chicagi', 'Chicago IL'],
    ['dallaz', 'Dallas TX'],
    ['austim', 'Austin TX'],
    ['phoenis', 'Phoenix AZ'],
    ['san diegi', 'San Diego CA'],
    ['san antonip', 'San Antonio TX'],
    ['los angelez', 'Los Angeles CA'],
    ['el pasi', 'El Paso TX'],
    ['sacramenta', 'Sacramento CA'],
    ['cincinnaty', 'Cincinnati OH'],
    ['pariz', 'Paris TX'],
  ])('the last letter changed: "%s" gives %s first', (typed, want) => {
    expect(rows(typed)[0]).toBe(want);
  });
  it('the rows of a name so typed, whole: the places of that name, and no longer name', () => {
    expect(rows('bostom')).toEqual(['Boston MA', 'Boston NY', 'Boston MI', 'Boston GA', 'Boston PA', 'Boston VA']);
    expect(rows('seattlr')).toEqual(['Seattle WA']);
    expect(rows('tulsq')).toEqual(['Tulsa OK']);
    expect(rows('fort wortj')).toEqual(['Fort Worth TX']);
    expect(rows('corpus christy')).toEqual(['Corpus Christi TX']);
    expect(rows('cincinnaty')).toEqual(['Cincinnati OH', 'Cincinnati IA', 'Cincinnati AR']);
    expect(rows('san diegi')).toEqual(['San Diego CA', 'San Diego TX']);
    expect(rows('bronc')).toEqual(['Bronx NY']);
  });
  it.each([
    ['santa fee', 'Santa Fe NM'],
    ['bostonn', 'Boston MA'],
    ['miamii', 'Miami FL'],
    ['el pasoo', 'El Paso TX'],
    ['mesaa', 'Mesa AZ'],
    ['parisx', 'Paris TX'],
  ])('one letter too many at the end: "%s" gives %s first', (typed, want) => {
    expect(rows(typed)[0]).toBe(want);
  });
  it('the rows of a name with a letter too many at its end, whole', () => {
    expect(rows('boisee')).toEqual(['Boise ID']);
    expect(rows('tulsaa')).toEqual(['Tulsa OK']);
    expect(rows('santa fee')).toEqual(['Santa Fe NM', 'Santa Fe TX']);
    expect(rows('corpus christie')).toEqual(['Corpus Christi TX']);
  });
  it('typed in capitals, and with spaces around it', () => {
    expect(rows('BOSTOM')[0]).toBe('Boston MA');
    expect(rows('  bostom ')[0]).toBe('Boston MA');
  });
  it('with the words Search reads the other way, with the kind before the name, and after the word left out', () => {
    expect(rows('ft waynr')).toEqual(['Fort Wayne IN']);
    expect(rows('st louiz')).toEqual(['St. Louis MO', 'St. Louis MI', 'St. Louis OK']);
    expect(rows('saint paup')[0]).toBe('St. Paul MN');
    expect(rows('town of edisom')[0]).toBe('Edison NJ');
    expect(rows('the bronc')).toEqual(['Bronx NY']);
    expect(rows('the villagez')[0]).toBe('The Villages FL');
    expect(rows('winston salen')).toEqual(['Winston-Salem NC']);
    expect(rows('coeur d alenr')).toEqual(["Coeur d'Alene ID"]);
    expect(rows('o falloj')[0]).toBe("O'Fallon MO");
  });
  it('the texts two earlier tests of this line held to no row, and what they give now', () => {
    expect(rows('bostonn')).toEqual(['Boston MA', 'Boston NY', 'Boston MI', 'Boston GA', 'Boston PA', 'Boston VA']);
    expect(rows('miama')).toEqual(['Miami FL', 'Miami OK', 'Miami AZ', 'Miami TX', 'Miami MO', 'Miami IN']);
    expect(rows('the hamptons')).toEqual(['Hampton VA', 'Hampton NH', 'Hampton MI', 'Hampton GA', 'Hampton MD', 'Hampton IA']);
  });
  it('not where the text ends inside the name: the visitor is still typing', () => {
    for (const typed of ['charlesx', 'charlestp', 'sacramex', 'minneapox', 'salt lakr', 'san antx']) expect(rows(typed), typed).toEqual([]);
  });
  it('a letter typed after a space is still not read', () => {
    // 'portland o' and 'boise i' stood here: they are a state begun now, read with no letter taken for a wrong one.
    // 'new york cit' stood here: a word Search leaves out, begun after a whole name, is read now
    // (data-search-word-begun.test.ts).
    for (const typed of ['boise xx', 'seatle w', 'mesa az x', 'portlanx o', 'boisr i']) expect(rows(typed), typed).toEqual([]);
  });
  it('the other rules hold: from five letters, one wrong letter under nine, never a first letter', () => {
    for (const typed of ['bosx', 'erix', 'seatlr', 'xostom']) expect(rows(typed), typed).toEqual([]);
    expect(rows('eriex')[0]).toBe('Erie PA');
    expect(rows('cincinaty')[0]).toBe('Cincinnati OH');
  });
  it('a name with a state after it is read as it was', () => {
    expect(rows('bostom ma')).toEqual(['Boston MA']);
    expect(rows('bostom, ma')).toEqual(['Boston MA']);
    expect(rows('bostonn ma')).toEqual(['Boston MA']);
  });
  it('words that are no place still give no row', () => {
    for (const typed of ['hello', 'today', 'testing', 'tokyo', 'mumbai', 'boise weather', 'my location', '83702', 'zzzzz', 'qwerty', 'borough', 'alaska,', 'foggy', 'snowy', 'salty', 'windows', 'clean', 'cheap'])
      expect(rows(typed), typed).toEqual([]);
  });
  it('text that found rows gives the rows it gave', () => {
    expect(rows('boise')).toEqual(['Boise ID', 'Boise City OK']);
    expect(rows('bosto')).toEqual(['Boston MA', 'Bostonia CA', 'Boston NY', 'Boston MI', 'Boston Heights OH', 'Boston GA']);
    expect(rows('phoenic')).toEqual(['Phoenicia NY']);
    expect(rows('bosie')[0]).toBe('Boise ID');
    expect(rows('stormy')).toEqual(['Story City IA', 'Story WY']);
    expect(rows('new yorkk')).toEqual(['New York NY', 'New York Mills NY', 'New York Mills MN', 'West New York NJ']);
    expect(rows('kansass')[0]).toBe('Kansas City MO');
  });
  it('the 100 largest names of five letters or more: the last letter changed, and the last letter typed twice', () => {
    const order = Array.from({ length: LIST.count }, (_, i) => i).sort((a, b) => (LIST.population[b] ?? 0) - (LIST.population[a] ?? 0));
    const tally = { changedFirst: 0, changedIn: 0, twiceFirst: 0, twiceIn: 0 };
    let read = 0;
    for (const i of order) {
      if (read >= 100) break;
      const name = placeAt(LIST, i).name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      if (!/^[a-z ]+$/.test(name) || name.replace(/ /g, '').length < 5) continue;
      read += 1;
      const last = name[name.length - 1]!;
      const other = last === 'z' ? 'y' : String.fromCharCode(last.charCodeAt(0) + 1);
      const changed = found(`${name.slice(0, -1)}${other}`);
      const twice = found(`${name}${last}`);
      if (changed[0] === i) tally.changedFirst += 1;
      if (changed.includes(i)) tally.changedIn += 1;
      if (twice[0] === i) tally.twiceFirst += 1;
      if (twice.includes(i)) tally.twiceIn += 1;
    }
    expect(read).toBe(100);
    // MEASURED Dec 20, 2026 before the reading: 2 and 1 of the 100 first. With it: 93 and 92 first, 94 and 92 among the rows; the rest found other rows before and give them still.
    expect(tally.changedFirst).toBeGreaterThanOrEqual(93);
    expect(tally.changedIn).toBeGreaterThanOrEqual(94);
    expect(tally.twiceFirst).toBeGreaterThanOrEqual(92);
    expect(tally.twiceIn).toBeGreaterThanOrEqual(92);
  });
});
