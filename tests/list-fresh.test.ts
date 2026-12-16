// A STATION IS READ FROM ALL IT HAS SENT (src/data/values.ts, `recordsOf` and `mate`). LOOK-ONLY: this departs from
// the wording of the station ladder (kit/spec/DATA.md 3.2, "whose newest record ... has this value not null").
// SEEN on a Live page, Dec 15, 2026, 6:08 PM MT, Haines, Alaska: "Wind S 16 mph", the wind of Skagway. Haines's own
// station had sent a newest record with no wind and, 1 and 10 minutes before it, 8 mph from 300 degrees and 7 mph
// from 290. READ in both recorded days: the address of the newest record gives a record whose words and icon are
// empty while the same record in the station's list has them (KBJC 05:35Z "Partly Cloudy", KNYC 22:51Z "Mostly
// Cloudy"), so Denver read "Clear" from the third station. The list is asked with every round already.
import { beforeAll, describe, expect, it } from 'vitest';
import { setValues, type RawSet } from '../src/data/load';
import type { PlaceValues } from '../src/data/values';
import { join } from 'node:path';
import { RECORDED, diskSet } from './dataSet';

const SECOND_DAY = join(RECORDED, '..', '20261206T0001Z');
let first: RawSet;
let second: RawSet;
beforeAll(async () => {
  first = await diskSet(RECORDED);
  second = await diskSet(SECOND_DAY);
});

type Props = Record<string, unknown> & { timestamp: string };
type Reply = { properties: Props };
type List = { features: Reply[] };
const copyOf = <T>(x: unknown): T => JSON.parse(JSON.stringify(x)) as T;
const place = (raw: RawSet, id: string, files: RawSet['files'] = raw.files): PlaceValues => setValues({ manifest: raw.manifest, files }, 'recorded').places.find((p) => p.id === id)!;
const NEAREST = 'KBJC';
const minutesBefore = (iso: string, minutes: number): string => new Date(Date.parse(iso) - minutes * 60000).toISOString();
/** Denver on the first recorded day with the nearest station's newest record and list changed by `change`. */
const denver = (change: (latest: Props, list: Reply[]) => void): PlaceValues => {
  const files = { ...first.files };
  const latest = copyOf<Reply>(files[`obs/${NEAREST}.json`]);
  const list = copyOf<List>(files[`obslist/${NEAREST}.json`]);
  change(latest.properties, list.features);
  files[`obs/${NEAREST}.json`] = latest;
  files[`obslist/${NEAREST}.json`] = list;
  return place(first, 'denver-co', files);
};
const noWind = (p: Props): void => {
  p.windSpeed = { unitCode: 'wmoUnit:km_h-1', value: null };
  p.windDirection = { unitCode: 'wmoUnit:degree_(angle)', value: null };
  p.windGust = { unitCode: 'wmoUnit:km_h-1', value: null };
  p.rawMessage = '';
};

