// A READING KEPT ON THE DEVICE IS SHOWN WITH NO CONNECTION, WITH A FORECAST BESIDE IT OR WITHOUT. The spec's row for no
// connection (kit/spec/DATA.md 12.1, `offline`) gives "the stored replies of 12.2, with the time of the oldest
// reading shown". MEASURED Dec 18, 2026, 12:20 PM MT on 079c5e51f: a visit near Seattle in which the hours and the
// week both failed read 41 values from the stations (48 degrees, Cloudy, the wind, the humidity, the pressure, the
// sun); the visit 20 minutes on with no connection read none of them, with the reading and 22 files still kept:
// the kept set stood only with a forecast (src/data/load.ts, `deviceSeed`). Held here:
//   1. after such a visit, the visit with no connection reads every value the visit before read, the same;
//   2. it ends with the reading: 13 hours on nothing is read;
//   3. the kept set stands with the POINT, the list of stations and a record of one of the four stations the ladder
//      reads (3.2), and with nothing less: no list, no record, or a record only of a station past the fourth.
// What this does not hold: how a screen draws a page with a reading and no hours with no connection (no draw was
// made); with a connection the same values are a page the screens are given today (state source-down).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { HERE, deviceSeed, path, pointAddress, type DeviceReply, type Kept, type LivePlace, type ReplyStore } from '../src/data/load';
import { parseStations } from '../src/data/parse';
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
/** Every value the page reads by name: the place, the readings, the sky, 8 days and 13 hours. */
const STATIC = 'air.cover air.rain air.snow air.visibility hum.comfort hum.dew hum.low_tonight hum.outlook hum.value hum.visibility moon.lit moon.next_full moon.outlook moon.phase now.condition now.feels now.icon now.kind now.note now.temp place.date place.elevation_m place.id place.is_current place.lat place.lon place.name place.state place.time pres.next6 pres.outlook pres.past3 pres.sea_level pres.trend pres.value sun.daylight sun.first_light sun.last_light sun.next sun.next_time sun.outlook sun.rise sun.set sun.until tonight.rain_ends tonight.summary wind.deg wind.dir wind.dir_fact wind.dir_words wind.gust wind.outlook wind.scale wind.speed'.split(' ');
const NAMES = [...STATIC];
for (let d = 0; d < 8; d += 1) for (const n of ['high', 'icon', 'low', 'name', 'pop']) NAMES.push(`day[${d}].${n}`);
for (let k = 0; k < 13; k += 1) for (const n of ['icon', 'label', 'pop', 'temp', 'hum', 'pres', 'wind']) NAMES.push(`hour[${k}].${n}`);

const own = (p: [number, number]): LivePlace => ({ id: HERE, name: null, state: null, latitude: p[0], longitude: p[1], isCurrent: true });
const HOURS = (a: string): boolean => /\/forecast\/hourly$/.test(a);
const WEEK = (a: string): boolean => /\/forecast$/.test(a);
const GRID = (a: string): boolean => /\/gridpoints\/[A-Z]+\/\d+,\d+$/.test(a);

