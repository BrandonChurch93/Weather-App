// A WIND CHILL FOR A RECORD WHOSE WIND IS THE REPORT'S (src/data/parse.ts, `windSaid`).
// The source sends some records with the temperature decoded and the wind left null beside a report that carries the
// wind (MEASURED Dec 15, 2026, in the replies captured for 70 places: 132 such records, 67 of them under 50 °F in a wind
// over 3 mph, each with a null wind chill). The wind shown is then the report's (src/data/metar.ts), and "Feels like"
// had no wind chill to stand on: Greeley read 37° in a wind of 24 mph, Leadville 18° in 25 mph, with no feels like.
// The source's own rule (`windChillOf`, proven on 72 of its records in tests/feels-report.test.ts) is worked for
// such a record, and for no other. The fixture is three records as the source sent them, Dec 15, 2026, 11:24 PM MT.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseObs } from '../src/data/parse';
import * as u from '../src/data/units';

interface Sent { properties: Record<string, { value: number | null; unitCode: string } | string | null> }
const fixture = JSON.parse(readFileSync(join(__dirname, 'fixtures', 'chill-said.json'), 'utf8')) as { records: Sent[] };
const shown = (q: { value: number; unit: string } | null): string | null => (q ? u.writeTemp(u.toFahrenheit(q)!) : null);
const valueOf = (r: Sent, name: string): number | null => (r.properties[name] as { value: number | null }).value;
const withOver = (r: Sent, over: Record<string, unknown>): Sent => ({ properties: { ...r.properties, ...over } as Sent['properties'] });

describe('a record with its temperature decoded and its wind left to the report', () => {
  const greeley = fixture.records[0]!;
  const leadville = fixture.records[1]!;
  const decoded = fixture.records[2]!;

  it('the fixture is what the source sent: a temperature, a null wind, a null wind chill, the wind in the report', () => {
    for (const r of [greeley, leadville]) {
      expect(valueOf(r, 'temperature')).not.toBeNull();
      expect(valueOf(r, 'windSpeed')).toBeNull();
      expect(valueOf(r, 'windChill')).toBeNull();
    }
    expect(String(greeley.properties.rawMessage)).toContain('KGXY 160556Z AUTO 33021G26KT');
    expect(String(leadville.properties.rawMessage)).toContain('KLXV 160553Z AUTO 31022G42KT');
  });
  it('Greeley, 2.8 °C in 21 knots: 37° in a wind of 24 mph, feels like 26°', () => {
    const o = parseObs(greeley);
    expect(shown(o.temperature)).toBe('37°');
    expect(u.writeSpeed(u.toMph(o.windSpeed!)!)).toBe('24 mph');
    expect(shown(o.windChill)).toBe('26°');
    expect(o.heatIndex).toBeNull();
  });
  it('Leadville, -7.8 °C in 22 knots: 18° in a wind of 25 mph, feels like 0°', () => {
    const o = parseObs(leadville);
    expect(shown(o.temperature)).toBe('18°');
    expect(u.writeSpeed(u.toMph(o.windSpeed!)!)).toBe('25 mph');
    expect(shown(o.windChill)).toBe('0°');
  });
  it('the rule is the source\'s: on the record it did decode 17 minutes before, ours shows the same degree as its own', () => {
    const own = valueOf(decoded, 'windChill');
    expect(own).not.toBeNull();
    const o = parseObs(withOver(decoded, { windSpeed: { unitCode: 'wmoUnit:km_h-1', value: null }, windChill: { unitCode: 'wmoUnit:degC', value: null } }));
    // The report's wind is whole knots (13 kt) where the record's is 24.12 km/h, so the two stand within a tenth.
    expect(Math.abs(o.windChill!.value - (own as number))).toBeLessThan(0.1);
    expect(shown(o.windChill)).toBe(shown({ value: own as number, unit: 'wmoUnit:degC' }));
  });
  it('a wind chill the record carries is never replaced, and a decoded wind with no wind chill is given none', () => {
    expect(parseObs(decoded).windChill!.value).toBe(valueOf(decoded, 'windChill'));
    const none = parseObs(withOver(decoded, { windChill: { unitCode: 'wmoUnit:degC', value: null } }));
    expect(none.windChill).toBeNull();
  });
  it('a report\'s calm, or 50 °F and over, gives none', () => {
    const calm = parseObs(withOver(greeley, { rawMessage: 'KGXY 160556Z AUTO 00000KT 10SM FEW060 OVC075 03/M05 A2973' }));
    expect(calm.windChill).toBeNull();
    const mild = parseObs(withOver(greeley, { temperature: { unitCode: 'wmoUnit:degC', value: 10 } }));
    expect(mild.windChill).toBeNull();
  });
});
