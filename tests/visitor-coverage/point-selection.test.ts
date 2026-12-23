import { describe, expect, it } from 'vitest';
import { parseAddress } from '../../src/app/address';
import { loadConfig } from '../../src/core/config';
import { HERE, pointAddress, type LivePlace, type ReadAnswer } from '../../src/data/load';
import { createSource } from '../../src/data/source';

const config = loadConfig();
const now = Date.parse('2026-12-22T17:10:00Z');
const gps = { id: HERE, name: 'My location', state: null, latitude: 49.282712, longitude: -123.120717, isCurrent: true };
const city = { id: 'boise-id', name: 'Boise', state: 'ID', latitude: 43.615, longitude: -116.2023 };
const other = { id: 'meridian-id', name: 'Meridian', state: 'ID', latitude: 43.6121, longitude: -116.3915 };
const at = (place: LivePlace) => ({ ...parseAddress('/?data=live', config), place: place.id });
const point = (place: LivePlace) => pointAddress(place.latitude, place.longitude);

// Exercise the visitor's real selection path, including the status-bearing
// POINT request. No station, map, saved places or network is required.
function start(first: LivePlace, answer: ReadAnswer) {
  return createSource(config, at(first), {
    visitor: true, livePlaces: [first], answer, wait: async () => {},
    outside: async url => {
      if (url.includes('/forecast')) return { properties: {
        updateTime: '2026-12-22T17:00:00Z',
        periods: [{
          startTime: '2026-12-22T18:00:00Z', endTime: '2026-12-22T19:00:00Z',
          temperature: 43, temperatureUnit: 'F', shortForecast: 'Sunny',
        }],
      } };
      if (url.includes('/gridpoints/') && !url.endsWith('/stations')) return { properties: { temperature: { values: [] } } };
      return { features: [] };
    },
  });
}

const covered = { status: 200, body: {
  geometry: { type: 'Point', coordinates: [city.longitude, city.latitude] },
  properties: {
    gridId: 'BOI', gridX: 1, gridY: 2, timeZone: 'America/Boise',
    forecastHourly: 'https://api.weather.gov/gridpoints/BOI/1,2/forecast/hourly',
  },
} };
const missing = { status: 404, body: null };

function expectOutside(source: ReturnType<typeof start>, place: LivePlace) {
  const values = source.values(at(place), now);
  expect(values.state).toBe('outside-us');
  expect(values.forecastStatus).toBeNull();
  expect(values.forecast).toBeUndefined();
  expect(values.get('now.temp')).toBeUndefined();
}

describe('visitor coverage belongs to the selected point', () => {
  it.each([
    ['404', missing],
    ['no hourly product', { status: 200, body: { properties: { forecastHourly: null } } }],
    ['marine despite a listed hourly product', { status: 200, body: { properties: { ...covered.body.properties, type: 'marine' } } }],
  ] as const)('recovers from GPS with %s by selecting a covered city', async (_, reply) => {
    const requests: string[] = [];
    const source = start(gps, async url => {
      requests.push(url);
      return url === point(city) ? covered : reply;
    });
    await source.load(at(gps), now);
    expectOutside(source, gps);
    expect(requests[0]).toBe('https://api.weather.gov/points/49.2827,-123.1207');
    source.selectPlace(city);
    await source.load(at(city), now);
    const values = source.values(at(city), now);
    expect(values.state).not.toBe('outside-us');
    expect(values.forecast?.hours[0]?.tempF).toBe(43);
    expect(requests.at(-1)).toBe(point(city));
  });

  it('removes the previous city’s forecast when the newly selected city has no coverage', async () => {
    const source = start(city, async url => url === point(city) ? covered : missing);
    await source.load(at(city), now);
    expect(source.values(at(city), now).forecast?.hours[0]?.tempF).toBe(43);
    source.selectPlace(other);
    await source.load(at(other), now);
    expectOutside(source, other);
  });

  it('ignores a delayed GPS 404 after a covered city is showing', async () => {
    let release!: (value: typeof missing) => void;
    const pending = new Promise<typeof missing>(resolve => { release = resolve; });
    let requested!: () => void;
    const started = new Promise<void>(resolve => { requested = resolve; });
    const source = start(gps, async url => {
      if (url === point(city)) return covered;
      requested();
      return pending;
    });
    const old = source.load(at(gps), now);
    await started;
    source.selectPlace(city);
    await source.load(at(city), now);
    expect(source.values(at(city), now).forecast?.hours[0]?.tempF).toBe(43);
    release(missing);
    await old;
    const values = source.values(at(city), now);
    expect(values.state).not.toBe('outside-us');
    expect(values.forecast?.hours[0]?.tempF).toBe(43);
  });
});
