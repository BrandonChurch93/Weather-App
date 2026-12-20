// Search: a state, or a word Search leaves out, begun after a name written another way (kit/spec/DATA.md 9.2).
//
// SEEN Dec 20, 2026: "lasvegas nv", "n las vegas nv", "de kalb il" and "newyork city" each find the place, the
// name read as its words run together, its first letter written out, its two words joined, and the word after
// it left out. Typed key by key, each lost every row on the keys before the state or the word was whole: the
// screen showed Las Vegas at "lasvegas", said at "lasvegas n" that there is no city by that name, then showed
// Las Vegas again. A state begun and a left-out word begun were read only after a name as the list writes it.
//   1. text that finds no row, has no comma and ends in a state begun (one or two letters), or in a word Search
//      leaves out begun, after the whole name of a place written another way, is that place;
//   2. the ways are readings Search has, each with no letter guessed: the first letter of North, South, East
//      or West written out, two words joined or one written apart, "saint" for "Ste.", the words run together;
//   3. never the wrong-letter reading, and the words before must be the whole name;
//   4. text that found rows gives the rows it gave.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SEARCH_FIRST_LETTER_WORDS, SEARCH_JOINED_WORDS, parsePlaces, placeAt, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const found = (typed: string): number[] => searchPlaces(LIST, typed, STATE_NAMES);
const label = (i: number): string => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`;
const rows = (typed: string): string[] => found(typed).map(label);
const byPeople = (a: number, b: number): number => (LIST.population[b] ?? 0) - (LIST.population[a] ?? 0);
const ALL = Array.from({ length: LIST.count }, (_, i) => i).sort(byPeople);
/** A name as a visitor types it: no accent, small letters, a space for each mark. */
const plain = (name: string): string =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const wordsOf = (i: number): string[] => plain(placeAt(LIST, i).name).split(' ');
const code = (i: number): string => placeAt(LIST, i).state.toLowerCase();
const stateOf = (i: number): string => plain(STATE_NAMES[placeAt(LIST, i).state] ?? '');
/** The name with its words run together: "lasvegas". */
const run = (i: number): string => wordsOf(i).join('');
/** The name with its first word as its first letter: "n las vegas". */
const letter = (i: number): string => [wordsOf(i)[0]![0]!, ...wordsOf(i).slice(1)].join(' ');
const noCity = (i: number): boolean => wordsOf(i)[wordsOf(i).length - 1] !== 'city';
/** The places of two words or more, the largest first. */
const MULTI = ALL.filter((i) => wordsOf(i).length >= 2);
/** Those that begin with North, South, East or West. */
const LETTERS = MULTI.filter((i) => SEARCH_FIRST_LETTER_WORDS.includes(wordsOf(i)[0]!));
/** Those the list writes with "La", "Le", "De", "Du" or "Mc" apart, typed joined: "lamesa". */
const JOINED = MULTI.filter((i) => SEARCH_JOINED_WORDS.includes(wordsOf(i)[0]!) && wordsOf(i)[1]!.length >= 2);
/** The places the list writes with one of them joined, typed apart: "mc kinney". */
const APART = ALL.filter((i) => /^(La|Le|De|Du|Mc)[A-Z][a-z]{2,}/.test(placeAt(LIST, i).name));
const apart = (i: number): string => plain(placeAt(LIST, i).name.replace(/^(La|Le|De|Du|Mc)/, '$1 '));
/**
 * Each name typed whole, then what follows it key by key, up to the key before the last: the keys there were,
 * those that found no row, those whose rows hold the place, and the texts that hold it typed to the end.
 */
const typedAfter = (texts: [number, string, string][]): { keys: number; none: string[]; withThePlace: number; whole: number } => {
  let keys = 0;
  let withThePlace = 0;
  let whole = 0;
  const none: string[] = [];
  for (const [i, name, tail] of texts) {
    if (found(`${name} ${tail}`).includes(i)) whole += 1;
    for (let length = 1; length < tail.length; length += 1) {
      if (tail[length - 1] === ' ') continue;
      const typed = `${name} ${tail.slice(0, length)}`;
      keys += 1;
      const got = found(typed);
      if (got.length === 0) none.push(typed);
      else if (got.includes(i)) withThePlace += 1;
    }
  }
  return { keys, none, withThePlace, whole };
};

describe('Search: a state or a left-out word begun after a name written another way (9.2)', () => {
  it.each([
    ['lasvegas n', ['Las Vegas NV', 'Las Vegas NM']],
    ['lasvegas ne', ['Las Vegas NV', 'Las Vegas NM']],
    ['elpaso t', ['El Paso TX']],
    ['elpaso te', ['El Paso TX']],
    ['elpaso i', ['El Paso IL']],
    ['ftworth t', ['Fort Worth TX']],
    ['fortworth t', ['Fort Worth TX']],
    ['stlouis m', ['St. Louis MO', 'St. Louis MI']],
    ['saintlouis m', ['St. Louis MO', 'St. Louis MI']],
    ['stpaul mi', ['St. Paul MN', 'St. Paul MO']],
    ['kansascity k', ['Kansas City KS']],
    ['kansascity m', ['Kansas City MO']],
    ['kansascity mi', ['Kansas City MO']],
    ['cherryhill n', ['Cherry Hill NJ']],
    ['newyork n', ['New York NY']],
    ['sanfrancisco c', ['San Francisco CA']],
    ['saltlakecity u', ['Salt Lake City UT']],
    ['saltlake city u', ['Salt Lake City UT']],
    ['salt lakecity u', ['Salt Lake City UT']],
    ['oklahomacity o', ['Oklahoma City OK']],
    ['winstonsalem n', ['Winston-Salem NC']],
    ['wilkesbarre p', ['Wilkes-Barre PA']],
    ['coeurdalene i', ['Coeur d\'Alene ID']],
    ['leessummit m', ['Lee\'s Summit MO']],
    ['ftlauderdale f', ['Fort Lauderdale FL']],
    ['mtvernon n', ['Mount Vernon NY']],
    ['mountvernon n', ['Mount Vernon NY']],
    ['westvalleycity u', ['West Valley City UT']],
    ['eaststlouis i', ['East St. Louis IL']],
    ['n las vegas n', ['North Las Vegas NV']],
    ['n las vegas ne', ['North Las Vegas NV']],
    ['e lansing m', ['East Lansing MI']],
    ['s bend i', ['South Bend IN']],
    ['n charleston s', ['North Charleston SC']],
    ['n little rock a', ['North Little Rock AR']],
    ['w palm beach f', ['West Palm Beach FL']],
    ['w valley city u', ['West Valley City UT']],
    ['e st louis i', ['East St. Louis IL']],
    ['e saint louis i', ['East St. Louis IL']],
    ['s lake tahoe c', ['South Lake Tahoe CA']],
    ['de kalb i', ['DeKalb IL']],
    ['de land f', ['DeLand FL']],
    ['du bois p', ['DuBois PA']],
    ['dubois n', ['Du Bois NE']],
    ['la grange g', ['LaGrange GA']],
    ['desoto k', ['De Soto KS']],
    ['desoto m', ['De Soto MO', 'De Soto MS']],
    ['mc kinney t', ['McKinney TX']],
    ['laporte i', ['La Porte IN']],
    ['leroy n', ['Le Roy NY']],
    ['le roy k', ['LeRoy KS']],
    ['saint marie i', ['Ste. Marie IL']],
    ['st marie i', ['Ste. Marie IL']],
    ['sault st marie m', ['Sault Ste. Marie MI']],
    ['newyorkcity n', ['New York NY']],
    ['newyorkcity ne', ['New York NY']],
    ['newyork city n', ['New York NY']],
    ['n las vegas city n', ['North Las Vegas NV']],
    ['n las vegas city ne', ['North Las Vegas NV']],
    ['newyork c', ['New York NY']],
    ['newyork ci', ['New York NY']],
    ['newyork cit', ['New York NY']],
    ['lasvegas c', ['Las Vegas NV', 'Las Vegas NM']],
    ['lasvegas ci', ['Las Vegas NV', 'Las Vegas NM']],
    ['lasvegas t', ['Las Vegas NV', 'Las Vegas NM']],
    ['lasvegas to', ['Las Vegas NV', 'Las Vegas NM']],
    ['sanjose c', ['San Jose CA']],
    ['sanjose ci', ['San Jose CA', 'San Jos\u00e9 PR', 'San Jose NM', 'San Jose AZ', 'San Jose IL']],
    ['losangeles c', ['Los Angeles CA']],
    ['losangeles ci', ['Los Angeles CA', 'Los Angeles TX']],
    ['stlouis c', ['St. Louis MO', 'St. Louis MI', 'St. Louis OK']],
    ['n las vegas c', ['North Las Vegas NV']],
    ['n las vegas ci', ['North Las Vegas NV']],
    ['n las vegas to', ['North Las Vegas NV']],
    ['e brunswick t', ['East Brunswick NJ']],
    ['e brunswick tw', ['East Brunswick NJ']],
    ['n hempstead t', ['North Hempstead NY']],
    ['n hempstead to', ['North Hempstead NY']],
  ])('"%s" gives %j', (typed, wanted) => {
    expect(rows(typed)).toEqual(wanted);
  });
  it('"lasvegas nv", "n las vegas nv" and "newyork city ny" keep the place while the state or the word is typed', () => {
    for (const typed of ['lasvegas', 'lasvegas n', 'lasvegas nv']) expect(rows(typed)[0], typed).toBe('Las Vegas NV');
    for (const typed of ['n las vegas n', 'n las vegas ne']) expect(rows(typed), typed).toEqual(['North Las Vegas NV']);
    for (const typed of ['newyork c', 'newyork ci', 'newyork cit', 'newyork city n']) expect(rows(typed), typed).toEqual(['New York NY']);
  });
  it('the 150 largest names of two words or more, typed with no space, then the state code', () => {
    const texts: [number, string, string][] = MULTI.slice(0, 150).map((i) => [i, run(i), code(i)]);
    const { keys, none, withThePlace, whole } = typedAfter(texts);
    // MEASURED Dec 20, 2026: 144 of the 150 keys found no row on commit 71 ("newyork n", "losangeles c").
    // Five of the 150 show another place at that key, as they did (a larger name begins so: "sandiego c" is San
    // Diego Country Estates), and "springhill fl" is Springhill FL, another place.
    expect(texts.length).toBe(150);
    expect(keys).toBe(150);
    expect(none).toEqual([]);
    expect(withThePlace).toBe(145);
    expect(whole).toBe(149);
  });
  it('the 80 largest of them, typed with no space, then the name of the state', () => {
    const texts: [number, string, string][] = MULTI.slice(0, 80).map((i) => [i, run(i), stateOf(i)]);
    const { keys, none, withThePlace, whole } = typedAfter(texts);
    // MEASURED Dec 20, 2026: 115 of the 552 keys found no row on commit 71, in 79 of the 80 names. Three keys show another place, as
    // they did ("newyork ne", "sandiego c", "stlouis mi").
    expect(texts.length).toBe(80);
    expect(keys).toBe(552);
    expect(none).toEqual([]);
    expect(withThePlace).toBe(549);
    expect(whole).toBe(80);
  });
  it('the 120 largest names that begin with North, South, East or West, typed with the letter, then the state code', () => {
    const texts: [number, string, string][] = LETTERS.slice(0, 120).map((i) => [i, letter(i), code(i)]);
    const { keys, none, withThePlace, whole } = typedAfter(texts);
    // MEASURED Dec 20, 2026: each of the 120 keys found no row on commit 71 ("n las vegas n").
    expect(texts.length).toBe(120);
    expect(keys).toBe(120);
    expect(none).toEqual([]);
    expect(withThePlace).toBe(120);
    expect(whole).toBe(120);
  });
  it('the 60 largest of them, typed with the letter, then the name of the state', () => {
    const texts: [number, string, string][] = LETTERS.slice(0, 60).map((i) => [i, letter(i), stateOf(i)]);
    const { keys, none, withThePlace, whole } = typedAfter(texts);
    // MEASURED Dec 20, 2026: 89 of the 436 keys found no row on commit 71, in each of the 60 names.
    expect(texts.length).toBe(60);
    expect(keys).toBe(436);
    expect(none).toEqual([]);
    expect(withThePlace).toBe(436);
    expect(whole).toBe(60);
  });
  it('the 60 largest names the list writes apart ("La Mesa"), typed joined, then the state code', () => {
    const texts: [number, string, string][] = JOINED.slice(0, 60).map((i) => [i, [wordsOf(i)[0]! + wordsOf(i)[1]!, ...wordsOf(i).slice(2)].join(' '), code(i)]);
    const { keys, none, withThePlace, whole } = typedAfter(texts);
    // MEASURED Dec 20, 2026: 50 of the 60 keys found no row on commit 71 ("lahabra c"). The other 10 show another place, as they
    // did ("lamesa c" is Lamesa TX, which the list writes joined).
    expect(texts.length).toBe(60);
    expect(keys).toBe(60);
    expect(none).toEqual([]);
    expect(withThePlace).toBe(50);
    expect(whole).toBe(60);
  });
  it('the 60 largest names the list writes joined ("McKinney"), typed apart, then the state code', () => {
    const texts: [number, string, string][] = APART.slice(0, 60).map((i) => [i, apart(i), code(i)]);
    const { keys, none, withThePlace, whole } = typedAfter(texts);
    // MEASURED Dec 20, 2026: 56 of the 60 keys found no row on commit 71 ("mc kinney t"). The other 4 show another place, as they
    // did ("de soto t" is De Soto WI, which the list writes apart).
    expect(texts.length).toBe(60);
    expect(keys).toBe(60);
    expect(none).toEqual([]);
    expect(withThePlace).toBe(56);
    expect(whole).toBe(60);
  });
  it('the 60 largest names of two words or more that do not end in "city", typed with no space, then "city"', () => {
    const texts: [number, string, string][] = MULTI.filter(noCity).slice(0, 60).map((i) => [i, run(i), 'city']);
    const { keys, none, withThePlace, whole } = typedAfter(texts);
    // MEASURED Dec 20, 2026: 174 of the 180 keys found no row on commit 71 ("newyork c", "newyork ci", "newyork cit"). Six keys show
    // another place, as they did, and "littlerock city" is Littlerock CA.
    expect(texts.length).toBe(60);
    expect(keys).toBe(180);
    expect(none).toEqual([]);
    expect(withThePlace).toBe(174);
    expect(whole).toBe(59);
  });
  it('the 60 largest names that begin with North, South, East or West and do not end in "city", typed with the letter, then "city"', () => {
    const texts: [number, string, string][] = LETTERS.filter(noCity).slice(0, 60).map((i) => [i, letter(i), 'city']);
    const { keys, none, withThePlace, whole } = typedAfter(texts);
    // MEASURED Dec 20, 2026: each of the 180 keys found no row on commit 71 ("n las vegas c").
    expect(texts.length).toBe(60);
    expect(keys).toBe(180);
    expect(none).toEqual([]);
    expect(withThePlace).toBe(180);
    expect(whole).toBe(60);
  });
  it('never the wrong-letter reading: a slip and a state half typed are two guesses', () => {
    for (const typed of ['lasvegs n', 'bostom m', 'boisr i', 'portlanx o']) expect(rows(typed), typed).toEqual([]);
  });
  it('the words before are the whole name, and the letters begin a state the place is in or a left-out word', () => {
    for (const typed of ['lasvegas x', 'lasvegas 8', 'newyorkcity x', 'n las vegas x', 'e lansing x', 'n york n', 'n y n', 'sea t', 'b id', 'w valley u', 'westvalley u', 'new yorkcity n', 'hello city n', 'hellocity n', 'hello t', 'hello c', 'lemon t', 'n hello t', 'what is the weather t', 'mc k'])
      expect(rows(typed), typed).toEqual([]);
  });
  it('capitals, spaces and a mark between read the same', () => {
    for (const typed of ['LasVegas N', 'lasvegas  n', 'lasvegas n ', 'lasvegas.n']) expect(rows(typed), typed).toEqual(['Las Vegas NV', 'Las Vegas NM']);
    expect(rows('N Las Vegas N')).toEqual(['North Las Vegas NV']);
    expect(rows('w. palm beach f')).toEqual(['West Palm Beach FL']);
  });
  it('text that found rows gives the rows it gave', () => {
    expect(rows('lasvegas')).toEqual(['Las Vegas NV', 'Las Vegas NM', 'North Las Vegas NV']);
    expect(rows('lasvegas nv')).toEqual(['Las Vegas NV', 'North Las Vegas NV']);
    expect(rows('lasvegas nev')).toEqual(['Las Vegas NV', 'North Las Vegas NV']);
    expect(rows('lasvegas nm')).toEqual(['Las Vegas NM']);
    expect(rows('lasvegas new')).toEqual(['Las Vegas NM']);
    expect(rows('lasvegas, n')).toEqual(['Las Vegas NV', 'Las Vegas NM', 'North Las Vegas NV']);
    expect(rows('las-vegas n')).toEqual(['Las Vegas NV', 'Las Vegas NM']);
    expect(rows('las vegas n')).toEqual(['Las Vegas NV', 'Las Vegas NM']);
    expect(rows('las v')).toEqual(['Las Vegas NV', 'Las Vegas NM', 'North Las Vegas NV']);
    expect(rows('la s')).toEqual(['La Selva Beach CA', 'La Salle CO', 'La Sal UT', 'La Salle MN']);
    expect(rows('elpaso tex')).toEqual(['El Paso TX']);
    expect(rows('newyork ne')).toEqual(['Newport News VA']);
    expect(rows('sanfrancisco ca')).toEqual(['San Francisco CA', 'South San Francisco CA']);
    expect(rows('sanjose ca')).toEqual(['San Jose CA', 'South San Jose Hills CA']);
    expect(rows('losangeles ca')).toEqual(['Los Angeles CA', 'East Los Angeles CA', 'Lake Los Angeles CA']);
    expect(rows('e lansing mi')).toEqual(['East Lansing MI']);
    expect(rows('n las vegas town')).toEqual(['North Las Vegas NV']);
    expect(rows('de kalb t')).toEqual(['De Kalb TX']);
    expect(rows('dekalb i')).toEqual(['DeKalb IL']);
    expect(rows('dekalb t')).toEqual(['DeKalb IL']);
    expect(rows('lagrange i')).toEqual(['Lagrange IN']);
    expect(rows('desoto t')).toEqual(['DeSoto TX']);
    expect(rows('de soto t')).toEqual(['De Soto WI']);
    expect(rows('la porte i')).toEqual(['La Porte IN']);
    expect(rows('mc ki')).toEqual(['McKinney TX', 'McKinleyville CA', 'McKinley Heights OH', 'McKinney Acres TX', 'McKittrick CA', 'McKinley MN']);
    expect(rows('ofallon m')).toEqual(['O\'Fallon MO']);
    expect(rows('o fallon m')).toEqual(['O\'Fallon MO']);
    expect(rows('lees summit m')).toEqual(['Lee\'s Summit MO']);
    expect(rows('st marie il')).toEqual(['Ste. Marie IL']);
    expect(rows('saint marie il')).toEqual(['Ste. Marie IL']);
    expect(rows('ft worth t')).toEqual(['Fort Worth TX']);
    expect(rows('fort worth t')).toEqual(['Fort Worth TX']);
    expect(rows('boise i')).toEqual(['Boise ID']);
    expect(rows('new york cit')).toEqual(['New York NY']);
  });
});
