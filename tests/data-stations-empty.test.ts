// A PLACE WHOSE LIST OF STATIONS CAME EMPTY (Anchorage). MEASURED Dec 17, 2026, 3:49:45 PM MT: the weather service
// answered Anchorage's list of stations with 200 and no station, its own held copy, good for a day. The device kept
// POINT and STATIONS for 7 days whatever they held (src/data/load.ts, `takeKept`), so a device that met the empty
// list kept it: no temperature, wind, humidity or pressure for Anchorage for 7 days, six of them after the service
// had its list again. This file holds three things:
//   1. what the page is given while the list is empty: the readings hidden and nothing in their place (kit/spec/DATA.md
//      3.2: "4. Hide the value." and "No forecast value ever stands in for a reading, with one exception named in its
//      row: the condition now."), the hours and the week whole;
//   2. an empty list of the known shape is kept one hour and never 7 days: inside the hour it is read off the device,
//      at the hour it is asked again, and the readings stand from the round that finds the list whole;
//   3. a whole list is still asked once in 7 days; a list that is not of the known shape is never kept;
//   4. the clock: a kept list stamped after now is asked again, and so is one a clock moved days ahead finds;
//   5. the kept empty list obeys the limits of the kept replies (tests/data-kept-bound.test.ts) as any other does.
// No call leaves the machine: the replies are the recorded ones of Seattle, standing in for Anchorage's weather.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { EMPTY_LIST_KEPT_MS, KEPT_REPLY, POINT_KEPT_MS, liveSet, pointAddress, setValues, tidyKept, type Kept, type RawSet } from '../src/data/load';
import { RECORDED, diskSet } from './dataSet';

const ANCHORAGE = { id: 'anchorage-ak', name: 'Anchorage', state: 'AK', latitude: 61.2181, longitude: -149.9003 };
const SEATTLE_POINT = 'https://api.weather.gov/points/47.6062,-122.3321';
const STATIONS = 'https://api.weather.gov/gridpoints/SEW/125,68/stations';
const NOW = Date.parse('2026-12-05T06:39:00Z');
const MINUTE = 60 * 1000;
const EMPTY_LIST = { '@context': [], type: 'FeatureCollection', features: [], observationStations: [] };
let byAddress: Map<string, string>;
const parsed = new Map<string, unknown>();

beforeAll(async () => {
  const recorded: RawSet = await diskSet(RECORDED);
  byAddress = new Map((recorded.manifest as { files: { path: string; address: string }[] }).files.map((f) => [f.address, f.path]));
});
/** The weather service, from the recorded day: `emptyList()` true gives the list of stations with none in it. Every address asked is noted. */
const service = (emptyList: () => boolean) => {
  const asked: string[] = [];
  const ask = async (address: string): Promise<unknown | null> => {
    asked.push(address);
    if (address === STATIONS && emptyList()) return EMPTY_LIST;
    const file = byAddress.get(address.includes('/points/') ? SEATTLE_POINT : address);
    if (!file) return null;
    if (!parsed.has(file)) parsed.set(file, JSON.parse(readFileSync(join(RECORDED, file), 'utf8')));
    return parsed.get(file)!;
  };
  return { ask, asked, times: (address: string) => asked.filter((a) => a === address).length };
};
/** A device's store with the two members the tidying needs, as src/app/main.tsx hands it in. */
const device = () => {
  const text = new Map<string, string>();
  const kept: Kept = { get: (key) => text.get(key) ?? null, set: (key, value) => void text.set(key, value), keys: () => [...text.keys()], remove: (key) => void text.delete(key) };
  return { kept, text };
};
const round = async (ask: (address: string) => Promise<unknown | null>, kept: Kept | null, nowMs: number) => {
  const set = setValues(await liveSet([ANCHORAGE], ask, async () => undefined, { kept, nowMs }), 'live', { instantMs: nowMs, currentPlace: ANCHORAGE.id });
  return set.places.find((p) => p.id === ANCHORAGE.id)!.values as Record<string, { text: string; station?: string } | undefined>;
};
const POINT_KEY = KEPT_REPLY + pointAddress(ANCHORAGE.latitude, ANCHORAGE.longitude);
const LIST_KEY = KEPT_REPLY + STATIONS;
const READINGS = ['now.temp', 'now.feels', 'wind.speed', 'wind.dir', 'hum.value', 'hum.dew', 'pres.value'];

