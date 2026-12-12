// THE PLACE THAT STANDS, AND ITS CLOCK WHEN THE FORECAST SOURCE IS DOWN (a first form, Dec 11, 2026).
//   - MEASURED on a Live page with the forecast source blocked: Denver's date read "Saturday, December 12 · 12:47 AM" at
//     5:47 PM Mountain Time and its sunrise "2:12 PM": with no word from the forecast office the clock fell to UTC. The
//     place list knows the zone of every place it lists (src/data/zones.ts), so a listed place is never written in UTC.
//   - `place.id`: the id of the place whose numbers stand. A made set that does not hold the address's place answers
//     with its own place (src/data/source.ts); the page tells the two apart by this value.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { placeValues, type PlaceReplies } from '../src/data/values';
import { SHOWCASE, fromDisk } from './dataSet';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const NONE: PlaceReplies = { point: null, stations: null, obs: {}, obsList: {}, hourly: null, forecast: null, grid: null };
// 5:47 PM Mountain Standard Time, Friday, December 11, 2026.
const AT = Date.parse('2026-12-12T00:47:00Z');

describe('a listed place with no reply at all keeps its own clock', () => {
  const place = (id: string, name: string, state: string, latitude: number, longitude: number) => ({ id, name, state, latitude, longitude, isCurrent: false }) as never;
  it('Denver with no forecast office, no station and no device zone: Mountain Time, not UTC', () => {
    const denver = placeValues({ instantMs: AT, place: place('denver-co', 'Denver', 'CO', 39.7392, -104.9903), replies: NONE, alerts: null });
    expect(denver.zone).toBe('America/Denver');
    expect(denver.values['place.time']?.text).toBe('5:47 PM');
    expect(denver.values['place.date']?.text).toContain('December 11');
  });
  it('each place by its own zone: New York two hours on, Seattle one hour back', () => {
    expect(placeValues({ instantMs: AT, place: place('new-york-ny', 'New York', 'NY', 40.7128, -74.006), replies: NONE, alerts: null }).values['place.time']?.text).toBe('7:47 PM');
    expect(placeValues({ instantMs: AT, place: place('seattle-wa', 'Seattle', 'WA', 47.6062, -122.3321), replies: NONE, alerts: null }).values['place.time']?.text).toBe('4:47 PM');
  });
  it('the forecast office\'s own word still comes first, and a place the list cannot place falls to the device\'s zone', () => {
    const said = { ...NONE, point: { zone: 'America/Chicago' } as never };
    expect(placeValues({ instantMs: AT, place: place('denver-co', 'Denver', 'CO', 39.7392, -104.9903), replies: said, alerts: null }).zone).toBe('America/Chicago');
    expect(placeValues({ instantMs: AT, place: place('here', 'Here', null as never, 39.7, -104.9), replies: NONE, alerts: null, deviceZone: 'America/Boise' }).zone).toBe('America/Boise');
  });
});

describe.skipIf(!existsSync(join(SHOWCASE, 'manifest.json')))('the place whose numbers stand says its id', () => {
  const made = (query: string) => {
    const address = parseAddress(query, config);
    return { address, source: createSource(config, address, { shipped: (file) => fromDisk(join(ROOT, file)) }) };
  };
  it('the showcase day at its own place: denver-co', async () => {
    const { address, source } = made('/now?mode=capture');
    await source.load(address);
    expect(source.values(address, Date.parse(config.showcase.moment)).get('place.id')?.raw).toBe('denver-co');
  });
  it('a place the made day does not hold: the day\'s own place stands, by name and by id, and the address still says what was asked', async () => {
    const { address, source } = made('/now?mode=capture&place=phoenix-az');
    await source.load(address);
    const values = source.values(address, Date.parse(config.showcase.moment));
    expect(address.place).toBe('phoenix-az');
    expect(values.get('place.id')?.raw).toBe('denver-co');
    expect(values.get('place.name')?.text).toBe('Denver');
    expect(values.get('place.state')?.text).toBe('Colorado');
  });
  it('a place the made day holds stands for itself', async () => {
    const { address, source } = made('/now?mode=capture&place=atlanta-ga');
    await source.load(address);
    expect(source.values(address, Date.parse(config.showcase.moment)).get('place.id')?.raw).toBe('atlanta-ga');
  });
});
