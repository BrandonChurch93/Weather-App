// THE WAIT FOR THE SUN IS NEVER A DAY OR MORE (the lead's term on D835, Dec 12, 2026). Desktop Now's Sunset reading writes
// its wait in its third line ("In 48 min", "In 14 h 57 min"); TYPE measured every form up to 1,439 minutes and none past.
// Held here: the sky looks one day ahead for a sunrise or a sunset and no further, so the wait written is under 1,440
// minutes at every place and hour; and where the sun does not set or does not rise in that day (far northern Alaska) the
// values give no time and no wait, Now draws no Sunset reading at all, and the Sun page's own line stands ("No sunset
// today.", "No sunrise today.": tests/polar-sun.test.ts).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { sunTimes } from '../src/data/astro';
import { liveSet, screenValues, setValues, type RawSet } from '../src/data/load';
import { readings } from '../src/ui/screens/now/desktop';
import type { ScreenProps } from '../src/ui/screens/contract';
import { RECORDED, diskSet } from './dataSet';

const HOUR = 3600 * 1000;
const UTQIAGVIK = { id: 'utqiagvik-ak', name: 'Utqiagvik', state: 'AK', latitude: 71.2906, longitude: -156.7886 };
const SEATTLE = { id: 'seattle-wa', name: 'Seattle', state: 'WA', latitude: 47.6062, longitude: -122.3321 };
const SEATTLE_POINT = 'https://api.weather.gov/points/47.6062,-122.3321';
const WINTER = Date.parse('2026-12-05T06:39:00Z');
const SUMMER = Date.parse('2026-06-19T01:42:00Z');
let byAddress: Map<string, string>;
beforeAll(async () => {
  const recorded: RawSet = await diskSet(RECORDED);
  byAddress = new Map((recorded.manifest as { files: { path: string; address: string }[] }).files.map((f) => [f.address, f.path]));
});
const ask = async (address: string): Promise<unknown | null> => {
  const file = byAddress.get(address.includes('/points/') ? SEATTLE_POINT : address);
  return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
};
const valuesAt = async (place: typeof SEATTLE, instantMs: number) => screenValues(setValues(await liveSet([place], ask, async () => undefined), 'live', { instantMs, currentPlace: place.id }), place.id);

describe('the wait for the sun', () => {
  it('is under 1,440 minutes at every 7th hour of a year, where the sun sets daily and where it does not', () => {
    let waits = 0;
    let none = 0;
    for (const place of [UTQIAGVIK, SEATTLE]) {
      for (let ms = Date.parse('2026-01-01T00:00:00Z'); ms < Date.parse('2027-01-01T00:00:00Z'); ms += 7 * HOUR) {
        const times = sunTimes(ms, { latDeg: place.latitude, lonDeg: place.longitude });
        const next = times.next === 'sunset' ? times.sunsetMs : times.next === 'sunrise' ? times.sunriseMs : null;
        if (next === null) {
          none += 1;
          continue;
        }
        waits += 1;
        expect(next - ms, `${place.name} ${new Date(ms).toISOString()}`).toBeGreaterThanOrEqual(0);
        expect((next - ms) / 60000, `${place.name} ${new Date(ms).toISOString()}`).toBeLessThan(1440);
      }
    }
    // Seattle has an event every day; Utqiagvik has weeks with none, in June and in December.
    expect(waits).toBeGreaterThan(1500);
    expect(none).toBeGreaterThan(100);
  });

  it('with no sunset or sunrise in the day there is no time and no wait, and Now draws no Sunset reading', async () => {
    for (const at of [SUMMER, WINTER]) {
      const values = await valuesAt(UTQIAGVIK, at);
      for (const name of ['sun.next_time', 'sun.until']) expect(values.get(name), name).toBeUndefined();
      expect(readings({ values } as unknown as ScreenProps).some((one) => one.name === 'sun')).toBe(false);
    }
    const seattle = readings({ values: await valuesAt(SEATTLE, WINTER) } as unknown as ScreenProps).find((one) => one.name === 'sun');
    expect(seattle?.third).toMatch(/^In \d/);
  });
});
