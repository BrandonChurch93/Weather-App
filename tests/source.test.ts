import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import { parseAddress } from '../src/app/address';
import { createSource } from '../src/data/source';
import { shippedKinds } from '../src/data/shipped';
import { browserOptions, outsideReader, sameOriginReader, waitOn } from '../src/data/browser';
import { ALLOWED_HOSTS, DATA_REPO, readSavedPlaces, writeSavedPlaces } from '../src/data/load';
import { RECORDED, fromDisk } from './dataSet';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const config = loadConfig();
const ROOT = join(__dirname, '..');
const repo = (address: string) => fromDisk(join(ROOT, address));
const at = (address: string) => parseAddress(address, config);
const INSTANT = Date.parse(config.showcase.moment);

describe('the source: the showcase day', () => {
  it('gives the figures of the showcase day through the shipped files', async () => {
    const address = at('/?mode=capture');
    const source = createSource(config, address);
    expect(source.values(address, INSTANT).state).toBe('loading');
    await source.load(address);
    const v = source.values(address, INSTANT);
    const text = (name: string) => v.get(name)?.text;
    expect(v.mode).toBe('showcase');
    expect(v.state).toBeNull();
    expect(v.instantMs).toBe(INSTANT);
    expect(text('now.temp')).toBe('64°');
    expect(text('now.feels')).toContain('62°');
    expect(text('day[0].high')).toBe('84°');
    expect(text('day[0].low')).toBe('57°');
    expect(text('wind.speed')).toBe('9 mph');
    expect(text('wind.dir')).toBe('W');
    expect(text('wind.gust')).toContain('17');
    expect(text('hum.value')).toBe('71%');
    expect(text('pres.value')).toBe('29.92 in');
    expect(text('sun.set')).toBe('8:30 PM');
  });
});

describe('the source: the 25 kinds', () => {
  it('has a shipped set for every kind of the config', () => {
    expect(shippedKinds()).toEqual(Object.keys(config.kinds).sort());
  });
  it.each(Object.keys(config.kinds))('%s gives its own set', async (kind) => {
    const address = at(`/?mode=capture&kind=${kind}`);
    const source = createSource(config, address);
    await source.load(address);
    const v = source.values(address, INSTANT);
    expect(v.state).toBeNull();
    expect(v.get('now.temp')?.text).toMatch(/^-?\d+°$/);
    expect(v.get('now.kind')?.raw).toBe(kind);
  });
});

describe('the source: a recorded day', () => {
  it('plays the recorded day at its own instant', async () => {
    const address = at('/?recorded=20261205T0639Z&kind=thunderstorm&time=13:00');
    const source = createSource(config, address, { sameOrigin: repo });
    await source.load(address);
    const v = source.values(address, INSTANT);
    expect(v.recorded).toBe('20261205T0639Z');
    expect(v.mode).toBe('showcase');
    expect(v.instantMs).toBe(Date.parse('2026-12-05T06:39:00Z'));
    expect(v.get('now.temp')?.text).toMatch(/°$/);
    expect(source.log().join('\n')).toContain('kind and time are ignored');
  });
});

describe('the source: a recorded day refuses an authored file', () => {
  it('a recorded address whose folder holds an authored set is refused and the address is read without it', async () => {
    // The showcase day's files, served where a recorded day would be: every one carries "authored": true in its list.
    const forged: typeof repo = (address) => repo(address.replace('data/recorded/20990101T0000Z', 'data/showcase/day'));
    const address = at('/?mode=capture&recorded=20990101T0000Z');
    const source = createSource(config, address, { sameOrigin: forged });
    await source.load(address);
    const v = source.values(address, INSTANT);
    expect(v.recorded).toBeNull();
    expect(source.log().join('\n')).toMatch(/authored file.*refused/);
    // In capture the address then shows the showcase day, from the shipped files.
    expect(v.get('now.temp')?.text).toBe('64°');
  });
  it('an id with no folder is ignored and logged: the showcase day in capture, Live for a visitor', async () => {
    const address = at('/?mode=capture&recorded=20000101T0000Z');
    const source = createSource(config, address, { sameOrigin: repo });
    await source.load(address);
    expect(source.values(address, INSTANT).get('now.temp')?.text).toBe('64°');
    expect(source.log().join('\n')).toContain('recorded=20000101T0000Z has no folder');
    const visitor = at('/?recorded=20000101T0000Z');
    const live = createSource(config, visitor, { sameOrigin: repo });
    await live.load(visitor);
    expect(live.values(visitor, INSTANT).mode).toBe('live');
  });
  it('with no same-origin reader (dist) no recorded day plays', async () => {
    const address = at('/?mode=capture&recorded=20261205T0639Z');
    const source = createSource(config, address);
    await source.load(address);
    expect(source.values(address, INSTANT).recorded).toBeNull();
  });
});

