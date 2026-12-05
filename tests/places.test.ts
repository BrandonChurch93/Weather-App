// PLACES and STORMS: the readers turn on when the files exist. Until the
// data keeper's files reach this branch, a trial copy may be named by
// WEATHER_DATA_TRIAL (a folder holding `data/places/` and `data/showcase/`).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { bearingDeg, milesBetween, nextTown, parsePlaces, parseStormsIndex, placeAt, placeId, stormPlace, type Places } from '../src/data/places';
import { ShapeError } from '../src/data/parse';
import { createSource } from '../src/data/source';
import { fromDisk } from './dataSet';

const ROOT = join(__dirname, '..');
const TRIAL = process.env.WEATHER_DATA_TRIAL ?? ROOT;
const at = (file: string): string => (existsSync(join(ROOT, file)) ? join(ROOT, file) : join(TRIAL, file));
const PLACES_FILE = at('data/places/places.json');
const STORMS_FILE = at('data/showcase/day/fields/storms/index.json');
const LISTED_SHAPE = at('data/showcase/shapes/fields-storms-index-listed.json');
const json = (file: string): unknown => JSON.parse(readFileSync(file, 'utf8'));
const config = loadConfig();

describe('PLACES: the id and the shape', () => {
  it('writes the id of a place as the bake does', () => {
    expect(placeId('Denver', 'CO')).toBe('denver-co');
    expect(placeId('St. Louis', 'MO')).toBe('st-louis-mo');
    expect(placeId('Cañon City', 'CO')).toBe('canon-city-co');
  });
  it('a reply of the wrong shape is refused whole', () => {
    expect(() => parsePlaces({ columns: { name: ['A'], state: [] } })).toThrow(ShapeError);
    expect(() => parsePlaces(null)).toThrow(ShapeError);
  });
});

describe.skipIf(!existsSync(PLACES_FILE))('PLACES: the baked list', () => {
  let places: Places;
  const find = (name: string, state: string) => {
    places ??= parsePlaces(json(PLACES_FILE));
    const i = places.name.findIndex((n, k) => n === name && places.state[k] === state);
    return placeAt(places, i);
  };
  it('reads every place, with Denver where it is', () => {
    const denver = find('Denver', 'CO');
    expect(places.count).toBeGreaterThan(30000);
    expect(denver.latitude).toBeCloseTo(39.76, 1);
    expect(denver.longitude).toBeCloseTo(-104.88, 0);
  });
  it('8.4, the kit\'s own case: from Decatur, Georgia, heading 60 degrees, the next town is Athens', () => {
    const decatur = find('Decatur', 'GA');
    const town = nextTown(places, decatur, 60)!;
    expect(town.name).toMatch(/^Athens/);
    expect(town.state).toBe('GA');
    expect(Math.round(bearingDeg(decatur.latitude, decatur.longitude, town.latitude, town.longitude))).toBeGreaterThanOrEqual(75);
    expect(Math.round(bearingDeg(decatur.latitude, decatur.longitude, town.latitude, town.longitude))).toBeLessThanOrEqual(79);
    expect(Math.round(milesBetween(decatur.latitude, decatur.longitude, town.latitude, town.longitude))).toBeGreaterThanOrEqual(53);
    expect(Math.round(milesBetween(decatur.latitude, decatur.longitude, town.latitude, town.longitude))).toBeLessThanOrEqual(57);
  });
  it('8.1: the storm\'s place is the largest place inside its polygon', () => {
    find('Denver', 'CO');
    const polygon: [number, number][] = [[-84.5, 33.66], [-84.44, 33.9], [-83.92, 34.06], [-83.86, 33.84], [-84.5, 33.66]];
    const place = stormPlace(places, { polygons: [polygon] }, null)!;
    expect(place.state).toBe('GA');
    expect(place.population).toBeGreaterThan(0);
  });
});

