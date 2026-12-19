// A RECORD TIMED IN THE FUTURE IS NOT USED: THE STORM BLOCK AND THE AURORA COPY. kit/spec/DATA.md 12.3: "A record
// whose time is in the future by more than 10 minutes is dropped." An observation and a warning were held to that
// (src/data/values.ts, FUTURE_MS). READ Dec 18, 2026, two records were held only to their greatest age:
//   the storm's block in STORMS (40 minutes): a block timed any length ahead of the instant counted as new, and
//   gave the storm its cloud top and, with no motion line in the warning, its direction and speed;
//   the aurora copy (3 hours): a copy timed any length ahead gave the place its aurora number, which can make the
//   place's kind the northern lights.
// Held here:
//   1. a block timed at the instant, 10 minutes ahead, and 40 minutes back gives its top and its motion;
//   2. a block timed 11 minutes, 1 hour or 1 day ahead gives neither, and every other value of the storm is as
//      with no block at all;
//   3. a block 41 minutes back gives neither, as before;
//   4. an aurora copy timed at the instant, 10 minutes ahead or just under 3 hours back gives its number; one timed
//      11 minutes, 1 hour or 1 day ahead gives none; one 3 hours back gives none, as before;
//   5. the 10 minutes are one length in both files.
// What this does not hold: the Updated words of the storm (src/data/source.ts reads the block's age itself), the
// map's fields (6.5 picks them by their valid hour), a Live visit and what a browser does.
import { describe, expect, it } from 'vitest';
import { AURORA_FUTURE_MS, AURORA_MAX_AGE_MS, auroraAt } from '../src/data/codes';
import { parseAlerts } from '../src/data/parse';
import { parseStormsIndex } from '../src/data/places';
import { sortStorms, stormValuesWith } from '../src/data/storm';
import { FUTURE_MS } from '../src/data/values';

const INSTANT = Date.parse('2026-06-19T01:42:00Z');
const MINUTE = 60000;
const feature = (): unknown => ({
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
    description: 'AT 938 PM EDT, A SEVERE THUNDERSTORM WAS LOCATED OVER DECATUR.\n\nHAZARD...70 MPH WIND GUSTS AND QUARTER SIZE HAIL.\n\nSOURCE...RADAR INDICATED.',
    instruction: 'For your protection move to an interior room on the lowest\nfloor of a building.',
    // No motion line: the direction and the speed can come only from the block.
    parameters: { VTEC: ['/O.NEW.KFFC.SV.W.0142.260619T0138Z-260619T0300Z/'], maxWindGust: ['70 MPH'], maxHailSize: ['1.00'] },
  },
});
const [warning] = sortStorms(parseAlerts({ type: 'FeatureCollection', features: [feature()], updated: '2026-06-19T01:40:00+00:00' }), INSTANT);
/** What the storm shows, by name, with its block timed `aheadMin` minutes after the instant (null: no block). */
const shown = (aheadMin: number | null): Record<string, string> => {
  const blocks = aheadMin === null ? [] : [{ id: 'kffc-sv-0142', blockTime: new Date(INSTANT + aheadMin * MINUTE).toISOString(), echoTopKm: 15.24, probSevere: { motion: { toDegrees: 60, mph: 25 } } }];
  const values = stormValuesWith(warning!, { places: null, storms: parseStormsIndex({ storms: blocks }), instantMs: INSTANT });
  return Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value.text]));
};
const fromBlock = (values: Record<string, string>) => [values['storm.top'], values['storm.dir'], values['storm.speed']];

describe('a storm block timed over 10 minutes in the future is not used (12.3)', () => {
  const none = shown(null);

  it('with no block the storm has no top, direction or speed, and has its other values', () => {
    expect(fromBlock(none)).toEqual([undefined, undefined, undefined]);
    expect(none['storm.gust']).toBe('70 mph');
    expect(Object.keys(none).length).toBeGreaterThan(6);
  });

  it('a block at the instant, 10 minutes ahead or 40 minutes back gives its top and motion', () => {
    for (const ahead of [0, 10, -20, -40]) expect(fromBlock(shown(ahead)), `${ahead}`).toEqual(['50,000 ft', 'NE', '25 mph']);
  });

  it('a block 11 minutes, 1 hour or 1 day ahead gives nothing, as with no block', () => {
    for (const ahead of [11, 60, 1440]) expect(shown(ahead), `${ahead}`).toEqual(none);
  });

  it('a block 41 minutes back gives nothing, as before', () => {
    expect(shown(-41)).toEqual(none);
  });
});

describe('an aurora copy timed over 10 minutes in the future is not used (12.3)', () => {
  // One row at 65 north, three columns; the place stands at 63 north under the middle one.
  const numberAt = (aheadMs: number): number | null =>
    auroraAt({ observation: INSTANT + aheadMs, north: 65, south: 65, west: -150, east: -148, rows: 1, columns: 3, values: [10, 62, 10] }, 63, -149, INSTANT);

  it('a copy at the instant, 10 minutes ahead or just under 3 hours back gives its number', () => {
    for (const ahead of [0, 10 * MINUTE, -MINUTE, -(AURORA_MAX_AGE_MS - 1)]) expect(numberAt(ahead), `${ahead}`).toBe(62);
  });

  it('a copy 11 minutes, 1 hour or 1 day ahead gives none', () => {
    for (const ahead of [11 * MINUTE, 60 * MINUTE, 1440 * MINUTE]) expect(numberAt(ahead), `${ahead}`).toBeNull();
  });

  it('a copy 3 hours back gives none, as before', () => {
    expect(numberAt(-AURORA_MAX_AGE_MS)).toBeNull();
  });

  it('the 10 minutes are one length in both files', () => {
    expect(AURORA_FUTURE_MS).toBe(FUTURE_MS);
    expect(FUTURE_MS).toBe(10 * MINUTE);
  });
});
