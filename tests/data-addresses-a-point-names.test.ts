// AN ADDRESS A POINT NAMES IS ASKED ONLY ON THE WEATHER SERVICE'S OWN HOST, AND TEXT THAT IS NO ADDRESS STOPS NO
// ROUND. POINT names four links (the hours, the week, the grid, the stations: kit/spec/DATA.md, "The reply gives
// ... the links for HOURLY, FORECAST, GRID and STATIONS"), and the app asks them as named. A POINT is kept on the
// device 7 days. MEASURED Dec 18, 2026, 2:51:54 to 2:51:59 PM MT on e5047f951, by stand-in (no browser), the device
// near Seattle: the hours' link named as text that is no address, as a path with no host, on another host or under
// http: no hours at that visit, and none 20 minutes on with the service right (the kept POINT is read again); all
// four links as text that is no address: the page said `loading` with 20 values at that visit, 20 minutes on and a
// day on. No call left the weather service's host in any case (the allowed hosts held). Held here:
//   1. `parsePoint` takes a named link only as an https address on the service's host; any other is none;
//   2. with a link that is none the address is made from the office and the cell, and the page is the page the
//      right link gives, at that visit and after it;
//   3. no more calls are made than the right POINT makes, and none off the service's host;
//   4. text that is no address, given to the reader of the calls, is not asked and is no throw;
//   5. the outside-the-US rule reads the reply as before: a POINT with no hours' link is still outside.
// What this does not hold: a link on the right host to another file (it is asked, and fails its shape), and a kept
// POINT whose office or cell the service has since changed (UNKNOWN; 7 days is the spec's).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { NWS_HOST, courteous, pointAddress, pointIsOutside, type DeviceReply, type Kept, type ReplyStore } from '../src/data/load';
import { NAMED_HOST, parsePoint } from '../src/data/parse';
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




