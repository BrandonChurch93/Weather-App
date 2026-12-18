// TWO WHOLE VISITS THROUGH THE VALUE SOURCE, WITH A STORE SHAPED LIKE THE PAGE'S (it can be listed and cleared, as
// src/app/main.tsx hands it in). The tests of `tidyKept` (tests/data-kept-bound.test.ts) stand on `liveSet` alone;
// every other test of the source hands in a store with no `keys` and no `remove`, so none of them tidies. Held here:
//   1. a visit with a connection takes away the kept replies too old to be read and no other key of the site's
//      store: the places opened lately, the place in view, any key the app does not know;
//   2. the next visit, with no connection, shows the weather the device kept (12.2), asks no POINT and no list of
//      stations, and takes nothing away;
//   3. the visit after that, with a connection again, asks no POINT and no list of stations either.
//   4. a place whose list of stations came empty: a return visit inside the hour asks no list, one past the hour does,
//      and a list that then comes whole is kept (src/data/load.ts, `EMPTY_LIST_KEPT_MS`).
//   5. the empty list's hour ending on a visit with no connection: the kept weather stands, no reading is made up,
//      the kept empty list is left as it was, and the visit after, with a connection, asks the list and shows the readings.
// No call leaves the machine: the replies are the recorded ones of Denver.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadConfig } from '../src/core/config';
import { parseAddress } from '../src/app/address';
import { createSource } from '../src/data/source';
import { EMPTY_LIST_KEPT_MS, KEPT_REPLY, POINT_KEPT_MS, path, type DeviceReply, type Kept, type ReplyStore } from '../src/data/load';
import { RECORDED } from './dataSet';

const config = loadConfig();
const address = parseAddress('/', config);
const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
const MINUTE = 60 * 1000;
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.filter((p) => p.id === 'denver-co');
const wait = async (): Promise<void> => undefined;
const POINT_OR_LIST = /\/points\/|\/stations$/;
const DENVER_LIST = manifest.files.find((f) => f.path === path.stations('denver-co'))!.address;

/** The weather service: the recorded replies, or nothing at all when the connection is cut. Every address asked is noted. */
const service = (cut: boolean, emptyList = false) => {
  const asked: string[] = [];
  const outside = async (at: string): Promise<unknown | null> => {
    asked.push(at);
    if (at === DENVER_LIST && emptyList && !cut) return { type: 'FeatureCollection', features: [], observationStations: [] };
    const file = byAddress.get(at);
    return file && !cut ? (JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown) : null;
  };
  return { asked, outside };
};
/** The device: the site's small store, listable and clearable as the page's is, and its store of replies (12.2). */
const device = () => {
  const text = new Map<string, string>();
  const kept: Kept = {
    get: (key) => text.get(key) ?? null,
    set: (key, value) => void text.set(key, value),
    keys: () => [...text.keys()],
    remove: (key) => void text.delete(key),
  };
  const held: Record<string, DeviceReply> = {};
  const replies: ReplyStore = {
    all: async () => ({ ...held }),
    put: async (more) => void Object.assign(held, more),
    drop: async (files) => files.forEach((file) => delete held[file]),
  };
  return { text, kept, replies };
};
const replyKeys = (text: Map<string, string>) => [...text.keys()].filter((key) => key.startsWith(KEPT_REPLY)).sort();