describe('the source: Live on a fake reader', () => {
  const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
  const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
  const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
  const denver = manifest.places.filter((p) => p.id === 'denver-co');
  /** Answers with the recorded replies at their own addresses, except those the test fails. */
  const reader = (fails: (address: string) => boolean, called: string[] = []) => async (address: string): Promise<unknown | null> => {
    called.push(address);
    const file = byAddress.get(address);
    return file && !fails(address) ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
  };
  const wait = async (): Promise<void> => undefined;
  const address = at('/');

  it('is `loading` until the first replies, then gives the values, and calls no host but the one allowed', async () => {
    const called: string[] = [];
    const source = createSource(config, address, { outside: reader(() => false, called), wait, livePlaces: denver });
    let told = 0;
    source.onChange(() => (told += 1));
    expect(source.values(address, RECORDED_AT).state).toBe('loading');
    expect(source.scene(address, RECORDED_AT)).toBeNull();
    await source.load(address, RECORDED_AT);
    const v = source.values(address, RECORDED_AT);
    expect(v.mode).toBe('live');
    expect(v.state).toBeNull();
    expect(v.get('now.temp')?.text).toBe('36°');
    expect(source.scene(address, RECORDED_AT)?.get('now.temp')?.raw).toBeTypeOf('number');
    expect(told).toBeGreaterThan(0);
    expect(called.every((a) => new URL(a).host === 'api.weather.gov')).toBe(true);
  });
  it('`stale`: readings over 90 minutes old set the state and give their time', async () => {
    const later = RECORDED_AT + 3 * 60 * 60 * 1000;
    const source = createSource(config, address, { outside: reader(() => false), wait, livePlaces: denver });
    await source.load(address, later);
    const v = source.values(address, later);
    expect(v.state).toBe('stale');
    expect(v.updated?.('reading')?.text).toMatch(/^\d{1,2}:\d{2} [AP]M$/);
    expect(v.get('now.temp')?.text).toBe('36°');
  });
  it('`source-down`: the forecast fails after its retries while the stations answer', async () => {
    const waits: number[] = [];
    const source = createSource(config, address, { outside: reader((a) => a.includes('/gridpoints/') && !a.endsWith('/stations')), wait: async (ms) => void waits.push(ms), livePlaces: denver });
    await source.load(address, RECORDED_AT);
    const v = source.values(address, RECORDED_AT);
    expect(v.state).toBe('source-down');
    expect(v.down).toBe('forecast');
    expect(v.get('now.temp')?.text).toBe('36°');
    expect(v.get('day[0].high')).toBeUndefined();
    expect(waits.filter((ms) => ms === 5000).length).toBeGreaterThan(0);
    expect(waits.filter((ms) => ms === 30000).length).toBeGreaterThan(0);
  });
  it('`source-down`: ALERTS fails, so the note is about warnings and nothing says Quiet', async () => {
    const source = createSource(config, address, { outside: reader((a) => a.includes('/alerts/')), wait, livePlaces: denver });
    await source.load(address, RECORDED_AT);
    const v = source.values(address, RECORDED_AT);
    expect(v.state).toBe('source-down');
    expect(v.down).toBe('warnings');
    expect(v.get('places.headline')?.text ?? '').not.toContain('Quiet');
  });
  it('`no-storm`: ALERTS answered with no warning, so a Storm address is told there is none; a failed ALERTS is never this', async () => {
    const storm = { ...address, route: 'storm' as const };
    const quiet = createSource(config, address, { outside: reader(() => false), wait, livePlaces: denver });
    await quiet.load(storm, RECORDED_AT);
    expect(quiet.values(storm, RECORDED_AT).count('storm')).toBe(0);
    expect(quiet.values(storm, RECORDED_AT).state).toBe('no-storm');
    expect(quiet.values({ ...address, route: 'warning' as const }, RECORDED_AT).state).toBe('no-storm');
    expect(quiet.values(address, RECORDED_AT).state).toBeNull();
    const failing = createSource(config, address, { outside: reader((a) => a.includes('/alerts/')), wait, livePlaces: denver });
    await failing.load(storm, RECORDED_AT);
    expect(failing.values(storm, RECORDED_AT).state).toBe('source-down');
    const day = createSource(config, at('/storm?mode=capture'));
    await day.load(at('/storm?mode=capture'));
    expect(day.values(at('/storm?mode=capture'), INSTANT).count('storm')).toBeGreaterThan(0);
    expect(day.values(at('/storm?mode=capture'), INSTANT).state).toBeNull();
  });
  it('`offline`: every call fails; what was held stays on screen', async () => {
    let failing = false;
    const source = createSource(config, address, { outside: reader(() => failing), wait, livePlaces: denver });
    await source.load(address, RECORDED_AT);
    failing = true;
    const later = RECORDED_AT + 6 * 60 * 1000;
    await source.load(address, later);
    const v = source.values(address, later);
    expect(v.state).toBe('offline');
    expect(v.get('now.temp')?.text).toBe('36°');
    const none = createSource(config, address, { outside: reader(() => true), wait, livePlaces: denver });
    await none.load(address, RECORDED_AT);
    expect(none.values(address, RECORDED_AT).state).toBe('offline');
    expect(none.values(address, RECORDED_AT).get('now.temp')).toBeUndefined();
  });
  it('asks again, without being waited on, once what it holds is five minutes old', async () => {
    const called: string[] = [];
    const source = createSource(config, address, { outside: reader(() => false, called), wait, livePlaces: denver });
    await source.load(address, RECORDED_AT);
    const first = called.length;
    source.values(address, RECORDED_AT + 59 * 1000);
    expect(called.length).toBe(first);
    source.values(address, RECORDED_AT + 5 * 60 * 1000);
    await source.load(address, RECORDED_AT + 5 * 60 * 1000);
    expect(called.length).toBeGreaterThan(first);
  });
});

