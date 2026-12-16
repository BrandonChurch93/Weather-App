// Thirteen cities of Massachusetts stood in the list as "Weymouth Town", "Barnstable Town", "Amherst Town": the
// gazetteer writes "Weymouth Town city", and taking off the closing "city" (kit DATA 9.1) left a name nobody says.
// MEASURED in the list, Dec 16, 2026, 2:07 AM MT: 13 rows, 426,356 people. The bake now names them plainly, as it
// names Boise ("Boise City city"). Places whose name ends in Town of itself stay as they are.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parsePlaces, placeId, searchPlaces } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const places = parsePlaces(JSON.parse(readFileSync(join(__dirname, '..', 'data/places/places.json'), 'utf8')));
const rows = (typed: string): string[] => searchPlaces(places, typed, STATE_NAMES).map((i) => `${places.name[i]} ${places.state[i]}`);
const held = new Set(places.name.map((name, i) => `${name} ${places.state[i]}`));
const THIRTEEN = ['Agawam', 'Amherst', 'Barnstable', 'Braintree', 'Bridgewater', 'Franklin', 'North Attleborough', 'Palmer', 'Randolph', 'Southbridge', 'West Springfield', 'Weymouth', 'Winthrop'];

describe('PLACES: the cities of Massachusetts the gazetteer writes "Town city"', () => {
  it('are named plainly, and not twice', () => {
    for (const name of THIRTEEN) {
      expect(held.has(`${name} MA`), name).toBe(true);
      expect(held.has(`${name} Town MA`), name).toBe(false);
      expect(places.name.filter((n, i) => n === name && places.state[i] === 'MA').length, name).toBe(1);
    }
    expect(placeId('Weymouth', 'MA')).toBe('weymouth-ma');
  });
  it('are found by their name, first of their state', () => {
    expect(rows('weymouth')[0]).toBe('Weymouth MA');
    expect(rows('amherst')[0]).toBe('Amherst MA');
    expect(rows('barnstable')[0]).toBe('Barnstable MA');
    expect(rows('franklin, ma')[0]).toBe('Franklin MA');
  });
  it('leaves the list as long as it was, and a name that ends in Town of itself as it is', () => {
    expect(places.count).toBe(32074);
    for (const name of ['Old Town ME', 'New Town ND', 'Charles Town WV', 'Mililani Town HI', 'Boys Town NE', 'Pie Town NM']) expect(held.has(name), name).toBe(true);
  });
});
