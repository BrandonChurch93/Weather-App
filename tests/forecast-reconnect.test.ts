import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';

// Local transport only. Exercise the visitor's real product validation, held replies and view selection.
const config = loadConfig();
const place = { id: 'boise-id', name: 'Boise', state: 'ID', latitude: 43.615, longitude: -116.202 };
const address = { ...parseAddress('/?data=live', config), place: place.id, data: 'live' as const };
const now = Date.parse('2026-12-22T17:30:00Z');
const hour = 3600000;
const iso = (ms: number) => new Date(ms).toISOString();
function feed(temp: number, start = now + hour / 2, issued = now, duration = hour) {
  return { properties: { updateTime: iso(issued), periods: [{
    startTime: iso(start), endTime: iso(start + duration), isDaytime: true,
    temperature: temp, temperatureUnit: 'F', probabilityOfPrecipitation: { unitCode: 'wmoUnit:percent', value: 0 },
  }] } };
}

function visit() {
  const products: { hourly: unknown; daily: unknown; connected: boolean } = {
    hourly: null, daily: null, connected: true,
  };
  const source = createSource(config, address, {
    visitor: true, livePlaces: [place], online: () => products.connected, wait: async () => {},
    outside: async url => {
      if (url.includes('/points/')) return { properties: {
        gridId: 'BOI', gridX: 12, gridY: 15, timeZone: 'America/Boise',
        forecastHourly: 'https://api.weather.gov/gridpoints/BOI/12,15/forecast/hourly',
      } };
      if (url.endsWith('/forecast/hourly')) return products.hourly;
      if (url.endsWith('/forecast')) return products.daily;
      return null;
    },
  });
  return { products, source, load: async (elapsed = 0) => {
    if (elapsed) source.selectPlace(place);
    await source.load(address, now + elapsed);
    return source.values(address, now + elapsed);
  } };
}

