// A station record's own report, read where the source left the record's values null (src/data/metar.ts).
// SEEN Dec 12, 2026, 2:10 to 2:58 AM MT: every record of Honolulu, San Juan, Saint Thomas and Aguadilla came with
// its values null beside a `rawMessage` that holds them.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { setValues, type RawSet } from '../src/data/load';
import { humidityOf, readMetar } from '../src/data/metar';
import { parseObs, parseObsList } from '../src/data/parse';
import * as u from '../src/data/units';
import { RECORDED, diskSet } from './dataSet';

const at = (day: number, hour: number, minute: number): number => Date.UTC(2026, 11, day, hour, minute);
const PHNL = 'PHNL 120853Z 09010KT 10SM FEW024 FEW042 FEW065 23/18 A3008 RMK AO2 SLP184 60000 T02280183 50004 $';

describe('reading a report', () => {
  it('Honolulu, 8:53 UTC Dec 12: the pair to a tenth, the wind, the pressure', () => {
    const m = readMetar(PHNL, at(12, 8, 53))!;
    expect(m.temperature).toEqual({ value: 22.8, unit: 'wmoUnit:degC' });
    expect(m.dewpoint).toEqual({ value: 18.3, unit: 'wmoUnit:degC' });
    expect(m.windDirection?.value).toBe(90);
    expect(u.toMph(m.windSpeed!)).toBeCloseTo(11.5078, 3);
    expect(m.windGust).toBeNull();
    expect(u.toInHg(m.barometricPressure!)).toBeCloseTo(30.08, 6);
    expect(m.seaLevelPressure?.value).toBeCloseTo(101840, 6);
  });
  it('with no group to a tenth the whole degrees stand, M for under zero', () => {
    const m = readMetar('KEUL 050456Z AUTO 27017KT 10SM CLR 03/M01 A3004 RMK AO2', at(5, 4, 56))!;
    expect(m.temperature?.value).toBe(3);
    expect(m.dewpoint?.value).toBe(-1);
    expect(readMetar('KEUL 050456Z AUTO 27017KT 10SM CLR 03/M01 A3004 RMK AO2 SLP185 T00281006', at(5, 4, 56))!.dewpoint?.value).toBe(-0.6);
  });
  it('calm is a speed of 0; a variable wind has no direction; a gust is read', () => {
    const calm = readMetar('KBJC 041747Z 00000KT 10SM BKN070 OVC080 04/02 A2994', at(4, 17, 47))!;
    expect(calm.windSpeed?.value).toBe(0);
    const vrb = readMetar('KNYC 042251Z AUTO VRB04KT 10SM CLR 13/07 A3029 RMK AO2 SLP249 T01280072 $', at(4, 22, 51))!;
    expect(vrb.windDirection).toBeNull();
    expect(u.toMph(vrb.windSpeed!)).toBeCloseTo(4.603, 2);
    const gust = readMetar('KMAN 052255Z AUTO 31014G17KT 10SM CLR 08/M02 A3020 RMK AO2', at(5, 22, 55))!;
    expect(u.toMph(gust.windGust!)).toBeCloseTo(19.563, 2);
  });
  it('a sight distance in parts of a mile is not a temperature; a missing dew point stays missing', () => {
    const m = readMetar('KNYC 050503Z AUTO 16003KT 1 3/4SM -RA BR OVC009 13/ A3011 RMK AO2 P0003', at(5, 5, 3))!;
    expect(m.temperature?.value).toBe(13);
    expect(m.dewpoint).toBeNull();
    expect(readMetar('KXYZ 050503Z AUTO 16003KT 1/2SM FG VV002 A3011', at(5, 5, 3))!.temperature).toBeNull();
  });
  it('a message held twice over is read once; a message of another minute is not read', () => {
    const twice = 'TJSJ 120856Z COR 00000KT 10SM SCT025 SCT080 26/23 A3001 TJSJ 120856Z COR 09099KT 10SM SCT025 30/10 A2900';
    const m = readMetar(twice, at(12, 8, 56))!;
    expect(m.temperature?.value).toBe(26);
    expect(m.windSpeed?.value).toBe(0);
    expect(u.toInHg(m.barometricPressure!)).toBeCloseTo(30.01, 6);
    expect(readMetar(PHNL, at(12, 9, 53))).toBeNull();
    expect(readMetar('no report at all', at(12, 8, 53))).toBeNull();
  });
  it('humidity from the pair is the source\'s own: 26 and -35 give its 0.93867769', () => {
    expect(humidityOf({ value: 26, unit: 'wmoUnit:degC' }, { value: -35, unit: 'wmoUnit:degC' })?.value).toBeCloseTo(0.93867769332557, 6);
    expect(humidityOf({ value: 20, unit: 'wmoUnit:degC' }, { value: 21, unit: 'wmoUnit:degC' })?.value).toBe(100);
    expect(humidityOf({ value: 20, unit: 'wmoUnit:degC' }, null)).toBeNull();
  });
});

