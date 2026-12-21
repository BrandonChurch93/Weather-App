// A STORM'S GUST, HAIL AND CLOUD TOP OUTSIDE THEIR BOUNDS ARE ABSENT. kit/spec/DATA.md 12.3: "A value outside these
// bounds is treated as absent: ... gust 0 to 250 mph ... hail 0 to 8 inches; cloud top 0 to 70,000 ft." READ Dec 18,
// 2026: a place's readings were held to their bounds (src/data/values.ts) and a storm's three were not: the
// warning's own gust and hail were written as sent, and the cloud top as the storm block gave it. MEASURED that
// evening by this file before the change, 8:47 PM: a warning that said "251 MPH" showed "251 mph", one that said
// "8.01" showed "8.01 in", a block with a top of 21.4 km (70,210 ft) showed "70,000 ft", and a warning that said
// "999 MPH" was sorted before one with a true gust of 80. The bounds are held on the value as sent, before it is
// rounded, as a place's are (11.1: "a value under 0 or over 100 as sent is absent").
// Held here:
//   1. as sent on the showcase day's warning: 70 mph, 1.00 in, Quarter size, 50,000 ft;
//   2. at the bounds: 250 mph, 8.00 in and a top just under 70,000 ft are shown;
//   3. over them (251, 999, 9999 mph; 8.01, 99.00 in; 21.4, 99 and -1 km): the fact is absent, the hail's name with
//      it, and every other value of the storm is as it was;
//   4. the order of the storms (8.2): a gust or hail out of bounds counts as none.
// What this does not hold: a storm's own motion line (direction and speed have no bounds in 12.3), the wind read
// from the field at the storm's place (a packed byte, held by its scale), a Live visit and what a browser does.
import { describe, expect, it } from 'vitest';
import { parseAlerts } from '../src/data/parse';
import { parseStormsIndex } from '../src/data/places';
import { sortStorms, stormValuesWith } from '../src/data/storm';

const INSTANT = Date.parse('2026-06-19T01:42:00Z');
const feature = (parameters: Record<string, unknown> = {}, over: Record<string, unknown> = {}): unknown => ({
  type: 'Feature',
  geometry: { type: 'Polygon', coordinates: [[[-84.5, 33.66], [-84.44, 33.9], [-83.92, 34.06], [-83.86, 33.84], [-84.5, 33.66]]] },
  properties: {
    id: 'urn:oid:2.49.0.1.840.0.sample',
    event: 'Severe Thunderstorm Warning',
    messageType: 'Alert',
    sent: '2026-06-18T21:38:00-04:00',
    ends: '2026-06-18T23:00:00-04:00',
    expires: '2026-06-18T23:00:00-04:00',
    senderName: 'NWS Peachtree City GA',
    areaDesc: 'DeKalb, GA; Fulton, GA; Gwinnett, GA',
    description: 'AT 938 PM EDT, A SEVERE THUNDERSTORM WAS LOCATED OVER DECATUR, MOVING\nNORTHEAST AT 25 MPH.\n\nHAZARD...70 MPH WIND GUSTS AND QUARTER SIZE HAIL.\n\nSOURCE...RADAR INDICATED.',
    instruction: 'For your protection move to an interior room on the lowest\nfloor of a building.',
    parameters: {
      VTEC: ['/O.NEW.KFFC.SV.W.0142.260619T0138Z-260619T0300Z/'],
      eventMotionDescription: ['2026-06-19T01:38:00-00:00...storm...240DEG...22KT...33.77,-84.30'],
      maxWindGust: ['70 MPH'],
      maxHailSize: ['1.00'],
      thunderstormDamageThreat: ['CONSIDERABLE'],
      ...parameters,
    },
    ...over,
  },
});
const alerts = (features: unknown[]) => parseAlerts({ type: 'FeatureCollection', features, updated: '2026-06-19T01:40:00+00:00' });
/** What the storm shows, by name: the warning with `parameters` over the day's, the storm block with a top of `topKm`. */
const shown = (parameters: Record<string, unknown> = {}, topKm: unknown = 15.24): Record<string, string> => {
  const [warning] = sortStorms(alerts([feature(parameters)]), INSTANT);
  const storms = parseStormsIndex({ storms: [{ id: 'kffc-sv-0142', blockTime: '2026-06-19T01:36:00Z', echoTopKm: topKm }] });
  const values = stormValuesWith(warning!, { places: null, storms, instantMs: INSTANT });
  return Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value.text]));
};
const without = (values: Record<string, string>, names: string[]): Record<string, string> => Object.fromEntries(Object.entries(values).filter(([name]) => !names.includes(name)));

