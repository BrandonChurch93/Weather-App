// A ROW OF SEARCH WALKS ITS STATIONS IN THE ORDER NOW WALKS THEM (fault row 607; src/data/load.ts, the rows' round;
// src/data/values.ts, `ladderOrder`). A row asks no forecast, so it had no height for its place: Search read Honokaa
// from Bradshaw Army Airfield at 6,138 ft while Now, with the forecast's height, read Hilo. Where the heights of the
// row's four lie more than 1,500 ft apart the hours are asked first, for the height they carry, and the row walks the
// stations at the place's height first. A row whose four stand together asks no forecast, as before.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { liveSet, screenValues, setValues, type RawSet } from '../src/data/load';
import { RECORDED, diskSet } from './dataSet';

const INSTANT = Date.parse('2026-12-05T06:39:00Z');
const SEATTLE = { id: 'seattle-wa', name: 'Seattle', state: 'WA', latitude: 47.6062, longitude: -122.3321 };
// What the weather service sent for Honokaa, Hawaii on Dec 13, 2026 (tests/fixtures/ladder-height.json): the heights of its four, in feet.
const HONOKAA_FT = (JSON.parse(readFileSync(join(__dirname, 'fixtures', 'ladder-height.json'), 'utf8')) as { places: { id: string; stations: { elevationM: number }[] }[] }).places.find((p) => p.id === 'honokaa-hi')!.stations.map((s) => s.elevationM);
let byAddress: Map<string, string>;
beforeAll(async () => {
  const recorded: RawSet = await diskSet(RECORDED);
  byAddress = new Map((recorded.manifest as { files: { path: string; address: string }[] }).files.map((f) => [f.address, f.path]));
});

type Listed = { features: { properties: { stationIdentifier: string; elevation: { unitCode: string; value: number } | null } }[] };
/** Seattle's recorded replies; `heightsM` are given to the first four stations of its list (null: as recorded). */
const asker = (called: string[], heightsM: readonly number[] | null) => async (address: string): Promise<unknown | null> => {
  called.push(address);
  const file = byAddress.get(address);
  if (!file) return null;
  const reply = JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown;
  if (address.endsWith('/stations') && heightsM) (reply as Listed).features.slice(0, 4).forEach((f, k) => { f.properties.elevation = { unitCode: 'wmoUnit:m', value: heightsM[k]! }; });
  return reply;
};
const kindOfCall = (a: string): string => (a.includes('/points/') ? 'point' : a.endsWith('/stations') ? 'stations' : a.endsWith('/observations/latest') ? `reading ${a.split('/stations/')[1]!.split('/')[0]}` : a.endsWith('/forecast/hourly') ? 'hours' : 'other');
const row = async (called: string[], heightsM: readonly number[] | null) => screenValues(setValues(await liveSet([SEATTLE], asker(called, heightsM), async () => undefined, { readingsAlone: true }), 'live', { instantMs: INSTANT, currentPlace: null }), SEATTLE.id);

describe('a row of Search walks the stations at the place\'s height first', () => {
  it('the fixture: Honokaa\'s first station at 6,138 ft, the other three under 60 ft', () => {
    expect(HONOKAA_FT.map((m) => Math.round(m / 0.3048))).toEqual([6138, 36, 43, 52]);
  });
  it('the four stand together (as recorded): point, stations, the first station, and no forecast', async () => {
    const called: string[] = [];
    await row(called, null);
    expect(called.map(kindOfCall)).toEqual(['point', 'stations', 'reading KBFI']);
  });
  it('the four lie more than 1,500 ft apart, the first far above the place: the hours are asked first, once, and the row reads the second station, not the first', async () => {
    const called: string[] = [];
    const values = await row(called, HONOKAA_FT);
    const kinds = called.map(kindOfCall);
    expect(kinds.slice(0, 4)).toEqual(['point', 'stations', 'hours', 'reading SEAW1']);
    expect(kinds).not.toContain('reading KBFI');
    expect(kinds.filter((k) => k === 'hours')).toHaveLength(1);
    expect(kinds.length).toBeLessThanOrEqual(7);
    expect(values.get('now.temp')?.text).toMatch(/^-?\d+°$/);
    expect(values.get('now.condition')?.raw).toMatch(/^I\d\d$/);
  });
  it('the four lie apart and the first is the one at the place\'s height: the hours are asked, and the first station is still read first', async () => {
    const called: string[] = [];
    // Seattle's forecast height is 240 ft: the first station at 20 ft stays, the other three stand in the hills.
    await row(called, [6, 1871, 1871, 1871]);
    expect(called.map(kindOfCall)).toEqual(['point', 'stations', 'hours', 'reading KBFI']);
  });
});
