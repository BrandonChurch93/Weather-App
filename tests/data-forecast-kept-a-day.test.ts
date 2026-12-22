// A FORECAST KEPT ON THE DEVICE IS SHOWN FOR 24 HOURS WITH NO CONNECTION, A READING FOR 12, IN THE PAGE'S STORE.
// The spec's line (12.1, `stale`): "Readings over 12 hours old and forecast replies over 24 hours old (by
// `updateTime`) are not given at all", and 12.2: what is kept on the device is "shown only under the limits of 12.1".
// MEASURED Dec 18, 2026, 10:53 AM MT: every kept file was dropped at 12 hours, so a page opened with no connection 13
// hours after the last visit read nothing, where a page left open through the same hours read the forecast it held.
// The page's store (`keptADay`, given by `browserOptions`) now marks the files that are no station's record, and a
// marked file is held 24 hours. Held here, on the recorded day, the device near Seattle, one visit and then a visit
// with no connection at each age:
//   11 h    the page whole, as before;
//   13 h    no reading (no temperature now), the place by name and the hours from the kept forecast;
//   23.5 h  the same;
//   25 h    nothing, and no hours, week, grid or station's record of the place left in the store. The POINT and the
//           list of stations stay: they say where the place is, not its weather, and are kept 7 days (`POINT_KEPT_MS`).
// A store not passed through `keptADay` keeps every kind 12 hours, as tests/device-replies.test.ts holds; held here
// too, so that the two are told apart. What this does not hold: what the page says of the forecast's age.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { DEVICE_FORECAST_OLD_MS, DEVICE_REPLY_OLD_MS, deviceSeed, keptADay, ownGuard, path, pointAddress, type DeviceReply, type Kept, type ReplyStore } from '../src/data/load';
import { browserOptions } from '../src/data/browser';
import { createSource } from '../src/data/source';
import { RECORDED, fromDisk } from './dataSet';

const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const fileOf = new Map(manifest.files.map((f) => [f.address, f.path]));
const read = (address: string): unknown | null => {
  const file = fileOf.get(address);
  return file ? (JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown) : null;
};
const town = (id: string) => manifest.places.find((p) => p.id === id)!;
const SEATTLE_POINT = pointAddress(town('seattle-wa').latitude, town('seattle-wa').longitude);
/** The device near Seattle; not the town's own address. */
const P1: [number, number] = [47.61, -122.33];
const at = (p: [number, number]): string => pointAddress(p[0], p[1]);
const NOW = Date.parse('2026-12-05T06:39:00Z');
const MINUTE = 60 * 1000;