describe('a station is read from all it has sent', () => {
  it('a newest record with no wind does not send the wind to the next station while the list holds one under 90 minutes old', () => {
    const before = place(first, 'denver-co');
    expect(before.values['wind.speed']?.station).toBe(NEAREST);
    const d = denver((latest, list) => {
      noWind(latest);
      noWind(list[0]!.properties);
      const older = list[1]!.properties;
      older.timestamp = minutesBefore(latest.timestamp, 10);
      older.windSpeed = { unitCode: 'wmoUnit:km_h-1', value: 11.2654 };
      older.windDirection = { unitCode: 'wmoUnit:degree_(angle)', value: 290 };
      older.windGust = { unitCode: 'wmoUnit:km_h-1', value: null };
      older.rawMessage = '';
    });
    expect(d.values['wind.speed']?.station).toBe(NEAREST);
    expect(d.values['wind.speed']?.text).toBe('7 mph');
    expect(d.values['wind.deg']?.text).toBe('290°');
  });
  it('with no wind in any record of the nearest station the second station is asked, as the kit says', () => {
    const d = denver((latest, list) => { noWind(latest); for (const row of list) noWind(row.properties); });
    expect(d.values['wind.speed']?.station).not.toBe(NEAREST);
    expect(d.values['wind.speed']?.station).toBeTruthy();
  });
  it('a list whose head is newer than the newest record address gives the reading', () => {
    const d = denver((latest, list) => {
      const head = copyOf<Reply>(list[0]);
      head.properties.timestamp = new Date(Date.parse(latest.timestamp) + 20 * 60000).toISOString();
      head.properties.temperature = { unitCode: 'wmoUnit:degC', value: 10 };
      head.properties.rawMessage = '';
      list.unshift(head);
    });
    expect(d.values['now.temp']?.text).toBe('50°');
    expect(d.values['now.temp']?.station).toBe(NEAREST);
  });
  it('the condition is the nearest station\'s: its list holds the words and icon its newest record address left empty', () => {
    const latest = (first.files[`obs/${NEAREST}.json`] as Reply).properties;
    const head = (first.files[`obslist/${NEAREST}.json`] as List).features[0]!.properties;
    expect(latest.timestamp).toBe(head.timestamp);
    expect(latest.icon ?? null).toBeNull();
    expect(head.textDescription).toBe('Partly Cloudy');
    const d = place(first, 'denver-co');
    expect(d.values['now.condition']?.text).toBe('Partly cloudy');
    expect(d.values['now.condition']?.station).toBe(NEAREST);
    const ny = place(second, 'new-york-ny');
    expect(ny.values['now.condition']?.text).toBe('Mostly cloudy');
    expect(ny.values['now.condition']?.station).toBe('KNYC');
  });
  it('a gust of an older record is not put beside a speed whose own record sent none', () => {
    const atlanta = place(second, 'atlanta-ga');
    expect(atlanta.values['wind.speed']?.text).toBeTruthy();
    expect(atlanta.values['wind.gust']).toBeUndefined();
    const d = denver((latest, list) => {
      latest.windGust = { unitCode: 'wmoUnit:km_h-1', value: null };
      latest.rawMessage = '';
      list[0]!.properties.windGust = { unitCode: 'wmoUnit:km_h-1', value: null };
      list[0]!.properties.rawMessage = '';
      const older = list[1]!.properties;
      older.timestamp = minutesBefore(latest.timestamp, 30);
      older.windGust = { unitCode: 'wmoUnit:km_h-1', value: 64 };
    });
    expect(d.values['wind.speed']?.station).toBe(NEAREST);
    expect(d.values['wind.gust']).toBeUndefined();
  });
  it('a wind chill of an older record is not put beside a temperature of a newer one', () => {
    const d = denver((latest, list) => {
      for (const p of [latest, list[0]!.properties]) { p.windChill = { unitCode: 'wmoUnit:degC', value: null }; p.heatIndex = { unitCode: 'wmoUnit:degC', value: null }; }
      const older = list[1]!.properties;
      older.timestamp = minutesBefore(latest.timestamp, 20);
      older.windChill = { unitCode: 'wmoUnit:degC', value: -12 };
    });
    expect(d.values['now.temp']?.station).toBe(NEAREST);
    expect(d.values['now.feels']?.text).not.toBe('10°');
  });
  it('the second recorded day at Nampa reads the head of its station\'s list, 20 minutes newer than the newest record address', () => {
    const latest = (second.files['obs/KMAN.json'] as Reply).properties;
    const head = (second.files['obslist/KMAN.json'] as List).features[0]!.properties;
    expect(Date.parse(head.timestamp) - Date.parse(latest.timestamp)).toBe(20 * 60000);
    const nampa = place(second, 'nampa-id');
    expect(nampa.values['now.temp']?.time).toBe(Date.parse(head.timestamp));
    expect(nampa.values['wind.speed']?.text).toBe('11 mph');
  });
});
