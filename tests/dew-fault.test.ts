// A dew point sensor that has failed (src/data/values.ts, `DEW_FAULT_F`).
// SEEN on a Live page, Dec 12, 2026, 2:48 AM MT, San Juan, Puerto Rico: the one station that answered sent 26/M35,
// and Now read "Humidity 1%, Dew point -31°". A record whose dew point stands far from the forecast's for the hour
// has no humidity and no dew point; the station ladder (kit/spec/DATA.md 3.2) goes on.
import { beforeAll, describe, expect, it } from 'vitest';
import { setValues, type RawSet } from '../src/data/load';
import { DEW_FAULT_F, type PlaceValues } from '../src/data/values';
import { RECORDED, diskSet } from './dataSet';

let raw: RawSet;
beforeAll(async () => {
  raw = await diskSet(RECORDED);
});

const STATIONS = ['KBJC', 'KBKF', 'KAPA', 'KEIK'];
type Reply = { properties: Record<string, { value: number | null } | undefined> };
type List = { features: Reply[] };
const copyOf = <T>(x: unknown): T => JSON.parse(JSON.stringify(x)) as T;
/** Denver on the recorded day, with the named stations' dew point and humidity set in every record they sent. */
const denver = (stations: string[], dewC: number, humidity: number, drop: string[] = []): PlaceValues => {
  const files = { ...raw.files };
  for (const id of stations) {
    const one = copyOf<Reply>(files[`obs/${id}.json`]);
    one.properties.dewpoint!.value = dewC;
    one.properties.relativeHumidity!.value = humidity;
    files[`obs/${id}.json`] = one;
    const list = copyOf<List>(files[`obslist/${id}.json`]);
    for (const row of list.features) {
      if (row.properties.dewpoint) row.properties.dewpoint.value = dewC;
      if (row.properties.relativeHumidity) row.properties.relativeHumidity.value = humidity;
    }
    files[`obslist/${id}.json`] = list;
  }
  for (const file of drop) files[file] = null;
  return setValues({ manifest: raw.manifest, files }, 'recorded').places[0]!;
};

describe('a failed dew point sensor', () => {
  it('as recorded, Denver reads the nearest station: 87% and 32°, the forecast giving 31° for the hour', () => {
    const d = setValues(raw, 'recorded').places[0]!;
    expect(d.values['hum.value']?.text).toBe('87%');
    expect(d.values['hum.value']?.station).toBe('KBJC');
    expect(d.values['hum.dew']?.text).toBe('32°');
  });
  it('the nearest station sending 26/M35 is stepped over for humidity and dew point, and for nothing else', () => {
    const d = denver(['KBJC'], -35, 0.94);
    expect(d.values['hum.value']?.station).not.toBe('KBJC');
    expect(STATIONS).toContain(d.values['hum.value']?.station);
    expect(Number(d.values['hum.value']?.raw)).toBeGreaterThan(80);
    expect(d.values['hum.dew']?.station).not.toBe('KBJC');
    expect(Number(d.values['hum.dew']?.raw)).toBeGreaterThan(25);
    expect(d.values['now.temp']?.station).toBe('KBJC');
    expect(d.values['now.temp']?.text).toBe('36°');
    expect(d.values['wind.speed']?.station).toBe('KBJC');
  });
  it('with every station sending it, humidity and dew point are hidden, never 1% and -31°', () => {
    const d = denver(STATIONS, -35, 0.94);
    expect(d.values['hum.value']).toBeUndefined();
    expect(d.values['hum.dew']).toBeUndefined();
    expect(d.values['now.temp']?.text).toBe('36°');
  });
  it('a dry reading inside the width is kept: 20 °F under the forecast is weather, not a fault', () => {
    expect(DEW_FAULT_F).toBeGreaterThanOrEqual(40);
    const d = denver(['KBJC'], -12, 35);
    expect(d.values['hum.value']?.station).toBe('KBJC');
    expect(d.values['hum.value']?.text).toBe('35%');
    expect(d.values['hum.dew']?.text).toBe('10°');
  });
  it('with no forecast to judge by, the record is taken as it was sent', () => {
    const d = denver(['KBJC'], -35, 0.94, ['hourly/denver-co.json', 'forecast/denver-co.json', 'grid/denver-co.json']);
    expect(d.values['hum.value']?.station).toBe('KBJC');
    expect(d.values['hum.value']?.text).toBe('1%');
  });
});
