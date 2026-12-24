import { setImmediate as nextTurn } from 'node:timers/promises';
import { expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { path, pointAddress, type DeviceReply, type ReplyStore } from '../src/data/load';
import { createSource } from '../src/data/source';

// No online/offline listener, re-selection, retry timer or second app launch.
// Only the next read after a suspended tab wakes samples the connection.
const config = loadConfig();
const place = { id: 'boise-id', name: 'Boise', state: 'ID', latitude: 43.615, longitude: -116.2023 };
const address = { ...parseAddress('/?data=live', config), place: place.id };
const start = Date.parse('2026-12-22T16:05:00Z');
const wake = start + 30_000; // Well before the normal refresh.
const pointUrl = pointAddress(place.latitude, place.longitude);
const hourly = 'https://api.weather.gov/gridpoints/BOI/1,2/forecast/hourly';
const point = { properties: { gridId: 'BOI', gridX: 1, gridY: 2, timeZone: 'America/Boise', forecastHourly: hourly } };
function feed(temperature: number) {
  return { properties: {
    updateTime: temperature === 31 ? '2026-12-22T15:00:00Z' : '2026-12-22T16:05:20Z',
    periods: [{
      startTime: '2026-12-22T17:00:00Z', endTime: '2026-12-22T18:00:00Z',
      temperature, temperatureUnit: 'F', shortForecast: 'Clear',
    }],
  } };
}
const snapshot: Record<string, DeviceReply> = {
  [path.point(place.id)]: { atMs: start - 60_000, of: pointUrl, reply: point },
  [path.hourly(place.id)]: { atMs: start - 60_000, of: hourly, reply: feed(31) },
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}

function machine(all: ReplyStore['all'], firstHour?: Promise<unknown>, secondHour?: Promise<unknown>) {
  let online = !!firstHour;
  const calls: string[] = [];
  const source = createSource(config, address, {
    visitor: true, livePlaces: [place], online: () => online, wait: async () => {},
    replies: { all, put: async () => {}, drop: async () => {} },
    outside: async url => {
      calls.push(url);
      if (url === pointUrl) return point;
      if (url === hourly && firstHour) {
        const pending = firstHour;
        firstHour = secondHour;
        secondHour = undefined;
        return pending;
      }
      if (url.includes('/forecast')) return feed(54);
      if (url.endsWith('/stations')) return { features: [{ properties: { stationIdentifier: 'KBOI' } }] };
      if (url.endsWith('/latest')) return { properties: {
        stationId: 'KBOI', timestamp: '2026-12-22T16:03:00Z', temperature: { value: 12, unitCode: 'wmoUnit:degC' },
      } };
      if (url.includes('/gridpoints/')) return { properties: { temperature: { values: [] } } };
      return { features: [] };
    },
  });
  return {
    calls, connect: (value: boolean) => { online = value; },
    load: (ms: number) => source.load(address, ms),
    read: (ms: number) => source.values(address, ms),
  };
}

function expectFresh(m: ReturnType<typeof machine>, expectedPointCalls = 1) {
  const v = m.read(wake);
  expect(v.state).not.toBe('offline');
  expect(v.forecastStatus).toBeNull();
  expect(v.forecast?.hours[0]?.tempF).toBe(54);
  expect(v.weather?.hourlyCached).toBe(false);
  expect(m.calls.filter(url => url === pointUrl)).toHaveLength(expectedPointCalls);
}

it('cold-starts offline from matching saved hours and reconnects on load before another display read', async () => {
  const m = machine(async () => snapshot);
  await m.load(start);
  const offline = m.read(start);
  expect(offline.state).toBe('offline');
  expect(offline.forecast?.hours[0]?.tempF).toBe(31);
  expect(offline.weather?.hourlyCached).toBe(true);
  expect(m.calls).toEqual([]);
  m.connect(true);
  await m.load(wake);
  expectFresh(m);
});

it('does not wait for slow storage at offline startup or accept its old result after a missed wake', async () => {
  const saved = deferred<typeof snapshot>();
  let reads = 0;
  const m = machine(() => { reads++; return saved.promise; });
  await m.load(start);
  const empty = m.read(start);
  expect(reads).toBe(1);
  expect(empty.state).toBe('offline');
  expect(empty.get('now.temp')).toBeUndefined();
  expect(empty.forecast?.hours ?? []).toEqual([]);
  expect(empty.forecastStatus).toBeNull();
  expect(m.calls).toEqual([]);
  m.connect(true);
  m.read(wake);
  await nextTurn();
  expectFresh(m);
  saved.resolve(snapshot);
  await nextTurn();
  expectFresh(m);
});

it('replaces an unresolved pre-suspension hourly request on reconnect and ignores its late reply', async () => {
  const old = deferred<ReturnType<typeof feed>>();
  const m = machine(async () => ({}), old.promise);
  const before = m.load(start);
  await nextTurn();
  expect(m.calls.filter(url => url === hourly)).toHaveLength(1);
  m.connect(false);
  expect(m.read(start + 1000).state).toBe('offline');
  m.connect(true);
  m.read(wake);
  await nextTurn();
  const onReturn = m.read(wake).forecast?.hours[0]?.tempF;
  old.resolve(feed(31));
  await before;
  await nextTurn();
  expect(onReturn).toBe(54);
  expect(m.read(wake).forecast?.hours[0]?.tempF).toBe(54);
  expect(m.calls.filter(url => url === hourly)).toHaveLength(2);
});

it('keeps the reconnect request in charge when the obsolete reply arrives first', async () => {
  const old = deferred<ReturnType<typeof feed>>();
  const fresh = deferred<ReturnType<typeof feed>>();
  const m = machine(async () => ({}), old.promise, fresh.promise);
  const before = m.load(start);
  await nextTurn();
  expect(m.calls.filter(url => url === hourly)).toHaveLength(1);
  m.connect(false);
  expect(m.read(start + 1000).state).toBe('offline');
  m.connect(true);
  m.read(wake);
  await nextTurn();
  expect(m.calls.filter(url => url === hourly)).toHaveLength(2);
  old.resolve(feed(31));
  await before;
  await nextTurn();
  expect(m.read(wake).forecast?.hours[0]?.tempF).not.toBe(31);
  await nextTurn();
  expect(m.calls.filter(url => url === hourly)).toHaveLength(2);
  fresh.resolve(feed(54));
  await nextTurn();
  expectFresh(m, 2);
  expect(m.calls.filter(url => url === hourly)).toHaveLength(2);
});
