// THE DEVICE'S OWN POSITIONS IN THE SMALL STORE. The POINT of every place is kept 7 days under a key that is its
// address, and the address of the device's own place is its position to four decimals (kit/spec/DATA.md D2). So
// every position the app found the device at left a key of its own: a list of where the device had been, on the
// device, for as long as the keys lived. The list of stations was kept under the address of the position's grid cell
// (about 1.6 miles square), so the cells were listed too. Held here (src/data/load.ts, `takeKept`, `KEPT_OWN_POINT`,
// `KEPT_OWN_STATIONS`):
//   1. the own place's POINT is kept under one key that names no position, and is written over when the position
//      changes: after any number of positions the store holds the last one and no other, in no key and in no text;
//   2. it is read off the device only for the very position it was asked for, and for 7 days as any POINT is;
//   3. a return to an earlier position asks POINT again (the one call this costs);
//   4. a town's POINT is kept under its own address as before, also a town that lies at the device's position;
//   5. the record obeys the limits of the kept replies (tests/data-kept-bound.test.ts): a row's mark, 7 days;
//   6. the own place's list of stations is kept the same way: one key that names no cell, read only for the cell it
//      is of, not asked again while the device stays in the cell, written over in the next; an empty list one hour;
//   7. through the whole value source: six opens of the app with the device at five positions leave one position
//      in the store, the last, in the own-place record of the saved places and in the one kept POINT.
// MEASURED before this, Dec 18, 2026, 3:07 AM MT, by the run of item 7 on the app as it was: five keys, one for each
// position. No call leaves the machine: the replies are the recorded ones of Seattle and Denver, standing in for the
// weather at each position.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { EMPTY_LIST_KEPT_MS, HERE, KEPT_OWN_POINT, KEPT_OWN_STATIONS, KEPT_PLACES, KEPT_REPLY, POINT_KEPT_MS, liveSet, pointAddress, readKeptHere, tidyKept, type Kept, type LivePlace, type RawSet } from '../src/data/load';
import { createSource } from '../src/data/source';
import { RECORDED, diskSet, fromDisk } from './dataSet';

const SEATTLE_POINT = 'https://api.weather.gov/points/47.6062,-122.3321';
/** The grid cell of Seattle's recorded POINT, and the next cell: a position `D` is answered as lying in it. */
const CELL = 'https://api.weather.gov/gridpoints/SEW/125,68/stations';
const NEXT_CELL = 'https://api.weather.gov/gridpoints/SEW/126,68/stations';
const NOW = Date.parse('2026-12-05T06:39:00Z');
const MINUTE = 60 * 1000;
const own = (latitude: number, longitude: number): LivePlace => ({ id: HERE, name: 'Boise', state: 'ID', latitude, longitude, isCurrent: true });
/** Four positions some yards apart, and one across town. None is Seattle's, whose recorded POINT stands in for each. */
const A = own(43.6151, -116.2024);
const B = own(43.6152, -116.2024);
const C = own(43.6155, -116.2021);
const D = own(43.6702, -116.3011);
const said = (place: LivePlace): string => `${place.latitude},${place.longitude}`;
let byAddress: Map<string, string>;
const parsed = new Map<string, unknown>();

beforeAll(async () => {
  const recorded: RawSet = await diskSet(RECORDED);
  byAddress = new Map((recorded.manifest as { files: { path: string; address: string }[] }).files.map((f) => [f.address, f.path]));
});
const service = (emptyList: () => boolean = () => false) => {
  const asked: string[] = [];
  const recorded = (address: string): unknown | null => {
    const file = byAddress.get(address);
    if (!file) return null;
    if (!parsed.has(file)) parsed.set(file, JSON.parse(readFileSync(join(RECORDED, file), 'utf8')));
    return parsed.get(file)!;
  };
  const ask = async (address: string): Promise<unknown | null> => {
    asked.push(address);
    if ((address === CELL || address === NEXT_CELL) && emptyList()) return { type: 'FeatureCollection', features: [], observationStations: [] };
    if (address === NEXT_CELL) return recorded(CELL);
    if (!address.includes('/points/')) return recorded(address);
    const point = recorded(SEATTLE_POINT) as { properties: Record<string, unknown> };
    // The position across town lies in the next cell: its POINT names that cell's list of stations.
    return address === pointAddress(D.latitude, D.longitude) ? { ...point, properties: { ...point.properties, observationStations: NEXT_CELL } } : point;
  };
  return { ask, asked, points: () => asked.filter((a) => a.includes('/points/')), lists: () => asked.filter((a) => a.endsWith('/stations')) };
};
const device = () => {
  const text = new Map<string, string>();
  const kept: Kept = { get: (key) => text.get(key) ?? null, set: (key, value) => void text.set(key, value), keys: () => [...text.keys()], remove: (key) => void text.delete(key) };
  /** Everything the store holds, keys and text, as one string. */
  const whole = (): string => [...text.entries()].map(([key, value]) => `${key}\n${value}`).join('\n');
  return { kept, text, whole };
};
const wait = async (): Promise<void> => undefined;
const round = (places: LivePlace[], ask: (address: string) => Promise<unknown | null>, kept: Kept, nowMs: number, row = false) => liveSet(places, ask, wait, { kept, nowMs, ...(row ? { readingsAlone: true } : {}) });
const pointKeys = (text: Map<string, string>): string[] => [...text.keys()].filter((key) => key.includes('/points/')).sort();