describe('a kept forecast is shown for a day with no connection', () => {
  const config = loadConfig();
  const address = parseAddress('/?mode=live&place=here', config);
  const repo = (file: string) => fromDisk(join(__dirname, '..', file));
  const wait = async (): Promise<void> => undefined;
    const nampa = { ...town('nampa-id'), zone: 'America/Boise' };
  const visit = async (kept: Kept, replies: ReplyStore, how: 'all' | 'none', min: number) => {
    const now = NOW + min * MINUTE;
    const service = async (asked: string): Promise<unknown | null> => (how === 'none' ? null : read(asked === at(P1) ? SEATTLE_POINT : asked));
    const answer = async (): Promise<{ status: number; body: unknown | null }> => {
      if (how === 'none') throw new Error('no connection');
      return { status: 200, body: read(SEATTLE_POINT) };
    };
    const source = createSource(config, address, { outside: service, wait, kept, replies, firstPlace: nampa, sameOrigin: repo, position: async () => ({ latitude: P1[0], longitude: P1[1] }), answer });
    await source.load(address, now);
  await source.locate(now);
    await source.load(address, now);
    for (let i = 0; i < 80; i += 1) await Promise.resolve();
    source.values(address, now);
    await source.load(address, now);
    await new Promise((done) => setTimeout(done, 20));
    return source.values(address, now);
  };
  const visited = async (store: 'a day' | 'plain' = 'a day') => {
    const text = new Map<string, string>();
    const kept: Kept = { get: (key) => text.get(key) ?? null, set: (key, value) => void text.set(key, value), keys: () => [...text.keys()], remove: (key) => void text.delete(key) };
    const held: Record<string, DeviceReply> = {};
    const plain: ReplyStore = { all: async () => ({ ...held }), put: async (r) => void Object.assign(held, r), drop: async (f) => f.forEach((file) => delete held[file]) };
    const replies = store === 'a day' ? keptADay(plain)! : plain;
    const first = await visit(kept, replies, 'all', 0);
    expect(first.get('now.temp')?.text).toBe('48°');
    return { kept, held, replies };
  };
  const WEATHER = /^(hourly|forecast|grid)\/here\.json$/;
  const PLACE = /^(points|stations)\/here\.json$/;
  const READING = /^(obs|obslist)\//;
  const names = (held: Record<string, DeviceReply>, kind: RegExp) => Object.keys(held).filter((file) => kind.test(file));

async function delayedSeattleRefresh() {
  // HERE uses the visitor's rounded point; keep both mock responses tied to that point.
  const point = structuredClone(read(SEATTLE_POINT)) as {
    id: string;
    properties: { '@id': string };
    geometry: { coordinates: [number, number] };
  };
  point.id = point.properties['@id'] = at(P1);
  point.geometry.coordinates = [P1[1], P1[0]];
  const gate = forecastGate();
  let refreshing = false;
  const now = NOW + 11 * 60 * 60 * 1000;
  const source = createSource(config, address, {
    visitor: true,
    position: async () => ({ latitude: P1[0], longitude: P1[1] }),
    outside: async (asked: string) => {
      if (refreshing) await gate.hold(asked);
      return asked === at(P1) ? point : read(asked);
    },
      wait, firstPlace: nampa, sameOrigin: repo,
      answer: async (asked) => {
        const body = asked === at(P1) ? point : read(asked);
        return { status: body == null ? 404 : 200, body };
      },
  });
  // HERE forecasts live only in this visitor's memory, not the persistent cache.
  await source.load(address, NOW);
  await source.locate(NOW);
  source.selectPlace({ ...town('seattle-wa'), id: 'here', latitude: P1[0], longitude: P1[1], isCurrent: true });
  await source.load(address, NOW);
  await Promise.resolve();
  source.values(address, NOW);
  await source.load(address, NOW);
  await new Promise(resolve => setTimeout(resolve, 20));
  const initial = source.values(address, NOW);
  expect(initial.forecast?.zone).toBe('America/Los_Angeles');
  expect(initial.forecast?.hours.length).toBeGreaterThan(0);
  expect(initial.forecast?.days.length).toBeGreaterThan(0);

  refreshing = true;
  source.values(address, now);
  const done = source.load(address, now);
  try {
    await gate.arrived();
  } catch (error) {
    gate.release();
    await done;
    throw error;
  }
  return { source, now, gate, done };
}

  it.each(['hourly', 'daily'] as const)('keeps saved Seattle forecasts usable when %s refreshes first', async first => {
    const { source, now, gate, done } = await delayedSeattleRefresh();
    try {
      expect(gate.blocked.size).toBe(2);
      const pending = source.values(address, now);
      expect(pending.weather).toMatchObject({ hourlyCached: true, dailyCached: true, refreshing: true });
      expect(pending.forecastStatus).toBe('Updating forecast');
      expect.assert(pending.forecast);
      expect(pending.forecast.hours.length).toBeGreaterThan(0);
      expect(pending.forecast.days.length).toBeGreaterThan(0);
      gate.release(first);
      await drainForecastWork();
      const partial = source.values(address, now);
      expect(partial.weather).toMatchObject({
        hourlyCached: first !== 'hourly', dailyCached: first !== 'daily', refreshing: true,
      });
      expect.assert(partial.forecast);
      expect(partial.forecast.hours.length).toBeGreaterThan(0);
      expect(partial.forecast.days.length).toBeGreaterThan(0);
      if (first === 'hourly') expect(partial.forecast.days).toEqual(pending.forecast.days);
      else expect(partial.forecast.hours).toEqual(pending.forecast.hours);
    } finally {
      gate.release();
      await done;
      await drainForecastWork();
    }
    const fresh = source.values(address, now);
    expect(fresh.weather).toMatchObject({ hourlyCached: false, dailyCached: false, refreshing: false });
    expect(fresh.forecastStatus).toBeNull();
    expect.assert(fresh.forecast);
    expect(fresh.forecast.hours.length).toBeGreaterThan(0);
    expect(fresh.forecast.days.length).toBeGreaterThan(0);
  });

  it('does not put a late Seattle forecast on Nampa after a city switch', async () => {
    const { source, now, gate, done } = await delayedSeattleRefresh();
    const next = parseAddress('/?mode=live&place=nampa-id', config);
    let switching: ReturnType<typeof source.load> | undefined;
    try {
    expect(gate.blocked.size).toBe(2);
    source.selectPlace(nampa);
    switching = source.load(next, now);
      await drainForecastWork();
      const before = source.values(next, now);
      expect.assert(before.forecast);
      expect.assert(before.weather);
      expect(before.forecast.zone).toBe('America/Boise');
      const expected = structuredClone(before.forecast);
      gate.release();
      await Promise.all([done, switching]);
      await drainForecastWork();
      const after = source.values(next, now);
      expect(after.forecast).toEqual(expected);
      expect(after.weather).toMatchObject({
        hourlyCached: before.weather.hourlyCached, dailyCached: before.weather.dailyCached,
      });
    } finally {
      gate.release();
      await Promise.all([done, switching]);
      await drainForecastWork();
    }
  });
  it('at 11 hours the page is whole', async () => {
    const d = await visited();
    const v = await visit(d.kept, d.replies, 'none', 11 * 60);
    expect(v.state).toBe('offline');
    // The newest record of the four stations, under 12 hours old (the ladder's third step, 3.2).
    expect(v.get('now.temp')?.text).toBe('46°');
    expect(v.get('hour[1].temp')?.text).toMatch(/^-?\d+°$/);
    expect(names(d.held, READING).length).toBeGreaterThan(0);
  });
  for (const hours of [13, 23.5]) {
    it(`at ${hours} hours the reading is gone and the kept forecast is shown`, async () => {
      const d = await visited();
      const v = await visit(d.kept, d.replies, 'none', hours * 60);
      expect(v.state).toBe('offline');
      expect(v.get('place.name')?.text).toBe('Seattle');
      expect(v.get('place.state')?.text).toBe('Washington');
      expect(v.get('now.temp')).toBeUndefined();
      expect(v.get('now.feels')).toBeUndefined();
      expect(v.get('wind.speed')).toBeUndefined();
      expect(v.get('hour[1].temp')?.text).toMatch(/^-?\d+°$/);
      expect(v.get('now.condition')?.text).toBeDefined();
      // The stations' records are dropped at 12 hours as before; the forecast's files stay.
      expect(names(d.held, READING)).toEqual([]);
      expect(names(d.held, WEATHER).sort()).toEqual(['forecast/here.json', 'grid/here.json', 'hourly/here.json']);
      expect(names(d.held, PLACE).sort()).toEqual(['points/here.json', 'stations/here.json']);
    });
  }
  it('at 25 hours nothing is shown and no weather of the place is left', async () => {
    const d = await visited();
    const v = await visit(d.kept, d.replies, 'none', 25 * 60);
    expect(v.state).toBe('offline');
    expect(v.get('place.name')).toBeUndefined();
    expect(v.get('hour[1].temp')).toBeUndefined();
    expect(names(d.held, WEATHER)).toEqual([]);
    expect(names(d.held, READING)).toEqual([]);
  });
  it('a store not passed through keptADay keeps every kind 12 hours, as before', async () => {
    const d = await visited('plain');
    expect(Object.values(d.held).some((entry) => entry.day !== undefined)).toBe(false);
    const whole = await visit(d.kept, d.replies, 'none', 11 * 60);
    expect(whole.get('now.temp')?.text).toBe('46°');
    const v = await visit(d.kept, d.replies, 'none', 13 * 60);
    expect(v.state).toBe('offline');
    expect(v.get('place.name')).toBeUndefined();
    expect(v.get('hour[1].temp')).toBeUndefined();
    expect(names(d.held, WEATHER)).toEqual([]);
    expect(names(d.held, READING)).toEqual([]);
  });
  it('only the files that are no station\'s record are marked, and nothing else of a reply changes', async () => {
    const d = await visited();
    const marked = Object.keys(d.held).filter((file) => d.held[file]!.day === true);
    expect(marked.length).toBeGreaterThan(0);
    expect(marked.every((file) => /^(points|stations|hourly|forecast|grid)\//.test(file))).toBe(true);
    expect(names(d.held, READING).length).toBeGreaterThan(0);
    expect(names(d.held, READING).every((file) => d.held[file]!.day === undefined)).toBe(true);
    expect(Object.keys(d.held).filter((file) => !READING.test(file)).every((file) => d.held[file]!.day === true)).toBe(true);
    const given: Record<string, DeviceReply> = {};
    const plain: ReplyStore = { all: async () => ({ ...given }), put: async (r) => void Object.assign(given, r), drop: async (f) => f.forEach((file) => delete given[file]) };
    const entry: DeviceReply = { atMs: 5, of: 'x', reply: { a: 1 } };
    await keptADay(plain)!.put({ 'hourly/here.json': entry, 'obs/KSEA.json': entry, 'alerts.json': entry });
    expect(given).toEqual({ 'hourly/here.json': { atMs: 5, of: 'x', day: true, reply: { a: 1 } }, 'obs/KSEA.json': entry, 'alerts.json': entry });
    expect(entry).toEqual({ atMs: 5, of: 'x', reply: { a: 1 } });
    expect(keptADay(null)).toBeNull();
    expect(keptADay(undefined)).toBeNull();
  });
});

describe('deviceSeed reads a marked file to 24 hours', () => {
  const NOW_MS = 1_800_000_000_000;
  const MIN = 60 * 1000;
  const place = { id: 'denver-co', name: 'Denver', state: 'CO', latitude: 39.7, longitude: -105 };
  const entry = (ageMs: number, day: boolean): DeviceReply => ({ atMs: NOW_MS - ageMs, reply: { a: 1 }, ...(day ? { day: true as const } : {}) });
  it('a marked forecast lives to 24 hours and not a minute over; an unmarked one to 12', () => {
    expect(DEVICE_FORECAST_OLD_MS).toBe(24 * 60 * 60 * 1000);
    expect(DEVICE_REPLY_OLD_MS).toBe(12 * 60 * 60 * 1000);
    const young = deviceSeed([place], { [path.point('denver-co')]: entry(DEVICE_FORECAST_OLD_MS - MIN, true), [path.hourly('denver-co')]: entry(DEVICE_FORECAST_OLD_MS - MIN, true), [path.grid('denver-co')]: entry(DEVICE_REPLY_OLD_MS, false) }, NOW_MS);
    expect(Object.keys(young.set!.files).sort()).toEqual([path.hourly('denver-co'), path.point('denver-co')].sort());
    expect(young.old).toEqual([path.grid('denver-co')]);
    const old = deviceSeed([place], { [path.point('denver-co')]: entry(DEVICE_FORECAST_OLD_MS, true), [path.hourly('denver-co')]: entry(DEVICE_FORECAST_OLD_MS, true) }, NOW_MS);
    expect(old.set).toBeNull();
    expect(old.old.sort()).toEqual([path.hourly('denver-co'), path.point('denver-co')].sort());
  });
  it('a mark gives a station\'s record, the warnings and a file stamped after now nothing', () => {
    const { set, old } = deviceSeed(
      [place],
      { [path.point('denver-co')]: entry(60 * MIN, true), [path.hourly('denver-co')]: entry(60 * MIN, true), [path.obs('KBJC')]: entry(DEVICE_REPLY_OLD_MS, true), [path.obsList('KBJC')]: entry(DEVICE_REPLY_OLD_MS, true), [path.alerts]: entry(MIN, true), [path.forecast('denver-co')]: entry(-MIN, true) },
      NOW_MS,
    );
    expect(Object.keys(set!.files).sort()).toEqual([path.hourly('denver-co'), path.point('denver-co')].sort());
    expect(old.sort()).toEqual([path.alerts, path.forecast('denver-co'), path.obs('KBJC'), path.obsList('KBJC')].sort());
  });
  it('a mark that is not `true` is no mark', () => {
    const odd = { atMs: NOW_MS - DEVICE_REPLY_OLD_MS, reply: { a: 1 }, day: 1 } as unknown as DeviceReply;
    expect(deviceSeed([place], { [path.point('denver-co')]: odd, [path.hourly('denver-co')]: odd }, NOW_MS).set).toBeNull();
  });
});

describe('beside the guard of the own place', () => {
  it('the mark is written through the guard, and forget takes a marked file of the own place and no saved town\'s', async () => {
    const text = new Map<string, string>();
    const kept: Kept = { get: (key) => text.get(key) ?? null, set: (key, value) => void text.set(key, value), keys: () => [...text.keys()], remove: (key) => void text.delete(key) };
    const held: Record<string, DeviceReply> = {};
    const plain: ReplyStore = { all: async () => ({ ...held }), put: async (r) => void Object.assign(held, r), drop: async (f) => f.forEach((file) => delete held[file]) };
    const guard = ownGuard(kept, keptADay(plain));
    await guard.replies!.put({ 'hourly/here.json': { atMs: 5, reply: { a: 1 } }, 'hourly/denver-co.json': { atMs: 5, reply: { a: 2 } } });
    expect(held['hourly/here.json']).toEqual({ atMs: 5, day: true, reply: { a: 1 } });
    expect(held['hourly/denver-co.json']).toEqual({ atMs: 5, day: true, reply: { a: 2 } });
    await guard.forget();
    expect(Object.keys(held)).toEqual(['hourly/denver-co.json']);
    // Shut: a round still on its way does not write the own place back, marked or not.
    await guard.replies!.put({ 'forecast/here.json': { atMs: 6, reply: { a: 3 } }, 'forecast/denver-co.json': { atMs: 6, reply: { a: 4 } } });
    expect(Object.keys(held).sort()).toEqual(['forecast/denver-co.json', 'hourly/denver-co.json']);
    expect(held['forecast/denver-co.json']!.day).toBe(true);
  });
});

describe('the page is given the store that keeps a forecast a day', () => {
  /** As much of IndexedDB as `deviceReplies` asks of it: one store of records by key, each turn ended on a later tick. */
  const fakeFactory = () => {
    const records = new Map<string, unknown>();
    const later = (work: () => void) => void Promise.resolve().then(work);
    const asked = <T,>(result: T) => ({ result });
    const store = {
      getAllKeys: () => asked([...records.keys()]),
      getAll: () => asked([...records.values()]),
      put: (value: unknown, key: string) => asked(void records.set(key, value)),
      delete: (key: string) => asked(void records.delete(key)),
    };
    const db = {
      objectStoreNames: { contains: () => true },
      createObjectStore: () => store,
      transaction: () => {
        const turn: { objectStore: () => typeof store; oncomplete: null | (() => void); onerror: null; onabort: null; error: null } = { objectStore: () => store, oncomplete: null, onerror: null, onabort: null, error: null };
        later(() => turn.oncomplete?.());
        return turn;
      },
    };
    const factory = {
      open: () => {
        const ask: { result: typeof db; onsuccess: null | (() => void); onupgradeneeded: null; onerror: null; onblocked: null; error: null } = { result: db, onsuccess: null, onupgradeneeded: null, onerror: null, onblocked: null, error: null };
        later(() => ask.onsuccess?.());
        return ask;
      },
    };
    return { factory: factory as unknown as IDBFactory, records };
  };
  it('browserOptions marks the forecast it is given to keep, and no station\'s record', async () => {
    const fake = fakeFactory();
    const world = globalThis as { indexedDB?: IDBFactory };
    const before = world.indexedDB;
    world.indexedDB = fake.factory;
    try {
      const kept = { get: () => null, set: () => undefined };
      const made = browserOptions({ fetch: async () => ({ ok: false, json: async () => null, arrayBuffer: async () => new ArrayBuffer(0) }), root: 'http://127.0.0.1:1/', clock: { seconds: () => 0 }, nextFrame: () => undefined, kept });
      expect(made.replies).not.toBeNull();
      await made.replies!.put({ 'hourly/here.json': { atMs: 7, reply: { a: 1 } }, 'obs/KSEA.json': { atMs: 7, reply: { b: 2 } } });
      expect(await made.replies!.all()).toEqual({ 'hourly/here.json': { atMs: 7, day: true, reply: { a: 1 } }, 'obs/KSEA.json': { atMs: 7, reply: { b: 2 } } });
      expect(fake.records.get('hourly/here.json')).toEqual({ atMs: 7, day: true, reply: { a: 1 } });
      await made.replies!.drop(['hourly/here.json']);
      expect(Object.keys(await made.replies!.all())).toEqual(['obs/KSEA.json']);
    } finally {
      if (before === undefined) delete world.indexedDB;
      else world.indexedDB = before;
    }
  });
});
// Gate only the forecast replies, not the point lookup, station or map.
// The two requests can finish in either order; no wall-clock sleeps.
function forecastGate() {
  type Feed = 'hourly' | 'daily'
  const open = {} as Record<Feed, () => void>
  const ready = {
    hourly: new Promise<void>(resolve => { open.hourly = resolve }),
    daily: new Promise<void>(resolve => { open.daily = resolve }),
  }
  function release(feed?: Feed) {
    if (feed) open[feed]()
    else { open.hourly(); open.daily() }
  }
  const point = read(SEATTLE_POINT) as {
    properties?: { forecast?: string; forecastHourly?: string }
  } | null
  const { forecast, forecastHourly } = point?.properties ?? {}
  if (!forecast || !forecastHourly || forecast === forecastHourly) {
    throw new Error('Seattle point fixture needs two distinct forecast URLs')
  }
  const blocked = new Set<string>()
  let signal!: () => void
  const both = new Promise<void>(resolve => { signal = resolve })
  async function arrived() {
    let timeout: ReturnType<typeof setTimeout> | undefined
    try {
      await Promise.race([both, new Promise<never>((_, reject) => {
        timeout = setTimeout(() => reject(new Error(
          'Seattle forecast requests missing: ' +
          [forecast, forecastHourly].filter(url => !blocked.has(url!)).join(', '),
        )), 2000)
      })])
    } finally {
      clearTimeout(timeout)
    }
  }
  async function hold(url: string) {
    if (url !== forecast && url !== forecastHourly) return
    blocked.add(url)
    if (blocked.size === 2) signal()
    await ready[url === forecastHourly ? 'hourly' : 'daily']
  }
  return { hold, release, blocked, arrived }
}

async function drainForecastWork() {
  // A macrotask boundary drains the entire chain of fixture reads.
  await new Promise<void>(resolve => setImmediate(resolve))
}