describe('a kept reading is shown with no connection, with a forecast or without', () => {
  const config = loadConfig();
  const address = parseAddress('/?mode=live&place=here', config);
  const repo = (file: string) => fromDisk(join(__dirname, '..', file));
  const wait = async (): Promise<void> => undefined;
  const nampa = town('nampa-id');
  const visit = async (kept: Kept, replies: ReplyStore, min: number, fails: ((a: string) => boolean)[] | 'all') => {
    const now = NOW + min * MINUTE;
    const service = async (asked: string): Promise<unknown | null> => (fails === 'all' || fails.some((f) => f(asked)) ? null : read(asked === at(P1) ? SEATTLE_POINT : asked));
    const answer = async (): Promise<{ status: number; body: unknown | null }> => {
      if (fails === 'all') throw new Error('no connection');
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
    const v = source.values(address, now);
    return { state: v.state, texts: Object.fromEntries(NAMES.map((name) => [name, v.get(name)?.text ?? null]).filter(([, text]) => text !== null)) as Record<string, string> };
  };
  const device = () => {
    const text = new Map<string, string>();
    const kept: Kept = { get: (key) => text.get(key) ?? null, set: (key, value) => void text.set(key, value), keys: () => [...text.keys()], remove: (key) => void text.delete(key) };
    const held: Record<string, DeviceReply> = {};
    const replies: ReplyStore = { all: async () => ({ ...held }), put: async (r) => void Object.assign(held, r), drop: async (f) => f.forEach((file) => delete held[file]) };
    return { kept, held, replies };
  };
  // What moves with the clock between two visits 20 minutes apart, and is not the weather's.
  const CLOCK = new Set(['place.time', 'sun.until']);
  const same = (a: Record<string, string>, b: Record<string, string>): string[] => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((name) => !CLOCK.has(name) && a[name] !== b[name]);

  for (const [what, fails] of [['the hours and the week', [HOURS, WEEK]], ['the hours, the week and the grid', [HOURS, WEEK, GRID]]] as const) {
    it(`after a visit in which ${what} failed, a visit with no connection reads the same values`, async () => {
      const d = device();
      const first = await visit(d.kept, d.replies, 0, [...fails]);
      expect(first.state).toBe('source-down');
      expect(first.texts['now.temp']).toBe('48°');
      expect(first.texts['hour[1].temp']).toBeUndefined();
      expect(Object.keys(first.texts).length).toBeGreaterThanOrEqual(30);
      const after = await visit(d.kept, d.replies, 20, 'all');
      expect(after.state).toBe('offline');
      expect(same(first.texts, after.texts)).toEqual([]);
      expect(after.texts['place.name']).toBe('Seattle');
    });
  }

  it('and it ends with the reading: 13 hours on nothing is read', async () => {
    const d = device();
    await visit(d.kept, d.replies, 0, [HOURS, WEEK]);
    const after = await visit(d.kept, d.replies, 13 * 60, 'all');
    expect(after.state).toBe('offline');
    expect(after.texts).toEqual({});
  });

  it('a visit with a forecast is as it was: every value again with no connection', async () => {
    const d = device();
    const first = await visit(d.kept, d.replies, 0, []);
    expect(first.state).toBeNull();
    expect(first.texts['hour[1].temp']).toBe('45°');
    const after = await visit(d.kept, d.replies, 20, 'all');
    expect(same(first.texts, after.texts)).toEqual([]);
  });

  it('the kept set stands with the POINT, the list and a record of one of the four stations, and with nothing less', async () => {
    const d = device();
    await visit(d.kept, d.replies, 0, [HOURS, WEEK]);
    const point = path.point(HERE), list = path.stations(HERE);
    expect(d.held[point]).toBeDefined();
    expect(d.held[list]).toBeDefined();
    expect(d.held[path.hourly(HERE)]).toBeUndefined();
    expect(d.held[path.forecast(HERE)]).toBeUndefined();
    const stations = parseStations(d.held[list]!.reply).map((s) => s.id);
    expect(stations.length).toBeGreaterThan(4);
    const first = stations[0]!;
    const record = d.held[path.obs(first)] ?? d.held[path.obsList(first)];
    expect(record).toBeDefined();
    const seed = (files: Record<string, DeviceReply>) => deviceSeed([own(P1)], files, NOW + MINUTE).set;
    // As the visit left it.
    expect(seed(d.held)).not.toBeNull();
    // The least that stands: the POINT, the list, one record.
    expect(seed({ [point]: d.held[point]!, [list]: d.held[list]!, [path.obs(first)]: record! })).not.toBeNull();
    expect(seed({ [point]: d.held[point]!, [list]: d.held[list]!, [path.obsList(stations[3]!)]: record! })).not.toBeNull();
    // Nothing less.
    expect(seed({ [point]: d.held[point]!, [path.obs(first)]: record! })).toBeNull();
    expect(seed({ [point]: d.held[point]!, [list]: d.held[list]! })).toBeNull();
    expect(seed({ [list]: d.held[list]!, [path.obs(first)]: record! })).toBeNull();
    expect(seed({ [point]: d.held[point]!, [list]: d.held[list]!, [path.obs(stations[4]!)]: record! })).toBeNull();
    expect(seed({ [point]: d.held[point]!, [list]: { ...d.held[list]!, reply: { features: 'no list' } }, [path.obs(first)]: record! })).toBeNull();
    // A record past 12 hours is no record.
    expect(deviceSeed([own(P1)], { [point]: d.held[point]!, [list]: d.held[list]!, [path.obs(first)]: record! }, NOW + 13 * 60 * MINUTE).set).toBeNull();
  });
});
