// A KEPT REPLY STANDS ONLY FOR THE ADDRESS IT IS OF. kit/spec 12.2 keeps "the newest good reply for each address", and
// a place's files are named by the place's id (hourly/here.json). A town's id is one address for good. The device's
// own place is one id wherever the device stands. MEASURED on the app as it was, Dec 18, 2026, 4:08 AM MT (a visit
// near Seattle, then one 20 minutes on at Denver, through the whole value source, no call leaving the machine):
//   with the forecast's calls failing at Denver: "Denver, Colorado", the device's own place, over Seattle's hours (45°)
//     and Seattle's week (48°);
//   with the list of stations failing at Denver: "Denver, Colorado" over a reading of 48° from Seattle's station,
//     as a reading of now, with no note.
// Held here (src/data/load.ts, `PLACE_FILE`, `withHeldReplies`, `deviceWrites`, `deviceSeed`):
//   1. a reply of the round before stands in for a failed call only when the place's POINT names the same address for
//      it now; with no POINT in this round the place of the round before stands whole, its name with its numbers;
//   2. the device keeps, with a place's POINT and the four files its POINT names, the address each is of, and writes
//      one again when its address changes though its hour and its own time are the same;
//   3. the device's replies are read for a place only as replies of the addresses its kept POINT names, and one of
//      another address is dropped; the kept POINT itself is read whatever position it was asked for (a device some
//      yards on keeps its weather, under the kept POINT's own name); a reply kept before this (it says no address)
//      is read as it was;
//   4. through the whole value source: the two visits above show Denver's own numbers or none, never Seattle's, and
//      no forecast in the place of a reading; the visit after them, with no connection, the same;
//   5. what must not be lost: a device some yards on, in the same grid cell, keeps the forecast of the visit before
//      when the forecast's calls fail (the fault of Dec 12, 2026 that `withHeldReplies` was written for).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { HERE, deviceSeed, deviceWrites, path, pointAddress, withHeldReplies, type DeviceReply, type Kept, type LivePlace, type RawSet, type ReplyStore } from '../src/data/load';
import { parsePoint } from '../src/data/parse';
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
const DENVER_POINT = pointAddress(town('denver-co').latitude, town('denver-co').longitude);
const SEATTLE = read(SEATTLE_POINT);
const DENVER = read(DENVER_POINT);
/** The device near Seattle, some yards on in the same grid cell, and at Denver. Neither town's own address. */
const P1: [number, number] = [47.61, -122.33];
const P1_ON: [number, number] = [47.6101, -122.3301];
const P2: [number, number] = [39.75, -104.99];
const at = (p: [number, number]): string => pointAddress(p[0], p[1]);
const own = (p: [number, number]): LivePlace => ({ id: HERE, name: null, state: null, latitude: p[0], longitude: p[1], isCurrent: true });
const NOW = Date.parse('2026-12-05T06:39:00Z');
const MINUTE = 60 * 1000;
const FOUR = [path.stations(HERE), path.hourly(HERE), path.forecast(HERE), path.grid(HERE)];

