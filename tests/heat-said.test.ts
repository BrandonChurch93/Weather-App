// A HEAT INDEX FOR A RECORD WHOSE HUMIDITY IS WORKED FROM THE REPORT (src/data/parse.ts, `humiditySaid`).
// The heat twin of tests/chill-said.test.ts. The source sends some records with the temperature decoded and the dew
// point and the humidity left null beside a report that carries the dew point (MEASURED Dec 15, 2026, in the replies
// captured for 70 places: 103 distinct records). The humidity shown is then worked from the report (src/data/metar.ts),
// and over 70 °F the record had no heat index to stand on, where its decoded neighbours carry one. The source's own
// rule (`heatIndexOf`, proven on 72 of its records in tests/feels-report.test.ts) is worked for such a record, and
// for no other. The fixture is three records of Los Angeles as the source sent them, Dec 15, 2026, 6:20 PM MT.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseObs } from '../src/data/parse';
import * as u from '../src/data/units';

interface Sent { properties: Record<string, { value: number | null; unitCode: string } | string | null> }
const fixture = JSON.parse(readFileSync(join(__dirname, 'fixtures', 'heat-said.json'), 'utf8')) as { records: Sent[] };
const shown = (q: { value: number; unit: string } | null): string | null => (q ? u.writeTemp(u.toFahrenheit(q)!) : null);
const valueOf = (r: Sent, name: string): number | null => (r.properties[name] as { value: number | null }).value;
const withOver = (r: Sent, over: Record<string, unknown>): Sent => ({ properties: { ...r.properties, ...over } as Sent['properties'] });
const blank = (unitCode: string) => ({ unitCode, value: null });

describe('a record with its temperature decoded and its dew point left to the report', () => {
  const left = fixture.records[0]!;
  const decoded = fixture.records[1]!;

  it('the fixture is what the source sent: a temperature, no dew point, no humidity, no heat index, 23/01 in the report', () => {
    expect(valueOf(left, 'temperature')).toBe(23.3);
    expect(valueOf(left, 'dewpoint')).toBeNull();
    expect(valueOf(left, 'relativeHumidity')).toBeNull();
    expect(valueOf(left, 'heatIndex')).toBeNull();
    expect(String(left.properties.rawMessage)).toContain('KLAX 152153Z 00000KT 10SM CLR 23/01');
    for (const r of fixture.records.slice(1)) expect(valueOf(r, 'heatIndex')).not.toBeNull();
  });
  it('Los Angeles, 23.3 °C over a dew point of 1 °C: 74° with a heat index of 72°', () => {
    const o = parseObs(left);
    expect(shown(o.temperature)).toBe('74°');
    expect(u.writePercent(o.relativeHumidity!.value)).toBe('23%');
    expect(shown(o.heatIndex)).toBe('72°');
    expect(o.windChill).toBeNull();
  });
  it('the rule is the source\'s: on a record it did decode, its dew point and humidity blanked, ours shows the same degree as its own', () => {
    const own = valueOf(decoded, 'heatIndex') as number;
    const report = `KLAX 152115Z 00000KT 10SM CLR ${Math.round(valueOf(decoded, 'temperature') as number)}/0${Math.round(valueOf(decoded, 'dewpoint') as number)} A2999`;
    const o = parseObs(withOver(decoded, { rawMessage: report, dewpoint: blank('wmoUnit:degC'), relativeHumidity: blank('wmoUnit:percent'), heatIndex: blank('wmoUnit:degC') }));
    expect(Math.abs(o.heatIndex!.value - own)).toBeLessThan(0.1);
    expect(shown(o.heatIndex)).toBe(shown({ value: own, unit: 'wmoUnit:degC' }));
  });
  it('a heat index the record carries is never replaced, and a decoded humidity with no heat index is given none', () => {
    expect(parseObs(decoded).heatIndex!.value).toBe(valueOf(decoded, 'heatIndex'));
    expect(parseObs(withOver(decoded, { heatIndex: blank('wmoUnit:degC') })).heatIndex).toBeNull();
  });
  it('70 °F and under gives none', () => {
    const cool = parseObs(withOver(left, { temperature: { unitCode: 'wmoUnit:degC', value: 21 } }));
    expect(cool.relativeHumidity).not.toBeNull();
    expect(cool.heatIndex).toBeNull();
  });
});