describe('the source: Live, what DATA asks beyond the first round', () => {
  const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
  const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
  const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
  const denver = manifest.places.filter((p) => p.id === 'denver-co');
  const answer = (address: string): unknown | null => {
    const file = byAddress.get(address);
    return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
  };
  const wait = async (): Promise<void> => undefined;
  const address = at('/');
  const settle = async () => {
    for (let i = 0; i < 50; i += 1) await Promise.resolve();
  };

  it('shows a value when its reply lands, not after the whole round: a forecast call that hangs holds back nothing but itself', async () => {
    let release: () => void = () => undefined;
    const hung = new Promise<void>((resolve) => (release = resolve));
    const outside = async (a: string) => {
      if (a.endsWith('/forecast/hourly')) await hung;
      return answer(a);
    };
    const source = createSource(config, address, { outside, wait, livePlaces: denver });
    const whole = source.load(address, RECORDED_AT);
    await settle();
    const early = source.values(address, RECORDED_AT);
    expect(early.get('now.temp')?.text).toBe('36°');
    expect(early.state).toBeNull();
    expect(early.down).toBeNull();
    expect(early.get('hour[2].temp')).toBeUndefined();
    release();
    await whole;
    const late = source.values(address, RECORDED_AT);
    expect(late.get('now.temp')?.text).toBe('36°');
    expect(late.get('hour[2].temp')?.text).toMatch(/°$/);
  });
  it('`storm-ended`: a storm on screen that leaves the warnings keeps its last facts and is called ended', async () => {
    // The warnings of the showcase day, read as a plain reply: Live refuses a file marked as written by hand (10.1).
    const { authored: _mark, ...day } = JSON.parse(readFileSync(join(RECORDED, '..', '..', 'showcase', 'day', 'alerts.json'), 'utf8')) as { authored: unknown; features: unknown[] };
    let warned = true;
    const outside = async (a: string) => (a.includes('/alerts/') ? (warned ? day : { ...day, features: [] }) : answer(a));
    const source = createSource(config, address, { outside, wait, livePlaces: denver });
    await source.load(address, INSTANT);
    const id = source.values(address, INSTANT).ids('storm')[0]!;
    const storm = { ...address, route: 'storm' as const, storm: id };
    const until = source.values(storm, INSTANT).get('storm.until')?.text;
    expect(until).toMatch(/^Until /);
    expect(source.values(storm, INSTANT).state).not.toBe('storm-ended');
    warned = false;
    source.values(storm, INSTANT + 61 * 1000);
    await settle();
    const after = source.values(storm, INSTANT + 61 * 1000);
    expect(after.count('storm')).toBe(0);
    expect(after.state).toBe('storm-ended');
    expect(after.get('storm.until')?.text).toBe(until);
    expect(after.get('warning.event')?.text).toBe(source.values(storm, INSTANT + 61 * 1000).get('warning.event')?.text);
    // A storm never shown is not "ended": with none left the Map draws.
    expect(source.values({ ...storm, storm: 'never-seen' }, INSTANT + 61 * 1000).state).toBe('no-storm');
    expect(source.values(address, INSTANT + 61 * 1000).state).not.toBe('storm-ended');
  });
  it('asks the warnings alone again after 60 seconds, and the time ticks with no other call', async () => {
    const called: string[] = [];
    const outside = async (a: string) => {
      called.push(a);
      return answer(a);
    };
    const source = createSource(config, address, { outside, wait, livePlaces: denver });
    await source.load(address, RECORDED_AT);
    const first = called.length;
    const before = source.values(address, RECORDED_AT).get('place.time')?.text;
    source.values(address, RECORDED_AT + 61 * 1000);
    await settle();
    expect(called.slice(first)).toEqual(['https://api.weather.gov/alerts/active?event=Severe%20Thunderstorm%20Warning,Tornado%20Warning']);
    const after = source.values(address, RECORDED_AT + 61 * 1000).get('place.time')?.text;
    expect(before).toBe('11:39 PM');
    expect(after).toBe('11:40 PM');
  });
  it('warnings that stop answering are unknown, never quiet', async () => {
    let down = false;
    const outside = async (a: string) => (down && a.includes('/alerts/') ? null : answer(a));
    const source = createSource(config, address, { outside, wait, livePlaces: denver });
    await source.load(address, RECORDED_AT);
    expect(source.values(address, RECORDED_AT).state).toBeNull();
    down = true;
    source.values(address, RECORDED_AT + 61 * 1000);
    await settle();
    const v = source.values(address, RECORDED_AT + 61 * 1000);
    expect(v.state).toBe('source-down');
    expect(v.down).toBe('warnings');
  });
  it('keeps POINT and STATIONS on the device for 7 days per place, and reads the saved places from it', async () => {
    const text = new Map<string, string>();
    const kept = { get: (key: string) => text.get(key) ?? null, set: (key: string, value: string) => void text.set(key, value) };
    writeSavedPlaces(kept, denver.map((p) => ({ ...p, isCurrent: true })));
    expect(readSavedPlaces(kept).map((p) => p.id)).toEqual(['denver-co']);
    const called: string[] = [];
    const outside = async (a: string) => {
      called.push(a);
      return answer(a);
    };
    const isKept = (a: string) => a.includes('/points/') || a.endsWith('/stations');
    const one = createSource(config, address, { outside, wait, kept });
    await one.load(address, RECORDED_AT);
    expect(one.values(address, RECORDED_AT).get('now.temp')?.text).toBe('36°');
    expect(called.filter(isKept).length).toBe(2);
    called.length = 0;
    const two = createSource(config, address, { outside, wait, kept });
    await two.load(address, RECORDED_AT + 6 * 24 * 3600 * 1000);
    expect(called.filter(isKept).length).toBe(0);
    expect(called.length).toBeGreaterThan(0);
    // A kept reply lands in the turn that asks: a page that reads the values when it is told starts no second round.
    const round = called.length;
    called.length = 0;
    const told = createSource(config, address, { outside, wait, kept });
    told.onChange(() => void told.values(address, RECORDED_AT + 1000));
    void told.values(address, RECORDED_AT + 1000);
    await told.load(address, RECORDED_AT + 1000);
    expect(called.length).toBe(round);
    expect(new Set(called).size).toBe(called.length);
    called.length = 0;
    const three = createSource(config, address, { outside, wait, kept });
    await three.load(address, RECORDED_AT + 7 * 24 * 3600 * 1000);
    expect(called.filter(isKept).length).toBe(2);
  });
  it('on the Map says which note the data repo owes: `radar` with no list, `rain-map` with no rain to draw, none on the other layers', async () => {
    const map = { ...address, route: 'map' as const };
    const iso = (ms: number) => new Date(ms).toISOString();
    const HOUR = 3600 * 1000;
    const hourOf = Math.floor(RECORDED_AT / HOUR) * HOUR;
    const list = (rainAgeMs: number | null, forecastRain: boolean) => ({
      schema: 1,
      families: {
        ...(rainAgeMs === null ? {} : { rain: { meta: 'rain/meta.json', files: [{ path: 'rain/a.png', valid: iso(RECORDED_AT - rainAgeMs) }] } }),
        forecast: { meta: 'forecast/r/meta.json', files: [{ valid: iso(hourOf), files: forecastRain ? ['forecast/r/rain-f02.png', 'forecast/r/pres-f02.png'] : ['forecast/r/pres-f02.png'] }] },
      },
    });
    const seen = async (index: unknown | null, at = map) => {
      const called: string[] = [];
      const source = createSource(config, address, {
        outside: async (a) => {
          called.push(a);
          return a === `${DATA_REPO}index.json` ? index : a.startsWith(DATA_REPO) ? null : answer(a);
        },
        outsideBytes: async () => null,
        wait,
        livePlaces: denver,
      });
      await source.load(at, RECORDED_AT);
      source.values(at, RECORDED_AT);
      await new Promise<void>((resolve) => source.onChange(resolve));
      const v = source.values(at, RECORDED_AT);
      return { state: v.state, down: v.down, asked: called.filter((a) => a === `${DATA_REPO}index.json`).length };
    };
    expect(await seen(list(10 * 60 * 1000, false))).toMatchObject({ state: null, down: null, asked: 1 });
    expect(await seen(list(61 * 60 * 1000, true))).toMatchObject({ state: null, down: null });
    expect(await seen(list(61 * 60 * 1000, false))).toMatchObject({ state: 'source-down', down: 'rain-map' });
    expect(await seen(list(null, false))).toMatchObject({ state: 'source-down', down: 'rain-map' });
    expect(await seen(list(null, false), { ...map, layer: 'wind' as const })).toMatchObject({ state: null, down: null });
    expect(await seen(null)).toMatchObject({ state: 'source-down', down: 'radar' });
    expect(await seen({ families: 3 }, { ...map, layer: 'wind' as const })).toMatchObject({ state: 'source-down', down: 'radar' });
    // Off the Map the list is not asked for at all.
    const called: string[] = [];
    const off = createSource(config, address, { outside: async (a) => (called.push(a), a.startsWith(DATA_REPO) ? null : answer(a)), outsideBytes: async () => null, wait, livePlaces: denver });
    await off.load(address, RECORDED_AT);
    off.values(address, RECORDED_AT);
    expect(called.includes(`${DATA_REPO}index.json`)).toBe(false);
  });
  it('reads STORMS and the aurora grid from the data repo only when it is given a reader for its pictures, and the `pres` steps only on Pressure', async () => {
    const called: string[] = [];
    const outside = async (a: string) => {
      called.push(a);
      return answer(a);
    };
    const plain = createSource(config, address, { outside, wait, livePlaces: denver });
    await plain.load(address, RECORDED_AT);
    expect(called.some((a) => a.startsWith(DATA_REPO))).toBe(false);
    called.length = 0;
    const withRepo = createSource(config, address, { outside, wait, livePlaces: denver, outsideBytes: async () => null });
    await withRepo.load(address, RECORDED_AT);
    expect([...new Set(called.filter((a) => a.startsWith(DATA_REPO)))].sort()).toEqual([`${DATA_REPO}sky/aurora.json`, `${DATA_REPO}storms/index.json`]);
    expect(withRepo.values(address, RECORDED_AT).get('now.temp')?.text).toBe('36°');
    called.length = 0;
    withRepo.values(at('/pressure'), RECORDED_AT);
    await settle();
    expect(called).toEqual([`${DATA_REPO}index.json`]);
    expect(ALLOWED_HOSTS.live).toEqual(['api.weather.gov', 'brandonchurch93.github.io']);
    expect(ALLOWED_HOSTS.showcase).toEqual([]);
    expect(ALLOWED_HOSTS.recorded).toEqual([]);
  });
  it('the data repo index is checked again with its host; no other call turns the cache off', async () => {
    const seen: [string, unknown][] = [];
    const fetchOf = async (a: string, init?: { cache: 'no-cache' }) => {
      seen.push([a, init]);
      return { ok: true, json: async () => ({}), arrayBuffer: async () => new ArrayBuffer(0) };
    };
    const read = outsideReader(fetchOf);
    await read(`${DATA_REPO}index.json`);
    await read(`${DATA_REPO}sky/aurora.json`);
    await read('https://api.weather.gov/points/39.7392,-104.9903');
    expect(seen.map(([, init]) => init)).toEqual([{ cache: 'no-cache' }, undefined, undefined]);
  });
});

