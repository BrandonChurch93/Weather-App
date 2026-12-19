// A STORM BLOCK'S MOTION OUTSIDE WHAT A STORM'S MOTION MAY BE IS NO MOTION. kit/spec/DATA.md 12.3: a value outside
// its bounds is treated as absent. The warning's own line is held to what the weather service says it sends (0 to
// 360 degrees, 0 to 99 knots; tests/data-storm-motion-line.test.ts). The block's motion, which stands in when the
// warning has no line (3.9), was written whatever it held. READ Dec 18, 2026 in src/data/storm.ts: a block that
// says 1,000,000,000 mph was written "1000000000 mph", one that says -30 mph "-30 mph", one that goes to 9999
// degrees was given a direction.
// READ in the tree: the 8 block motions in data/ are 26 to 57 degrees and 26 to 33 mph.
// Held here, for a warning with no line of its own:
//   1. a block that goes east at 30 mph: E, 30 mph; at the ends (0 and 360 degrees; 99 knots, 115 mph) it is written;
//   2. a speed under 0 or over 99 knots, a direction under 0 or over 360: no direction, no speed, no next town;
//      every other value of the storm, the cloud top of the same block among them, as it was;
//   3. a warning with a line of its own is as it was beside such a block.
// What this does not hold: what the Storm page draws, a Live visit and what a browser does.
import { describe, expect, it } from 'vitest';
import { parseAlerts } from '../src/data/parse';
import { parsePlaces, parseStormsIndex } from '../src/data/places';
import { sortStorms, stormValuesWith } from '../src/data/storm';
import * as u from '../src/data/units';

const INSTANT = Date.parse('2026-06-19T01:42:00Z');
const DAY_LINE = '2026-06-19T01:38:00-00:00...storm...240DEG...22KT...33.77,-84.30';
const feature = (motion: string | null): unknown => ({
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
    description: 'AT 938 PM EDT, A SEVERE THUNDERSTORM WAS LOCATED OVER DECATUR.\n\nHAZARD...70 MPH WIND GUSTS AND QUARTER SIZE HAIL.',
    parameters: { VTEC: ['/O.NEW.KFFC.SV.W.0142.260619T0138Z-260619T0300Z/'], ...(motion === null ? {} : { eventMotionDescription: [motion] }), maxWindGust: ['70 MPH'], maxHailSize: ['1.00'] },
  },
});
const PLACES = parsePlaces({
  columns: { name: ['Decatur', 'Athens'], state: ['GA', 'GA'], latitude: [33.77, 33.96], longitude: [-84.3, -83.38], population: [24000, 127000] },
});
/** What the storm shows, by name, with a new block in STORMS; `blockMotion`: what the block says of its motion. */
const shown = (motion: string | null, blockMotion: { toDegrees: number; mph: number } | null): Record<string, string> => {
  const [warning] = sortStorms(parseAlerts({ type: 'FeatureCollection', features: [feature(motion)], updated: '2026-06-19T01:40:00+00:00' }), INSTANT);
  const storms = parseStormsIndex({ storms: [{ id: 'kffc-sv-0142', blockTime: '2026-06-19T01:36:00Z', echoTopKm: 15.24, ...(blockMotion === null ? {} : { probSevere: { motion: blockMotion } }) }] });
  const values = stormValuesWith(warning!, { places: PLACES, storms, instantMs: INSTANT });
  return Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value.text]));
};
const moving = (values: Record<string, string>) => [values['storm.dir'], values['storm.speed']];
const MOST_MPH = u.ktToMph(99);

describe('a storm block motion outside what a storm motion may be is no motion (12.3)', () => {
  const none = shown(null, null);

  it('a block that goes east at 30 mph stands in for a warning with no line; the ends are written', () => {
    expect(none['storm.top']).toBe('50,000 ft');
    expect(moving(none)).toEqual([undefined, undefined]);
    expect(moving(shown(null, { toDegrees: 90, mph: 30 }))).toEqual(['E', '30 mph']);
    expect(moving(shown(null, { toDegrees: 0, mph: 30 }))).toEqual(['N', '30 mph']);
    expect(moving(shown(null, { toDegrees: 360, mph: 30 }))).toEqual(['N', '30 mph']);
    expect(moving(shown(null, { toDegrees: 90, mph: MOST_MPH }))).toEqual(['E', '115 mph']);
  });

  it('a speed under 0 or over 99 knots: no direction, no speed, no next town; the rest as it was', () => {
    for (const mph of [-30, -5, MOST_MPH + 0.1, 120, 999, 1e9]) expect(shown(null, { toDegrees: 90, mph }), `${mph}`).toEqual(none);
  });

  it('a direction under 0 or over 360: no direction, no speed, no next town; the rest as it was', () => {
    for (const toDegrees of [-1, -90, 360.5, 361, 9999, 1e9]) expect(shown(null, { toDegrees, mph: 30 }), `${toDegrees}`).toEqual(none);
  });

  it('a warning with a line of its own is as it was beside such a block', () => {
    const day = shown(DAY_LINE, null);
    expect([day['storm.dir'], day['storm.speed'], day['storm.toward']]).toEqual(['NE', '25 mph', 'Toward Athens']);
    expect(shown(DAY_LINE, { toDegrees: 9999, mph: 1e9 })).toEqual(day);
  });
});
