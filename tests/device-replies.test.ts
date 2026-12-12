import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadConfig } from '../src/core/config';
import { parseAddress } from '../src/app/address';
import { createSource } from '../src/data/source';
import { DEVICE_REPLY_OLD_MS, DEVICE_REWRITE_MS, deviceSeed, deviceWrites, path, type DeviceReply, type ReplyStore } from '../src/data/load';
import { browserOptions, deviceReplies } from '../src/data/browser';
import { RECORDED } from './dataSet';

// 12.2: "The newest good reply for each address is kept on the device with the time it was fetched ... It is shown
// only under the limits of 12.1." kit/09-QA-GAUNTLET.md P12: "With the network cut after one visit ... the stored
// data shows with the Updated words." A visit that begins with no connection, or with the weather service down,
// shows the weather of the visit before.

const config = loadConfig();
const at = (address: string) => parseAddress(address, config);
const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.filter((p) => p.id === 'denver-co');
const seattle = manifest.places.filter((p) => p.id === 'seattle-wa');
const reader = (fails: (address: string) => boolean) => async (address: string): Promise<unknown | null> => {
  const file = byAddress.get(address);
  return file && !fails(address) ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
};
const wait = async (): Promise<void> => undefined;
const address = at('/');
const alerts = (a: string) => a.includes('/alerts/');
/** A device's store of replies, in memory. */
const device = () => {
  const kept: Record<string, DeviceReply> = {};
  const store: ReplyStore = {
    all: async () => ({ ...kept }),
    put: async (replies) => void Object.assign(kept, replies),
    drop: async (files) => files.forEach((file) => delete kept[file]),
  };
  return { kept, store };
};
/** A first visit that answers, so the device holds its replies. */
const visited = async () => {
  const d = device();
  const source = createSource(config, address, { outside: reader(() => false), wait, livePlaces: denver, replies: d.store });
  await source.load(address, RECORDED_AT);
  expect(source.values(address, RECORDED_AT).get('now.temp')?.text).toBe('36°');
  return d;
};

