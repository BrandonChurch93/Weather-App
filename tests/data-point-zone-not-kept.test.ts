// A POINT WHOSE ZONE THE DEVICE CANNOT READ IS NOT KEPT. Every clock the page shows is written in the place's zone
// by the machine's own zone tables (src/data/units.ts, `formatter`), and the tables throw on a name they do not
// hold. For the device's own place the name is the forecast office's (POINT, `timeZone`). Such a place has no words
// (tests/source.test.ts, "a name no machine knows"), and that stands. What did not stand: the POINT was kept 7 days
// (src/data/load.ts, `POINT_KEPT_MS`). MEASURED Dec 18, 2026, 2:40 and 2:42 PM MT, by stand-in (no browser): one
// POINT that named "Not/AZone" left the page with no value at the visits 20 minutes, 6 hours, 1 day and 6 days on,
// with the service answering rightly. Held here:
//   1. `zoneReads` and `pointZoneReads` say which names the machine holds, and a name is tried once;
//   2. a POINT that names such a zone: no words at that visit, the POINT in neither store, and the next visit asks
//      the service again and reads as a first visit with the right name reads;
//   3. a device that already keeps such a POINT (a visit before this) asks again and reads, and with no connection
//      it says `offline` and throws nothing;
//   4. a POINT with a zone the machine reads, and one that names no zone, are kept as before: not asked again.
// What this does not hold: that the weather service ever names such a zone (UNKNOWN; none was seen), and what a
// browser's own tables hold (no browser was run: the test runner's tables stand in).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { KEPT_OWN_POINT, deviceSeed, deviceWrites, pointAddress, pointZoneReads, type DeviceReply, type Kept, type ReplyStore } from '../src/data/load';
import { createSource } from '../src/data/source';
import * as u from '../src/data/units';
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