describe('the source: the browser readers', () => {
  it('a wait is counted on the given clock, one frame at a time, with no timer', async () => {
    let now = 0;
    const frames: (() => void)[] = [];
    const waiting = waitOn({ seconds: () => now }, (step) => frames.push(step));
    let done = false;
    void waiting(5000).then(() => (done = true));
    now = 4.9;
    frames.shift()!();
    await Promise.resolve();
    expect(done).toBe(false);
    now = 5;
    frames.shift()!();
    await Promise.resolve();
    expect(done).toBe(true);
  });
  it('a path the host answers with the app page is absent', async () => {
    const read = sameOriginReader(async () => ({ ok: true, json: async () => JSON.parse('<!doctype html>'), arrayBuffer: async () => new ArrayBuffer(0) }), 'http://127.0.0.1:1/');
    expect(await read('data/recorded/x/manifest.json')).toBeNull();
  });
  it('in capture no outside reader is made', () => {
    const made = browserOptions({ fetch: async () => ({ ok: false, json: async () => null, arrayBuffer: async () => new ArrayBuffer(0) }), root: 'http://127.0.0.1:1/', clock: null, nextFrame: null });
    expect(made.outside).toBeNull();
  });
});

describe('the source: the air of a scene (air.*, for scenes only)', () => {
  const air = async (kind: string) => {
    const address = at(`/?mode=capture&kind=${kind}`);
    const source = createSource(config, address);
    await source.load(address);
    const v = source.scene(address, INSTANT);
    return (name: string) => v?.get(name)?.raw;
  };
  it('fog: 400 m of visibility in miles, a full cover, no rain rate, no snow word', async () => {
    const raw = await air('fog');
    expect((raw('air.visibility') as number) * 1609.344).toBeCloseTo(400, 3);
    expect(raw('air.cover')).toBe(100);
    expect(raw('air.rain')).toBeUndefined();
    expect(raw('air.snow')).toBeUndefined();
  });
  it('snow and blizzard carry the strength word; rain does not', async () => {
    expect((await air('snow'))('air.snow')).toBe('moderate');
    expect((await air('blizzard'))('air.snow')).toBe('moderate');
    expect((await air('rain'))('air.snow')).toBeUndefined();
  });
  it('sunny: a cover of 5 percent', async () => {
    expect((await air('sunny'))('air.cover')).toBe(5);
  });
  it('a kind set whose rain amount spans days gives no rain rate: the scene keeps the figure of the kind', async () => {
    expect((await air('heavy_rain'))('air.rain')).toBeUndefined();
  });
});
