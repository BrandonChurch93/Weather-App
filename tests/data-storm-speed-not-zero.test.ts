// A STORM'S SPEED IS NEVER WRITTEN AS "0 mph". kit/spec/DATA.md 8.6: "no fact ever shows a zero or a dash in place
// of a value." A storm's speed is written to the nearest 5 mph (3.9), so a warning whose line says 1 or 2 knots
// (1.2 and 2.3 mph) read "0 mph" beside a direction and a next town. READ Dec 18, 2026 in src/data/storm.ts.
// A speed that would be written as 0 mph is no MOVING fact: the direction, the speed and the next town are absent
// together, as they are for a line of 0 knots.
// Held here:
//   1. as sent on the showcase day, and the slowest line that is written: 3 knots, "5 mph", with its direction
//      and its next town;
//   2. a line of 1 or 2 knots: no direction, no speed, no next town; every other value as it was;
//   3. the block's motion does not stand in for such a line (the warning itself gives the storm's motion);
//   4. with no line, a block whose speed would be written as 0 mph gives no MOVING fact either; at 5 mph it does;
//   5. a wind that is no storm's is as it was: under 1 mph it is "Calm".
// What this does not hold: what the Storm page draws, a Live visit and what a browser does.
import { describe, expect, it } from 'vitest';
import { parseAlerts } from '../src/data/parse';
import { parsePlaces, parseStormsIndex } from '../src/data/places';
import { sortStorms, stormValuesWith } from '../src/data/storm';
import * as u from '../src/data/units';

const INSTANT = Date.parse('2026-06-19T01:42:00Z');
const line = (kt: string): string => `2026-06-19T01:38:00-00:00...storm...240DEG...${kt}KT...33.77,-84.30`;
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
/** What the storm shows, by name; `blockMph`: with a new block in STORMS that says east at that speed. */
const shown = (motion: string | null, blockMph: number | null = null): Record<string, string> => {
  const [warning] = sortStorms(parseAlerts({ type: 'FeatureCollection', features: [feature(motion)], updated: '2026-06-19T01:40:00+00:00' }), INSTANT);
  const storms = parseStormsIndex({ storms: [{ id: 'kffc-sv-0142', blockTime: '2026-06-19T01:36:00Z', echoTopKm: 15.24, ...(blockMph === null ? {} : { probSevere: { motion: { toDegrees: 90, mph: blockMph } } }) }] });
  const values = stormValuesWith(warning!, { places: PLACES, storms, instantMs: INSTANT });
  return Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value.text]));
};
const MOVING = ['storm.dir', 'storm.speed', 'storm.toward'];
const moving = (values: Record<string, string>) => MOVING.map((name) => values[name]);
const rest = (values: Record<string, string>) => Object.fromEntries(Object.entries(values).filter(([name]) => !MOVING.includes(name)));

describe('a storm speed is never written as 0 mph (8.6)', () => {
  const day = shown(line('22'));

  it('as sent on the day, and the slowest line that is written', () => {
    expect(moving(day)).toEqual(['NE', '25 mph', 'Toward Athens']);
    expect(day['storm.top']).toBe('50,000 ft');
    expect(moving(shown(line('3')))).toEqual(['NE', '5 mph', 'Toward Athens']);
    expect(rest(shown(line('3')))).toEqual(rest(day));
  });

  it('a line of 1 or 2 knots: no direction, no speed, no next town; the rest as it was', () => {
    for (const kt of ['1', '2', '01', '02']) {
      const got = shown(line(kt));
      expect(moving(got), kt).toEqual([undefined, undefined, undefined]);
      expect(got, kt).toEqual(rest(day));
    }
  });

  it('the block does not stand in for a line of 1 or 2 knots', () => {
    for (const kt of ['1', '2']) expect(shown(line(kt), 30), kt).toEqual(rest(day));
    // With no line at all the block's motion stands in, as before.
    expect(moving(shown(null, 30)).slice(0, 2)).toEqual(['E', '30 mph']);
  });

  it('with no line, a block whose speed would be written as 0 mph gives no MOVING fact', () => {
    for (const mph of [0, 0.4, 1, 2.4]) expect(shown(null, mph), `${mph}`).toEqual(shown(null));
    expect(moving(shown(null, 2.6)).slice(0, 2)).toEqual(['E', '5 mph']);
    expect(moving(shown(null, 5)).slice(0, 2)).toEqual(['E', '5 mph']);
  });

  it('a wind that is no storm is as it was: under 1 mph it is Calm', () => {
    expect([u.writeSpeed(0), u.writeSpeed(0.4), u.writeSpeed(1), u.writeSpeed(2)]).toEqual(['Calm', 'Calm', '1 mph', '2 mph']);
  });
});
