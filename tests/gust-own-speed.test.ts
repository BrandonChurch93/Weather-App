// A gust belongs to its own speed (src/data/values.ts).
// SEEN on a Live page, Dec 12, 2026, 8:44 AM MT, Stanley, Idaho: the nearest station sent a wind of 0 and no gust,
// the ladder took a gust of 30 mph from a station of another valley, and Now read "Calm, Gusts 30".
// The gust is read from the station whose speed is shown, or not at all.
import { beforeAll, describe, expect, it } from 'vitest';
import { setValues, type RawSet } from '../src/data/load';
import type { PlaceValues } from '../src/data/values';
import { RECORDED, diskSet } from './dataSet';

let raw: RawSet;
beforeAll(async () => {
  raw = await diskSet(RECORDED);
});

type Reply = { properties: Record<string, { value: number | null; unitCode?: string } | undefined> };
const copyOf = <T>(x: unknown): T => JSON.parse(JSON.stringify(x)) as T;
const KMH = 'wmoUnit:km_h-1';
/** Denver on the recorded day, with the wind speed and the gust of the named stations' newest record set, in km per hour. */
const denver = (winds: Record<string, [speed: number | null, gust: number | null, chill?: number | null]>): PlaceValues => {
  const files = { ...raw.files };
  for (const [id, [speed, gust, chill]] of Object.entries(winds)) {
    const one = copyOf<Reply>(files[`obs/${id}.json`]);
    one.properties.windSpeed = { value: speed, unitCode: KMH };
    one.properties.windGust = { value: gust, unitCode: KMH };
    // A record with no speed has no report to read one from either (the METAR line is read where a value is null).
    if (speed === null) delete one.properties.rawMessage;
    // A station with no speed has none in its list either: the list is read too (tests/list-fresh.test.ts).
    if (speed === null) {
      const list = copyOf<{ features: Reply[] }>(files[`obslist/${id}.json`]);
      for (const row of list.features) { row.properties.windSpeed = { value: null, unitCode: KMH }; delete row.properties.rawMessage; }
      files[`obslist/${id}.json`] = list;
    }
    if (chill !== undefined) [one.properties.heatIndex, one.properties.windChill] = [{ value: null, unitCode: 'wmoUnit:degC' }, { value: chill, unitCode: 'wmoUnit:degC' }];
    files[`obs/${id}.json`] = one;
  }
  return setValues({ manifest: raw.manifest, files }, 'recorded').places[0]!;
};

describe('a gust belongs to its own speed', () => {
  it('a calm nearest station with no gust shows no gust, whatever the next station sends', () => {
    const d = denver({ KBJC: [0, null], KBKF: [20, 48.3], KAPA: [20, 48.3], KEIK: [20, 48.3] });
    expect(d.values['wind.speed']?.station).toBe('KBJC');
    expect(d.values['wind.speed']?.short).toBe('Calm');
    expect(d.values['wind.gust']).toBeUndefined();
  });
  it('the gust of the station whose speed is shown is shown, with that station named', () => {
    const d = denver({ KBJC: [16.1, 40.2], KBKF: [20, 80] });
    expect(d.values['wind.speed']?.text).toBe('10 mph');
    expect(d.values['wind.gust']?.text).toBe('25 mph');
    expect(d.values['wind.gust']?.station).toBe('KBJC');
  });
  it('where the nearest station sends no speed, speed and gust are both the next station\'s', () => {
    // KAPA is the next station of Denver's ladder whose record is under 90 minutes old on the recorded day.
    const d = denver({ KBJC: [null, 80], KAPA: [16.1, 40.2] });
    expect(d.values['wind.speed']?.station).toBe('KAPA');
    expect(d.values['wind.gust']?.station).toBe('KAPA');
    expect(d.values['wind.gust']?.text).toBe('25 mph');
  });
  it('a gust under 3 mph over its own speed stays hidden (trap 4), and no other station fills in', () => {
    const d = denver({ KBJC: [16.1, 17.7], KBKF: [16.1, 80] });
    expect(d.values['wind.speed']?.station).toBe('KBJC');
    expect(d.values['wind.gust']).toBeUndefined();
  });
  it('feels like is the wind chill of the station whose temperature is shown', () => {
    const d = denver({ KBJC: [16.1, null, -10], KBKF: [16.1, null, -30] });
    expect(d.values['now.temp']?.station).toBe('KBJC');
    expect(d.values['now.feels']?.text).toBe('14°');
  });
  it('a station with no wind chill leaves feels like to the forecast, never to the next station', () => {
    const d = denver({ KBJC: [0, null, null], KBKF: [16.1, null, -30], KAPA: [16.1, null, -30], KEIK: [16.1, null, -30] });
    expect(d.values['now.temp']?.station).toBe('KBJC');
    expect(d.values['now.feels']?.text).not.toBe('-22°');
    // The forecast's own figure for the hour stands near the 36° shown.
    expect(Math.abs(Number(d.values['now.feels']?.raw) - 36)).toBeLessThan(15);
  });
});