describe('a reply of the round before, and the address it is of', () => {
  const before = (): RawSet => ({
    manifest: { places: [own(P1)] },
    files: { [path.point(HERE)]: SEATTLE, [path.stations(HERE)]: { s: 1 }, [path.hourly(HERE)]: { h: 1 }, [path.forecast(HERE)]: { f: 1 }, [path.grid(HERE)]: { g: 1 }, [path.obs('KBFI')]: { o: 1 }, [path.point('denver-co')]: DENVER, [path.hourly('denver-co')]: { d: 1 } },
  });
  it('does not stand in at a place whose POINT names another address now; a town\'s and a station\'s do as before', () => {
    const fresh: RawSet = { manifest: { places: [own(P2)] }, files: { [path.point(HERE)]: DENVER, [path.hourly(HERE)]: null } };
    expect(withHeldReplies(fresh, before()).sort()).toEqual([path.hourly('denver-co'), path.obs('KBFI'), path.point('denver-co')].sort());
    for (const file of FOUR) expect(fresh.files[file] ?? null, file).toBeNull();
    expect(fresh.files[path.point(HERE)]).toBe(DENVER);
  });
  it('stands in at a place whose POINT names the same addresses, whatever the position', () => {
    const fresh: RawSet = { manifest: { places: [own(P1_ON)] }, files: { [path.point(HERE)]: SEATTLE } };
    expect(withHeldReplies(fresh, before()).sort()).toEqual([...FOUR, path.hourly('denver-co'), path.obs('KBFI'), path.point('denver-co')].sort());
    expect(fresh.files[path.hourly(HERE)]).toEqual({ h: 1 });
  });
  it('with no POINT in this round the place of the round before stands whole: its POINT, so its name, with its numbers', () => {
    const fresh: RawSet = { manifest: { places: [own(P2)] }, files: { [path.point(HERE)]: null } };
    expect(withHeldReplies(fresh, before()).sort()).toEqual([...FOUR, path.point(HERE), path.hourly('denver-co'), path.obs('KBFI'), path.point('denver-co')].sort());
    expect(fresh.files[path.point(HERE)]).toBe(SEATTLE);
  });
  it('a place whose POINT of the round before stands in stands where it stood then; one whose POINT answered stands where it is', () => {
    const placeOf = (set: RawSet) => (set.manifest as { places: { id: string; latitude: number; longitude: number }[] }).places.find((p) => p.id === HERE)!;
    const before: RawSet = { manifest: { places: [{ id: HERE, latitude: P1[0], longitude: P1[1] }] }, files: { [path.point(HERE)]: SEATTLE } };
    const failed: RawSet = { manifest: { places: [{ id: HERE, latitude: P2[0], longitude: P2[1] }] }, files: {} };
    expect(withHeldReplies(failed, before)).toEqual([path.point(HERE)]);
    expect(placeOf(failed)).toMatchObject({ latitude: P1[0], longitude: P1[1] });
    const answered: RawSet = { manifest: { places: [{ id: HERE, latitude: P2[0], longitude: P2[1] }] }, files: { [path.point(HERE)]: DENVER } };
    expect(withHeldReplies(answered, before)).toEqual([]);
    expect(placeOf(answered)).toMatchObject({ latitude: P2[0], longitude: P2[1] });
  });
  it('one file alone is held back when the POINT names another address for it alone', () => {
    const point = SEATTLE as { properties: Record<string, unknown> };
    const otherList = { ...point, properties: { ...point.properties, observationStations: 'https://api.weather.gov/gridpoints/SEW/126,68/stations' } };
    const fresh: RawSet = { manifest: { places: [own(P1_ON)] }, files: { [path.point(HERE)]: otherList } };
    const taken = withHeldReplies(fresh, before());
    expect(taken).not.toContain(path.stations(HERE));
    expect(taken).toEqual(expect.arrayContaining([path.hourly(HERE), path.forecast(HERE), path.grid(HERE)]));
  });
});

