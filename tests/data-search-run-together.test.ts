// Search: words typed with no space between them (9.2).
//
// MEASURED Dec 19, 2026 in the list (data/places/places.json): 9,986 of its 32,074 names hold two words or more; 1,379 of
// those places have 10,000 people or more, 97 of them 100,000 or more (Las Vegas NV, New York NY, San Jose CA).
// RECKONED the same day by a stand-in on the real list: typed with no space between its words ("lasvegas"), 1,304 of the
// 1,379 gave no row at all; the other 75 gave the rows of some other name that begins so ("littlerock" is Littlerock CA).
// A visitor may type a name so.
// Held here:
//   1. text that finds no row by any reading before it is read a last time as words run together;
//   2. the typed letters, their spaces and marks taken out, run from the start of a word of the name past its end:
//      a name of one word is never found so, and text that stops inside a word finds nothing so;
//   3. the order is 9.2's: names found from their first word, then from a later word, the larger population first;
//   4. a state after a comma, or as the last word or words, is read as it is for text as typed;
//   5. st and ft and mt at the start of the text are read both ways, and a last word city is left out where nothing else is found;
//   6. a list that had rows is the list it was, and text that found nothing and runs past no word still finds nothing.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parsePlaces, placeAt, searchPlaces } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REAL = parsePlaces(JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown);
const rows = (typed: string): string[] => searchPlaces(REAL, typed, STATE_NAMES).map((i) => `${placeAt(REAL, i).name} ${placeAt(REAL, i).state}`);
/** A name as Search compares it, its words run together. */
const run = (name: string): string => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
const words = (name: string): number => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').length;

describe('Search: a name typed with no space between its words (9.2)', () => {
  it.each([
    ['lasvegas', ['Las Vegas NV', 'Las Vegas NM', 'North Las Vegas NV']],
    ['newyork', ['New York NY', 'New York Mills NY', 'New York Mills MN', 'West New York NJ']],
    ['losangeles', ['Los Angeles CA', 'Los Angeles TX', 'East Los Angeles CA', 'Lake Los Angeles CA']],
    ['sanfrancisco', ['San Francisco CA', 'South San Francisco CA']],
    ['sandiego', ['San Diego CA', 'San Diego Country Estates CA', 'San Diego TX', 'Rancho San Diego CA']],
    ['sanantonio', ['San Antonio TX', 'San Antonio PR', 'San Antonio Heights CA', 'San Antonio FL', 'San Antonio NM']],
    ['elpaso', ['El Paso TX', 'El Paso IL', 'El Paso AR']],
    ['kansascity', ['Kansas City MO', 'Kansas City KS', 'North Kansas City MO']],
    ['neworleans', ['New Orleans LA', 'New Orleans Station LA']],
    ['saltlake', ['Salt Lake City UT', 'South Salt Lake UT', 'North Salt Lake UT']],
    ['saltlakecity', ['Salt Lake City UT']],
    ['virginiabeach', ['Virginia Beach VA']],
    ['coloradosprings', ['Colorado Springs CO']],
    ['batonrouge', ['Baton Rouge LA']],
    ['desmoines', ['Des Moines IA', 'Des Moines WA', 'Des Moines NM', 'West Des Moines IA']],
    ['siouxfalls', ['Sioux Falls SD']],
    ['idahofalls', ['Idaho Falls ID']],
    ['annarbor', ['Ann Arbor MI']],
    ['oklahomacity', ['Oklahoma City OK']],
    ['sanjuan', ['San Juan PR', 'San Juan TX', 'San Juan Capistrano CA', 'San Juan Bautista CA', 'North San Juan CA']],
  ])('"%s" finds it', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });

  it.each([
    ['LasVegas', ['Las Vegas NV', 'Las Vegas NM', 'North Las Vegas NV']],
    [' lasvegas ', ['Las Vegas NV', 'Las Vegas NM', 'North Las Vegas NV']],
    ['lasvegas.', ['Las Vegas NV', 'Las Vegas NM', 'North Las Vegas NV']],
    ['sanjos\u00e9', ['San Jose CA', 'San Jos\u00e9 PR', 'San Jose NM', 'San Jose AZ', 'San Jose IL', 'South San Jose Hills CA']],
    ['coeurdalene', ["Coeur d'Alene ID"]],
    ['winstonsalem', ['Winston-Salem NC']],
    ['wilkesbarre', ['Wilkes-Barre PA']],
  ])('capitals, marks, accents and spaces are as they are elsewhere: "%s"', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });

  it.each([
    ['lasv', ['Las Vegas NV', 'Las Vegas NM', 'North Las Vegas NV']],
    ['newy', ['New York NY', 'New York Mills NY', 'New York Mills MN', 'West New York NJ']],
    ['sanfr', ['San Francisco CA', 'South San Francisco CA']],
    ['saltl', ['Salt Lake City UT', 'Salt Lick KY', 'South Salt Lake UT', 'North Salt Lake UT']],
    ['saltlakec', ['Salt Lake City UT']],
    ['elp', ['El Paso TX', 'El Paso IL', 'El Portal FL', 'El Paraiso PR', 'El Prado Estates AZ', 'El Portal CA']],
    ['westpalm', ['West Palm Beach FL']],
  ])('while it is being typed, from the first letter past a word: "%s"', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });

  it.each([
    ['saltlake city', ['Salt Lake City UT']],
    ['north lasvegas', ['North Las Vegas NV']],
    ['portstlucie', ['Port St. Lucie FL']],
    ['portst', ['Port St. Lucie FL', 'Port St. John FL', 'Port St. Joe FL']],
  ])('some of its words run together and some not: "%s"', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });
});

