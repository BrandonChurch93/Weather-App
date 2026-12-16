// THE SKY AND THE WEATHER OF A RECORD READ FROM ITS REPORT (src/data/metar.ts, `skyOf`; src/data/parse.ts).
// About half the records that carry a report carry no picture and no words. SEEN from the sources, Dec 16, 2026,
// 3:54 AM MT, Goodland, Kansas, under a Snow Squall Warning: the station's newest report said "-SN BR" and the page
// said "Windy" over a cloud, from a "Cloudy" record 59 minutes old. The report's own sky stands in where the record
// gives no picture, and nowhere else. The fixture is what the source sent that hour on 2,872 records of 149 stations
// that carry a report and a picture both: the rule is the source's own, measured on them.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { intensityOfText, parseIconAddress } from '../src/data/codes';
import { setValues, type RawSet } from '../src/data/load';
import { readMetar, skyOf } from '../src/data/metar';
import { parseObs } from '../src/data/parse';
import { RECORDED, diskSet } from './dataSet';

type Row = [words: string, code: string, said: string, records: number];
const fixture = JSON.parse(readFileSync(join(__dirname, 'fixtures', 'report-sky.json'), 'utf8')) as { records: number; rows: Row[] };
const total = (rows: Row[]): number => rows.reduce((n, r) => n + r[3], 0);
const ours = (r: Row) => skyOf(r[0].split(' '));
const at = (day: number, hour: number, minute: number): number => Date.UTC(2026, 11, day, hour, minute);
const codeOf = (icon: string | null): string | null => parseIconAddress(icon)?.parts[0]?.code ?? null;
const blank = (unitCode: string) => ({ unitCode, value: null });
/** A record as the source sends one that carries its report and no picture. */
const record = (rawMessage: string, timestamp: string, over: Record<string, unknown> = {}) => ({
  properties: {
    stationId: rawMessage.slice(0, 4),
    timestamp,
    rawMessage,
    textDescription: '',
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

describe('the source\'s own rule, on the records it sent with a report and a picture both', () => {
  const wind = fixture.rows.filter((r) => r[1].startsWith('wind_'));
  const plain = fixture.rows.filter((r) => !r[1].startsWith('wind_'));
  it('the fixture: 2,872 records, 63 of them under one of the source\'s wind codes', () => {
    expect(total(fixture.rows)).toBe(2872);
    expect(fixture.records).toBe(2872);
    expect(total(wind)).toBe(63);
  });
  it('2,806 records give the source\'s very code; 2 name a thing not measured and give none; 1 differs', () => {
    const same = plain.filter((r) => ours(r).code === r[1]);
    const none = plain.filter((r) => ours(r).code === null);
    const other = plain.filter((r) => ours(r).code !== null && ours(r).code !== r[1]);
    expect(total(same)).toBe(2806);
    expect(total(none)).toBe(2);
    expect(other.map((r) => [r[0].split(' ')[0], r[1], ours(r).code, r[3]])).toEqual([['-RASN', 'snow', 'rain_snow', 1]]);
  });
  it('every code of the rule is met in the fixture: five skies, rain, snow, rain with snow, fog', () => {
    const met = new Set(plain.filter((r) => ours(r).code === r[1]).map((r) => r[1]));
    expect([...met].sort()).toEqual(['bkn', 'few', 'fog', 'ovc', 'rain', 'rain_snow', 'sct', 'skc', 'snow']);
  });
  it('the strength of every rain and snow is the source\'s: light, heavy or neither', () => {
    const fall = plain.filter((r) => (r[1] === 'rain' || r[1] === 'snow') && ours(r).code === r[1]);
    expect(total(fall)).toBe(467);
    for (const r of fall) expect(intensityOfText(ours(r).words), r[0]).toBe(intensityOfText(r[2]));
    expect(new Set(fall.map((r) => intensityOfText(r[2])))).toEqual(new Set(['light', 'moderate', 'heavy']));
  });
  it('under a wind code that names a sky, the rule gives that sky; the wind is worked from the wind itself', () => {
    const named = wind.filter((r) => r[1] !== 'wind_' && SKIES.includes(ours(r).code ?? ''));
    expect(named.length).toBeGreaterThan(0);
    for (const r of named) expect(`wind_${ours(r).code}`, r[0]).toBe(r[1]);
  });
  const SKIES = ['skc', 'few', 'sct', 'bkn', 'ovc'];
});

describe('the rule, word by word', () => {
  const code = (body: string) => skyOf(body.split(' ')).code;
  it('the fullest layer speaks; a height and a cloud type change nothing', () => {
    expect(code('CLR')).toBe('skc');
    expect(code('SKC')).toBe('skc');
    expect(code('FEW007 BKN034 OVC070')).toBe('ovc');
    expect(code('BKN160 FEW090 SCT120')).toBe('bkn');
    expect(code('FEW040CB SCT250')).toBe('sct');
  });
  it('weather outranks the sky: snow, rain, the two together, fog', () => {
    expect(skyOf(['-SN', 'BR', 'FEW007', 'BKN034', 'OVC070'])).toEqual({ code: 'snow', words: 'Light Snow' });
    expect(skyOf(['SN', 'FG', 'BKN013'])).toEqual({ code: 'snow', words: 'Snow' });
    expect(skyOf(['+RA', 'BR', 'OVC009'])).toEqual({ code: 'rain', words: 'Heavy Rain' });
    expect(skyOf(['-DZ', 'OVC004'])).toEqual({ code: 'rain', words: 'Light Rain' });
    expect(skyOf(['-RASN', 'OVC012'])).toEqual({ code: 'rain_snow', words: null });
    expect(skyOf(['BR', 'CLR'])).toEqual({ code: 'fog', words: null });
    expect(code('FZFG VV002')).toBe('fog');
    expect(code('BCFG SCT050')).toBe('fog');
  });
  it('haze, unknown precipitation and squalls leave the sky, as the source does', () => {
    expect(code('HZ SCT050')).toBe('sct');
    expect(code('UP OVC020')).toBe('ovc');
    expect(code('SQ BKN065 OVC080')).toBe('ovc');
  });
  it('weather in the vicinity is not the station\'s', () => {
    expect(code('VCTS BKN040')).toBe('bkn');
    expect(code('VCSH FEW030')).toBe('few');
  });
  it('a thing not measured gives no code at all: thunder, showers, freezing rain, sleet, hail, blowing snow, smoke, dust', () => {
    for (const body of ['TS BKN040', '-TSRA OVC030', '-SHRA BKN020', '-FZRA OVC008', 'FZDZ OVC004', 'PL OVC010', 'GR BKN030', 'BLSN OVC015', 'FU SCT050', 'DU CLR', '+FC OVC020', 'PRFG SCT002']) expect(code(body), body).toBeNull();
  });
  it('no sky word and no weather: no code', () => {
    expect(code('VV002')).toBeNull();
    expect(code('')).toBeNull();
    expect(code('R16L/P6000FT 10SM AUTO')).toBeNull();
  });
});

describe('a record through the parser', () => {
  const GLD = 'KGLD 161037Z AUTO 33024G38KT 3SM -SN BR FEW007 BKN034 OVC070 01/M01 A2978 RMK AO2 PK WND 33048/1019';
  it('Goodland as sent: no picture on the record, light snow in its report', () => {
    const o = parseObs(record(GLD, '2026-12-16T10:37:00+00:00'));
    expect(codeOf(o.icon)).toBe('snow');
    expect(intensityOfText(o.textDescription)).toBe('light');
    expect(readMetar(GLD, at(16, 10, 37))!.code).toBe('snow');
  });
  it('a record that carries a picture is never overridden: Denver\'s "Clear" beside a report of broken cloud stays "Clear"', () => {
    const sent = 'https://api.weather.gov/icons/land/night/skc?size=medium';
    const o = parseObs(record('KDEN 160953Z 27015G23KT 10SM FEW090 SCT120 BKN160 M01/M14 A2986', '2026-12-16T09:53:00+00:00', { icon: sent, textDescription: 'Clear' }));
    expect(o.icon).toBe(sent);
    expect(o.textDescription).toBe('Clear');
  });
  it('a picture with no words keeps the record\'s silence: the report\'s words are not put beside the source\'s picture', () => {
    const sent = 'https://api.weather.gov/icons/land/night/ovc?size=medium';
    const o = parseObs(record(GLD, '2026-12-16T10:37:00+00:00', { icon: sent }));
    expect(o.icon).toBe(sent);
    expect(o.textDescription).toBeNull();
  });
  it('a report of another minute than the record\'s, a report that names thunder, and no report: no picture, as before', () => {
    expect(parseObs(record(GLD, '2026-12-16T10:40:00+00:00')).icon).toBeNull();
    expect(parseObs(record('KXYZ 161037Z 18010KT 5SM -TSRA BKN030CB 20/18 A2990', '2026-12-16T10:37:00+00:00')).icon).toBeNull();
    expect(parseObs(record('', '2026-12-16T10:37:00+00:00')).icon).toBeNull();
  });
});

describe('on Now, through the station ladder', () => {
  let raw: RawSet;
  beforeAll(async () => {
    raw = await diskSet(RECORDED);
  });
  const SNOW = 'KBJC 050535Z 33010KT 3SM -SN BR FEW007 BKN034 OVC070 01/M01 A2978';
  const withNearest = (rawMessage: string, icon: string | null): Record<string, { text: string; station?: string } | undefined> => {
    const files = { ...raw.files };
    const one = JSON.parse(JSON.stringify(files['obs/KBJC.json'])) as { properties: Record<string, unknown> };
    one.properties.icon = icon;
    one.properties.textDescription = icon ? 'Mostly Cloudy' : '';
    one.properties.rawMessage = rawMessage;
    files['obs/KBJC.json'] = one;
    return setValues({ manifest: raw.manifest, files }, 'recorded').places[0]!.values as Record<string, { text: string; station?: string } | undefined>;
  };
  it('the nearest station\'s newest record, a report alone that says light snow: Now says "Light snow", from that station', () => {
    const v = withNearest(SNOW, null);
    expect(v['now.condition']?.text).toBe('Light snow');
    expect(v['now.condition']?.station).toBe('KBJC');
    expect(v['now.icon']?.text).toBe('I20');
  });
  it('the same record with a picture of the source\'s own on it: the picture speaks, the report does not', () => {
    const v = withNearest(SNOW, 'https://api.weather.gov/icons/land/night/bkn?size=medium');
    expect(v['now.condition']?.text).toBe('Mostly cloudy');
    expect(v['now.condition']?.station).toBe('KBJC');
    expect(v['now.icon']?.text).toBe('I10');
  });
});