describe('the replies on the device, and the address each is of', () => {
  const seattle = parsePoint(SEATTLE);
  const denver = parsePoint(DENVER);
  const hours = (updateTime: string) => ({ properties: { updateTime } });
  it('are written with it: a POINT by its place\'s position, the four files a POINT names by the POINT; a station\'s says none', () => {
    const written = new Map<string, string>();
    const raw: RawSet = { manifest: { places: [own(P1)] }, files: { [path.point(HERE)]: SEATTLE, [path.hourly(HERE)]: hours('a'), [path.stations(HERE)]: { features: [] }, [path.obs('KBFI')]: { properties: { timestamp: 't' } } } };
    const out = deviceWrites(raw, [], written, NOW);
    expect(out[path.point(HERE)]!.of).toBe(at(P1));
    expect(out[path.hourly(HERE)]!.of).toBe(seattle.hourlyUrl);
    expect(out[path.stations(HERE)]!.of).toBe(seattle.stationsUrl);
    expect(out[path.obs('KBFI')]).toEqual({ atMs: NOW, reply: { properties: { timestamp: 't' } } });
    expect(deviceWrites(raw, [], written, NOW + MINUTE)).toEqual({});
  });
  it('are written again when the address changes, though the hour and the reply\'s own time are the same', () => {
    const written = new Map<string, string>();
    deviceWrites({ manifest: { places: [own(P1)] }, files: { [path.point(HERE)]: SEATTLE, [path.hourly(HERE)]: hours('a') } }, [], written, NOW);
    const moved = deviceWrites({ manifest: { places: [own(P2)] }, files: { [path.point(HERE)]: DENVER, [path.hourly(HERE)]: hours('a') } }, [], written, NOW + MINUTE);
    expect(Object.keys(moved).sort()).toEqual([path.hourly(HERE), path.point(HERE)].sort());
    expect(moved[path.point(HERE)]!.of).toBe(at(P2));
    expect(moved[path.hourly(HERE)]!.of).toBe(denver.hourlyUrl);
    // Some yards on in the same cell: the POINT is of another address, the hours are not.
    const yards = deviceWrites({ manifest: { places: [own([39.7501, -104.9901])] }, files: { [path.point(HERE)]: DENVER, [path.hourly(HERE)]: hours('a') } }, [], written, NOW + 2 * MINUTE);
    expect(Object.keys(yards)).toEqual([path.point(HERE)]);
  });
  const entry = (of: string | null, reply: unknown): DeviceReply => (of === null ? { atMs: NOW - MINUTE, reply } : { atMs: NOW - MINUTE, of, reply });
  const keptAt = (p: [number, number], point: unknown, named: ReturnType<typeof parsePoint>): Record<string, DeviceReply> => ({
    [path.point(HERE)]: entry(at(p), point),
    [path.stations(HERE)]: entry(named.stationsUrl, { s: 1 }),
    [path.hourly(HERE)]: entry(named.hourlyUrl, { h: 1 }),
    [path.forecast(HERE)]: entry(named.forecastUrl, { f: 1 }),
    [path.grid(HERE)]: entry(named.gridUrl, { g: 1 }),
    [path.obs('KBFI')]: entry(null, { o: 1 }),
  });
  it('are read for the place at the position they were kept at', () => {
    const { set, old } = deviceSeed([own(P1)], keptAt(P1, SEATTLE, seattle), NOW);
    expect(Object.keys(set!.files).sort()).toEqual([...FOUR, path.point(HERE), path.obs('KBFI')].sort());
    expect(old).toEqual([]);
  });
  it('are read whole for the place at another position, as a round with no POINT keeps the place before whole: a device some yards on keeps its weather', () => {
    for (const p of [P1_ON, P2]) {
      const { set, old } = deviceSeed([own(p)], keptAt(P1, SEATTLE, seattle), NOW);
      expect(Object.keys(set!.files).sort()).toEqual([...FOUR, path.point(HERE), path.obs('KBFI')].sort());
      // The name shown is the kept POINT's own (values.ts), so it is Seattle's weather under Seattle's name.
      expect(parsePoint(set!.files[path.point(HERE)]).city).toBe('Seattle');
      expect(old).toEqual([]);
    }
  });
  it('and the own place of the set read stands where its kept POINT was asked for: its sun and its moon are of the place its name and its weather are of', () => {
    const placeOf = (set: RawSet | null, id: string) => (set!.manifest as { places: { id: string; latitude: number; longitude: number }[] }).places.find((p) => p.id === id)!;
    for (const p of [P1, P1_ON, P2]) expect(placeOf(deviceSeed([own(p)], keptAt(P1, SEATTLE, seattle), NOW).set, HERE)).toMatchObject({ latitude: P1[0], longitude: P1[1] });
    // A POINT kept before this says no address: the place stands where it says, as before.
    const before = Object.fromEntries(Object.entries(keptAt(P1, SEATTLE, seattle)).map(([file, { atMs, reply }]) => [file, { atMs, reply }]));
    expect(placeOf(deviceSeed([own(P2)], before, NOW).set, HERE)).toMatchObject({ latitude: P2[0], longitude: P2[1] });
  });
  it('with no kept POINT, a file that says its address is not read: nothing says which address the place has', () => {
    const kept = keptAt(P1, SEATTLE, seattle);
    delete kept[path.point(HERE)];
    const { set, old } = deviceSeed([own(P1)], kept, NOW);
    expect(set).toBeNull();
    expect(old.sort()).toEqual([...FOUR].sort());
  });
  it('a file of another address than the kept POINT names is dropped, and the rest is read', () => {
    const kept = { ...keptAt(P2, DENVER, denver), [path.hourly(HERE)]: entry(seattle.hourlyUrl, { h: 1 }), [path.stations(HERE)]: entry(seattle.stationsUrl, { s: 1 }) };
    const { set, old } = deviceSeed([own(P2)], kept, NOW);
    expect(Object.keys(set!.files).sort()).toEqual([path.forecast(HERE), path.grid(HERE), path.point(HERE), path.obs('KBFI')].sort());
    expect(old.sort()).toEqual([path.hourly(HERE), path.stations(HERE)].sort());
  });
  it('a reply kept before this, which says no address, is read as it was', () => {
    const kept = Object.fromEntries(Object.entries(keptAt(P1, SEATTLE, seattle)).map(([file, e]) => [file, { atMs: e.atMs, reply: e.reply }]));
    const { set, old } = deviceSeed([own(P2)], kept, NOW);
    expect(Object.keys(set!.files).sort()).toEqual([...FOUR, path.point(HERE), path.obs('KBFI')].sort());
    expect(old).toEqual([]);
  });
});

