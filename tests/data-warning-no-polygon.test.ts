// A WARNING WITH NO POLYGON MAKES NO STORM. kit/spec/DATA.md 12.3: "A warning with no polygon makes no storm and
// sets no place's kind." READ Dec 18, 2026: the second half held (a place is inside no polygon of such a warning);
// the first did not: the storms shown were every active warning of the kinds, with or without a polygon, so one
// sent with no shape took a seat among the 8, and with it a Storm page with no shape to stand on.
// Held here:
//   1. a warning with a polygon (one shape or many) is a storm, as before;
//   2. a warning whose shape is absent, empty, or has fewer than three corners is no storm, alone or beside others,
//      whatever its kind and threat, and takes no seat of the 8;
//   3. it holds no place.
// What this does not hold: what the Storm page says with no storm (the states of 12.1, tests/source.test.ts), a
// Live visit and what a browser does.
import { describe, expect, it } from 'vitest';
import { parseAlerts } from '../src/data/parse';
import { MAX_STORMS, sortStorms } from '../src/data/storm';
import { holdsPlace } from '../src/data/values';

const INSTANT = Date.parse('2026-06-19T01:42:00Z');
const SHAPE = { type: 'Polygon', coordinates: [[[-84.5, 33.66], [-84.44, 33.9], [-83.92, 34.06], [-83.86, 33.84], [-84.5, 33.66]]] };
const INSIDE = { latitude: 33.85, longitude: -84.2 };
const feature = (n: string, geometry: unknown, event = 'Severe Thunderstorm Warning', parameters: Record<string, unknown> = {}): unknown => ({
  type: 'Feature',
  geometry,
  properties: {
    id: `urn:oid:2.49.0.1.840.0.sample.${n}`,
    event,
    messageType: 'Alert',
    sent: '2026-06-18T21:38:00-04:00',
    ends: '2026-06-18T23:00:00-04:00',
    expires: '2026-06-18T23:00:00-04:00',
    senderName: 'NWS Peachtree City GA',
    areaDesc: 'DeKalb, GA; Fulton, GA; Gwinnett, GA',
    description: 'AT 938 PM EDT, A SEVERE THUNDERSTORM WAS LOCATED OVER DECATUR, MOVING\nNORTHEAST AT 25 MPH.',
    parameters: {
      VTEC: [`/O.NEW.KFFC.${event === 'Tornado Warning' ? 'TO' : 'SV'}.W.${n}.260619T0138Z-260619T0300Z/`],
      eventMotionDescription: ['2026-06-19T01:38:00-00:00...storm...240DEG...22KT...33.77,-84.30'],
      maxWindGust: ['70 MPH'],
      ...parameters,
    },
  },
});
const storms = (features: unknown[]): (string | null)[] => sortStorms(parseAlerts({ type: 'FeatureCollection', features, updated: '2026-06-19T01:40:00+00:00' }), INSTANT).map((w) => w.stormId);
const NO_SHAPE: [string, unknown][] = [
  ['null', null],
  ['absent', undefined],
  ['a polygon of no rings', { type: 'Polygon', coordinates: [] }],
  ['a ring of two corners', { type: 'Polygon', coordinates: [[[-84.5, 33.66], [-84.44, 33.9]]] }],
  ['a point', { type: 'Point', coordinates: [-84.3, 33.77] }],
];

describe('a warning with no polygon makes no storm (12.3)', () => {
  it('a warning with a polygon is a storm, one shape or many', () => {
    expect(storms([feature('0142', SHAPE)])).toEqual(['kffc-sv-0142']);
    expect(storms([feature('0142', { type: 'MultiPolygon', coordinates: [SHAPE.coordinates] })])).toEqual(['kffc-sv-0142']);
  });

  it('a warning with no shape is no storm, alone', () => {
    for (const [name, geometry] of NO_SHAPE) expect(storms([feature('0142', geometry)]), name).toEqual([]);
  });

  it('nor beside others, though it is a Tornado Warning of the first threat', () => {
    for (const [name, geometry] of NO_SHAPE) {
      const got = storms([feature('0001', geometry, 'Tornado Warning', { tornadoDamageThreat: ['CATASTROPHIC'] }), feature('0002', SHAPE)]);
      expect(got, name).toEqual(['kffc-sv-0002']);
    }
  });

  it('it takes no seat of the 8', () => {
    const shaped = Array.from({ length: MAX_STORMS }, (_, i) => feature(`010${i}`, SHAPE));
    const got = storms([feature('0001', null, 'Tornado Warning'), feature('0002', null, 'Tornado Warning'), ...shaped]);
    expect(got).toHaveLength(MAX_STORMS);
    expect(got.every((id) => id !== null && id.startsWith('kffc-sv-010'))).toBe(true);
  });

  it('it holds no place', () => {
    const parsed = parseAlerts({ type: 'FeatureCollection', features: [feature('0001', null), feature('0002', SHAPE)], updated: '2026-06-19T01:40:00+00:00' });
    expect(parsed.warnings.map((w) => holdsPlace(w, INSIDE))).toEqual([false, true]);
  });
});
