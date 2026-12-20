// Search: a name typed a letter wrong is found (kit/spec/DATA.md 9.2).
//
// SEEN Dec 19, 2026: "seatle", "tuscon", "pheonix", "charlote", "cincinatti", "albequerque" and "philidelphia" gave
// no rows and the screen said there is no city by that name: 32 of 34 common wrong spellings tried.
//   1. text that finds no row by any reading before is read as a name with one letter wrong: one changed, one left
//      out, one too many, or two that changed places; two such letters from nine letters;
//   2. with a state after it, as elsewhere; a name with a state after it has ended, so its last letter may be the
//      wrong one;
//   3. with the words the search reads either way ("ft wyane", "sterlng hts");
//   4. never a word's first letter, never the letter typed last, not under five letters, and under seven the
//      text ends where a word of the name ends;
//   5. only where the text found nothing: text that found rows is the list it was;
//   6. a state's name and the kind words the search reads are no name typed wrong ("alaska,", "borough");
//   7. a space typed is never the wrong one, and no letter is left out where a space was typed: the texts held
//      to no row give none ("sea tac", "la vegas", "de moines" among them).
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
const held = places as Record<string, unknown>;

describe('Search: a name typed a letter wrong (9.2)', () => {
  it.each([
    ['seatle', 'Seattle WA'],
    ['tuscon', 'Tucson AZ'],
    ['pheonix', 'Phoenix AZ'],
    ['cincinatti', 'Cincinnati OH'],
    ['cincinnatti', 'Cincinnati OH'],
    ['albequerque', 'Albuquerque NM'],
    ['alburquerque', 'Albuquerque NM'],
    ['philidelphia', 'Philadelphia PA'],
    ['mineapolis', 'Minneapolis MN'],
    ['sacremento', 'Sacramento CA'],
    ['louisvile', 'Louisville KY'],
    ['indianopolis', 'Indianapolis IN'],
    ['des moins', 'Des Moines IA'],
    ['milwakee', 'Milwaukee WI'],
    ['honalulu', 'Honolulu HI'],
    ['colombus', 'Columbus OH'],
    ['charlote', 'Charlotte NC'],
    ['san fransisco', 'San Francisco CA'],
    ['los angelas', 'Los Angeles CA'],
    ['detriot', 'Detroit MI'],
    ['balitmore', 'Baltimore MD'],
    ['nashvile', 'Nashville TN'],
    ['jacksonvile', 'Jacksonville FL'],
    ['tallahasee', 'Tallahassee FL'],
    ['witchita', 'Wichita KS'],
    ['raliegh', 'Raleigh NC'],
    ['new orleens', 'New Orleans LA'],
    ['st peterburg', 'St. Petersburg FL'],
    ['worchester', 'Worcester MA'],
    ['boisie', 'Boise ID'],
    ['anchorge', 'Anchorage AK'],
    ['el passo', 'El Paso TX'],
    ['new yrok', 'New York NY'],
    ['nwe york', 'New York NY'],
    ['denvr', 'Denver CO'],
    ['dalas', 'Dallas TX'],
    ['housten', 'Houston TX'],
    ['atalnta', 'Atlanta GA'],
    ['maimi', 'Miami FL'],
    ['wilkes bare', 'Wilkes-Barre PA'],
    ['winston salam', 'Winston-Salem NC'],
    ['coeur dalene', "Coeur d'Alene ID"],
  ])('"%s" gives %s first', (typed, first) => {
    expect(rows(typed)[0]).toBe(first);
  });
  it('the rows are the names with that one letter wrong, in the order of 9.2', () => {
    expect(rows('seatle')).toEqual(['Seattle WA']);
    expect(rows('tuscon')).toEqual(['Tucson AZ', 'Tucson Estates AZ', 'Tucson Mountains AZ']);
    expect(rows('cincinatti')).toEqual(['Cincinnati OH', 'Cincinnati IA', 'Cincinnati AR']);
    expect(rows('san fransisco')).toEqual(['San Francisco CA']);
    expect(rows('des moins')).toEqual(['Des Moines IA', 'Des Moines WA', 'Des Moines NM']);
    expect(rows('boisie')).toEqual(['Boise ID', 'Boise City OK']);
  });
  it('each of the four kinds of wrong letter is read', () => {
    expect(rows('seaftle')).toEqual(['Seattle WA']); // one changed
    expect(rows('seatle')).toEqual(['Seattle WA']); // one left out
    expect(rows('seatttle')).toEqual(['Seattle WA']); // one too many
    expect(rows('saettle')[0]).toBe('Seattle WA'); // two that changed places
  });
  it('two wrong letters from nine letters, and no more than two', () => {
    expect(held.SEARCH_NEAR_FROM_LETTERS).toBe(5);
    expect(held.SEARCH_NEAR_START_FROM_LETTERS).toBe(7);
    expect(held.SEARCH_NEAR_TWO_FROM_LETTERS).toBe(9);
    expect(rows('mineapolsi')).toEqual(['Minneapolis MN', 'Minneapolis KS']);
    expect(rows('sacrametno')[0]).toBe('Sacramento CA');
    expect(rows('pheonxi')).toEqual([]); // seven letters, two wrong
    expect(rows('sacrmnto')).toEqual([]); // three wrong
  });
  it('the fewer wrong letters first', () => {
    expect(rows('saint luis')).toEqual(['St. Louis MO', 'St. Louis Park MN', 'St. Louis MI', 'St. Louis OK', 'San Luis Obispo CA', 'San Luis AZ']);
  });
});