describe('the device\'s own position in the kept replies', () => {
  it('is kept under one key that names no position', async () => {
    const { ask } = service();
    const { kept, text, whole } = device();
    const set = await round([A], ask, kept, NOW);
    expect(set.files['points/here.json']).toBeDefined();
    expect(pointKeys(text)).toEqual([]);
    expect([...text.keys()].filter((key) => key.includes(said(A)))).toEqual([]);
    const record = JSON.parse(text.get(KEPT_OWN_POINT)!) as { atMs: number; at: string; reply: unknown };
    expect(record.atMs).toBe(NOW);
    expect(record.at).toBe(pointAddress(A.latitude, A.longitude));
    // The position is in the store once, in that record's own text.
    expect(whole().split(said(A)).length - 1).toBe(1);
  });

  it('after four positions the store holds the last and no other, in no key and no text', async () => {
    const { ask, points } = service();
    const { kept, text, whole } = device();
    let now = NOW;
    for (const spot of [A, B, C, D]) {
      await round([spot], ask, kept, now);
      now += 5 * MINUTE;
    }
    // Each new position was asked for once.
    expect(points()).toEqual([A, B, C, D].map((p) => pointAddress(p.latitude, p.longitude)));
    expect(pointKeys(text)).toEqual([]);
    // What is left: the two records of the own place, and no key that names a position or a cell.
    expect([...text.keys()].filter((key) => key.startsWith(KEPT_REPLY)).sort()).toEqual([KEPT_OWN_POINT, KEPT_OWN_STATIONS]);
    for (const gone of [A, B, C]) expect(whole().includes(said(gone)), said(gone)).toBe(false);
    expect((JSON.parse(text.get(KEPT_OWN_POINT)!) as { at: string }).at).toBe(pointAddress(D.latitude, D.longitude));
  });

  it('is read off the device for the same position for 7 days, and asked again after them', async () => {
    const { ask, points } = service();
    const { kept, text } = device();
    await round([A], ask, kept, NOW);
    expect(points().length).toBe(1);
    for (const later of [5 * MINUTE, 24 * 60 * MINUTE, POINT_KEPT_MS - 1]) {
      const set = await round([A], ask, kept, NOW + later);
      expect(points().length, String(later)).toBe(1);
      expect(set.files['points/here.json'], String(later)).toBeDefined();
    }
    expect((JSON.parse(text.get(KEPT_OWN_POINT)!) as { atMs: number }).atMs).toBe(NOW);
    await round([A], ask, kept, NOW + POINT_KEPT_MS);
    expect(points().length).toBe(2);
    expect((JSON.parse(text.get(KEPT_OWN_POINT)!) as { atMs: number }).atMs).toBe(NOW + POINT_KEPT_MS);
  });

  it('a return to an earlier position asks POINT again: the kept record is of the other position', async () => {
    const { ask, points } = service();
    const { kept } = device();
    await round([A], ask, kept, NOW);
    await round([B], ask, kept, NOW + 5 * MINUTE);
    await round([A], ask, kept, NOW + 10 * MINUTE);
    expect(points()).toEqual([A, B, A].map((p) => pointAddress(p.latitude, p.longitude)));
    // And the record of one position is never read for another.
    await round([A], ask, kept, NOW + 15 * MINUTE);
    expect(points().length).toBe(3);
  });

  it('a record that does not say which position it is of, or says another, is asked again', async () => {
    const reply = parsed.get(byAddress.get(SEATTLE_POINT)!) ?? JSON.parse(readFileSync(join(RECORDED, byAddress.get(SEATTLE_POINT)!), 'utf8'));
    for (const record of [{ atMs: NOW, reply }, { atMs: NOW, at: pointAddress(B.latitude, B.longitude), reply }, { atMs: NOW, at: 7, reply }, { atMs: NOW, at: pointAddress(A.latitude, A.longitude), reply: { properties: {} } }]) {
      const { ask, points } = service();
      const { kept, text } = device();
      text.set(KEPT_OWN_POINT, JSON.stringify(record));
      await round([A], ask, kept, NOW + MINUTE);
      expect(points(), JSON.stringify(record).slice(0, 80)).toEqual([pointAddress(A.latitude, A.longitude)]);
      expect((JSON.parse(text.get(KEPT_OWN_POINT)!) as { at: string }).at).toBe(pointAddress(A.latitude, A.longitude));
    }
  });

  it('a town keeps its POINT under its own address as before, also a town at the device\'s very position', async () => {
    const { ask, points } = service();
    const { kept, text } = device();
    const town: LivePlace = { id: 'boise-id', name: 'Boise', state: 'ID', latitude: A.latitude, longitude: A.longitude };
    await round([A, town], ask, kept, NOW);
    const address = pointAddress(A.latitude, A.longitude);
    expect(pointKeys(text)).toEqual([KEPT_REPLY + address]);
    expect(text.has(KEPT_OWN_POINT)).toBe(true);
    // The same of the list of stations: the town's under the cell's address, the own place's under its own key.
    expect(text.has(KEPT_REPLY + CELL)).toBe(true);
    expect(text.has(KEPT_OWN_STATIONS)).toBe(true);
    // One call serves both: two asks of one address at one time are one request (`courteous`).
    expect(points()).toEqual([address]);
    // The device moves: the town's reply stays, the own record is of the new position.
    await round([B, town], ask, kept, NOW + 5 * MINUTE);
    expect(pointKeys(text)).toEqual([KEPT_REPLY + address]);
    expect((JSON.parse(text.get(KEPT_OWN_POINT)!) as { at: string }).at).toBe(pointAddress(B.latitude, B.longitude));
    // The new position was asked; the town's POINT was read off the device.
    expect(points()).toEqual([address, pointAddress(B.latitude, B.longitude)]);
  });

  it('obeys the limits of the kept replies: a row\'s mark that a round takes off, and 7 days in the store at the most', async () => {
    const { ask } = service();
    const { kept, text } = device();
    await round([A], ask, kept, NOW, true);
    const row = JSON.parse(text.get(KEPT_OWN_POINT)!) as { atMs: number; row?: boolean; at: string };
    expect(row.row).toBe(true);
    expect(row.at).toBe(pointAddress(A.latitude, A.longitude));
    expect(text.get(KEPT_OWN_POINT)!.startsWith(`{"atMs":${NOW},"row":true,`)).toBe(true);
    // A round reads it: the mark goes, the time and the position stay.
    await round([A], ask, kept, NOW + 5 * MINUTE);
    const place = JSON.parse(text.get(KEPT_OWN_POINT)!) as { atMs: number; row?: boolean; at: string };
    expect(place.row).toBeUndefined();
    expect(place.atMs).toBe(NOW);
    expect(place.at).toBe(pointAddress(A.latitude, A.longitude));
    // Past 7 days the tidying takes it away with the rest, and the own place's list of stations with it.
    expect(tidyKept(kept, NOW + POINT_KEPT_MS - 1)).toBe(0);
    expect(text.has(KEPT_OWN_POINT)).toBe(true);
    expect(text.has(KEPT_OWN_STATIONS)).toBe(true);
    tidyKept(kept, NOW + POINT_KEPT_MS);
    expect(text.has(KEPT_OWN_POINT)).toBe(false);
    expect(text.has(KEPT_OWN_STATIONS)).toBe(false);
  });

  it('the list of stations of the own place: one key that names no cell, not asked again inside the cell, written over in the next', async () => {
    const { ask, lists } = service();
    const { kept, text, whole } = device();
    // Three positions in one cell: the list is asked once and kept with the first answer's time.
    await round([A], ask, kept, NOW);
    await round([B], ask, kept, NOW + 5 * MINUTE);
    const set = await round([C], ask, kept, NOW + 10 * MINUTE);
    expect(lists()).toEqual([CELL]);
    expect(set.files['stations/here.json']).toBeDefined();
    expect([...text.keys()].filter((key) => key.endsWith('/stations'))).toEqual([]);
    const first = JSON.parse(text.get(KEPT_OWN_STATIONS)!) as { atMs: number; at: string; reply: { features: unknown[] } };
    expect(first.atMs).toBe(NOW);
    expect(first.at).toBe(CELL);
    expect(first.reply.features.length).toBeGreaterThan(0);
    // The next cell: asked, and the record is of that cell. The cell before is named nowhere in the store as a list's address.
    await round([D], ask, kept, NOW + 15 * MINUTE);
    expect(lists()).toEqual([CELL, NEXT_CELL]);
    expect((JSON.parse(text.get(KEPT_OWN_STATIONS)!) as { at: string }).at).toBe(NEXT_CELL);
    expect([...text.keys()].filter((key) => key.endsWith('/stations'))).toEqual([]);
    expect(whole().includes(CELL)).toBe(false);
    // Back in the first cell: asked again, as a return to an earlier position is.
    await round([A], ask, kept, NOW + 20 * MINUTE);
    expect(lists()).toEqual([CELL, NEXT_CELL, CELL]);
  });

  it('an empty list of the own place is kept one hour under the same key, and the whole one 7 days', async () => {
    let empty = true;
    const { ask, lists } = service(() => empty);
    const { kept, text } = device();
    await round([A], ask, kept, NOW);
    expect((JSON.parse(text.get(KEPT_OWN_STATIONS)!) as { at: string; reply: { features: unknown[] } }).reply.features).toEqual([]);
    await round([A], ask, kept, NOW + EMPTY_LIST_KEPT_MS - 1);
    expect(lists().length).toBe(1);
    empty = false;
    await round([A], ask, kept, NOW + EMPTY_LIST_KEPT_MS);
    expect(lists().length).toBe(2);
    const whole = JSON.parse(text.get(KEPT_OWN_STATIONS)!) as { atMs: number; at: string; reply: { features: unknown[] } };
    expect(whole.atMs).toBe(NOW + EMPTY_LIST_KEPT_MS);
    expect(whole.reply.features.length).toBeGreaterThan(0);
    await round([A], ask, kept, NOW + EMPTY_LIST_KEPT_MS + POINT_KEPT_MS - 1);
    expect(lists().length).toBe(2);
  });

  it('a store with no list of its keys keeps the one record all the same', async () => {
    const { ask, points } = service();
    const text = new Map<string, string>();
    const kept: Kept = { get: (key) => text.get(key) ?? null, set: (key, value) => void text.set(key, value) };
    await round([A], ask, kept, NOW);
    await round([B], ask, kept, NOW + 5 * MINUTE);
    await round([B], ask, kept, NOW + 10 * MINUTE);
    expect(points().length).toBe(2);
    expect([...text.keys()].filter((key) => key.includes('/points/'))).toEqual([]);
    expect((JSON.parse(text.get(KEPT_OWN_POINT)!) as { at: string }).at).toBe(pointAddress(B.latitude, B.longitude));
  });
});

