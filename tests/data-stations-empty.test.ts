// A PLACE WHOSE LIST OF STATIONS CAME EMPTY (Anchorage). MEASURED Dec 17, 2026, 3:49:45 PM MT: the weather service
// answered Anchorage's list of stations with 200 and no station, its own held copy, good for a day. The device kept
// POINT and STATIONS for 7 days whatever they held (src/data/load.ts, `takeKept`), so a device that met the empty
// list kept it: no temperature, wind, humidity or pressure for Anchorage for 7 days, six of them after the service
// had its list again. This file holds three things:
//   1. what the page is given while the list is empty: the readings hidden and nothing in their place (kit/spec/DATA.md
//      3.2: "4. Hide the value." and "No forecast value ever stands in for a reading, with one exception named in its
//      row: the condition now."), the hours and the week whole;
//   2. an empty list is not kept: it is asked again with the next round, and the readings stand as soon as it is whole;
//   3. a whole list is still asked once in 7 days.
// No call leaves the machine: the replies are the recorded ones of Seattle, standing in for Anchorage's weather.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { KEPT_REPLY, POINT_KEPT_MS, liveSet, pointAddress, setValues, type Kept, type RawSet } from '../src/data/load';
import { RECORDED, diskSet } from './dataSet';

const ANCHORAGE = { id: 'anchorage-ak', name: 'Anchorage', state: 'AK', latitude: 61.2181, longitude: -149.9003 };
const SEATTLE_POINT = 'https://api.weather.gov/points/47.6062,-122.3321';
const STATIONS = 'https://api.weather.gov/gridpoints/SEW/125,68/stations';
const NOW = Date.parse('2026-12-05T06:39:00Z');
const MINUTE = 60 * 1000;
const EMPTY_LIST = { '@context': [], type: 'FeatureCollection', features: [], observationStations: [] };
let byAddress: Map<string, string>;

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
    return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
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

  it('does not keep the empty list: POINT is kept, the list is asked again with the next round, and the readings stand', async () => {
    let empty = true;
    const { ask, times } = service(() => empty);
    const { kept, text } = device();
    const first = await round(ask, kept, NOW);
    expect(first['now.temp']).toBeUndefined();
    expect(text.has(KEPT_REPLY + pointAddress(ANCHORAGE.latitude, ANCHORAGE.longitude))).toBe(true);
    expect(text.has(KEPT_REPLY + STATIONS)).toBe(false);
    expect(times(STATIONS)).toBe(1);

    // Ten minutes on the service still holds its empty copy: one call more, and nothing kept.
    await round(ask, kept, NOW + 10 * MINUTE);
    expect(times(STATIONS)).toBe(2);
    expect(text.has(KEPT_REPLY + STATIONS)).toBe(false);

    // The service has its list again: the next round reads it, the readings stand, and the list is kept.
    empty = false;
    const whole = await round(ask, kept, NOW + 20 * MINUTE);
    expect(times(STATIONS)).toBe(3);
    expect(whole['now.temp']?.text).toBe('48°');
    expect(whole['now.temp']?.station).toBe('KBFI');
    expect(text.has(KEPT_REPLY + STATIONS)).toBe(true);
    // POINT was asked once in the three rounds.
    expect(times(pointAddress(ANCHORAGE.latitude, ANCHORAGE.longitude))).toBe(1);
  });

  it('asks again past an empty list a device kept before this rule', async () => {
    const { ask, times } = service(() => false);
    const { kept, text } = device();
    text.set(KEPT_REPLY + STATIONS, JSON.stringify({ atMs: NOW - 60 * MINUTE, reply: EMPTY_LIST }));
    const values = await round(ask, kept, NOW);
    expect(times(STATIONS)).toBe(1);
    expect(values['now.temp']?.station).toBe('KBFI');
    expect(JSON.parse(text.get(KEPT_REPLY + STATIONS)!).reply.features.length).toBeGreaterThan(0);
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