describe('Search: a name typed a letter wrong, with a state (9.2)', () => {
  it.each([
    ['seatle wa', ['Seattle WA']],
    ['seatle, wa', ['Seattle WA']],
    ['seatle washington', ['Seattle WA']],
    ['seatle was', ['Seattle WA']],
    ['colombus ga', ['Columbus GA']],
    ['portlnad or', ['Portland OR']],
    ['bosie id', ['Boise ID']],
    ['edisn nj', ['Edison NJ']],
    ['natik ma', ['Natick MA']],
    ['chicgo il', ['Chicago IL', 'Chicago Heights IL', 'Chicago Ridge IL']],
    ['mckiney tx', ['McKinney TX', 'McKinney Acres TX']],
    ['mount vernn ny', ['Mount Vernon NY']],
  ])('"%s" gives %j', (typed, found) => {
    expect(rows(typed)).toEqual(found);
  });
  it('a name with a state after it has ended: its last letter may be the wrong one', () => {
    expect(rows('bostom ma')).toEqual(['Boston MA']);
    expect(rows('bostonn ma')).toEqual(['Boston MA']);
    expect(rows('miama fl')[0]).toBe('Miami FL');
    // Without the state these two found no row; they are read last of all now (data-search-last-letter.test.ts).
    expect(rows('bostonn')[0]).toBe('Boston MA');
    expect(rows('miama')[0]).toBe('Miami FL');
  });
  it('a state that holds no such name gives no row', () => {
    expect(rows('seatle, tx')).toEqual([]);
    expect(rows('seatle tx')).toEqual([]);
    expect(rows('seatle xx')).toEqual([]);
  });
});

describe('Search: a name typed a letter wrong, with a word the search reads either way (9.2)', () => {
  it.each([
    ['ft wyane', ['Fort Wayne IN']],
    ['fort wyane', ['Fort Wayne IN']],
    ['sterlng hts', ['Sterling Heights MI']],
    ['mt vernn', 'Mount Vernon NY'],
    ['st luis', 'St. Louis MO'],
  ])('"%s" gives %j', (typed, found) => {
    if (typeof found === 'string') expect(rows(typed)[0]).toBe(found);
    else expect(rows(typed)).toEqual(found);
  });
});