describe('a visit near Seattle, then one 20 minutes on elsewhere, through the whole value source', () => {
  const config = loadConfig();
  const address = parseAddress('/?mode=live&place=here', config);
  const repo = (file: string) => fromDisk(join(__dirname, '..', file));
  const wait = async (): Promise<void> => undefined;
  const nampa = town('nampa-id');
  const NAMES = ['place.name', 'place.state', 'place.is_current', 'now.temp', 'hour[1].temp', 'day[1].high', 'sun.rise', 'sun.set'];
  /** `second` is where the device is on the second visit and the POINT it is answered; `fails` names the recorded files not answered then. */
  const visits = async (second: [number, number], secondPoint: string, fails: (file: string) => boolean, third: 'none' | 'no-connection' = 'none', secondConnected = true) => {
    const text = new Map<string, string>();
    const kept: Kept = { get: (key) => text.get(key) ?? null, set: (key, value) => void text.set(key, value), keys: () => [...text.keys()], remove: (key) => void text.delete(key) };
    const held: Record<string, DeviceReply> = {};
    const replies: ReplyStore = { all: async () => ({ ...held }), put: async (r) => void Object.assign(held, r), drop: async (f) => f.forEach((file) => delete held[file]) };
    const service = (how: 'all' | 'some' | 'none') => async (asked: string): Promise<unknown | null> => {
      const to = asked === at(P1) ? SEATTLE_POINT : asked === at(second) ? secondPoint : asked;
      if (how === 'none' || (how === 'some' && fails(fileOf.get(to) ?? ''))) return null;
      return read(to);
    };
    const visit = async (p: [number, number], point: string | null, how: 'all' | 'some' | 'none', now: number) => {
      const answer = async (): Promise<{ status: number; body: unknown | null }> => {
        if (point === null) throw new Error('no connection');
        return { status: 200, body: read(point) };
      };
      const source = createSource(config, address, { outside: service(how), wait, kept, replies, firstPlace: nampa, sameOrigin: repo, position: async () => ({ latitude: p[0], longitude: p[1] }), answer });
      await source.load(address, now);
      const located = await source.locate(now);
      await source.load(address, now);
      for (let i = 0; i < 80; i += 1) await Promise.resolve();
      source.values(address, now);
      await source.load(address, now);
      await new Promise((done) => setTimeout(done, 20));
      const v = source.values(address, now);
      return { located, state: v.state, ...Object.fromEntries(NAMES.map((name) => [name, v.get(name)?.text ?? null])) } as Record<string, string | null>;
    };
    const first = await visit(P1, SEATTLE_POINT, 'all', NOW);
    const next = secondConnected ? await visit(second, secondPoint, 'some', NOW + 20 * MINUTE) : await visit(second, null, 'none', NOW + 20 * MINUTE);
    const last = third === 'none' ? null : await visit(second, null, 'none', NOW + 25 * MINUTE);
    return { first, next, last, held };
  };
  const seattleOnly = (r: Record<string, string | null>): void => {
    expect(r['place.name']).toBe('Seattle');
    expect(r['now.temp']).toBe('48°');
    expect(r['hour[1].temp']).toBe('45°');
    expect(r['day[1].high']).toBe('48°');
  };
  it('at Denver with every call answering: Denver\'s own weather', async () => {
    const { first, next, held } = await visits(P2, DENVER_POINT, () => false);
    seattleOnly(first);
    expect(next).toMatchObject({ located: 'here', 'place.name': 'Denver', 'place.state': 'Colorado', 'place.is_current': 'true', 'now.temp': '36°', 'hour[1].temp': '33°', 'day[1].high': '41°' });
    expect(held[path.point(HERE)]!.of).toBe(at(P2));
    expect(held[path.hourly(HERE)]!.of).toBe(parsePoint(DENVER).hourlyUrl);
  });
  it('at Denver with the forecast\'s calls failing: Denver\'s reading, and no hour and no day of Seattle\'s', async () => {
    const { first, next, last, held } = await visits(P2, DENVER_POINT, (file) => /^(hourly|forecast|grid)\/denver-co/.test(file), 'no-connection');
    seattleOnly(first);
    // The page says the source is down; the hours and the days are not given.
    expect(next).toMatchObject({ located: 'here', state: 'source-down', 'place.name': 'Denver', 'place.state': 'Colorado', 'now.temp': '36°', 'hour[1].temp': null, 'day[1].high': null });
    // The visit after, with no connection: Denver's kept reading again (a reading stands with no forecast,
    // tests/data-kept-reading-stands.test.ts), nothing of Seattle's under any name, and Seattle's hours are off the device.
    expect(last).toMatchObject({ located: 'source-down', state: 'offline', 'place.name': 'Denver', 'place.state': 'Colorado', 'now.temp': '36°', 'hour[1].temp': null, 'day[1].high': null });
    expect(held[path.hourly(HERE)]).toBeUndefined();
    expect(held[path.point(HERE)]!.of).toBe(at(P2));
  });
  it('at Denver with the list of stations failing: Denver\'s forecast, and no reading of Seattle\'s station', async () => {
    const { first, next, last } = await visits(P2, DENVER_POINT, (file) => /^stations\/denver-co/.test(file), 'no-connection');
    seattleOnly(first);
    // No reading is given, and no forecast is put in its place.
    expect(next).toMatchObject({ located: 'here', 'place.name': 'Denver', 'place.state': 'Colorado', 'now.temp': null, 'hour[1].temp': '33°', 'day[1].high': '41°' });
    // The visit after, with no connection: Denver's kept forecast, and still no reading.
    expect(last).toMatchObject({ located: 'source-down', state: 'offline', 'place.name': 'Denver', 'now.temp': null, 'hour[1].temp': '33°' });
  });
  it('some yards on in the same grid cell with the forecast\'s calls failing: the forecast of the visit before stands in', async () => {
    const { first, next } = await visits(P1_ON, SEATTLE_POINT, (file) => /^(hourly|forecast|grid)\/seattle-wa/.test(file));
    seattleOnly(first);
    expect(next).toMatchObject({ located: 'here', 'place.name': 'Seattle', 'now.temp': '48°', 'hour[1].temp': '45°', 'day[1].high': '48°' });
  });
  it('at Denver with no connection: the place of the visit before whole, its own name and state over its own numbers', async () => {
    const { first, next, held } = await visits(P2, DENVER_POINT, () => true, 'none', false);
    seattleOnly(first);
    expect(next).toMatchObject({ located: 'source-down', state: 'offline', 'place.name': 'Seattle', 'place.state': 'Washington', 'now.temp': '48°', 'hour[1].temp': '45°', 'day[1].high': '48°' });
    expect(held[path.point(HERE)]!.of).toBe(at(P1));
  });
  it('at Denver with the POINT answering at launch and every call of the round failing: the place before whole, and whole again on the visit after with no connection', async () => {
    const { first, next, last, held } = await visits(P2, DENVER_POINT, () => true, 'no-connection');
    seattleOnly(first);
    expect(next).toMatchObject({ located: 'here', state: 'offline', 'place.name': 'Seattle', 'place.state': 'Washington', 'now.temp': '48°', 'hour[1].temp': '45°', 'day[1].high': '48°' });
    // The place kept beside the saved places says Denver, Colorado by now; the replies kept are Seattle's. The name is one place's.
    expect(last).toMatchObject({ located: 'source-down', state: 'offline', 'place.name': 'Seattle', 'place.state': 'Washington', 'now.temp': '48°', 'hour[1].temp': '45°', 'day[1].high': '48°' });
    expect(held[path.point(HERE)]!.of).toBe(at(P1));
    // And its sun is Seattle's on all three, not the sun of the position the device stood at last.
    for (const visit of [first, next, last]) expect(visit).toMatchObject({ 'sun.rise': '7:42 AM', 'sun.set': '4:19 PM' });
  });
  it('at Denver with the POINT answering at launch and failing in the round: the place before whole, its sun with it', async () => {
    const { first, next, last } = await visits(P2, DENVER_POINT, (file) => /^points\/denver-co/.test(file), 'no-connection');
    seattleOnly(first);
    for (const visit of [next, last]) expect(visit).toMatchObject({ 'place.name': 'Seattle', 'place.state': 'Washington', 'now.temp': '48°', 'hour[1].temp': '45°', 'day[1].high': '48°', 'sun.rise': '7:42 AM', 'sun.set': '4:19 PM' });
  });
  it('at Denver with every call answering the sun is Denver\'s', async () => {
    const { next } = await visits(P2, DENVER_POINT, () => false);
    expect(next).toMatchObject({ 'place.name': 'Denver', 'sun.rise': '7:06 AM', 'sun.set': '4:35 PM' });
  });
});
