// A ROW OF SEARCH WHOSE FIRST STATION HAS GONE QUIET (kit/spec/DATA.md 3.2: a reading is fresh for 90 minutes;
// 3.10: a row reads "as condition now and temperature now"). The row's walk took the first record that held a
// temperature and a sky, whatever its age. The values then refused the old sky, no next station and no hours were
// asked, and the row stood with a temperature and no picture. MEASURED Dec 16, 2026, 2:38 AM MT: Weymouth,
// Massachusetts, 55 degrees and no picture; Boston Logan (KBOS) had last sent at 07:55Z, 104 minutes before.
// Held here: the walk asks a record's age as the values do, so it goes on to the next station, and to the hours once
// where no station of the ladder says a fresh sky.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { liveSet, screenValues, setValues, type RawSet } from '../src/data/load';
import { RECORDED, diskSet } from './dataSet';

const INSTANT = Date.parse('2026-12-05T06:39:00Z');
const OLD = new Date(INSTANT - 2 * 3600000).toISOString();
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
  const reply = JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as { properties?: Record<string, unknown> };
  if (address.endsWith('/observations/latest') && reply.properties) change(reply.properties);
  return reply;
};
const kindOfCall = (a: string): string => (a.includes('/points/') ? 'point' : a.endsWith('/stations') ? 'stations' : a.endsWith('/observations/latest') ? 'reading' : a.endsWith('/forecast/hourly') ? 'hours' : 'other');
const set = async (ask: (address: string) => Promise<unknown | null>) => setValues(await liveSet([SEATTLE], ask, async () => undefined, { readingsAlone: true, nowMs: INSTANT }), 'live', { instantMs: INSTANT, currentPlace: null });
const row = async (ask: (address: string) => Promise<unknown | null>) => screenValues(await set(ask), SEATTLE.id);

describe('a row of Search and the age of a record', () => {
  it('a fresh first record: point, stations, one reading, as before', async () => {
    const called: string[] = [];
    const values = await row(asker(called));
    expect(called.map(kindOfCall)).toEqual(['point', 'stations', 'reading']);
    expect(values.get('now.condition')?.raw).toMatch(/^I\d\d$/);
    expect(values.get('now.temp')?.text).toMatch(/^-?\d+°$/);
  });

  it('the first station last sent two hours ago: the next is asked, and the row has its picture and a fresh temperature', async () => {
    const called: string[] = [];
    let n = 0;
    const whole = await set(asker(called, (properties) => { n += 1; if (n === 1) properties.timestamp = OLD; }));
    const values = screenValues(whole, SEATTLE.id);
    const kinds = called.map(kindOfCall);
    expect(kinds.filter((k) => k === 'reading').length).toBeGreaterThan(1);
    expect(kinds).not.toContain('hours');
    expect(values.get('now.condition')?.raw).toMatch(/^I\d\d$/);
    expect(values.get('now.temp')?.text).toMatch(/^-?\d+°$/);
    // The temperature is a later station's, one that is fresh: not the station the first call asked.
    const station = whole.places.find((p) => p.id === SEATTLE.id)!.values['now.temp']?.station;
    expect(station).toMatch(/^[A-Z0-9]{4,}$/);
    expect(called.filter((a) => a.endsWith('/observations/latest'))[0]).not.toContain(`/stations/${station}/`);
  });

  it('every station of the ladder last sent two hours ago: each is asked, then the hours once, and the row has its picture from the hour', async () => {
    const called: string[] = [];
    const values = await row(asker(called, (properties) => { properties.timestamp = OLD; }));
    const kinds = called.map(kindOfCall);
    expect(kinds.filter((k) => k === 'reading').length).toBeGreaterThan(1);
    expect(kinds.filter((k) => k === 'reading').length).toBeLessThanOrEqual(4);
    expect(kinds.filter((k) => k === 'hours')).toHaveLength(1);
    expect(kinds).not.toContain('other');
    expect(values.get('now.condition')?.raw).toMatch(/^I\d\d$/);
  });
});