describe('six opens of the app with the device at five positions', () => {
  it('leave one position in the store: the last', async () => {
    const config = loadConfig();
    const address = parseAddress('/', config);
    const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
    const files = new Map(manifest.files.map((f) => [f.address, f.path]));
    const denver = manifest.places.find((p) => p.id === 'denver-co')!;
    const DENVER_POINT = pointAddress(denver.latitude, denver.longitude);
    const repo = (at: string) => fromDisk(join(__dirname, '..', at));
    // The weather service answers every position with Denver's recorded POINT, and Denver's own calls as recorded.
    const outside = async (at: string): Promise<unknown | null> => {
      const file = files.get(at.includes('/points/') ? DENVER_POINT : at);
      return file ? (JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown) : null;
    };
    const pointOf = await outside(DENVER_POINT);
    const { kept, text, whole } = device();
    // Some yards apart, then back at the first, then across town. None is the town of Denver's own address.
    const spots: [number, number][] = [
      [39.7411, -104.9871],
      [39.7412, -104.9871],
      [39.7414, -104.9869],
      [39.742, -104.9865],
      [39.7411, -104.9871],
      [39.7512, -104.9801],
    ];
    let now = NOW;
    for (const [latitude, longitude] of spots) {
      const source = createSource(config, address, { outside, wait, kept, firstPlace: denver, sameOrigin: repo, position: async () => ({ latitude, longitude }), answer: async () => ({ status: 200, body: pointOf }) });
      await source.load(address, now);
      expect(await source.locate(now)).toBe('here');
      await source.load(address, now);
      for (let i = 0; i < 80; i += 1) await Promise.resolve();
      source.values(address, now);
      await source.load(address, now);
      // After each open: the one record is of this open's position, and no key names a position of the device.
      expect((JSON.parse(text.get(KEPT_OWN_POINT)!) as { at: string }).at).toBe(pointAddress(latitude, longitude));
      expect(pointKeys(text).filter((key) => key !== KEPT_REPLY + DENVER_POINT)).toEqual([]);
      expect(typeof (JSON.parse(text.get(KEPT_OWN_STATIONS)!) as { at: string }).at).toBe('string');
      now += 2 * MINUTE;
    }
    const last = spots[spots.length - 1]!;
    expect(readKeptHere(kept)).toMatchObject({ latitude: last[0], longitude: last[1] });
    for (const [latitude, longitude] of spots.slice(0, 5)) expect(whole().includes(`${latitude},${longitude}`), `${latitude},${longitude}`).toBe(false);
    // The last position is in the store twice: in the own-place record beside the saved places, and in the one kept POINT.
    expect(text.get(KEPT_PLACES)).toContain(`"latitude":${last[0]},"longitude":${last[1]}`);
    expect(whole().split(`${last[0]},${last[1]}`).length - 1).toBe(1);
  });
});