describe('an address a POINT names is asked only on the weather service\'s own host', () => {
  const config = loadConfig();
  const address = parseAddress('/?mode=live&place=here', config);
  const repo = (file: string) => fromDisk(join(__dirname, '..', file));
  const wait = async (): Promise<void> => undefined;
  const nampa = town('nampa-id');
  const HOURS = 'forecastHourly', WEEK = 'forecast', GRID = 'forecastGridData', STATIONS = 'observationStations';
  type How = Record<string, unknown>;
  const device = () => {
    const text = new Map<string, string>();
    const kept: Kept = { get: (key) => text.get(key) ?? null, set: (key, value) => void text.set(key, value), keys: () => [...text.keys()], remove: (key) => void text.delete(key) };
    const held: Record<string, DeviceReply> = {};
    const replies: ReplyStore = { all: async () => ({ ...held }), put: async (r) => void Object.assign(held, r), drop: async (f) => f.forEach((file) => delete held[file]) };
    return { kept, held, replies, text };
  };
  /** A reply as the service sent it, with the links of `how` in place of POINT's own. */
  const changed = (body: unknown, asked: string, how: How): unknown => {
    if (body === null || typeof body !== 'object' || !/\/points\//.test(asked)) return body;
    const copy = JSON.parse(JSON.stringify(body)) as { properties: Record<string, unknown> };
    for (const [name, value] of Object.entries(how)) copy.properties[name] = value;
    return copy;
  };
  const visit = async (d: ReturnType<typeof device>, min: number, how: How) => {
    const now = NOW + min * MINUTE;
    const asked: string[] = [];
    const service = async (a: string): Promise<unknown | null> => {
      asked.push(a);
      return changed(read(a === at(P1) ? SEATTLE_POINT : a), a, how);
    };
    const answer = async (): Promise<{ status: number; body: unknown | null }> => ({ status: 200, body: changed(read(SEATTLE_POINT), SEATTLE_POINT, how) });
    const source = createSource(config, address, { outside: service, wait, kept: d.kept, replies: d.replies, firstPlace: nampa, sameOrigin: repo, position: async () => ({ latitude: P1[0], longitude: P1[1] }), answer });
    await source.load(address, now);
    await source.locate(now);
    await source.load(address, now);
    for (let i = 0; i < 80; i += 1) await Promise.resolve();
    source.values(address, now);
    await source.load(address, now);
    await new Promise((done) => setTimeout(done, 20));
    const v = source.values(address, now);
    return { state: v.state, asked, texts: Object.fromEntries(NAMES.map((name) => [name, v.get(name)?.text ?? null]).filter(([, text]) => text !== null)) as Record<string, string> };
  };
  const point = read(SEATTLE_POINT) as { properties: Record<string, unknown> };
  const right = parsePoint(point);
  const cell = `https://${NWS_HOST}/gridpoints/${right.office}/${right.gridX},${right.gridY}`;
  /** Text a link may be that is not an https address on the service's host. */
  const NONE: [string, unknown][] = [
    ['text that is no address', 'not an address'],
    ['a path with no host', `/gridpoints/${right.office}/${right.gridX},${right.gridY}/forecast/hourly`],
    ['another host', 'https://example.com/gridpoints/SEW/1,1/forecast/hourly'],
    ['http on the right host', `http://${NWS_HOST}/gridpoints/${right.office}/${right.gridX},${right.gridY}/forecast/hourly`],
    ['the right host as a user name of another', `https://${NWS_HOST}@example.com/x`],
    ['the right host as the start of another', `https://${NWS_HOST}.example.com/x`],
    ['a script', 'javascript:alert(1)'],
    ['a number', 7],
    ['nothing', ''],
  ];

  it('parsePoint: a link is taken as named on the service\'s host under https, and any other is none', () => {
    expect(NAMED_HOST).toBe(NWS_HOST);
    // The recorded POINT's own links are taken as they are.
    expect(right.hourlyUrl).toBe(point.properties[HOURS]);
    expect(right.forecastUrl).toBe(point.properties[WEEK]);
    expect(right.gridUrl).toBe(point.properties[GRID]);
    expect(right.stationsUrl).toBe(point.properties[STATIONS]);
    expect(right.hourlyUrl).toBe(`${cell}/forecast/hourly`);
    for (const [what, value] of NONE) {
      const got = parsePoint({ ...point, properties: { ...point.properties, [HOURS]: value, [WEEK]: value, [GRID]: value, [STATIONS]: value } });
      expect([got.hourlyUrl, got.forecastUrl, got.gridUrl, got.stationsUrl], what).toEqual([null, null, null, null]);
      // Everything else of the POINT is as it was: only the links are passed over.
      expect({ ...got, hourlyUrl: 0, forecastUrl: 0, gridUrl: 0, stationsUrl: 0 }, what).toEqual({ ...right, hourlyUrl: 0, forecastUrl: 0, gridUrl: 0, stationsUrl: 0 });
    }
  });

  for (const [what, value] of NONE.slice(0, 4)) {
    it(`the hours' link is ${what}: the page the right link gives, at this visit and the next, with no more calls`, async () => {
      const rightVisit = await visit(device(), 0, {});
      expect(rightVisit.state).toBeNull();
      expect(rightVisit.texts['hour[1].temp']).toBe('45°');
      expect(Object.keys(rightVisit.texts).length).toBeGreaterThan(120);

      const d = device();
      const first = await visit(d, 0, { [HOURS]: value });
      expect(first.state).toBeNull();
      expect(first.texts).toEqual(rightVisit.texts);
      // The address the hours were asked at is the one made from the office and the cell.
      expect(first.asked).toContain(`${cell}/forecast/hourly`);
      expect(first.asked.filter((a) => !a.startsWith(`https://${NWS_HOST}/`))).toEqual([]);
      expect(first.asked.length).toBeLessThanOrEqual(rightVisit.asked.length);
      // 20 minutes on, the service names the link rightly: the kept POINT or the new one, the hours are read.
      const again = await visit(d, 20, {});
      expect(again.state).toBeNull();
      expect(again.texts['hour[1].temp']).toBe('45°');
      expect(again.asked.filter((a) => !a.startsWith(`https://${NWS_HOST}/`))).toEqual([]);
    });
  }

  it('all four links are text that is no address: the page the right POINT gives, never `loading`', async () => {
    const rightVisit = await visit(device(), 0, {});
    const d = device();
    for (const min of [0, 20]) {
      const got = await visit(d, min, { [HOURS]: 'x', [WEEK]: 'x', [GRID]: 'x', [STATIONS]: 'x' });
      expect(got.state, `${min} min`).toBeNull();
      expect(got.texts['now.temp'], `${min} min`).toBe('48°');
      expect(got.texts['hour[1].temp'], `${min} min`).toBe('45°');
      expect(got.texts['day[1].high'], `${min} min`).toBe(rightVisit.texts['day[1].high']);
      expect(got.asked.filter((a) => !a.startsWith(`https://${NWS_HOST}/`)), `${min} min`).toEqual([]);
    }
  });

  it('all four links are on another host: that host is never asked, and the page is the right one', async () => {
    const rightVisit = await visit(device(), 0, {});
    const got = await visit(device(), 0, { [HOURS]: 'https://example.com/a', [WEEK]: 'https://example.com/b', [GRID]: 'https://example.com/c', [STATIONS]: 'https://example.com/d' });
    expect(got.asked.filter((a) => /example\.com/.test(a))).toEqual([]);
    expect(got.state).toBeNull();
    expect(got.texts).toEqual(rightVisit.texts);
    expect(got.asked.length).toBeLessThanOrEqual(rightVisit.asked.length);
  });

  it('text that is no address, given to the reader of the calls, is not asked and is no throw', async () => {
    const asked: string[] = [];
    const ask = courteous(async (a) => (asked.push(a), { ok: true }), async () => undefined);
    for (const text of ['not an address', '', '/gridpoints/SEW/1,1', 'https://example.com/x']) expect(await ask(text), text).toBeNull();
    expect(asked).toEqual([]);
    expect(await ask(`https://${NWS_HOST}/points/1,1`)).toEqual({ ok: true });
    expect(asked).toEqual([`https://${NWS_HOST}/points/1,1`]);
  });

  it('the outside-the-US rule reads the reply as before', () => {
    const without = (name: string) => ({ status: 200, body: { ...point, properties: { ...point.properties, [name]: null } } });
    expect(pointIsOutside({ status: 200, body: point })).toBe(false);
    expect(pointIsOutside(without(HOURS))).toBe(true);
    // A link that is text of any kind is a link to the rule: the place is not called outside for it.
    expect(pointIsOutside({ status: 200, body: { ...point, properties: { ...point.properties, [HOURS]: 'not an address' } } })).toBe(false);
  });
});
