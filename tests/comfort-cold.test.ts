// COMFORT IN COLD AIR (the lead's D1680 of Dec 14, 2026). SEEN that morning on Live: Anchorage read 93 percent with
// COMFORT "Dry", its dew point 23°. The steps of row 64 go by the dew point, and cold air's dew point is always low,
// so every cold place read Dry, fog or not. Held here: under a shown dew point of 30 the word comes from the shown
// humidity (70 and over Damp, under 30 Dry, between them Comfortable); at 30 and over every old step stands, whatever
// the humidity; with no humidity read the old steps stand alone; the made day keeps its word and the cold kinds change.
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { setValues } from '../src/data/load';
import * as u from '../src/data/units';
import { copy } from '../src/ui/copy';
import { diskSet, SHOWCASE } from './dataSet';

const KINDS = join(__dirname, '..', 'data', 'showcase', 'kinds');

describe('the comfort word in cold air', () => {
  it('under a dew point of 30 the three bands go by the humidity as shown', () => {
    const bands: [number, number, string][] = [
      [23, 93, 'Damp'], [23, 70, 'Damp'], [23, 69.5, 'Damp'], [23, 69.4, 'Comfortable'], [23, 50, 'Comfortable'], [23, 30, 'Comfortable'], [23, 29.5, 'Comfortable'],
      [23, 29.4, 'Dry'], [23, 11, 'Dry'], [23, 0, 'Dry'], [-40, 100, 'Damp'], [29, 95, 'Damp'], [29.4, 95, 'Damp'], [-4, 57, 'Comfortable'],
    ];
    for (const [dew, humidity, word] of bands) expect(u.comfortWord(dew, humidity), `dew ${dew}, ${humidity} percent`).toBe(word);
  });
  it('at a dew point of 30 and over every old step stands, at any humidity', () => {
    const steps: [number, string][] = [[29.5, 'Comfortable'], [30, 'Comfortable'], [54, 'Comfortable'], [55, 'Humid'], [64, 'Humid'], [65, 'Muggy'], [69, 'Muggy'], [70, 'Oppressive'], [80, 'Oppressive']];
    for (const [dew, word] of steps) for (const humidity of [0, 10, 29, 30, 50, 69, 70, 93, 100]) expect(u.comfortWord(dew, humidity), `dew ${dew}, ${humidity} percent`).toBe(word);
  });
  it('with no humidity read, or one that is no percent, the old steps stand alone', () => {
    for (const none of [undefined, null, Number.NaN, -1, 101]) {
      expect(u.comfortWord(23, none), String(none)).toBe('Dry');
      expect(u.comfortWord(29, none), String(none)).toBe('Dry');
      expect(u.comfortWord(30, none), String(none)).toBe('Comfortable');
    }
  });
  it('the new word is copy\'s, short enough for the seat the longest word holds', () => {
    expect(copy.comfort.damp).toBe('Damp');
    expect(copy.comfort.damp.length).toBeLessThan(copy.comfort.comfortable.length);
    expect(copy.comfort.damp).not.toMatch(/[—!]/);
  });
});

describe('the sets', () => {
  it('the made day keeps its word: no place of it has a dew point under 30', async () => {
    const day = setValues(await diskSet(SHOWCASE), 'showcase');
    for (const place of day.places) {
      const dew = place.values['hum.dew']?.raw;
      if (typeof dew !== 'number') continue;
      expect(u.roundTemp(dew), place.id).toBeGreaterThanOrEqual(u.COMFORT_COLD_DEW_F);
      expect(place.values['hum.comfort']?.text, place.id).toBe(u.comfortWord(dew));
    }
    expect(day.places.find((p) => p.id === 'denver-co')!.values['hum.comfort']?.text).toBe('Comfortable');
  });
  it.each([['blizzard', 'Damp'], ['ice', 'Damp'], ['northern_lights', 'Damp'], ['snow', 'Damp'], ['cold', 'Comfortable'], ['dust', 'Dry'], ['fog', null]] as const)('the kind %s reads %s', async (kind, word) => {
    const set = setValues(await diskSet(join(KINDS, kind)), 'showcase');
    const place = set.places.find((p) => p.values['hum.comfort'] !== undefined)!;
    const dew = place.values['hum.dew']!.raw as number;
    const humidity = place.values['hum.value']!.raw as number;
    expect(place.values['hum.comfort']!.text).toBe(u.comfortWord(dew, humidity));
    if (word !== null) expect(place.values['hum.comfort']!.text, `dew ${dew}, ${humidity} percent`).toBe(word);
    else expect(u.roundTemp(dew)).toBeGreaterThanOrEqual(u.COMFORT_COLD_DEW_F);
  });
});
