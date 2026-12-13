// THE INDEXES OF A RECORD READ FROM ITS REPORT (src/data/metar.ts, `windChillOf` and `heatIndexOf`; src/data/parse.ts).
// A record whose values are null beside its report carries no wind chill and no heat index, so "Feels like" fell to
// the forecast or was hidden (row 606): Denver read from Buckley's report, 31° in a wind of 12 mph, with no feels like.
// The source's own rules are worked for such a record, and for no other. The fixture is what the source sent on
// Dec 13, 2026: 43 decoded records with their indexes, and 6 records that came as a report alone.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { setValues, type RawSet } from '../src/data/load';
import { heatIndexOf, windChillOf } from '../src/data/metar';
import { parseObs } from '../src/data/parse';
import * as u from '../src/data/units';
import { RECORDED, diskSet } from './dataSet';

interface Sent { station: string; timestamp: string; temperature: number; windSpeed: number; relativeHumidity: number; windChill: number | null; heatIndex: number | null }
const fixture = JSON.parse(readFileSync(join(__dirname, 'fixtures', 'feels-report.json'), 'utf8')) as { sent: Sent[]; reportOnly: { station: string; timestamp: string; rawMessage: string }[] };
const degC = (value: number) => ({ value, unit: 'wmoUnit:degC' });
const kmh = (value: number) => ({ value, unit: 'wmoUnit:km_h-1' });
const percent = (value: number) => ({ value, unit: 'wmoUnit:percent' });
const blank = (unitCode: string) => ({ unitCode, value: null });
/** A record as the source sends one that it has not decoded: every value null, the report beside them. */
const reportOnly = (station: string, timestamp: string, rawMessage: string, over: Record<string, unknown> = {}) => ({
  properties: {
    stationId: station,
    timestamp,
    rawMessage,
    textDescription: null,
    icon: null,
    temperature: blank('wmoUnit:degC'),
    dewpoint: blank('wmoUnit:degC'),
    windDirection: blank('wmoUnit:degree_(angle)'),
    windSpeed: blank('wmoUnit:km_h-1'),
    windGust: blank('wmoUnit:km_h-1'),
    barometricPressure: blank('wmoUnit:Pa'),
    seaLevelPressure: blank('wmoUnit:Pa'),
    visibility: blank('wmoUnit:m'),
    relativeHumidity: blank('wmoUnit:percent'),
    windChill: blank('wmoUnit:degC'),
    heatIndex: blank('wmoUnit:degC'),
    ...over,
  },
});
const shown = (q: { value: number; unit: string } | null): string | null => (q ? u.writeTemp(u.toFahrenheit(q)!) : null);

describe('the source\'s own rules, on the records it sent decoded', () => {
  it('the fixture holds wind chills, heat indexes and records with neither', () => {
    expect(fixture.sent).toHaveLength(43);
    expect(fixture.sent.filter((r) => r.windChill !== null)).toHaveLength(18);
    expect(fixture.sent.filter((r) => r.heatIndex !== null)).toHaveLength(18);
    expect(fixture.sent.filter((r) => r.windChill === null && r.heatIndex === null)).toHaveLength(7);
  });
  it('wind chill: present in the same records as the source\'s, and equal to a hundredth of a degree', () => {
    for (const r of fixture.sent) {
      const ours = windChillOf(degC(r.temperature), kmh(r.windSpeed));
      expect(ours === null, `${r.station} ${r.timestamp}`).toBe(r.windChill === null);
      if (ours && r.windChill !== null) expect(Math.abs(ours.value - r.windChill), `${r.station} ${r.timestamp}`).toBeLessThan(0.01);
    }
  });
  it('heat index: present in the same records as the source\'s, and equal to a hundredth of a degree', () => {
    for (const r of fixture.sent) {
      const ours = heatIndexOf(degC(r.temperature), percent(r.relativeHumidity));
      expect(ours === null, `${r.station} ${r.timestamp}`).toBe(r.heatIndex === null);
      if (ours && r.heatIndex !== null) expect(Math.abs(ours.value - r.heatIndex), `${r.station} ${r.timestamp}`).toBeLessThan(0.01);
    }
  });
  it('the edges the source keeps: none at 50 °F in a wind, none under 50 °F in a wind of 3 mph or less, none at 70 °F', () => {
    expect(windChillOf(degC(10), kmh(20))).toBeNull();
    expect(windChillOf(degC(9.9), kmh(20))).not.toBeNull();
    expect(windChillOf(degC(0), kmh(4.8))).toBeNull();
    expect(windChillOf(degC(0), kmh(5.5))).not.toBeNull();
    expect(heatIndexOf(degC(21.1), percent(90))).toBeNull();
    expect(heatIndexOf(degC(21.3), percent(90))).not.toBeNull();
    expect(windChillOf(degC(0), null)).toBeNull();
    expect(heatIndexOf(degC(30), null)).toBeNull();
  });
});