describe('Search: words run together, with a state (9.2)', () => {
  it.each([
    ['lasvegas nv', ['Las Vegas NV', 'North Las Vegas NV']],
    ['lasvegas nevada', ['Las Vegas NV', 'North Las Vegas NV']],
    ['newyork ny', ['New York NY', 'New York Mills NY']],
    ['kansascity ks', ['Kansas City KS']],
    ['elpaso tx', ['El Paso TX']],
  ])('as the last word: "%s"', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });

  it.each([
    ['lasvegas, nm', ['Las Vegas NM']],
    ['lasvegas, new mexico', ['Las Vegas NM']],
    ['kansascity, ks', ['Kansas City KS']],
    ['kansascity, k', ['Kansas City KS']],
    ['elpaso, tx', ['El Paso TX']],
  ])('after a comma: "%s"', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });

  it.each([['lasvegas, ca'], ['lasvegas ca'], ['elpaso, zz'], ['kansascity, ut']])('and finds nothing where the state holds no such name: "%s"', (typed) => {
    expect(rows(typed)).toEqual([]);
  });
});

describe('Search: words run together, written the other way (9.2)', () => {
  it.each([
    ['stlouis', ['St. Louis MO', 'St. Louis Park MN', 'St. Louis MI', 'St. Louisville OH', 'St. Louis OK', 'Lake St. Louis MO']],
    ['saintpaul', ['St. Paul MN', 'St. Paul Park MN', 'St. Paul MO', 'St. Paul NE', 'St. Pauls NC', 'St. Paul TX']],
    ['stpaul', ['St. Paul MN', 'St. Paul Park MN', 'St. Paul MO', 'St. Paul NE', 'St. Pauls NC', 'St. Paul TX']],
    ['stpetersburg', ['St. Petersburg FL', 'St. Petersburg PA']],
    ['ftworth', ['Fort Worth TX']],
    ['fortworth', ['Fort Worth TX']],
    ['ftlauderdale', ['Fort Lauderdale FL']],
    ['ftmyers', ['Fort Myers FL', 'Fort Myers Shores FL', 'Fort Myers Beach FL', 'North Fort Myers FL']],
    ['ftcollins', ['Fort Collins CO']],
    ['mtvernon', ['Mount Vernon NY', 'Mount Vernon WA', 'Mount Vernon OH', 'Mount Vernon IL', 'Mount Vernon VA', 'Mount Vernon IN']],
    ['mtpleasant', ['Mount Pleasant SC', 'Mount Pleasant WI', 'Mount Pleasant MI', 'Mount Pleasant TX', 'Mount Pleasant IA', 'Mount Pleasant TN']],
    ['ftworth tx', ['Fort Worth TX']],
  ])('st, ft and mt at its start: "%s"', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });

  it.each([
    ['newyorkcity', ['New York NY', 'New York Mills NY', 'New York Mills MN', 'West New York NJ']],
    ['newyork city', ['New York NY', 'New York Mills NY', 'New York Mills MN', 'West New York NJ']],
    ['newyorkcity ny', ['New York NY', 'New York Mills NY']],
    ['newyork city, ny', ['New York NY', 'New York Mills NY']],
  ])('a last word city the list leaves out: "%s"', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });
  it('and "newyorkcity" is what "new york city" is', () => {
    expect(rows('newyorkcity')).toEqual(rows('new york city'));
    expect(rows('newyorkcity, ny')).toEqual(rows('new york city, ny'));
  });
  it.each([
    ['kansascity', ['Kansas City MO', 'Kansas City KS', 'North Kansas City MO']],
    ['cedarcity', ['Cedar City UT']],
    ['elkcity', ['Elk City OK', 'Elk City KS', 'Elk City ID']],
  ])('a last word city the list holds is read first: "%s"', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });
});