describe('against the source\'s own reading of the same records', () => {
  it('every record of the two recorded days that holds a message and values: the message gives the same values', () => {
    const root = join(__dirname, '..', 'data', 'recorded');
    let seen = 0;
    for (const day of readdirSync(root)) {
      for (const kind of ['obs', 'obslist']) {
        for (const file of readdirSync(join(root, day, kind))) {
          const reply = JSON.parse(readFileSync(join(root, day, kind, file), 'utf8')) as { properties?: Record<string, unknown>; features?: { properties: Record<string, unknown> }[] };
          for (const p of reply.properties ? [reply.properties] : (reply.features ?? []).map((f) => f.properties)) {
            if (typeof p.rawMessage !== 'string' || p.rawMessage === '') continue;
            const m = readMetar(p.rawMessage, Date.parse(p.timestamp as string));
            expect(m, p.rawMessage).not.toBeNull();
            seen += 1;
            const sent = (name: string): number | null => (p[name] as { value: number | null } | undefined)?.value ?? null;
            const near = (name: 'temperature' | 'dewpoint' | 'windDirection' | 'windSpeed' | 'windGust' | 'barometricPressure' | 'seaLevelPressure', by: number): void => {
              const theirs = sent(name), ours = m![name]?.value ?? null;
              if (theirs !== null && ours !== null) expect(Math.abs(theirs - ours), `${name} of ${p.rawMessage as string}`).toBeLessThanOrEqual(by);
              // What the source read, the message holds.
              if (theirs !== null) expect(ours, `${name} of ${p.rawMessage as string}`).not.toBeNull();
            };
            near('temperature', 0.051);
            near('dewpoint', 0.051);
            near('windDirection', 0);
            near('windSpeed', 0.2);
            near('windGust', 0.2);
            near('barometricPressure', 10);
            near('seaLevelPressure', 0.5);
            const humidity = sent('relativeHumidity'), ours = humidityOf(m!.temperature, m!.dewpoint)?.value ?? null;
            if (humidity !== null && ours !== null) expect(Math.abs(humidity - ours), p.rawMessage).toBeLessThan(0.01);
          }
        }
      }
    }
    expect(seen).toBeGreaterThan(200);
  });
});

