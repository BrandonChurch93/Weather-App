// The chip of a place that is held for the view and not saved (opened from Search, or by its address) shows the
// place's own values at NOW, as a saved place's chip does (kit/spec/DATA.md, D8: "the same place must not show two
// temperatures"; kit/spec/SCREENS.md R24: the place in view has the first chip).
// SEEN on a Live page, Dec 13, 2026, 7:18 PM MT, /map?mode=live&place=boise-id at 960x540: the chip read "Boise" with
// no number, beside "Denver 25°"; Miami, a city of 250,000 people or more, read "Miami 77°" the same minute. The made
// day gave the same: SeaTac in view read "SeaTac" alone, while its Now screen read 62°.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { screenValues, setValues, type RawSet, type SetValues } from '../src/data/load';
import { mapFieldUnder, viewCities, type CityRead, type HeadlineCity, type MapContext } from '../src/data/mapWords';
import { createSource } from '../src/data/source';
import { diskSet, fromDisk, SHOWCASE } from './dataSet';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const INSTANT = Date.parse(config.showcase.moment);

const HELD = ['seatac-wa', 'seaside-ca', 'seal-beach-ca', 'searcy-ar', 'seagoville-tx'] as const;
let set: SetValues;
let rawMade: RawSet;
beforeAll(async () => { rawMade = await diskSet(SHOWCASE); set = setValues(rawMade, 'showcase'); });

describe('the chip of a place held for the view, not saved (D8, R24)', () => {
  it.each(HELD)('%s in view: its chip is first and shows the temperature and the wind its Now screen shows', (id) => {
    const own = set.places.find((place) => place.id === id)!;
    const chips = screenValues(set, id, undefined, 'temperature', null);
    expect(chips.ids('city')[0]).toBe(id);
    expect(own.values['now.temp']?.text).toMatch(/^-?\d+°$/);
    expect(chips.get(`city[${id}].temp`)?.text).toBe(own.values['now.temp']!.text);
    expect(chips.get(`city[${id}].wind`)?.text).toBe(own.values['wind.speed']!.text);
  });
  it('the saved places read as before, and with Denver in view no place held for Search has a chip', () => {
    const chips = screenValues(set, 'denver-co', undefined, 'temperature', null);
    expect(chips.get('city[denver-co].temp')?.text).toBe('64°');
    expect(chips.get('city[new-york-ny].temp')?.text).toBe('75°');
    for (const id of HELD) expect(chips.ids('city')).not.toContain(id);
  });
  it('the places read under the fields for a chip alone: the ones not saved that the list does not hold yet', () => {
    const places = [
      { id: 'denver-co', name: 'Denver', state: 'CO', latitude: 39.74, longitude: -104.99, saved: true },
      { id: 'boise-id', name: 'Boise', state: 'ID', latitude: 43.62, longitude: -116.2, saved: false },
      { id: 'miami-fl', name: 'Miami', state: 'FL', latitude: 25.76, longitude: -80.19, saved: false },
      { id: 'here', name: null, state: null, latitude: 40, longitude: -100, saved: false },
    ];
    const among: HeadlineCity[] = [{ id: 'miami-fl', name: 'Miami', state: 'FL', latitude: 25.76, longitude: -80.19, population: 442241 }];
    expect(viewCities(places, among)).toEqual([{ id: 'boise-id', name: 'Boise', state: 'ID', latitude: 43.62, longitude: -116.2, population: 0 }]);
  });
});

describe.skipIf(!existsSync(join(ROOT, 'data/showcase/day/fields/now/2026061902/cloud.png')))('through the source, on the made day\'s fields', () => {
  const bytes = async (file: string): Promise<Uint8Array | null> => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
  const open = async (query: string) => {
    const address = parseAddress(`/map?mode=capture&${query}`, config);
    const source = createSource(config, address, { shipped: (file) => fromDisk(join(ROOT, file)), shippedBytes: bytes });
    await source.load(address);
    return source.values(address, INSTANT);
  };
  it('SeaTac in view: its point gives no share of cloud, so the chip takes the field under it; the hours after NOW take the field too', async () => {
    const now = await open('layer=cloud&place=seatac-wa');
    expect(now.ids('city')[0]).toBe('seatac-wa');
    expect(now.get('city[seatac-wa].cloud')?.text).toMatch(/^\d+%$/);
    expect(now.get('city[seatac-wa].temp')?.text).toBe('62°');
    const later = await open('layer=temperature&place=seatac-wa&step=3');
    expect(later.get('city[seatac-wa].temp')?.text).toMatch(/^-?\d+°$/);
  });
  it('the Map\'s sentences are the same with a place held for the view in view as with Denver', async () => {
    for (const layer of ['temperature', 'wind', 'cloud']) {
      const [denver, seatac] = [await open(`layer=${layer}`), await open(`layer=${layer}&place=seatac-wa`)];
      expect([seatac.get('map.headline')?.text, seatac.get('map.line')?.text]).toEqual([denver.get('map.headline')?.text, denver.get('map.line')?.text]);
    }
  });
});