describe.skipIf(!existsSync(LISTED_SHAPE))('STORMS: the index', () => {
  it('reads the listed shape: a block time, a cloud top and the motion of the outline', () => {
    const storms = parseStormsIndex(json(LISTED_SHAPE));
    expect(storms.length).toBeGreaterThan(0);
    expect(storms[0]!.id).toBe('ktst-to-9006');
    expect(storms[0]!.echoTopKm).toBe(15);
    expect(storms[0]!.motion).toEqual({ toDegrees: 59, mph: 26 });
  });
  it('a list with no storm is a good reply, and a reply with no list is refused', () => {
    expect(parseStormsIndex({ storms: [] })).toEqual([]);
    expect(() => parseStormsIndex({})).toThrow(ShapeError);
  });
});

describe.skipIf(!existsSync(STORMS_FILE) || !existsSync(PLACES_FILE))('the showcase storm with PLACES and STORMS', () => {
  // The shipped files of this branch, with the storms index and the place list read from where they are.
  const shipped = async (address: string): Promise<unknown | null> => (address.endsWith('fields/storms/index.json') ? fromDisk(at(address)) : fromDisk(join(ROOT, address)));
  const address = parseAddress('/storm?mode=capture&place=atlanta-ga', config);
  const instant = Date.parse(config.showcase.moment);
  it('gives the cloud top, the place and the next town, and keeps the names in the warning\'s words', async () => {
    const source = createSource(config, address, { shipped, places: () => fromDisk(PLACES_FILE) });
    await source.load(address);
    const v = source.values(address, instant);
    expect(v.get('storm.top')?.text).toBe('50,000 ft');
    expect(v.get('storm.top')?.spoken).toBe('50,000 feet');
    expect(v.get('storm.state')?.text).toBe('Georgia');
    expect(v.get('storm.place')?.text).toBeTruthy();
    expect(v.get('storm.toward')?.text).toMatch(/^Toward [A-Z]/);
    expect(v.get('warning.text')?.text).not.toMatch(/\b(decatur|atlanta|athens)\b/);
  });
  it('word for word on the showcase day, with the list the build ships and nothing handed in: "Toward Athens", "Atlanta", "located over Decatur"', async () => {
    const source = createSource(config, address);
    await source.load(address);
    const v = source.values(address, instant);
    expect(v.get('storm.toward')?.text).toBe('Toward Athens');
    expect(v.get('storm.toward')?.raw).toBe('Athens');
    expect(v.get('storm.place')?.text).toBe('Atlanta');
    expect(v.get('warning.text')?.text).toBe('At 9:38 PM EDT, a severe thunderstorm was located over Decatur, moving northeast at 25 mph.');
    expect(v.get('warning.path')?.text).toBe('Locations impacted include Decatur, Tucker, Stone Mountain, Lilburn, Snellville and Lawrenceville.');
  });
  it('with no place list: no next town (8.4 needs PLACES), the first county as the place, and the names of the warning still in capitals', async () => {
    const source = createSource(config, address, { shipped, places: async () => null });
    await source.load(address);
    const v = source.values(address, instant);
    expect(v.get('storm.toward')).toBeUndefined();
    expect(v.get('storm.place')?.text).toBe('DeKalb');
    expect(v.get('storm.state')?.text).toBe('Georgia');
    expect(v.get('warning.text')?.text).toBe('At 9:38 PM EDT, a severe thunderstorm was located over Decatur, moving northeast at 25 mph.');
    expect(v.get('warning.path')?.text).toBe('Locations impacted include Decatur, Tucker, Stone Mountain, Lilburn, Snellville and Lawrenceville.');
  });
  it('a block over 40 minutes old gives no cloud top', async () => {
    const old: typeof shipped = async (file) => {
      const reply = await shipped(file);
      if (!file.endsWith('fields/storms/index.json') || reply === null) return reply;
      const index = structuredClone(reply) as { storms: { blockTime: string }[] };
      for (const storm of index.storms) storm.blockTime = '2026-06-19T01:01:00Z';
      return index;
    };
    const source = createSource(config, address, { shipped: old, places: () => fromDisk(PLACES_FILE) });
    await source.load(address);
    expect(source.values(address, instant).get('storm.top')).toBeUndefined();
  });
});
