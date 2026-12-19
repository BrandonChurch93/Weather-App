// A STORM'S MOTION LINE: A STORM AT 0 KNOTS IS NOT MOVING, AND A LINE OUTSIDE WHAT THE SERVICE SENDS IS NO LINE.
// STATED, the weather service's own rule for the line (NWSI 10-1701, the tracking line "TIME...MOT...LOC",
// https://www.weather.gov/media/directives/010_pdfs/pd01017001curr.pdf, read Dec 18, 2026 through a search result):
// a "three-digit direction the event is moving from, in degrees from 000 to 360"; a "speed of movement of the
// event, in knots from 0 to 99"; "If the speed is less than 0.5 knots, it will be rounded down to zero"; and its
// example of a "Nearly stationary cell, with a coded motion of zero knots": "254DEG_0KT". STATED, a warning as
// sent (Flagstaff, July 2, 2025, https://mesonet.agron.iastate.edu/wx/afos/p.php?pil=SVRFGZ&e=202507022059): "This
// storm was stationary." with the line "0DEG 0KT".
// READ Dec 18, 2026: the storm's direction was the line's number plus 180 whatever it was, so a storm sent as
// "0DEG...0KT" was written as going south at 0 mph, and the next town was sought to the south of it.
// Held here:
//   1. as sent on the showcase day: going NE at 25 mph, toward Athens, at the line's own pair;
//   2. at the ends of what is sent and written (0 and 360 degrees, 3 and 99 knots) the motion is written; 1 and 2
//      knots are held in tests/data-storm-speed-not-zero.test.ts;
//   3. a line of 0 knots: no direction, no speed and no next town, with any direction beside it, and the block's
//      motion does not stand in (the warning itself says the storm is not moving);
//   4. a direction over 360 or a speed over 99 knots: the line gives no motion; with a block the block's motion
//      stands in (3.9), with none the fact is absent; the storm's other values are as they were;
//   5. a pair that is no place on the globe is not the storm's position: the middle of the polygon is.
// What this does not hold: what the Storm page draws for a storm that is not moving, the block's own motion (it
// is the data repo's), a Live visit and what a browser does.
import { describe, expect, it } from 'vitest';
import { parseAlerts } from '../src/data/parse';
import { parsePlaces, parseStormsIndex } from '../src/data/places';
import { sortStorms, stormPosition, stormValuesWith } from '../src/data/storm';

const INSTANT = Date.parse('2026-06-19T01:42:00Z');
const DAY_LINE = '2026-06-19T01:38:00-00:00...storm...240DEG...22KT...33.77,-84.30';
const line = (deg: string, kt: string, pair = '33.77,-84.30'): string => `2026-06-19T01:38:00-00:00...storm...${deg}DEG...${kt}KT...${pair}`;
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
    parameters: { VTEC: ['/O.NEW.KFFC.SV.W.0142.260619T0138Z-260619T0300Z/'], maxWindGust: ['70 MPH'], maxHailSize: ['1.00'], ...(motion === null ? {} : { eventMotionDescription: [motion] }) },
  },
});
// Decatur under the storm; Athens to the east-northeast of it, Griffin to the south, each within the reach of 8.4.
const PLACES = parsePlaces({
  columns: {
    name: ['Decatur', 'Athens', 'Griffin'],
    state: ['GA', 'GA', 'GA'],
    latitude: [33.77, 33.96, 33.25],
    longitude: [-84.3, -83.38, -84.26],
    population: [24000, 127000, 23000],
  },
});
const warningOf = (motion: string | null) => sortStorms(parseAlerts({ type: 'FeatureCollection', features: [feature(motion)], updated: '2026-06-19T01:40:00+00:00' }), INSTANT)[0]!;
/** What the storm shows, by name; `block`: with a new block in STORMS that says east at 30 mph. */
const shown = (motion: string | null, block = false): Record<string, string> => {
  const storms = parseStormsIndex({ storms: block ? [{ id: 'kffc-sv-0142', blockTime: '2026-06-19T01:36:00Z', echoTopKm: 15.24, probSevere: { motion: { toDegrees: 90, mph: 30 } } }] : [] });
  const values = stormValuesWith(warningOf(motion), { places: PLACES, storms, instantMs: INSTANT });
  return Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value.text]));
};
const moving = (values: Record<string, string>) => [values['storm.dir'], values['storm.speed'], values['storm.toward']];
const rest = (values: Record<string, string>) => Object.fromEntries(Object.entries(values).filter(([name]) => !['storm.dir', 'storm.speed', 'storm.toward'].includes(name)));

describe('a storm motion line (3.9, 8.3)', () => {
  const day = shown(DAY_LINE);

  it('as sent on the day: going NE at 25 mph, toward Athens, at the line\'s own pair', () => {
    expect(moving(day)).toEqual(['NE', '25 mph', 'Toward Athens']);
    expect(stormPosition(warningOf(DAY_LINE))).toEqual({ latitude: 33.77, longitude: -84.3 });
  });

  it('at the ends of what is sent the motion is written', () => {
    expect(moving(shown(line('000', '5')))).toEqual(['S', '5 mph', 'Toward Griffin']);
    expect(moving(shown(line('360', '5')))).toEqual(['S', '5 mph', 'Toward Griffin']);
    expect(moving(shown(line('240', '99')))).toEqual(['NE', '115 mph', 'Toward Athens']);
    expect(moving(shown(line('240', '3')))).toEqual(['NE', '5 mph', 'Toward Athens']);
  });

  it('a line of 0 knots: the storm is not moving; no direction, no speed, no next town', () => {
    for (const deg of ['0', '000', '254', '180']) {
      const got = shown(line(deg, '0'));
      expect(moving(got), deg).toEqual([undefined, undefined, undefined]);
      expect(got, deg).toEqual(rest(day));
    }
  });

  it('and the block\'s motion does not stand in for a storm the warning says is not moving', () => {
    expect(moving(shown(line('0', '0'), true))).toEqual([undefined, undefined, undefined]);
    // With no line at all the block's motion stands in, as before.
    expect(moving(shown(null, true)).slice(0, 2)).toEqual(['E', '30 mph']);
  });

  it('a direction over 360 or a speed over 99 knots: the line gives no motion', () => {
    for (const [deg, kt] of [['361', '22'], ['999', '22'], ['9999', '22'], ['240', '100'], ['240', '999']] as const) {
      const got = shown(line(deg, kt));
      expect(moving(got), `${deg} ${kt}`).toEqual([undefined, undefined, undefined]);
      expect(got, `${deg} ${kt}`).toEqual(rest(day));
      expect(moving(shown(line(deg, kt), true)).slice(0, 2), `${deg} ${kt} with a block`).toEqual(['E', '30 mph']);
    }
  });

  it('a pair that is no place on the globe is not the position: the middle of the polygon is', () => {
    const middle = stormPosition(warningOf(null))!;
    expect(middle.latitude).toBeCloseTo(33.865, 3);
    expect(middle.longitude).toBeCloseTo(-84.18, 3);
    for (const pair of ['99.5,-84.30', '33.77,-284.30', '-91,-84.30', '33.77,181']) expect(stormPosition(warningOf(line('240', '22', pair))), pair).toEqual(middle);
    expect(stormPosition(warningOf(line('240', '22', '33.50,-84.10')))).toEqual({ latitude: 33.5, longitude: -84.1 });
  });
});