// THE WIND'S LINE COUNTS THE PLACE IN VIEW (Dec 15, 2026). SEEN on a Live page at 11:57 AM MT, /map?mode=live&layer=wind
// &place=cheyenne-wy: the chip read "Cheyenne 29 mph Gusts 38" and the line "Wind across the Rockies. 16 mph in
// Jacksonville.": a place held for the view was no city of the sentences, so the line named a lesser wind far away.
describe('the wind\'s line and a place held for the view', () => {
  const read = (id: string, name: string, state: string, latitude: number, longitude: number, population: number, mph: number): CityRead => ({ id, name, state, latitude, longitude, population, tempF: 40, wind: { mph, fromDeg: 270, gustMph: null }, cloud: 10 });
  const DENVER = read('denver-co', 'Denver', 'CO', 39.74, -104.99, 715522, 9);
  const JACKSONVILLE = read('jacksonville-fl', 'Jacksonville', 'FL', 30.33, -81.66, 949611, 16);
  const CHEYENNE = read('cheyenne-wy', 'Cheyenne', 'WY', 41.14, -104.82, 0, 29);
  const context = (own: CityRead | null): MapContext => ({ current: null, storm: null, underWarning: new Set(), shown: { id: 'cheyenne-wy', latitude: 41.14, longitude: -104.82, ...(own ? { own } : {}) } });
  const whole = { cities: [DENVER, JACKSONVILLE], windRegion: 'Rockies', cloudRegion: null };
  it('without the place\'s reading the line names the windiest headline city, as before', () => {
    const under = mapFieldUnder(whole, context(null), { layout: 'desktop' });
    expect(under.words.wind?.['map.line']?.text).toBe('16 mph in Jacksonville.');
    expect(under.named.wind).toEqual(['jacksonville-fl']);
  });
  it('with it, at 20 mph or more: Desktop says the way and the speed in the place, iPhone the speed', () => {
    const desktop = mapFieldUnder(whole, context(CHEYENNE), { layout: 'desktop' });
    expect(desktop.words.wind?.['map.line']?.text).toBe('West at 29 mph in Cheyenne.');
    expect(desktop.named.wind).toEqual(['cheyenne-wy']);
    const phone = mapFieldUnder(whole, context(CHEYENNE), { layout: 'iphone' });
    expect(phone.words.wind?.['map.line']?.text).toBe('29 mph in Cheyenne.');
    expect(phone.words.wind?.['map.headline']?.text).toBe(desktop.words.wind?.['map.headline']?.text);
  });
  it('a place with less wind than the windiest headline city is not named, and one out of view is not', () => {
    const calm = mapFieldUnder(whole, context({ ...CHEYENNE, wind: { mph: 12, fromDeg: 270, gustMph: null } }), { layout: 'desktop' });
    expect(calm.words.wind?.['map.line']?.text).toBe('16 mph in Jacksonville.');
    const east = mapFieldUnder(whole, context(CHEYENNE), { layout: 'desktop', west: -95, south: 24, east: -66, north: 50 });
    expect(east.words.wind?.['map.line']?.text ?? '').not.toContain('Cheyenne');
  });
  it('through the set: the made day read with Seagoville in view names it only where its own wind is the most', () => {
    const cities = [{ ...DENVER, wind: { mph: 4, fromDeg: 270, gustMph: null } }, read('seagoville-tx', 'Seagoville', 'TX', 32.65, -96.55, 0, 2)];
    const made = setValues(rawMade, 'showcase', { mapRead: { cities, windRegion: 'Texas', cloudRegion: null } });
    const own = made.places.find((place) => place.id === 'seagoville-tx')!.values['wind.speed']!;
    expect(own.raw as number).toBeGreaterThan(made.places.find((place) => place.id === 'denver-co')!.values['wind.speed']!.raw as number);
    expect(screenValues(made, 'seagoville-tx', undefined, 'wind', { layout: 'desktop' }).get('map.line')?.text).toBe(`${own.text} in Seagoville.`);
    expect(screenValues(made, 'denver-co', undefined, 'wind', { layout: 'desktop' }).get('map.line')?.text).toBe(`${made.places.find((place) => place.id === 'denver-co')!.values['wind.speed']!.text} in Denver.`);
  });
});