describe('visitor forecast validity during reconnect', () => {
  it('keeps 83646 selected when a pending Meridian 83642 forecast finishes last', async () => {
    const south = { ...place, id: 'zip-83642', name: 'Meridian', latitude: 43.56, longitude: -116.39 };
    const north = { ...south, id: 'zip-83646', latitude: 43.65 };
    const southAddress = { ...address, place: south.id };
    const northAddress = { ...address, place: north.id };
    let release!: () => void;
    let started!: () => void;
    const pending = new Promise<void>(resolve => { release = resolve; });
    const requested = new Promise<void>(resolve => { started = resolve; });
    const requestedPlaces: Array<typeof south | typeof north> = [];
    const source = createSource(config, southAddress, {
      visitor: true, livePlaces: [south, north], online: () => true, wait: async () => {},
      outside: async url => {
        if (url.includes('/points/')) {
          const coords = new URL(url).pathname.match(/^\/points\/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/);
          if (!coords) throw new Error('Unexpected points URL: ' + url);
          const lat = Number(coords[1]);
          const lon = Number(coords[2]);
          const place = [south, north].find(p => p.latitude === lat && p.longitude === lon);
          if (!place) throw new Error('Unexpected Meridian coordinates: ' + url);
          requestedPlaces.push(place);
          const x = place === south ? 12 : 13;
          const forecast = 'https://api.weather.gov/gridpoints/BOI/' + x + ',15/forecast';
          return { properties: { gridId: 'BOI', gridX: x, gridY: 15, timeZone: 'America/Boise',
            forecast, forecastHourly: forecast + '/hourly' } };
        }
        if (!url.includes('/forecast')) return null;
        const old = url.includes('/12,15/');
        if (old) { started(); await pending; }
        return url.includes('/hourly') ? feed(old ? 31 : 48) : feed(old ? 35 : 52, now - hour, now, 6 * hour);
      },
    });
    source.selectPlace(south);
    const first = source.load(southAddress, now);
    await requested;
    source.selectPlace(north);
    try {
      await source.load(northAddress, now + 1);
      expect(source.values(northAddress, now + 1).forecast?.days[0]).toMatchObject({ highF: 52 });
    } finally {
      release();
      await first;
    }
    const result = source.values(northAddress, now + 2);
    expect(result.forecast?.hours[0]).toMatchObject({ tempF: 48 });
    expect(result.forecast?.days[0]).toMatchObject({ highF: 52 });
    expect(requestedPlaces[0]).toMatchObject({ id: south.id, name: 'Meridian' });
    expect(requestedPlaces[requestedPlaces.length - 1]).toMatchObject({ id: north.id, name: 'Meridian' });
  });

  it('reloads both products immediately on reconnect without selecting the place again', async () => {
    const { products, load } = visit();
    products.connected = false;
    const offline = await load();
    expect(offline.forecast?.hours ?? []).toHaveLength(0);
    expect(offline.forecast?.days ?? []).toHaveLength(0);
    products.hourly = feed(47);
    products.daily = feed(51, now - hour, now, 6 * hour);
    products.connected = true;
    const recovered = await load();
    expect(recovered.forecast?.hours[0]).toMatchObject({ tempF: 47 });
    expect(recovered.forecast?.days[0]).toMatchObject({ highF: 51 });
  });

  it('finishes an empty first round, then admits a daily-only reply with an ongoing period', async () => {
    const { products, load } = visit();
    const empty = await load();
    expect(empty.forecast?.hours ?? []).toEqual([]);
    expect(empty.forecast?.days ?? []).toEqual([]);
    expect(empty.forecastStatus).toBeNull();
    products.daily = feed(42, now - hour, now, 6 * hour);
    const partial = await load(1000);
    expect(partial.forecast?.hours).toEqual([]);
    expect(partial.forecast?.days[0]).toMatchObject({ highF: 42, lowF: null });
    expect(partial.forecast?.days[0].periods[0].pop).toBe(0);
  });

  it('expires a held 24-hour product even when its period is still in the future', async () => {
    const { products, load } = visit();
    products.hourly = feed(31, now + hour, now - 24 * hour);
    expect((await load()).forecast?.hours[0].tempF).toBe(31);
    products.hourly = null;
    products.daily = feed(40);
    const next = await load(1000);
    expect(next.forecast?.hours).toEqual([]);
    expect(next.forecast?.hourlyUpdatedMs).toBeNull();
    expect(next.forecast?.days[0].highF).toBe(40);
    expect(next.forecastStatus).toBeNull();
  });

  it('keeps a valid saved hour on disconnect, then replaces it and only it on reconnect', async () => {
    const { products, source, load } = visit();
    products.hourly = feed(30);
    products.daily = feed(39);
    await load();
    products.connected = false;
    const offline = source.values(address, now + 1000);
    expect(offline.forecast?.hours[0].tempF).toBe(30);
    expect(offline.forecastStatus).toBe('Saved forecast');
    products.connected = true;
    products.hourly = feed(32);
    products.daily = null;
    // values() sees the online transition and starts the refresh; join that round.
    source.values(address, now + 2000);
    await source.load(address);
    const partial = source.values(address, now + 2000);
    expect(partial.weather).toMatchObject({ hourlyCached: false, dailyCached: true });
    expect(partial.forecast?.hours[0].tempF).toBe(32);
    expect(partial.forecast?.days[0].highF).toBe(39);
    products.daily = feed(45);
    const recovered = await load(3000);
    expect(recovered.forecast?.days[0].highF).toBe(45);
    expect(recovered.forecastStatus).toBeNull();
  });

  const retry = now + 1000;
  const cutoff = retry + 48 * hour;
  it.each([
    ['at the exact 48-hour cutoff', feed(90, cutoff)],
    ['beyond the 48-hour cutoff', feed(90, now + 49 * hour)],
    ['ending exactly at refresh', feed(90, retry - hour)],
    ['entirely in the past', feed(90, retry - 3 * hour)],
    ['with malformed dates', { properties: { updateTime: iso(now), periods: [
      { startTime: 'not a time', endTime: iso(retry + hour) },
      { startTime: iso(retry + hour), endTime: 'missing' },
    ] } }],
    ['with a reversed interval', feed(90, retry + 2 * hour, now, -hour)],
  ])('keeps valid saved hours when a refresh supplies only periods %s', async (_, reply) => {
    const { products, load } = visit();
    products.hourly = feed(34);
    await load();
    products.hourly = reply;
    products.daily = feed(45);
    const partial = await load(1000);
    expect(partial.forecast?.days[0].highF).toBe(45);
    expect(partial.forecast?.hours.map(p => p.tempF)).toEqual([34]);
    expect(partial.weather).toMatchObject({ hourlyCached: true, dailyCached: false });
    expect(partial.forecastStatus).toBe('Saved forecast');
  });

  it('accepts a mixed refresh overlapping the window up to one millisecond before its end', async () => {
    const { products, load } = visit();
    products.hourly = feed(34);
    await load();
    products.hourly = { properties: { updateTime: iso(retry), periods: [
      ...feed(90, cutoff).properties.periods,
      ...feed(33, cutoff - 1).properties.periods,
      ...feed(19, retry - hour).properties.periods,
      ...feed(32, retry).properties.periods,
    ] } };
    const fresh = await load(retry - now);
    expect(fresh.forecast?.hours.map(p => [p.startMs, p.tempF])).toEqual([[retry, 32], [cutoff - 1, 33]]);
    expect(fresh.forecast?.hourlyUpdatedMs).toBe(retry);
    expect(fresh.weather?.hourlyCached).toBe(false);
  });
});
