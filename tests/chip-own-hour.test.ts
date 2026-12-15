// ONE PLACE, ONE TEMPERATURE FOR AN HOUR (a lab form; the lead's D1634 of Dec 14, 2026).
// SEEN on Live that night, the Map at MON 5 AM: Denver's chip read 29° from the field under it while Denver's own
// Hourly row read 25° for the same hour (lab/sources/field-and-point.md). Held here, on the replies of the recorded
// day 20261205T0639Z read as Live: a place whose own hours are held shows at a step the temperature its Hourly row
// shows for the step's hour; a city with no row keeps the field; past the row's last hour the field stands; and the
// same replies read as a made or recorded day keep the field at every step, as before.
import { beforeAll, describe, expect, it } from 'vitest';
import { screenValues, setValues, type RawSet, type SetOptions, type SetValues } from '../src/data/load';
import { diskSet, RECORDED } from './dataSet';

const INSTANT = Date.parse('2026-12-05T06:39:00Z');
const PHOENIX = { id: 'phoenix-az', name: 'Phoenix', state: 'AZ', latitude: 33.4484, longitude: -112.074, population: 1608139, tempF: 61, wind: null, cloud: null };
// The field's word at each step: far from any forecast of these places, so a chip that kept it is told at once.
const FIELD_F = 111;
const steps = (last: number): NonNullable<SetOptions['mapSteps']> => {
  const out: NonNullable<SetOptions['mapSteps']> = {};
  for (let step = 0; step <= last; step += 1) out[step] = { 'denver-co': { tempF: FIELD_F }, 'new-york-ny': { tempF: FIELD_F }, 'phoenix-az': { tempF: FIELD_F } };
  return out;
};
const options: SetOptions = { instantMs: INSTANT, currentPlace: 'denver-co', mapRead: { cities: [PHOENIX], windRegion: null, cloudRegion: null }, mapSteps: steps(30) };

let raw: RawSet;
let live: SetValues;
beforeAll(async () => {
  raw = await diskSet(RECORDED);
  live = setValues(raw, 'live', options);
});

describe('on Live a place with its own hours shows them on its chip at a step', () => {
  it.each(['denver-co', 'new-york-ny'])('%s: at steps 1, 3 and 6 the chip is the Hourly row of that hour, to the letter', (id) => {
    const place = live.places.find((one) => one.id === id)!;
    for (const step of [1, 3, 6]) {
      const row = place.values[`hour[${step + 1}].temp`];
      expect(row?.text, `${id} hour[${step + 1}]`).toMatch(/^-?\d+°$/);
      expect(live.citySteps?.[step]?.[id]?.temp?.text, `${id} step ${step}`).toBe(row!.text);
      expect(live.citySteps?.[step]?.[id]?.temp?.raw).toBe(row!.raw);
      expect(row!.raw).not.toBe(FIELD_F);
    }
  });
  it('a city with no row of its own keeps the field at every step', () => {
    for (const step of [1, 3, 6]) expect(live.citySteps?.[step]?.['phoenix-az']?.temp?.text, `step ${step}`).toBe(`${FIELD_F}°`);
  });
  it('past the last hour of the row the field stands, and no chip is left without a number', () => {
    const place = live.places.find((one) => one.id === 'denver-co')!;
    const beyond = [...Array(31).keys()].filter((step) => step > 0 && place.values[`hour[${step + 1}].temp`] === undefined);
    expect(beyond.length).toBeGreaterThan(0);
    for (const step of beyond) expect(live.citySteps?.[step]?.['denver-co']?.temp?.text, `step ${step}`).toBe(`${FIELD_F}°`);
  });
  it('NOW is not touched: the place shows its reading there', () => {
    const place = live.places.find((one) => one.id === 'denver-co')!;
    expect(live.cities['denver-co']?.temp?.text).toBe(place.values['now.temp']!.text);
  });
});

describe('a made day and a recorded day keep the field at every step', () => {
  it.each(['showcase', 'recorded'] as const)('read as %s, Denver\'s chip at a step is the field\'s, eased from NOW as before', (way) => {
    const set = setValues(raw, way, { mapRead: options.mapRead, mapSteps: steps(30) });
    const place = set.places.find((one) => one.id === 'denver-co')!;
    // From the seam's last hour on the forecast stands as it is (src/data/stepSeam.ts): the field's own word.
    expect(set.citySteps?.[6]?.['denver-co']?.temp?.text).toBe(`${FIELD_F}°`);
    expect(place.values['hour[7].temp']?.raw).not.toBe(FIELD_F);
  });
});

// ONE PLACE, ONE NUMBER IN THE SENTENCES (Dec 15, 2026). SEEN on the recorded day 20261206T0001Z: the Map's line read
// "35° in Denver." over the chip "Denver 34°": the line was the field's under Denver, the chip Denver's own reading.
// Held here with a field far from the reading (77° and 33 mph over Denver): a sentence that names a place of the set
// says what its chip says; a city that is no place of the set keeps the field.
describe('a sentence of the Map that names a place of the set says the number on its chip', () => {
  const city = (id: string, name: string, state: string, latitude: number, longitude: number, population: number, tempF: number, mph: number) => ({ id, name, state, latitude, longitude, population, tempF, wind: { mph, fromDeg: 270, gustMph: null }, cloud: 40 });
  const cities = [city('denver-co', 'Denver', 'CO', 39.7392, -104.9903, 715522, 77, 33), { ...PHOENIX, wind: { mph: 5, fromDeg: 270, gustMph: null }, cloud: 40 }, city('new-york-ny', 'New York', 'NY', 40.7128, -74.006, 8804190, 41, 9)];
  const whole = { layout: 'desktop', west: -125, south: 24, east: -66, north: 50 };
  it.each(['live', 'recorded', 'showcase'] as const)('read as %s: the temperature line names Denver with its chip\'s number, Phoenix with the field\'s', (way) => {
    const set = setValues(raw, way, { instantMs: INSTANT, currentPlace: 'denver-co', mapRead: { cities, windRegion: null, cloudRegion: null } });
    for (const view of [null, whole]) {
      const v = screenValues(set, 'denver-co', undefined, 'temperature', view, 0);
      const chip = v.get('city[denver-co].temp')!.text;
      expect(chip).toBe(set.places.find((one) => one.id === 'denver-co')!.values['now.temp']!.text);
      expect(chip).not.toBe('77°');
      expect(v.get('map.line')!.text).toBe(`61° in Phoenix. ${chip} in Denver.`);
      expect(v.get('city[phoenix-az].temp')!.text).toBe('61°');
    }
  });
  it('the wind line does not say the field\'s 33 mph over Denver beside a chip that reads less', () => {
    const set = setValues(raw, 'live', { instantMs: INSTANT, currentPlace: 'denver-co', mapRead: { cities, windRegion: null, cloudRegion: null } });
    const v = screenValues(set, 'denver-co', undefined, 'wind', whole, 0);
    const chip = v.get('city[denver-co].wind')!;
    expect(chip.raw as number).toBeLessThan(20);
    expect(v.get('map.line')?.text ?? '').not.toContain('33 mph');
    expect(v.get('map.headline')?.text ?? '').not.toContain('Front Range');
  });
});