describe('a place whose list of stations came empty', () => {
  it('stands on the recorded list where it is whole: every reading names its station', async () => {
    const values = await round(service(() => false).ask, null, NOW);
    for (const name of READINGS.filter((n) => n !== 'now.feels')) expect(values[name]?.station, name).toBe('KBFI');
    expect(values['now.temp']?.text).toBe('48°');
  });

  it('hides the readings and puts no forecast in their place; the condition, the hours and the week stand', async () => {
    const values = await round(service(() => true).ask, null, NOW);
    for (const name of READINGS) expect(values[name], name).toBeUndefined();
    // The one exception of 3.2: the condition now is the hour's.
    expect(values['now.condition']?.text).toBe('Mostly cloudy');
    expect(values['now.condition']?.station).toBeUndefined();
    // The forecast is whole: it does not come by a station.
    expect(values['hour[1].temp']?.text).toMatch(/^-?\d+°$/);
    expect(values['hour[3].temp']?.text).toMatch(/^-?\d+°$/);
    expect(values['day[0].high']?.text).toMatch(/^-?\d+°$/);
    // And the hour at NOW carries no temperature of the forecast's in the reading's place.
    expect(values['hour[0].temp']).toBeUndefined();
  });

  it('keeps the empty list one hour: read off the device inside the hour, asked again at the hour, and a whole list is then kept 7 days', async () => {
    let empty = true;
    const { ask, times } = service(() => empty);
    const { kept, text } = device();
    const first = await round(ask, kept, NOW);
    expect(first['now.temp']).toBeUndefined();
    expect(text.has(POINT_KEY)).toBe(true);
    expect(JSON.parse(text.get(LIST_KEY)!)).toEqual({ atMs: NOW, reply: EMPTY_LIST });
    expect(times(STATIONS)).toBe(1);

    // The service has its list again a minute later. Inside the hour the device reads its kept empty list: no call,
    // the readings stay hidden, and no forecast stands in their place.
    empty = false;
    const inside = await round(ask, kept, NOW + 10 * MINUTE);
    expect(times(STATIONS)).toBe(1);
    for (const name of READINGS) expect(inside[name], name).toBeUndefined();
    expect(inside['hour[0].temp']).toBeUndefined();
    expect(inside['now.condition']?.station).toBeUndefined();
    // One millisecond short of the hour: still no call.
    await round(ask, kept, NOW + EMPTY_LIST_KEPT_MS - 1);
    expect(times(STATIONS)).toBe(1);
    expect(JSON.parse(text.get(LIST_KEY)!).atMs).toBe(NOW);

    // At the hour the list is asked again, comes whole, and is kept with the time of this answer.
    await round(ask, kept, NOW + EMPTY_LIST_KEPT_MS);
    expect(times(STATIONS)).toBe(2);
    const whole = JSON.parse(text.get(LIST_KEY)!) as { atMs: number; reply: { features: unknown[] } };
    expect(whole.atMs).toBe(NOW + EMPTY_LIST_KEPT_MS);
    expect(whole.reply.features.length).toBeGreaterThan(0);
    // POINT was asked once in the four rounds.
    expect(times(pointAddress(ANCHORAGE.latitude, ANCHORAGE.longitude))).toBe(1);

    // The whole list is kept 7 days from its own answer, not one hour.
    await round(ask, kept, NOW + EMPTY_LIST_KEPT_MS + 2 * EMPTY_LIST_KEPT_MS);
    await round(ask, kept, NOW + EMPTY_LIST_KEPT_MS + POINT_KEPT_MS - 1);
    expect(times(STATIONS)).toBe(2);
    await round(ask, kept, NOW + EMPTY_LIST_KEPT_MS + POINT_KEPT_MS);
    expect(times(STATIONS)).toBe(3);
  });

  it('a return visit past the hour finds the list whole: the readings stand, whenever the empty list was written', async () => {
    // 60 minutes to the millisecond, a minute more, and days: an empty list the app as it was had kept for 7 days.
    for (const age of [EMPTY_LIST_KEPT_MS, 61 * MINUTE, 2 * 24 * 60 * MINUTE, POINT_KEPT_MS - MINUTE]) {
      const { ask, times } = service(() => false);
      const { kept, text } = device();
      text.set(LIST_KEY, JSON.stringify({ atMs: NOW - age, reply: EMPTY_LIST }));
      const values = await round(ask, kept, NOW);
      expect(times(STATIONS), String(age)).toBe(1);
      expect(values['now.temp']?.text, String(age)).toBe('48°');
      expect(values['now.temp']?.station, String(age)).toBe('KBFI');
      const now = JSON.parse(text.get(LIST_KEY)!) as { atMs: number; reply: { features: unknown[] } };
      expect(now.atMs).toBe(NOW);
      expect(now.reply.features.length).toBeGreaterThan(0);
    }
    // And a return visit inside the hour asks nothing: 59 minutes after the empty list was written.
    const { ask, times } = service(() => false);
    const { kept, text } = device();
    text.set(LIST_KEY, JSON.stringify({ atMs: NOW - 59 * MINUTE, reply: EMPTY_LIST }));
    const values = await round(ask, kept, NOW);
    expect(times(STATIONS)).toBe(0);
    expect(values['now.temp']).toBeUndefined();
    expect(values['hour[0].temp']).toBeUndefined();
  });

  it('a list still empty at the hour is kept one hour more from that answer, and no longer', async () => {
    const { ask, times } = service(() => true);
    const { kept, text } = device();
    await round(ask, kept, NOW);
    await round(ask, kept, NOW + EMPTY_LIST_KEPT_MS);
    expect(times(STATIONS)).toBe(2);
    expect(JSON.parse(text.get(LIST_KEY)!)).toEqual({ atMs: NOW + EMPTY_LIST_KEPT_MS, reply: EMPTY_LIST });
    await round(ask, kept, NOW + 2 * EMPTY_LIST_KEPT_MS - 1);
    expect(times(STATIONS)).toBe(2);
    await round(ask, kept, NOW + 2 * EMPTY_LIST_KEPT_MS);
    expect(times(STATIONS)).toBe(3);
    // A day of rounds, one every 5 minutes: the list is asked once an hour, 24 times, not 288.
    const day = service(() => true);
    const fresh = device();
    for (let t = 0; t < 24 * 60; t += 5) await liveSet([ANCHORAGE], day.ask, async () => undefined, { kept: fresh.kept, nowMs: NOW + t * MINUTE });
    expect(day.times(STATIONS)).toBe(24);
  }, 60_000);

  it('with no answer at the hour nothing is made up: the readings stay hidden, the kept text is left, and the list is kept when it comes', async () => {
    let down = true;
    const { ask, times } = service(() => false);
    const cut = async (address: string): Promise<unknown | null> => (down && address === STATIONS ? null : ask(address));
    const { kept, text } = device();
    const written = JSON.stringify({ atMs: NOW - EMPTY_LIST_KEPT_MS, reply: EMPTY_LIST });
    text.set(LIST_KEY, written);
    // The hour is up and the call for the list gets no answer (the connection, or the service).
    const dark = await round(cut, kept, NOW);
    for (const name of READINGS) expect(dark[name], name).toBeUndefined();
    expect(dark['hour[0].temp']).toBeUndefined();
    expect(dark['hour[1].temp']?.text).toMatch(/^-?\d+°$/);
    // Nothing was written for the call that failed, and the hour-old empty list was not read as if it were fresh.
    expect(text.get(LIST_KEY)).toBe(written);
    expect(times(STATIONS)).toBe(0);
    // Five minutes on the list answers: asked, whole, kept, and the readings stand.
    down = false;
    const back = await round(cut, kept, NOW + 5 * MINUTE);
    expect(times(STATIONS)).toBe(1);
    expect((JSON.parse(text.get(LIST_KEY)!) as { atMs: number }).atMs).toBe(NOW + 5 * MINUTE);
    expect(back['now.temp']?.station).toBe('KBFI');
  });

  it('the clock: a kept list stamped after now is asked again, and so is one found days later', async () => {
    for (const whole of [false, true]) {
      const { ask, times } = service(() => !whole);
      const { kept, text } = device();
      await round(ask, kept, NOW);
      expect(times(STATIONS)).toBe(1);
      // The device's clock was set back 5 minutes: the kept list is from a time that has not come, and is not trusted.
      await round(ask, kept, NOW - 5 * MINUTE);
      expect(times(STATIONS), String(whole)).toBe(2);
      expect(JSON.parse(text.get(LIST_KEY)!).atMs).toBe(NOW - 5 * MINUTE);
      // The clock moved 8 days ahead: past the hour and past the 7 days alike.
      await round(ask, kept, NOW + 8 * 24 * 60 * MINUTE);
      expect(times(STATIONS), String(whole)).toBe(3);
    }
  });

  it('never keeps a list that is not of the known shape, and never reads one a device kept', async () => {
    const odd: unknown[] = [
      { type: 'FeatureCollection' },
      { features: 'none' },
      { features: [{ properties: {} }] },
      { features: [{ properties: { name: 'A station with no identifier' } }, null] },
      [],
      'a line of text',
      { status: 503, title: 'Service Unavailable' },
    ];
    for (const reply of odd) {
      const { ask, times } = service(() => false);
      const strange = async (address: string): Promise<unknown | null> => (address === STATIONS ? (await ask(address), reply) : ask(address));
      const { kept, text } = device();
      const values = await round(strange, kept, NOW);
      expect(text.has(LIST_KEY), JSON.stringify(reply)).toBe(false);
      expect(text.has(POINT_KEY)).toBe(true);
      for (const name of READINGS) expect(values[name], name).toBeUndefined();
      expect(values['hour[0].temp']).toBeUndefined();
      // Asked again with the very next round, a minute later.
      const before = times(STATIONS);
      await round(strange, kept, NOW + MINUTE);
      expect(times(STATIONS), JSON.stringify(reply)).toBeGreaterThan(before);
      expect(text.has(LIST_KEY)).toBe(false);
      // The same reply as a device might hold it, written a minute ago: not read, the list is asked.
      const held = service(() => false);
      const again = device();
      again.text.set(LIST_KEY, JSON.stringify({ atMs: NOW - MINUTE, reply }));
      const read = await round(held.ask, again.kept, NOW);
      expect(held.times(STATIONS), JSON.stringify(reply)).toBe(1);
      expect(read['now.temp']?.station).toBe('KBFI');
    }
  });

  it('the kept empty list obeys the limits of the kept replies: a row\'s mark, and 7 days in the store at the most', async () => {
    const { ask } = service(() => true);
    const { kept, text } = device();
    // Listed in Search: the row's mark is on it, as on any reply a row writes.
    await liveSet([ANCHORAGE], ask, async () => undefined, { readingsAlone: true, kept, nowMs: NOW });
    expect(text.get(LIST_KEY)!.startsWith(`{"atMs":${NOW},"row":true,`)).toBe(true);
    // Opened inside the hour: read by the round and kept as a place's, with the time it was fetched.
    await round(ask, kept, NOW + 10 * MINUTE);
    expect(JSON.parse(text.get(LIST_KEY)!)).toEqual({ atMs: NOW, reply: EMPTY_LIST });
    // Past its hour it is not read; it is still a kept reply under the same limits, and goes at 7 days if never asked again.
    expect(tidyKept(kept, NOW + POINT_KEPT_MS - 1)).toBe(0);
    expect(tidyKept(kept, NOW + POINT_KEPT_MS)).toBe(2);
    expect([...text.keys()]).toEqual([]);
  });

  it('still asks a whole list once in 7 days, and again after them', async () => {
    const { ask, times } = service(() => false);
    const { kept } = device();
    await round(ask, kept, NOW);
    await round(ask, kept, NOW + 10 * MINUTE);
    await round(ask, kept, NOW + POINT_KEPT_MS - MINUTE);
    expect(times(STATIONS)).toBe(1);
    await round(ask, kept, NOW + POINT_KEPT_MS);
    expect(times(STATIONS)).toBe(2);
  });

  it('does not keep a list or a POINT that is not of the known shape', async () => {
    const { text, kept } = device();
    const odd = async (address: string): Promise<unknown | null> => (address.includes('/points/') ? { title: 'not a point' } : null);
    await liveSet([ANCHORAGE], odd, async () => undefined, { kept, nowMs: NOW });
    expect([...text.keys()]).toEqual([]);
  });
});