describe('the device keeps the replies of a visit, and the next visit begins with them', () => {
  it('a round that answers writes the place\'s own files, and never the warnings or the data repo\'s', async () => {
    const d = await visited();
    const files = Object.keys(d.kept);
    expect(files).toContain(path.point('denver-co'));
    expect(files).toContain(path.stations('denver-co'));
    expect(files).toContain(path.hourly('denver-co'));
    expect(files).toContain(path.forecast('denver-co'));
    expect(files).toContain(path.grid('denver-co'));
    expect(files.some((file) => file.startsWith('obs/'))).toBe(true);
    expect(files).not.toContain(path.alerts);
    expect(files.every((file) => /^(points|stations|obs|obslist|hourly|forecast|grid)\//.test(file))).toBe(true);
    expect(Object.values(d.kept).every((entry) => entry.atMs === RECORDED_AT)).toBe(true);
  });
  it('a first round keeps each reply as it lands: a visitor who leaves before the round is whole finds the weather next time', async () => {
    const d = device();
    // The warnings never answer in this visit, so its round never ends.
    const hung = new Promise<unknown | null>(() => undefined);
    const outside = (a: string): Promise<unknown | null> => (alerts(a) ? hung : reader(() => false)(a));
    const first = createSource(config, address, { outside, wait, livePlaces: denver, replies: d.store });
    void first.load(address, RECORDED_AT);
    for (let i = 0; i < 200 && !(path.hourly('denver-co') in d.kept && path.grid('denver-co') in d.kept && path.forecast('denver-co') in d.kept); i += 1) await new Promise((done) => setTimeout(done, 5));
    expect(Object.keys(d.kept)).toContain(path.point('denver-co'));
    expect(Object.keys(d.kept)).toContain(path.hourly('denver-co'));
    expect(Object.keys(d.kept)).not.toContain(path.alerts);
    const next = createSource(config, address, { outside: reader(() => true), wait, livePlaces: denver, replies: d.store });
    await next.load(address, RECORDED_AT + 10 * MINUTE);
    expect(next.values(address, RECORDED_AT + 10 * MINUTE).get('now.temp')?.text).toBe('36°');
  });

  it('the next visit has no connection: `offline` over the weather the device kept', async () => {
    const d = await visited();
    const later = RECORDED_AT + 20 * MINUTE;
    const source = createSource(config, address, { outside: reader(() => true), wait, livePlaces: denver, replies: d.store });
    await source.load(address, later);
    const v = source.values(address, later);
    expect(v.state).toBe('offline');
    expect(v.get('now.temp')?.text).toBe('36°');
    expect(v.get('day[1].high')).toBeDefined();
    expect(source.log().join('\n')).toContain('The replies the device kept are shown until this visit answers (12.2).');
    // With no store the same visit has nothing to show.
    const bare = createSource(config, address, { outside: reader(() => true), wait, livePlaces: denver });
    await bare.load(address, later);
    expect(bare.values(address, later).state).toBe('offline');
    expect(bare.values(address, later).get('now.temp')).toBeUndefined();
  });
  it('the next visit finds the weather service down while the warnings answer: the kept weather stands, with no note', async () => {
    const d = await visited();
    const later = RECORDED_AT + 20 * MINUTE;
    const source = createSource(config, address, { outside: reader((a) => !alerts(a)), wait, livePlaces: denver, replies: d.store });
    await source.load(address, later);
    const v = source.values(address, later);
    expect(v.state).toBeNull();
    expect(v.get('now.temp')?.text).toBe('36°');
    expect(v.get('day[1].high')).toBeDefined();
  });
  it('while the next visit\'s calls are still out the kept weather is on screen, and the warnings are not called down', async () => {
    const d = await visited();
    const later = RECORDED_AT + 20 * MINUTE;
    let release: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const answers = reader(() => false);
    const source = createSource(config, address, { outside: async (a) => (await gate, answers(a)), wait, livePlaces: denver, replies: d.store });
    let told = 0;
    source.onChange(() => (told += 1));
    const round = source.load(address, later);
    for (let i = 0; i < 20; i += 1) await Promise.resolve();
    const v = source.values(address, later);
    expect(told).toBeGreaterThan(0);
    expect(v.get('now.temp')?.text).toBe('36°');
    expect(v.state).not.toBe('source-down');
    expect(v.state).not.toBe('loading');
    expect(v.get('places.headline')?.text ?? '').not.toContain('Quiet');
    release();
    await round;
    const after = source.values(address, later);
    expect(after.state).toBeNull();
    expect(after.get('now.temp')?.text).toBe('36°');
  });
  it('kept replies over 12 hours old are not shown, and are dropped', async () => {
    const d = await visited();
    const later = RECORDED_AT + DEVICE_REPLY_OLD_MS + MINUTE;
    const source = createSource(config, address, { outside: reader(() => true), wait, livePlaces: denver, replies: d.store });
    await source.load(address, later);
    expect(source.values(address, later).state).toBe('offline');
    expect(source.values(address, later).get('now.temp')).toBeUndefined();
    expect(Object.keys(d.kept)).toEqual([]);
  });
  it('a place in view the device holds nothing of opens as before, whatever else is kept', async () => {
    const d = await visited();
    const later = RECORDED_AT + 20 * MINUTE;
    const source = createSource(config, address, { outside: reader(() => true), wait, livePlaces: seattle, replies: d.store });
    await source.load(address, later);
    expect(source.values(address, later).state).toBe('offline');
    expect(source.values(address, later).get('now.temp')).toBeUndefined();
  });
  it('a store that fails changes nothing: the visit answers as it would with none', async () => {
    const broken: ReplyStore = { all: async () => Promise.reject(new Error('no store')), put: async () => Promise.reject(new Error('full')), drop: async () => Promise.reject(new Error('no store')) };
    const source = createSource(config, address, { outside: reader(() => false), wait, livePlaces: denver, replies: broken });
    await source.load(address, RECORDED_AT);
    expect(source.values(address, RECORDED_AT).state).toBeNull();
    expect(source.values(address, RECORDED_AT).get('now.temp')?.text).toBe('36°');
  });
});

describe('deviceSeed and deviceWrites', () => {
  const NOW = 1_800_000_000_000;
  const place = { id: 'denver-co', name: 'Denver', state: 'CO', latitude: 39.7, longitude: -105 };
  const entry = (ageMs: number, reply: unknown = { a: 1 }): DeviceReply => ({ atMs: NOW - ageMs, reply });
  it('seeds from young replies when the place in view has its POINT and a forecast; names the rest as old', () => {
    const kept = { [path.point('denver-co')]: entry(HOUR), [path.hourly('denver-co')]: entry(HOUR), [path.grid('denver-co')]: entry(DEVICE_REPLY_OLD_MS), [path.alerts]: entry(MINUTE), [path.obs('KBJC')]: entry(-MINUTE), 'obs/KAPA.json': { atMs: 'x', reply: {} } as unknown as DeviceReply };
    const { set, old } = deviceSeed([place], kept, NOW);
    expect(Object.keys(set!.files).sort()).toEqual([path.hourly('denver-co'), path.point('denver-co')].sort());
    expect(old.sort()).toEqual([path.alerts, path.grid('denver-co'), 'obs/KAPA.json', path.obs('KBJC')].sort());
  });
  it('gives no set without the POINT, without a forecast, or with no place', () => {
    expect(deviceSeed([place], { [path.hourly('denver-co')]: entry(HOUR) }, NOW).set).toBeNull();
    expect(deviceSeed([place], { [path.point('denver-co')]: entry(HOUR), [path.obs('KBJC')]: entry(HOUR) }, NOW).set).toBeNull();
    expect(deviceSeed([], { [path.point('denver-co')]: entry(HOUR), [path.hourly('denver-co')]: entry(HOUR) }, NOW).set).toBeNull();
    expect(deviceSeed([place], {}, NOW)).toEqual({ set: null, old: [] });
  });
  it('writes a reply once, again when its own time changes, and again after three hours', () => {
    const written = new Map<string, string>();
    const hourly = (updateTime: string) => ({ properties: { updateTime } });
    const raw = (updateTime: string) => ({ manifest: {}, files: { [path.hourly('denver-co')]: hourly(updateTime), [path.alerts]: { features: [] }, [path.grid('denver-co')]: null, [path.forecast('denver-co')]: { properties: { updateTime: 'f' } } } });
    const first = deviceWrites(raw('a'), [path.forecast('denver-co')], written, NOW);
    expect(Object.keys(first)).toEqual([path.hourly('denver-co')]);
    expect(first[path.hourly('denver-co')]).toEqual({ atMs: NOW, reply: hourly('a') });
    expect(Object.keys(deviceWrites(raw('a'), [], written, NOW + 5 * MINUTE)).sort()).toEqual([path.forecast('denver-co')]);
    expect(Object.keys(deviceWrites(raw('a'), [], written, NOW + 10 * MINUTE))).toEqual([]);
    expect(Object.keys(deviceWrites(raw('b'), [], written, NOW + 15 * MINUTE))).toEqual([path.hourly('denver-co')]);
    expect(Object.keys(deviceWrites(raw('b'), [], written, NOW + 15 * MINUTE + DEVICE_REWRITE_MS)).sort()).toEqual([path.forecast('denver-co'), path.hourly('denver-co')].sort());
  });
});

describe('the browser\'s store', () => {
  it('is null where the browser has no IndexedDB, and capture is given none', () => {
    expect(deviceReplies(undefined)).toBeNull();
    const kept = { get: () => null, set: () => undefined };
    expect(browserOptions({ fetch: async () => ({ ok: false, json: async () => null, arrayBuffer: async () => new ArrayBuffer(0) }), root: 'http://127.0.0.1:1/', clock: null, nextFrame: null, kept }).replies).toBeNull();
  });
});