describe('Search: words run together change no list that had rows (9.2)', () => {
  it.each([
    ['la', ['Las Vegas NV', 'Laredo TX', 'Lancaster CA', 'Lakewood CO', 'Lakeland FL', 'Lafayette LA']],
    ['st', ['Stockton CA', 'St. Paul MN', 'St. Louis MO', 'St. Petersburg FL', 'Stamford CT', 'Sterling Heights MI']],
    ['sanf', ['Sanford FL', 'Sanford NC', 'Sanford ME', 'Sanford CO', 'Sanford MI', 'Sanford AL']],
    ['losa', ['Losantville IN']],
    ['delmar', ['Delmar MD', 'Delmar DE', 'Delmar IA']],
    ['newark', ['Newark NJ', 'Newark OH', 'Newark CA', 'Newark DE', 'Newark NY', 'Newark TX']],
    ['salt l', ['Salt Lake City UT', 'Salt Lick KY', 'South Salt Lake UT', 'North Salt Lake UT']],
    ['las vegas', ['Las Vegas NV', 'Las Vegas NM', 'North Las Vegas NV']],
    ['new york city', ['New York NY', 'New York Mills NY', 'New York Mills MN', 'West New York NJ']],
    ['new ark', ['Newport AR', 'Newark AR', 'New Blaine AR', 'New Edinburg AR', 'Newhope AR']],
    ['ofallon', ["O'Fallon MO", "O'Fallon IL"]],
    ['mckinney', ['McKinney TX', 'McKinney Acres TX', 'McKinney KY']],
  ])('"%s" is as it was', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });

  it.each([
    ['zz'],
    ['zzzz'],
    ['sea tac'],
    ['la vegas'],
    ['de moines'],
    ['demoines'],
    ['la jolla'],
    ['egas'],
    ['vegasnv'],
    ['lasvegasnv'],
    ['lasvegas.x'],
    ['n lasvegas'],
    ['wpalmbeach'],
    // ['new york cit'] stood here: a word Search leaves out, begun after a whole name, is read now
    // (data-search-word-begun.test.ts).
    ['new york cix'],
    ['b id'],
    ['portsaintlucie'],
    ['cityofindustry'],
    ['nyc'],
    ['slc'],
    ['lax'],
  ])('"%s" finds nothing, as it did', (typed) => {
    expect(rows(typed)).toEqual([]);
  });
});

describe('Search: words run together, on the whole list (9.2)', () => {
  const big = Array.from({ length: REAL.count }, (_, i) => i).filter((i) => (REAL.population[i] ?? 0) >= 10000 && words(REAL.name[i]!) >= 2);
  const named = (i: number): string => `${REAL.name[i]} ${REAL.state[i]}`;
  it('the list holds 1,379 places of two words or more with 10,000 people or more', () => {
    expect(big.length).toBe(1379);
  });
  it('each of them, typed with no space between its words, finds rows, and 1,328 of them find themselves', () => {
    const found = big.map((i) => searchPlaces(REAL, run(REAL.name[i]!), STATE_NAMES));
    expect(found.filter((rowsOf) => rowsOf.length === 0)).toEqual([]);
    expect(big.filter((i, at) => found[at]!.includes(i)).length).toBe(1328);
  });
  it('the other 51 are text that found rows before, and their list is the list it was: "littlerock" is Littlerock CA', () => {
    expect(rows('littlerock')).toEqual(['Littlerock CA']);
    expect(rows('pinebluff')).toEqual(['Pinebluff NC']);
    expect(rows('oakridge')).toEqual(['Oakridge OR']);
  });
  it('each of them, typed so with its state code after it, is the first row, but for five', () => {
    const missed = big.filter((i) => searchPlaces(REAL, `${run(REAL.name[i]!)} ${REAL.state[i]!.toLowerCase()}`, STATE_NAMES)[0] !== i).map(named).sort();
    // Four stand under a larger place of their state whose name begins with theirs; "springhill fl" finds Springhill FL as typed.
    expect(missed).toEqual(['Bel Air MD', 'Round Lake IL', 'South Miami FL', 'Spring Hill FL', 'Vero Beach FL']);
  });
  it('"mountpleasant mi" is Mount Pleasant of Michigan before Mount Pleasant Mills', () => {
    expect(rows('mountpleasant mi')).toEqual(['Mount Pleasant MI', 'Mount Pleasant Mills PA']);
  });
});