describe('a record that came as its report alone', () => {
  const read = (k: number, over: Record<string, unknown> = {}) => { const r = fixture.reportOnly[k]!; return parseObs(reportOnly(r.station, r.timestamp, r.rawMessage, over)); };
  it('Aguadilla, 30/24 in the report: 86° with a heat index of 95°', () => {
    const o = read(0);
    expect(fixture.reportOnly[0]!.rawMessage).toBe('TJBQ 131750Z 09017G25KT 9SM CLR 30/24 A3006');
    expect(shown(o.temperature)).toBe('86°');
    expect(shown(o.heatIndex)).toBe('95°');
    expect(o.windChill).toBeNull();
  });
  it('Romeoville, 00/M02 in a wind of 4 knots: 32° with a wind chill of 27°', () => {
    const o = read(5);
    expect(fixture.reportOnly[5]!.rawMessage).toBe('KLOT 131445Z 23004KT 10SM CLR 00/M02 A3013');
    expect(shown(o.temperature)).toBe('32°');
    expect(shown(o.windChill)).toBe('27°');
    expect(o.heatIndex).toBeNull();
  });
  it('Newburgh in a calm, 07/M01 and 02/00: neither index, as the source has it in a calm', () => {
    for (const k of [3, 4]) {
      const o = read(k);
      expect(o.temperature).not.toBeNull();
      expect(o.windChill).toBeNull();
      expect(o.heatIndex).toBeNull();
    }
  });
  it('a decoded record that carries no index is given none, whatever its temperature and wind', () => {
    const o = read(5, { temperature: { unitCode: 'wmoUnit:degC', value: 0 }, windSpeed: { unitCode: 'wmoUnit:km_h-1', value: 7.4 } });
    expect(shown(o.temperature)).toBe('32°');
    expect(o.windChill).toBeNull();
  });
  it('an index the record carries is never replaced', () => {
    const o = read(5, { windChill: { unitCode: 'wmoUnit:degC', value: -10 } });
    expect(shown(o.windChill)).toBe('14°');
  });
});

describe('on Now, through the station ladder', () => {
  let raw: RawSet;
  beforeAll(async () => {
    raw = await diskSet(RECORDED);
  });
  it('the nearest station read from its report, 02/00 in a wind of 4 knots: "Feels like" is that record\'s own wind chill', () => {
    const files = { ...raw.files };
    const one = JSON.parse(JSON.stringify(files['obs/KBJC.json'])) as { properties: Record<string, { value: number | null } | string> };
    for (const name of ['temperature', 'dewpoint', 'windDirection', 'windSpeed', 'windGust', 'barometricPressure', 'seaLevelPressure', 'relativeHumidity', 'windChill', 'heatIndex']) (one.properties[name] as { value: number | null }).value = null;
    one.properties.rawMessage = 'KBJC 050535Z 27004KT 10SM CLR 02/00 A3012';
    files['obs/KBJC.json'] = one;
    const d = setValues({ manifest: raw.manifest, files }, 'recorded').places[0]!;
    expect(d.values['now.temp']?.station).toBe('KBJC');
    expect(d.values['now.temp']?.text).toBe('36°');
    expect(d.values['now.feels']?.text).toBe('32°');
  });
});