describe('a storm gust, hail and cloud top outside their bounds are absent (12.3)', () => {
  const day = shown();

  it('as sent on the day: 70 mph, 1.00 in, Quarter size, 50,000 ft', () => {
    expect([day['storm.gust'], day['storm.hail'], day['storm.hail_name'], day['storm.top']]).toEqual(['70 mph', '1.00 in', 'Quarter size', '50,000 ft']);
    expect(Object.keys(day).length).toBeGreaterThan(10);
  });

  it('at the bounds the facts are shown', () => {
    expect(shown({ maxWindGust: ['250 MPH'] })['storm.gust']).toBe('250 mph');
    expect(shown({ maxHailSize: ['8.00'] })['storm.hail']).toBe('8.00 in');
    expect(shown({}, 21.3)['storm.top']).toBe('70,000 ft');
    expect(shown({}, 0.4)['storm.top']).toBe('1,000 ft');
  });

  it('a gust over 250 mph is absent, and nothing else of the storm changes', () => {
    for (const said of ['251 MPH', '999 MPH', '9999 MPH']) {
      const got = shown({ maxWindGust: [said] });
      expect(got['storm.gust'], said).toBeUndefined();
      expect(got, said).toEqual(without(day, ['storm.gust']));
    }
  });

  it('hail over 8 inches is absent, its name with it, and nothing else of the storm changes', () => {
    for (const said of ['8.01', '99.00', 'Up to 80']) {
      const got = shown({ maxHailSize: [said] });
      expect(got['storm.hail'], said).toBeUndefined();
      expect(got['storm.hail_name'], said).toBeUndefined();
      expect(got, said).toEqual(without(day, ['storm.hail', 'storm.hail_name']));
    }
  });

  it('a cloud top over 70,000 ft or under 0 is absent, and nothing else of the storm changes', () => {
    for (const km of [21.4, 99, 9999, -1, 0, 0.01, 0.15, NaN, Infinity, -Infinity, null, '15.24', '', true, [], {}]) {
      const got = shown({}, km);
      expect(got['storm.top'], `${km}`).toBeUndefined();
      expect(got, `${km}`).toEqual(without(day, ['storm.top']));
    }
  });

  it('the order of the storms: a gust or hail out of bounds counts as none', () => {
    const vtec = (n: string) => [`/O.NEW.KFFC.SV.W.${n}.260619T0138Z-260619T0300Z/`];
    const byGust = sortStorms(alerts([feature({ VTEC: vtec('0001'), maxWindGust: ['999 MPH'] }), feature({ VTEC: vtec('0002'), maxWindGust: ['80 MPH'] })]), INSTANT);
    expect(byGust.map((w) => w.stormId)).toEqual(['kffc-sv-0002', 'kffc-sv-0001']);
    const byHail = sortStorms(alerts([feature({ VTEC: vtec('0001'), maxHailSize: ['99.00'] }), feature({ VTEC: vtec('0002'), maxHailSize: ['1.75'] })]), INSTANT);
    expect(byHail.map((w) => w.stormId)).toEqual(['kffc-sv-0002', 'kffc-sv-0001']);
    // Within the bounds the order is the stronger first, as before.
    const inBounds = sortStorms(alerts([feature({ VTEC: vtec('0001'), maxWindGust: ['60 MPH'] }), feature({ VTEC: vtec('0002'), maxWindGust: ['80 MPH'] })]), INSTANT);
    expect(inBounds.map((w) => w.stormId)).toEqual(['kffc-sv-0002', 'kffc-sv-0001']);
  });
});