describe('two visits with a store that can be listed and cleared', () => {
  it('the first takes away only the kept replies too old to read; the second, with no connection, shows the kept weather and takes nothing; the third asks no POINT again', async () => {
    const d = device();
    // What the device held before this visit: keys of the app's own, a key the app does not know, a reply of a town
    // seen 8 days ago, and a reply of a town seen an hour ago.
    const others: [string, string][] = [
      ['opened', JSON.stringify(['boise-id', 'miami-fl'])],
      ['inview', 'boise-id'],
      ['some-other-key', 'left as it is'],
    ];
    for (const [key, value] of others) d.text.set(key, value);
    d.text.set(`${KEPT_REPLY}https://api.weather.gov/points/1,1`, JSON.stringify({ atMs: RECORDED_AT - POINT_KEPT_MS - MINUTE, reply: { properties: {} } }));
    const fresh = `${KEPT_REPLY}https://api.weather.gov/points/2,2`;
    d.text.set(fresh, JSON.stringify({ atMs: RECORDED_AT - 60 * MINUTE, reply: { properties: {} } }));

    // The first visit, with a connection.
    const one = service(false);
    const first = createSource(config, address, { outside: one.outside, wait, livePlaces: denver, kept: d.kept, replies: d.replies });
    await first.load(address, RECORDED_AT);
    expect(first.values(address, RECORDED_AT).get('now.temp')?.text).toBe('36°');
    expect(one.asked.filter((a) => POINT_OR_LIST.test(a)).length).toBe(2);
    for (const [key, value] of others) expect(d.text.get(key), key).toBe(value);
    expect(d.text.has(`${KEPT_REPLY}https://api.weather.gov/points/1,1`)).toBe(false);
    expect(d.text.has(fresh)).toBe(true);
    const afterFirst = replyKeys(d.text);
    expect(afterFirst.length).toBe(3);
    const texts = new Map(d.text);

    // The second visit, 10 minutes on, with no connection.
    const two = service(true);
    const second = createSource(config, address, { outside: two.outside, wait, livePlaces: denver, kept: d.kept, replies: d.replies });
    const later = RECORDED_AT + 10 * MINUTE;
    await second.load(address, later);
    const v = second.values(address, later);
    expect(v.state).toBe('offline');
    expect(v.get('now.temp')?.text).toBe('36°');
    expect(v.get('day[1].high')).toBeDefined();
    expect(two.asked.filter((a) => POINT_OR_LIST.test(a))).toEqual([]);
    expect(replyKeys(d.text)).toEqual(afterFirst);
    for (const key of afterFirst) expect(d.text.get(key), key).toBe(texts.get(key));
    for (const [key, value] of others) expect(d.text.get(key), key).toBe(value);

    // The third visit, 20 minutes after the first, with a connection again (the recorded readings are not yet old then).
    const three = service(false);
    const third = createSource(config, address, { outside: three.outside, wait, livePlaces: denver, kept: d.kept, replies: d.replies });
    const last = RECORDED_AT + 20 * MINUTE;
    await third.load(address, last);
    expect(third.values(address, last).state).toBeNull();
    expect(third.values(address, last).get('now.temp')?.text).toBe('36°');
    expect(three.asked.filter((a) => POINT_OR_LIST.test(a))).toEqual([]);
    expect(three.asked.length).toBeGreaterThan(0);
    expect(replyKeys(d.text)).toEqual(afterFirst);
    for (const [key, value] of others) expect(d.text.get(key), key).toBe(value);
  });

  it('a place whose list came empty: the next visit inside the hour asks no list, the visit past the hour does, and the whole list is kept', async () => {
    const d = device();
    const LIST_KEY = KEPT_REPLY + DENVER_LIST;
    const lists = (asked: string[]) => asked.filter((a) => a === DENVER_LIST).length;
    const READINGS = ['now.temp', 'wind.speed', 'hum.value', 'pres.value'];

    // The first visit: the list comes empty. The readings are hidden, the forecast stands, and no forecast is in a reading's place.
    const one = service(false, true);
    const first = createSource(config, address, { outside: one.outside, wait, livePlaces: denver, kept: d.kept, replies: d.replies });
    await first.load(address, RECORDED_AT);
    const v1 = first.values(address, RECORDED_AT);
    for (const name of READINGS) expect(v1.get(name), name).toBeUndefined();
    expect(v1.get('day[1].high')).toBeDefined();
    expect(lists(one.asked)).toBe(1);
    expect((JSON.parse(d.text.get(LIST_KEY)!) as { atMs: number; reply: { features: unknown[] } }).reply.features).toEqual([]);

    // A visit 30 minutes on: the service has its list again, but the hour is not up. No call for the list.
    const two = service(false);
    const second = createSource(config, address, { outside: two.outside, wait, livePlaces: denver, kept: d.kept, replies: d.replies });
    await second.load(address, RECORDED_AT + 30 * MINUTE);
    expect(lists(two.asked)).toBe(0);
    for (const name of READINGS) expect(second.values(address, RECORDED_AT + 30 * MINUTE).get(name), name).toBeUndefined();

    // A visit at the hour: the list is asked, comes whole, and is kept with this visit's time.
    const three = service(false);
    const third = createSource(config, address, { outside: three.outside, wait, livePlaces: denver, kept: d.kept, replies: d.replies });
    await third.load(address, RECORDED_AT + EMPTY_LIST_KEPT_MS);
    expect(lists(three.asked)).toBe(1);
    const whole = JSON.parse(d.text.get(LIST_KEY)!) as { atMs: number; reply: { features: unknown[] } };
    expect(whole.atMs).toBe(RECORDED_AT + EMPTY_LIST_KEPT_MS);
    expect(whole.reply.features.length).toBeGreaterThan(0);

    // And a visit a day later asks no list: the whole one is kept 7 days.
    const four = service(false);
    const fourth = createSource(config, address, { outside: four.outside, wait, livePlaces: denver, kept: d.kept, replies: d.replies });
    await fourth.load(address, RECORDED_AT + 24 * 60 * MINUTE);
    expect(lists(four.asked)).toBe(0);
  });

  it('the empty list\'s hour ends on a visit with no connection: the kept weather stands with no reading made up, and the next visit asks the list and shows the readings', async () => {
    const d = device();
    const LIST_KEY = KEPT_REPLY + DENVER_LIST;
    const lists = (asked: string[]) => asked.filter((a) => a === DENVER_LIST).length;
    const READINGS = ['now.temp', 'wind.speed', 'hum.value', 'pres.value'];
    const START = RECORDED_AT - 65 * MINUTE;

    // The first visit: the list comes empty and is kept with the visit's time.
    const one = service(false, true);
    const first = createSource(config, address, { outside: one.outside, wait, livePlaces: denver, kept: d.kept, replies: d.replies });
    await first.load(address, START);
    expect(lists(one.asked)).toBe(1);
    const written = d.text.get(LIST_KEY)!;
    expect((JSON.parse(written) as { atMs: number; reply: { features: unknown[] } }).atMs).toBe(START);
    expect((JSON.parse(written) as { atMs: number; reply: { features: unknown[] } }).reply.features).toEqual([]);

    // The second visit, at the hour, with no connection: the list is asked and nothing answers.
    const two = service(true);
    const second = createSource(config, address, { outside: two.outside, wait, livePlaces: denver, kept: d.kept, replies: d.replies });
    const dark = START + EMPTY_LIST_KEPT_MS;
    await second.load(address, dark);
    const v = second.values(address, dark);
    expect(v.state).toBe('offline');
    for (const name of READINGS) expect(v.get(name), name).toBeUndefined();
    expect(v.get('day[1].high')).toBeDefined();
    expect(lists(two.asked)).toBeGreaterThan(0);
    // The kept empty list is left as it was: a call with no answer writes nothing.
    expect(d.text.get(LIST_KEY)).toBe(written);

    // The third visit, 5 minutes on, with a connection: the list is asked once, comes whole, is kept, and the readings stand.
    const three = service(false);
    const third = createSource(config, address, { outside: three.outside, wait, livePlaces: denver, kept: d.kept, replies: d.replies });
    await third.load(address, RECORDED_AT);
    const back = third.values(address, RECORDED_AT);
    expect(lists(three.asked)).toBe(1);
    expect(back.state).toBeNull();
    expect(back.get('now.temp')?.text).toBe('36°');
    const whole = JSON.parse(d.text.get(LIST_KEY)!) as { atMs: number; reply: { features: unknown[] } };
    expect(whole.atMs).toBe(RECORDED_AT);
    expect(whole.reply.features.length).toBeGreaterThan(0);
  });
});