describe('a record', () => {
  const blank = (unitCode: string) => ({ unitCode, value: null, qualityControl: 'Z' });
  const honolulu = (over: Record<string, unknown> = {}) => ({
    properties: {
      stationId: 'PHNL',
      timestamp: '2026-12-12T08:53:00+00:00',
      rawMessage: PHNL,
      textDescription: 'Mostly Clear',
      icon: 'https://api.weather.gov/icons/land/night/few?size=medium',
      temperature: blank('wmoUnit:degC'),
      dewpoint: blank('wmoUnit:degC'),
      windDirection: blank('wmoUnit:degree_(angle)'),
      windSpeed: blank('wmoUnit:km_h-1'),
      windGust: blank('wmoUnit:km_h-1'),
      barometricPressure: blank('wmoUnit:Pa'),
      seaLevelPressure: blank('wmoUnit:Pa'),
      visibility: { unitCode: 'wmoUnit:m', value: 16090, qualityControl: 'C' },
      relativeHumidity: blank('wmoUnit:percent'),
      windChill: blank('wmoUnit:degC'),
      heatIndex: blank('wmoUnit:degC'),
      ...over,
    },
  });
  it('as Honolulu sent it, with every value null: 73°, dew point 65°, 76%, east at 12 mph, 30.08 in', () => {
    const o = parseObs(honolulu());
    expect(u.writeTemp(u.toFahrenheit(o.temperature!)!)).toBe('73°');
    expect(u.writeTemp(u.toFahrenheit(o.dewpoint!)!)).toBe('65°');
    expect(u.writePercent(u.toPercent(o.relativeHumidity!)!)).toBe('76%');
    expect(o.windDirection?.value).toBe(90);
    expect(Math.round(u.toMph(o.windSpeed!)!)).toBe(12);
    expect(u.toInHg(o.barometricPressure!)).toBeCloseTo(30.08, 6);
    expect(o.windGust).toBeNull();
    expect(u.toMiles(o.visibility!)).toBeCloseTo(10, 1);
  });
  it('a value the record gives is never replaced by the message', () => {
    const o = parseObs(honolulu({ temperature: { unitCode: 'wmoUnit:degC', value: 5 }, relativeHumidity: { unitCode: 'wmoUnit:percent', value: 40 } }));
    expect(o.temperature?.value).toBe(5);
    expect(o.relativeHumidity?.value).toBe(40);
    expect(o.dewpoint?.value).toBe(18.3);
  });
  it('with no message, or a message of another minute, the nulls stay null', () => {
    expect(parseObs(honolulu({ rawMessage: '' })).temperature).toBeNull();
    expect(parseObs(honolulu({ rawMessage: null })).relativeHumidity).toBeNull();
    expect(parseObs(honolulu({ timestamp: '2026-12-12T09:53:00+00:00' })).temperature).toBeNull();
    expect(parseObsList({ features: [honolulu(), honolulu({ rawMessage: '', timestamp: '2026-12-12T07:53:00+00:00' })] }).map((o) => o.temperature?.value ?? null)).toEqual([22.8, null]);
  });
});

describe('through the station ladder', () => {
  let raw: RawSet;
  beforeAll(async () => {
    raw = await diskSet(RECORDED);
  });
  it('the nearest station, its values null and its report whole, is the one read: no step to the next station', () => {
    const files = { ...raw.files };
    const one = JSON.parse(JSON.stringify(files['obs/KBJC.json'])) as { properties: Record<string, { value: number | null } | string> };
    for (const name of ['temperature', 'dewpoint', 'windDirection', 'windSpeed', 'windGust', 'barometricPressure', 'seaLevelPressure', 'relativeHumidity']) (one.properties[name] as { value: number | null }).value = null;
    one.properties.rawMessage = 'KBJC 050535Z 27004KT 10SM CLR 02/00 A3012';
    files['obs/KBJC.json'] = one;
    const before = setValues(raw, 'recorded').places[0]!;
    const d = setValues({ manifest: raw.manifest, files }, 'recorded').places[0]!;
    expect(before.values['now.temp']?.station).toBe('KBJC');
    expect(d.values['now.temp']?.station).toBe('KBJC');
    expect(d.values['now.temp']?.text).toBe('36°');
    expect(d.values['hum.value']?.station).toBe('KBJC');
    expect(d.values['hum.value']?.text).toBe('87%');
    expect(d.values['wind.speed']?.station).toBe('KBJC');
    expect(d.values['wind.speed']?.text).toBe('5 mph');
    expect(d.values['pres.value']?.station).toBe('KBJC');
  });
});
