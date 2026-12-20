// Search: La Grange and LaGrange are one spelling (9.2).
//
// READ in the list (data/places/places.json): it writes LaGrange GA and La Grange IL, DeSoto TX and De Soto MO,
// DeKalb IL and De Kalb TX, DuBois PA and Du Bois NE, LeRoy KS and Le Roy NY, McKinney TX. A visitor cannot know
// which town is written which way.
// MEASURED before this file, on the real list: "la grange ga", "lagrange il", "de soto tx", "desoto ks",
// "de kalb il", "lacrosse wi", "laporte tx", "mc kinney", "depere", "lemars" and "lavergne" all gave no row.
// Held here:
//   1. the words la, le, de, du and mc are read joined to the next word and apart from it alike;
//   2. the rows as typed come first, as they did, and the rows of the other spelling take the room that is left;
//   3. where nothing is found as typed, with a state or with none, the other spelling is all there is;
//   4. a joined word written apart is a whole word where it is the last ("lamar" is not La Marque), and a word is
//      joined to the one before it from two letters ("la s" is not Las Vegas);
//   5. everything else is as it was.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as placesModule from '../src/data/places';
import { SEARCH_ROWS, parsePlaces, placeAt, searchPlaces } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REAL = parsePlaces(JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown);
const rows = (typed: string): string[] => searchPlaces(REAL, typed, STATE_NAMES).map((i) => `${placeAt(REAL, i).name} ${placeAt(REAL, i).state}`);
const constants = placesModule as unknown as Record<string, unknown>;

describe('Search: the words the list joins in one town and parts in another (9.2)', () => {
  it('are la, le, de, du and mc', () => {
    expect(constants['SEARCH_JOINED_WORDS']).toEqual(['la', 'le', 'de', 'du', 'mc']);
  });
  it('are joined to a next word of 2 letters or more, and parted from 3 letters or more', () => {
    expect(constants['SEARCH_JOINED_FROM_LETTERS']).toBe(2);
    expect(constants['SEARCH_APART_FROM_LETTERS']).toBe(3);
  });
});

describe('Search: a name typed in the spelling the list does not use, with its state (9.2)', () => {
  it.each([
    ['la grange ga', ['LaGrange GA']],
    ['lagrange il', ['La Grange IL', 'La Grange Park IL']],
    ['de soto tx', ['DeSoto TX']],
    ['desoto ks', ['De Soto KS']],
    ['desoto mo', ['De Soto MO']],
    ['de kalb il', ['DeKalb IL']],
    ['lacrosse wi', ['La Crosse WI']],
    ['laporte tx', ['La Porte TX']],
    ['mc kinney tx', ['McKinney TX', 'McKinney Acres TX']],
    ['de land fl', ['DeLand FL', 'DeLand Southwest FL', 'West DeLand FL', 'North DeLand FL']],
    ['du bois pa', ['DuBois PA', 'Duboistown PA']],
    ['la grange georgia', ['LaGrange GA']],
    ['lagrange illinois', ['La Grange IL', 'La Grange Park IL']],
  ])('"%s" finds it', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });

  it.each([
    ['la grange, ga', ['LaGrange GA']],
    ['lagrange, il', ['La Grange IL', 'La Grange Park IL']],
    ['laporte, in', ['La Porte IN']],
    ['lagrange, illinois', ['La Grange IL', 'La Grange Park IL']],
    ['la grange, geo', ['LaGrange GA']],
  ])('after a comma too: "%s"', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });

  it('every place of 10,000 people or more whose name holds such a word is first, typed the other way with its state code', () => {
    const missed: string[] = [];
    let asked = 0;
    for (let i = 0; i < REAL.count; i += 1) {
      const place = placeAt(REAL, i);
      if ((place.population ?? 0) < 10000) continue;
      const apart = /^(La|Le|De|Du|Mc) ([A-Za-z].*)$/.exec(place.name);
      const joinedName = /^(La|Le|De|Du|Mc)([A-Z].*)$/.exec(place.name);
      const other = apart !== null ? `${apart[1]}${apart[2]}` : joinedName !== null ? `${joinedName[1]} ${joinedName[2]}` : null;
      if (other === null) continue;
      asked += 1;
      const typed = `${other} ${place.state}`.toLowerCase();
      const first = rows(typed)[0];
      if (first !== `${place.name} ${place.state}`) missed.push(`${typed} gave ${String(first)}`);
    }
    expect(asked).toBeGreaterThanOrEqual(40);
    expect(missed).toEqual([]);
  });
});