describe('Search: what a wrong letter is not (9.2)', () => {
  it('never the first letter of a word', () => {
    expect(rows('eattle')).toEqual([]);
    expect(rows('xeattle')).toEqual([]);
    expect(rows('new xork')).toEqual([]);
  });
  it('never the letter typed last inside a name: the visitor is still typing', () => {
    // 'portland o' and 'boise i' stood here: a state begun after a whole name is read now, and no letter of
    // theirs is read as a wrong one (data-search-state-begun.test.ts).
    expect(rows('boise xx')).toEqual([]);
    // 'new york cit' stood here: a word Search leaves out, begun after a whole name, is read now, and no letter
    // of it is read as a wrong one (data-search-word-begun.test.ts).
    expect(rows('new york cix')).toEqual([]);
    expect(rows('seatle w')).toEqual([]);
  });
  it('not under five letters, and under seven the text ends where a word of the name ends', () => {
    expect(rows('bosi')).toEqual([]);
    expect(rows('hello')).toEqual([]);
    expect(rows('bosie')[0]).toBe('Boise ID');
  });
  it('a state\'s name and the kind words the search reads are no name typed wrong', () => {
    expect(rows('alaska,')).toEqual([]);
    expect(rows('borough')).toEqual([]);
    expect(rows('akaska')).toEqual(['Akaska SD']);
    expect(rows('broughton')).toEqual(['Broughton IL', 'Broughton OH']);
  });
  it('words that are no place give no row', () => {
    for (const typed of ['hello', 'today', 'testing', 'tokyo', 'mumbai', 'boise weather', 'my location', '83702', 'zzzzz', 'qwerty']) expect(rows(typed), typed).toEqual([]);
  });
});

describe('Search: a wrong letter is read only where the text found nothing (9.2)', () => {
  it('text that found rows gives the rows it gave', () => {
    expect(rows('boise')).toEqual(['Boise ID', 'Boise City OK']);
    expect(rows('sea')).toEqual(['Seattle WA', 'SeaTac WA', 'Seaside CA', 'Seal Beach CA', 'Searcy AR', 'Seagoville TX']);
    expect(rows('pittsburg')[0]).toBe('Pittsburgh PA');
    expect(rows('spokan')[0]).toBe('Spokane WA');
    expect(rows('sterling hts')).toEqual(['Sterling Heights MI']);
    expect(rows('st. louis, mo')).toEqual(['St. Louis MO', 'Lake St. Louis MO']);
    expect(rows('alaska')[0]).toBe('Anchorage AK');
    expect(rows('edison township')[0]).toBe('Edison NJ');
  });
  it('the fifty largest places, each typed with its third letter left out and its state, are found first', () => {
    const order = Array.from({ length: LIST.count }, (_, i) => i).sort((a, b) => (placeAt(LIST, b).population ?? 0) - (placeAt(LIST, a).population ?? 0));
    let typedCount = 0;
    for (const i of order.slice(0, 50)) {
      const place = placeAt(LIST, i);
      const name = place.name.toLowerCase();
      if (name.replace(/[^a-z]/g, '').length < 6 || !/^[a-z]{4}/.test(name)) continue;
      const typed = `${name.slice(0, 2)}${name.slice(3)} ${place.state.toLowerCase()}`;
      typedCount += 1;
      expect(rows(typed)[0], typed).toBe(`${place.name} ${place.state}`);
    }
    expect(typedCount).toBeGreaterThanOrEqual(35);
  });
  it('the texts held to no row give none', () => {
    // 'new york cit' stood here: a word Search leaves out, begun after a whole name, is read now
    // (data-search-word-begun.test.ts).
    for (const typed of ['sea tac', 'la vegas', 'de moines', 'la jolla', 'zz', 'zzzz', 'boise xx', 'b id', 'zzzz id', 'egas', 'n lasvegas', 'seattle, tx', 'demoines', 'vegasnv', 'lasvegasnv', 'lasvegas.x', 'wpalmbeach', 'portsaintlucie', 'cityofindustry', 'nyc', 'slc', 'lax', 'hts cleveland', 'boise hts', 'zzzz spgs', 'nlas vegas', 'x las vegas', 'a las vegas', 'ne las vegas', 'n hollywood', 'n dakota', 's carolina', 'n y', 's d', 'w v', 'guam'])
      expect(rows(typed), typed).toEqual([]);
  });
  it('a space typed is never the wrong one, and no letter is left out where a space was typed', () => {
    expect(rows('sea tac')).toEqual([]);
    expect(rows('la vegas')).toEqual([]);
    expect(rows('de moines')).toEqual([]);
    expect(rows('des moins')[0]).toBe('Des Moines IA');
    expect(rows('dess moines')[0]).toBe('Des Moines IA');
  });
});
