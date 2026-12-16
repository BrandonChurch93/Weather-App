// AN EMPTY STATION LIST IS A CALL THAT FAILED (the lead's D2392; src/data/load.ts, `emptyList`, `takeKept`).
// MEASURED Dec 16, 2026, 9:40 to 10:03 AM MT: the weather service answered STATIONS with status 200 and no station
// for 14 of 23 places of one draw. The device kept that answer for 7 days, so Now had no reading of any station in
// that time. Here: such a list is asked again as a failed call is, is not kept, a kept one is not read, and the
// last list with a station that the device holds is used where the source gives none.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { POINT_KEPT_MS, emptyList, liveSet, path, screenValues, setValues, type RawSet } from '../src/data/load';
import { RECORDED, diskSet } from './dataSet';

const INSTANT = Date.parse('2026-12-05T06:39:00Z');
const HOUR = 3600000;
const SEATTLE = { id: 'seattle-wa', name: 'Seattle', state: 'WA', latitude: 47.6062, longitude: -122.3321 };
// The list as the weather service sent it on Dec 16, 2026 (its `pagination.next`, a long address, cut short).
const EMPTY = { type: 'FeatureCollection', features: [], observationStations: [], pagination: { next: 'https://api.weather.gov/stations?id%5B0%5D=K0W3' } };
let byAddress: Map<string, string>;
let STATIONS = '';
let POINT = '';
beforeAll(async () => {
  const recorded: RawSet = await diskSet(RECORDED);
  byAddress = new Map((recorded.manifest as { files: { path: string; address: string }[] }).files.map((f) => [f.address, f.path]));
  STATIONS = [...byAddress.keys()].find((a) => byAddress.get(a) === path.stations(SEATTLE.id))!;
  POINT = [...byAddress.keys()].find((a) => byAddress.get(a) === path.point(SEATTLE.id))!;
});
const recordedReply = (address: string): unknown | null => {
  const file = byAddress.get(address);
  return file ? (JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown) : null;
};
/** Seattle's recorded replies; STATIONS answers with `lists` in turn (its last for every call after), null: as recorded. */
const asker = (called: string[], lists: readonly (unknown | null)[] | null) => async (address: string): Promise<unknown | null> => {
  called.push(address);
  if (address === STATIONS && lists) {
    const nth = called.filter((a) => a === STATIONS).length - 1;
    return lists[Math.min(nth, lists.length - 1)] ?? null;
  }
  return recordedReply(address);
};
const device = (start: Record<string, string> = {}): { get(k: string): string | null; set(k: string, v: string): void; all: Map<string, string> } => {
  const all = new Map(Object.entries(start));
  return { all, get: (k) => all.get(k) ?? null, set: (k, v) => void all.set(k, v) };
};
const keptList = (store: { all: Map<string, string> }): { atMs: number; stations: number } | null => {
  const text = store.all.get(`reply:${STATIONS}`);
  if (text === undefined) return null;
  const held = JSON.parse(text) as { atMs: number; reply: { features: unknown[] } };
  return { atMs: held.atMs, stations: held.reply.features.length };
};
const asKept = (atMs: number, reply: unknown): string => JSON.stringify({ atMs, reply });
const noWait = async (): Promise<void> => undefined;
const temp = (set: RawSet): string | undefined => screenValues(setValues(set, 'live', { instantMs: INSTANT, currentPlace: null }), SEATTLE.id).get('now.temp')?.text;
const stationCalls = (called: string[]): number => called.filter((a) => a === STATIONS).length;
const readingCalls = (called: string[]): number => called.filter((a) => a.endsWith('/observations/latest')).length;