describe('a POINT whose zone the device cannot read is not kept', () => {
  const config = loadConfig();
  const address = parseAddress('/?mode=live&place=here', config);
  const repo = (file: string) => fromDisk(join(__dirname, '..', file));
  const wait = async (): Promise<void> => undefined;
  const nampa = town('nampa-id');
  const UNREAD = 'Not/AZone';
  const POINT = 'points/here.json';
  type How = { point?: unknown; noPoint?: boolean };
  const device = () => {
    const text = new Map<string, string>();
    const kept: Kept = { get: (key) => text.get(key) ?? null, set: (key, value) => void text.set(key, value), keys: () => [...text.keys()], remove: (key) => void text.delete(key) };
    const held: Record<string, DeviceReply> = {};
    const replies: ReplyStore = { all: async () => ({ ...held }), put: async (r) => void Object.assign(held, r), drop: async (f) => f.forEach((file) => delete held[file]) };
    return { kept, held, replies, text };
  };
  /** A reply as the service sent it, with the zone name of `how` in place of its own. */
  const changed = (body: unknown, asked: string, how: How): unknown => {
    if (body === null || typeof body !== 'object' || !/\/points\//.test(asked)) return body;
    const copy = JSON.parse(JSON.stringify(body)) as { properties?: Record<string, unknown> };
    if (copy.properties) {
      if (how.noPoint) delete copy.properties.timeZone;
      else if ('point' in how) copy.properties.timeZone = how.point;
    }
    return copy;
  };
  const visit = async (d: ReturnType<typeof device>, min: number, how: How | 'all') => {
    const now = NOW + min * MINUTE;
    let points = 0;
    const service = async (asked: string): Promise<unknown | null> => {
      if (/\/points\//.test(asked)) points += 1;
      return how === 'all' ? null : changed(read(asked === at(P1) ? SEATTLE_POINT : asked), asked, how);
    };
    const answer = async (): Promise<{ status: number; body: unknown | null }> => {
      if (how === 'all') throw new Error('no connection');
      return { status: 200, body: changed(read(SEATTLE_POINT), SEATTLE_POINT, how) };
    };
    const source = createSource(config, address, { outside: service, wait, kept: d.kept, replies: d.replies, firstPlace: nampa, sameOrigin: repo, position: async () => ({ latitude: P1[0], longitude: P1[1] }), answer });
    await source.load(address, now);
    await source.locate(now);
    await source.load(address, now);
    for (let i = 0; i < 80; i += 1) await Promise.resolve();
    source.values(address, now);
    await source.load(address, now);
    await new Promise((done) => setTimeout(done, 20));
    const v = source.values(address, now);
    return { state: v.state, points, texts: Object.fromEntries(NAMES.map((name) => [name, v.get(name)?.text ?? null]).filter(([, text]) => text !== null)) as Record<string, string> };
  };
  const pointOf = (zone: unknown): unknown => changed(read(SEATTLE_POINT), SEATTLE_POINT, zone === undefined ? { noPoint: true } : { point: zone });

  it('zoneReads and pointZoneReads: the names the machine holds, and no other; a name is tried once', () => {
    for (const zone of ['America/Los_Angeles', 'America/Denver', 'America/Detroit', 'America/Indiana/Indianapolis', 'Pacific/Guam', 'Pacific/Pago_Pago', 'America/St_Thomas', 'UTC']) {
      expect(u.zoneReads(zone), zone).toBe(true);
      expect(pointZoneReads(pointOf(zone)), zone).toBe(true);
    }
    for (const zone of [UNREAD, ' ', 'America/Los_Angeles ', 'UTC-8', 'Mountain Time']) {
      expect(u.zoneReads(zone), zone).toBe(false);
      expect(u.zoneReads(zone), zone).toBe(false);
      expect(pointZoneReads(pointOf(zone)), zone).toBe(false);
    }
    // The clocks themselves throw on such a name: that is what the question is asked for.
    expect(() => u.writeClock(NOW, UNREAD)).toThrow(RangeError);
    // No zone named, an empty name, a name that is no text, a reply that is no POINT: nothing to refuse here.
    for (const reply of [pointOf(undefined), pointOf(''), pointOf(null), pointOf(7), null, 'x', [], {}]) expect(pointZoneReads(reply)).toBe(true);
    // Many unread names, each new: the question still answers, and a read name stays read.
    for (let i = 0; i < 300; i += 1) expect(u.zoneReads(`No/Zone${i}`)).toBe(false);
    expect(u.zoneReads('America/Los_Angeles')).toBe(true);
    expect(u.zoneReads(UNREAD)).toBe(false);
  });

  for (const [what, name] of [['a name that is no zone', UNREAD], ['its zone with a space after it', 'America/Los_Angeles '], ['an offset in place of a name', 'UTC-8']] as const) {
    it(`a POINT that names ${what}: no words at that visit, kept in neither store, and the next visit asks again and reads`, async () => {
      const right = await visit(device(), 20, {});
      expect(right.state).toBeNull();
      expect(right.texts['now.temp']).toBe('48°');
      expect(right.texts['place.time']).toBe('10:59 PM');
      expect(Object.keys(right.texts).length).toBeGreaterThan(120);

      const d = device();
      const first = await visit(d, 0, { point: name });
      // As tests/source.test.ts holds for such a name: the place has no words.
      expect(first.texts['place.time']).toBeUndefined();
      expect(first.texts['now.temp']).toBeUndefined();
      // Neither store keeps it.
      expect(d.text.get(KEPT_OWN_POINT)).toBeUndefined();
      expect([...d.text.values()].join('\n')).not.toContain(name);
      expect(d.held[POINT]).toBeUndefined();
      // 20 minutes on the service names the zone rightly: asked again, and the page is a first visit's.
      const again = await visit(d, 20, {});
      expect(again.points).toBeGreaterThanOrEqual(1);
      expect(again.state).toBeNull();
      expect(again.texts).toEqual(right.texts);
      expect(d.text.get(KEPT_OWN_POINT)).toContain('America/Los_Angeles');
      // Then the connection is cut: the last visit's weather, said to be offline.
      const cut = await visit(d, 40, 'all');
      expect(cut.state).toBe('offline');
      expect(cut.texts['place.name']).toBe('Seattle');
      expect(cut.texts['place.time']).toBe('11:19 PM');
      expect(Object.keys(cut.texts).length).toBeGreaterThan(120);
    });
  }

  it('the same POINT at every visit: each visit asks again, and none is kept', async () => {
    const d = device();
    for (const min of [0, 20]) {
      const got = await visit(d, min, { point: UNREAD });
      expect(got.points, `${min} min`).toBeGreaterThanOrEqual(1);
      expect(got.texts['place.time'], `${min} min`).toBeUndefined();
      expect(d.text.get(KEPT_OWN_POINT), `${min} min`).toBeUndefined();
      expect(d.held[POINT], `${min} min`).toBeUndefined();
    }
    // Then the service names the zone rightly: the page a device on its first visit reads at that minute.
    const fresh = await visit(device(), 40, {});
    const right = await visit(d, 40, {});
    expect(right.state).toBe(fresh.state);
    expect(right.texts).toEqual(fresh.texts);
    expect(right.texts['place.time']).toBe('11:19 PM');
  });

  /** What a visit before this change left on a device: the unread name in the kept POINT of both stores. */
  const spoiled = async () => {
    const d = device();
    const first = await visit(d, 0, {});
    expect(first.texts['place.time']).toBe('10:39 PM');
    const RIGHT = /America\/Los_Angeles/g;
    expect(d.text.get(KEPT_OWN_POINT)).toMatch(RIGHT);
    d.text.set(KEPT_OWN_POINT, d.text.get(KEPT_OWN_POINT)!.replace(RIGHT, UNREAD));
    expect(JSON.stringify(d.held[POINT]?.reply)).toMatch(RIGHT);
    d.held[POINT] = { ...d.held[POINT]!, reply: JSON.parse(JSON.stringify(d.held[POINT]!.reply).replace(RIGHT, UNREAD)) as unknown };
    return { d, first };
  };

  it('a device that already keeps such a POINT asks again and reads', async () => {
    const { d } = await spoiled();
    const right = await visit(device(), 20, {});
    const again = await visit(d, 20, {});
    expect(again.points).toBeGreaterThanOrEqual(1);
    expect(again.state).toBeNull();
    expect(again.texts).toEqual(right.texts);
    expect(d.text.get(KEPT_OWN_POINT)).toContain('America/Los_Angeles');
    expect(d.text.get(KEPT_OWN_POINT)).not.toContain(UNREAD);
    expect(JSON.stringify(d.held[POINT]?.reply)).not.toContain(UNREAD);
  });

  it('a device that already keeps such a POINT, with no connection: offline is said and nothing is thrown', async () => {
    const { d } = await spoiled();
    // The kept set does not stand on it, and it is named among the files to drop.
    const seed = deviceSeed([{ id: 'here', name: 'Current location', state: '', latitude: P1[0], longitude: P1[1], isCurrent: true }], { ...d.held }, NOW + 20 * MINUTE);
    expect(seed.set).toBeNull();
    expect(seed.old).toContain(POINT);
    const cut = await visit(d, 20, 'all');
    expect(cut.state).toBe('offline');
    expect(cut.texts['place.time']).toBeUndefined();
    expect(d.held[POINT]).toBeUndefined();
  });

  it('what is written to the device: such a POINT is left out, the files beside it are written', () => {
    const files = { [POINT]: pointOf(UNREAD), 'hourly/here.json': { properties: { updateTime: '2026-12-05T06:00:00+00:00' } } };
    const out = deviceWrites({ manifest: { places: [] }, files }, [], new Map(), NOW);
    expect(Object.keys(out)).toEqual(['hourly/here.json']);
    const fine = deviceWrites({ manifest: { places: [] }, files: { ...files, [POINT]: pointOf('America/Los_Angeles') } }, [], new Map(), NOW);
    expect(Object.keys(fine).sort()).toEqual(['hourly/here.json', POINT].sort());
  });

  it('a POINT with a zone the machine reads, and one that names no zone, are kept as before: not asked again', async () => {
    for (const how of [{}, { noPoint: true }] as How[]) {
      const d = device();
      const first = await visit(d, 0, how);
      expect(first.state).toBeNull();
      expect(first.texts['now.temp']).toBe('48°');
      expect(first.texts['place.time']).toBe('10:39 PM');
      expect(d.text.get(KEPT_OWN_POINT)).toBeDefined();
      expect(d.held[POINT]).toBeDefined();
      const again = await visit(d, 20, how);
      expect(again.points).toBe(0);
      expect(again.texts['place.time']).toBe('10:59 PM');
    }
  });
});
