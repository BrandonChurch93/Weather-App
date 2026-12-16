// A ROW OF SEARCH WHOSE STATIONS SAY NO SKY (kit/spec/DATA.md 3.10: "as condition now and temperature now").
// MEASURED Dec 12, 2026 in 35 newest records of 14 stations: 7 hold a temperature and no icon (PHLI, Lihue, among
// them), and 2 an icon in the code `wind_` (KMWN, PHLI), which no icon is drawn for. The condition now is then the
// hour's own (3.4), as on Now: the hours are asked for that row alone, and only when no station of its ladder said
// the sky. A row whose stations say it asks for no forecast, as before.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { liveSet, screenValues, setValues, type RawSet } from '../src/data/load';
import { RECORDED, diskSet } from './dataSet';

const INSTANT = Date.parse('2026-12-05T06:39:00Z');
const SEATTLE = { id: 'seattle-wa', name: 'Seattle', state: 'WA', latitude: 47.6062, longitude: -122.3321 };
let byAddress: Map<string, string>;

beforeAll(async () => {
  const recorded: RawSet = await diskSet(RECORDED);
  byAddress = new Map((recorded.manifest as { files: { path: string; address: string }[] }).files.map((f) => [f.address, f.path]));
});

/** The recorded replies; `change` rewrites a station's newest record before it is given. */
const asker = (called: string[], change: (properties: Record<string, unknown>) => void = () => undefined) => async (address: string): Promise<unknown | null> => {
  called.push(address);
  const file = byAddress.get(address);
  if (!file) return null;
  const reply = JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as { properties?: Record<string, unknown>; features?: { properties: Record<string, unknown> }[] };
  if (address.endsWith('/observations/latest') && reply.properties) change(reply.properties);
  // A station's list is read as well as its newest record (tests/list-fresh.test.ts): the change is made in both.
  if (address.includes('/observations?') && reply.features) for (const record of reply.features) change(record.properties);
  return reply;
};
const kindOfCall = (a: string): string => (a.includes('/points/') ? 'point' : a.endsWith('/stations') ? 'stations' : a.endsWith('/observations/latest') ? 'reading' : a.endsWith('/forecast/hourly') ? 'hours' : 'other');
const row = async (ask: (address: string) => Promise<unknown | null>) => screenValues(setValues(await liveSet([SEATTLE], ask, async () => undefined, { readingsAlone: true }), 'live', { instantMs: INSTANT, currentPlace: null }), SEATTLE.id);

describe('a row of Search, by its readings alone', () => {
  it('a station that says both: point, stations, one reading, and no forecast', async () => {
    const called: string[] = [];
    const values = await row(asker(called));
    expect(called.map(kindOfCall)).toEqual(['point', 'stations', 'reading']);
    expect(values.get('now.temp')?.text).toMatch(/^-?\d+°$/);
    expect(values.get('now.condition')?.raw).toMatch(/^I\d\d$/);
  });

  it('no station of the ladder says the sky: each is asked in turn, then the hours once, and the row has its icon from the hour and its temperature from the reading', async () => {
    const called: string[] = [];
    const whole = await row(asker([]));
    const values = await row(asker(called, (properties) => { properties.icon = null; properties.textDescription = ''; }));
    const kinds = called.map(kindOfCall);
    expect(kinds.slice(0, 2)).toEqual(['point', 'stations']);
    expect(kinds.filter((k) => k === 'reading').length).toBeGreaterThan(1);
    expect(kinds.filter((k) => k === 'reading').length).toBeLessThanOrEqual(4);
    expect(kinds[kinds.length - 1]).toBe('hours');
    expect(kinds.filter((k) => k === 'hours')).toHaveLength(1);
    expect(kinds).not.toContain('other');
    // The icon is the hour's; the temperature is still the nearest station's reading, the one the whole row shows.
    expect(values.get('now.condition')?.raw).toMatch(/^I\d\d$/);
    expect(values.get('now.temp')?.text).toBe(whole.get('now.temp')?.text);
  });

  it('a station says its sky in a code no icon is drawn for (KMWN sent `wind_`, said "Breezy"): it is a sky not said, so the next station is asked and the row is not left blank', async () => {
    const called: string[] = [];
    let first = true;
    const values = await row(asker(called, (properties) => { if (first) properties.icon = 'https://api.weather.gov/icons/land/night/wind_?size=medium'; first = false; }));
    const kinds = called.map(kindOfCall);
    expect(kinds.filter((k) => k === 'reading').length).toBeGreaterThan(1);
    expect(values.get('now.condition')?.raw).toMatch(/^I\d\d$/);
    expect(values.get('now.condition')?.text.length).toBeGreaterThan(0);
  });

  it('the nearest station says the temperature and no sky, the next the sky (Lihue, Dec 12, 2026): the row is whole from the two, and no forecast is asked', async () => {
    const called: string[] = [];
    let n = 0;
    // The first reading loses its sky; the second its temperature; any after are as recorded.
    const values = await row(asker(called, (properties) => { n += 1; if (n === 1) { properties.icon = null; properties.textDescription = ''; } else if (n === 2) properties.temperature = { unitCode: 'wmoUnit:degC', value: null }; }));
    const kinds = called.map(kindOfCall);
    expect(kinds.filter((k) => k === 'reading').length).toBeGreaterThanOrEqual(2);
    expect(kinds).not.toContain('hours');
    expect(values.get('now.condition')?.raw).toMatch(/^I\d\d$/);
    expect(values.get('now.temp')?.text).toMatch(/^-?\d+°$/);
  });

  it('no station answers at all: the hours give the icon, and no forecast number stands in for the temperature', async () => {
    const called: string[] = [];
    const ask = asker(called);
    const values = await row(async (address) => (address.endsWith('/observations/latest') ? (called.push(address), null) : ask(address)));
    expect(called.map(kindOfCall).filter((k) => k === 'hours')).toHaveLength(1);
    expect(values.get('now.condition')?.raw).toMatch(/^I\d\d$/);
    expect(values.get('now.temp')).toBeUndefined();
  });

describe('Now, with a sky said in a code no icon is drawn for', () => {
  it('every station of the ladder says `wind_`: the condition now is the hour\'s own, with its words, and names no station', async () => {
    const full = async (ask: (address: string) => Promise<unknown | null>) => setValues(await liveSet([SEATTLE], ask, async () => undefined), 'live', { instantMs: INSTANT, currentPlace: SEATTLE.id }).places.find((p) => p.id === SEATTLE.id)!.values;
    const plain = await full(asker([]));
    const values = await full(asker([], (properties) => { properties.icon = 'https://api.weather.gov/icons/land/night/wind_?size=medium'; }));
    const now = values['now.condition'];
    expect(now?.raw).toMatch(/^I\d\d$/);
    expect(now?.text.length).toBeGreaterThan(0);
    // The plain replies name the station that said the sky; here none did. The temperature is the reading's either way.
    expect(plain['now.condition']?.station).toMatch(/^[A-Z0-9]{4,}$/);
    expect(now?.station).toBeUndefined();
    expect(values['now.temp']?.text).toBe(plain['now.temp']?.text);
  });
});
});