describe('Search: a name typed in the other spelling, with no state (9.2)', () => {
  it.each([
    ['lavergne', ['La Vergne TN']],
    ['depere', ['De Pere WI']],
    ['lemars', ['Le Mars IA']],
    ['lapuente', ['La Puente CA']],
    ['lavista', ['La Vista NE']],
    ['mc kinney', ['McKinney TX', 'McKinney Acres TX', 'McKinney KY']],
    ['port la belle', ['Port LaBelle FL']],
  ])('"%s" found nothing as typed and finds the other spelling', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });

  it.each([
    ['de kalb', ['De Kalb TX', 'De Kalb MS', 'De Kalb MO', 'DeKalb IL', 'DeKalb Junction NY']],
    ['dekalb', ['DeKalb IL', 'DeKalb Junction NY', 'De Kalb TX', 'De Kalb MS', 'De Kalb MO']],
    ['lacrosse', ['LaCrosse WA', 'La Crosse WI', 'La Crosse KS', 'La Crosse VA', 'La Crosse IN', 'La Crosse FL']],
    ['la crosse', ['La Crosse WI', 'La Crosse KS', 'La Crosse VA', 'La Crosse IN', 'La Crosse FL', 'LaCrosse WA']],
    ['la porte', ['La Porte TX', 'La Porte IN', 'La Porte City IA', 'La Porte CA', 'Laporte CO', 'Laporte PA']],
    ['la salle', ['La Salle CO', 'La Salle MN', 'LaSalle IL']],
    ['la mesa', ['La Mesa CA', 'La Mesa NM', 'Lamesa TX']],
    ['lamesa', ['Lamesa TX', 'La Mesa CA', 'La Mesa NM']],
    ['lagrange', ['LaGrange GA', 'LaGrange OH', 'Lagrange IN', 'LaGrange WY', 'LaGrange AR', 'La Grange IL']],
    ['desoto', ['DeSoto TX', 'Desoto Lakes FL', 'Desoto Acres FL', 'De Soto KS', 'De Soto MO', 'De Soto IL']],
    ['leroy', ['Leroy AL', 'LeRoy KS', 'Leroy TX', 'Leroy IN', 'Le Roy NY', 'Le Roy IL']],
    ['le roy', ['Le Roy NY', 'Le Roy IL', 'Le Roy MN', 'Le Roy MI', 'Le Roy IA', 'Leroy AL']],
  ])('"%s" keeps its rows as typed first and adds the other spelling after them', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });

  it.each([
    ['la grange', ['La Grange IL', 'La Grange Park IL', 'La Grange KY', 'La Grange TX', 'La Grange NC', 'La Grange MO']],
    ['de soto', ['De Soto KS', 'De Soto MO', 'De Soto IL', 'De Soto IA', 'De Soto WI', 'De Soto GA']],
  ])('"%s" already fills the rows as typed, and they stay', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
    expect(expected).toHaveLength(SEARCH_ROWS);
  });
});

describe('Search: what the other spelling does not reach (9.2)', () => {
  it('"lamar" is the Lamars: La Marque is not a row', () => {
    const found = rows('lamar');
    expect(found).toHaveLength(SEARCH_ROWS);
    for (const row of found) expect(row.startsWith('Lamar ')).toBe(true);
  });
  it('"la s" is not Las Vegas: one letter is not joined', () => {
    expect(rows('la s')).toEqual(['La Selva Beach CA', 'La Salle CO', 'La Sal UT', 'La Salle MN']);
  });
  it('"de mo" is still the De names of Missouri', () => {
    expect(rows('de mo')).toEqual(['Des Peres MO', 'Dexter MO', 'De Soto MO', 'Desloge MO', 'Dellwood MO', 'Dearborn MO']);
  });
  it.each([
    ['la', ['Las Vegas NV', 'Laredo TX', 'Lancaster CA', 'Lakewood CO', 'Lakeland FL', 'Lafayette LA']],
    ['de', ['Denver CO', 'Detroit MI', 'Des Moines IA', 'Denton TX', 'Dearborn MI', 'Deltona FL']],
    ['mc', ['McKinney TX', 'McAllen TX', 'McLean VA', 'McMinnville OR', 'McDonough GA', 'McHenry IL']],
    ['lake', ['Lakewood CO', 'Lakeland FL', 'Lake Forest CA', 'Lake Charles LA', 'Lakewood CA', 'Lakeville MN']],
    ['mckinney', ['McKinney TX', 'McKinney Acres TX', 'McKinney KY']],
    ['las vegas', ['Las Vegas NV', 'Las Vegas NM', 'North Las Vegas NV']],
    ['denver', ['Denver CO', 'Denver City TX', 'Denver PA', 'Denver NC', 'Denver IA', 'Denver IN']],
    ['greeley co', ['Greeley CO', 'Greeley County KS']],
    ['new me', ['New Meadows ID', 'New Melle MO']],
    ['la crosse wi', ['La Crosse WI']],
    ['la porte in', ['La Porte IN']],
  ])('"%s" is as it was', (typed, expected) => {
    expect(rows(typed)).toEqual(expected);
  });
  it.each(['la vegas', 'de moines', 'sea tac', 'la jolla', 'zz'])('"%s" still finds nothing', (typed) => {
    expect(rows(typed)).toEqual([]);
  });
});