describe('an empty station list is a call that failed', () => {
  it('the fixture: Seattle as recorded gives a temperature now, and its list holds stations', async () => {
    const called: string[] = [];
    const set = await liveSet([SEATTLE], asker(called, null), noWait, {});
    expect(temp(set)).toMatch(/^-?\d+°$/);
    expect(stationCalls(called)).toBe(1);
    expect(readingCalls(called)).toBe(4);
  });
  it('what counts as empty: a list with no feature, and nothing else', () => {
    expect(emptyList(EMPTY)).toBe(true);
    expect(emptyList({ features: [] })).toBe(true);
    expect(emptyList(recordedReply(STATIONS))).toBe(false);
    expect(emptyList(recordedReply(POINT))).toBe(false);
    expect(emptyList(null)).toBe(false);
    expect(emptyList({ features: 'none' })).toBe(false);
  });
  it('an empty list is asked three times (the two retries of a failed call), is no reply, and is not kept; POINT is kept as before', async () => {
    const called: string[] = [];
    const store = device();
    const set = await liveSet([SEATTLE], asker(called, [EMPTY]), noWait, { kept: store, nowMs: INSTANT });
    expect(stationCalls(called)).toBe(3);
    expect(set.files[path.stations(SEATTLE.id)]).toBeNull();
    expect(readingCalls(called)).toBe(0);
    expect(temp(set)).toBeUndefined();
    expect(keptList(store)).toBeNull();
    expect(store.all.has(`reply:${POINT}`)).toBe(true);
  });
  it('empty at the first try and a list at the second: the list is used and kept', async () => {
    const called: string[] = [];
    const store = device();
    const set = await liveSet([SEATTLE], asker(called, [EMPTY, recordedReply(STATIONS)]), noWait, { kept: store, nowMs: INSTANT });
    expect(stationCalls(called)).toBe(2);
    expect(temp(set)).toMatch(/^-?\d+°$/);
    expect(keptList(store)?.atMs).toBe(INSTANT);
    expect(keptList(store)?.stations).toBeGreaterThan(3);
  });
  it('a device that already keeps an empty list asks again: the list that comes is used, and kept over the empty one', async () => {
    const called: string[] = [];
    const store = device();
    store.set(`reply:${STATIONS}`, asKept(INSTANT - HOUR, EMPTY));
    const set = await liveSet([SEATTLE], asker(called, null), noWait, { kept: store, nowMs: INSTANT });
    expect(stationCalls(called)).toBe(1);
    expect(temp(set)).toMatch(/^-?\d+°$/);
    expect(keptList(store)).toEqual({ atMs: INSTANT, stations: (recordedReply(STATIONS) as { features: unknown[] }).features.length });
  });
  it('a kept empty list and a source still empty: asked, no reading, and nothing new is kept', async () => {
    const called: string[] = [];
    const store = device();
    store.set(`reply:${STATIONS}`, asKept(INSTANT - HOUR, EMPTY));
    const set = await liveSet([SEATTLE], asker(called, [EMPTY]), noWait, { kept: store, nowMs: INSTANT });
    expect(stationCalls(called)).toBe(3);
    expect(temp(set)).toBeUndefined();
    expect(keptList(store)).toEqual({ atMs: INSTANT - HOUR, stations: 0 });
  });
  it('a list with stations kept over 7 days ago is used when the source gives an empty one, and stays as it was kept', async () => {
    const called: string[] = [];
    const store = device();
    const old = INSTANT - POINT_KEPT_MS - HOUR;
    store.set(`reply:${STATIONS}`, asKept(old, recordedReply(STATIONS)));
    const set = await liveSet([SEATTLE], asker(called, [EMPTY]), noWait, { kept: store, nowMs: INSTANT });
    expect(stationCalls(called)).toBe(3);
    expect(temp(set)).toMatch(/^-?\d+°$/);
    expect(keptList(store)?.atMs).toBe(old);
  });
  it('the same old list when the call gives nothing at all: used too, an empty list being a failed call', async () => {
    const called: string[] = [];
    const store = device();
    const old = INSTANT - POINT_KEPT_MS - HOUR;
    store.set(`reply:${STATIONS}`, asKept(old, recordedReply(STATIONS)));
    const set = await liveSet([SEATTLE], asker(called, [null]), noWait, { kept: store, nowMs: INSTANT });
    expect(stationCalls(called)).toBe(3);
    expect(temp(set)).toMatch(/^-?\d+°$/);
    expect(keptList(store)?.atMs).toBe(old);
  });
  it('a list with stations kept under 7 days ago is not asked again, as before', async () => {
    const called: string[] = [];
    const store = device();
    store.set(`reply:${STATIONS}`, asKept(INSTANT - POINT_KEPT_MS + HOUR, recordedReply(STATIONS)));
    const set = await liveSet([SEATTLE], asker(called, [EMPTY]), noWait, { kept: store, nowMs: INSTANT });
    expect(stationCalls(called)).toBe(0);
    expect(temp(set)).toMatch(/^-?\d+°$/);
  });
  it('POINT keeps its own rule: one kept over 7 days ago does not stand in for a call that fails', async () => {
    const called: string[] = [];
    const store = device();
    store.set(`reply:${POINT}`, asKept(INSTANT - POINT_KEPT_MS - HOUR, recordedReply(POINT)));
    const failing = async (address: string): Promise<unknown | null> => { called.push(address); return address === POINT ? null : recordedReply(address); };
    const set = await liveSet([SEATTLE], failing, noWait, { kept: store, nowMs: INSTANT });
    expect(called.filter((a) => a === POINT)).toHaveLength(3);
    expect(set.files[path.point(SEATTLE.id)]).toBeNull();
  });
  it('a row of Search: an empty list is not kept there either, and a list at the second try gives the row its reading', async () => {
    const called: string[] = [];
    const store = device();
    await liveSet([SEATTLE], asker(called, [EMPTY]), noWait, { readingsAlone: true, kept: store, nowMs: INSTANT });
    expect(stationCalls(called)).toBe(3);
    expect(keptList(store)).toBeNull();
    const again: string[] = [];
    const row = await liveSet([SEATTLE], asker(again, [EMPTY, recordedReply(STATIONS)]), noWait, { readingsAlone: true, kept: store, nowMs: INSTANT });
    expect(temp(row)).toMatch(/^-?\d+°$/);
    expect(keptList(store)?.stations).toBeGreaterThan(3);
  });
});
