// Storm and Warning values (kit/spec/DATA.md 3.9, 8.2, 8.3, 10.7) and the Places summary (3.11).
import { describe, expect, it } from 'vitest';
import { setValues, screenValues, type RawSet } from '../src/data/load';
import { parseAlerts } from '../src/data/parse';
import { MAX_STORMS, middleOfLine, namesInWords, parseMotion, placesSummary, sentenceCase, sortStorms, stormValues } from '../src/data/storm';
import * as u from '../src/data/units';
import { RECORDED, diskSet } from './dataSet';

const INSTANT = Date.parse('2026-06-19T01:42:00Z');
// One feature in the shape of 8.1, with the values of 10.7.
const feature = (over: Record<string, unknown> = {}, parameters: Record<string, unknown> = {}): unknown => ({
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
    description:
      'AT 938 PM EDT, A SEVERE THUNDERSTORM WAS LOCATED OVER DECATUR, MOVING\nNORTHEAST AT 25 MPH.\n\nHAZARD...70 MPH WIND GUSTS AND QUARTER SIZE HAIL.\n\nSOURCE...RADAR INDICATED.\n\nIMPACT...HAIL DAMAGE TO VEHICLES IS EXPECTED. EXPECT CONSIDERABLE TREE\nDAMAGE.\n\nLOCATIONS IMPACTED INCLUDE DECATUR, TUCKER AND LAWRENCEVILLE.',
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

describe('what a warning writes (3.9, 10.7)', () => {
  const [warning] = sortStorms(alerts([feature()]), INSTANT);
  const v = stormValues(warning!, ['Decatur', 'Tucker', 'Lawrenceville']);
  const text = (name: string) => v[name]?.text;
  it('the type, the end with its zone, and its short form on the hour', () => {
    expect(text('storm.event')).toBe('SEVERE THUNDERSTORM WARNING');
    expect(text('storm.until')).toBe('Until 11:00 PM EDT');
    expect(text('storm.untilTime')).toBe('11:00 PM EDT');
    expect(v['storm.untilTime']?.short).toBe('11 PM EDT');
    expect(v['storm.untilTime']?.raw).toBe(v['storm.until']?.raw);
    expect(v['storm.until']?.short).toBe('until 11 PM EDT');
  });
  it('32: moving NE at 25 mph, from 240 degrees at 22 knots', () => {
    expect(text('storm.dir')).toBe('NE');
    expect(v['storm.dir']?.spoken).toBe('northeast');
    expect(text('storm.speed')).toBe('25 mph');
  });
  it('31, 33: the gust and the hail with its name', () => {
    expect(text('storm.gust')).toBe('70 mph');
    expect(v['storm.gust']?.short).toBe('70');
    expect(text('storm.hail')).toBe('1.00 in');
    expect(text('storm.hail_name')).toBe(u.hailName(1));
  });
  it('35, 36: issued before the instant, ending after it', () => {
    expect(text('warning.issued')).toBe('9:38 PM EDT');
    expect(v['warning.issued']!.raw as number).toBeLessThanOrEqual(INSTANT);
    expect(v['storm.until']!.raw as number).toBeGreaterThan(INSTANT);
    expect(text('warning.office')).toBe('National Weather Service Peachtree City GA');
  });
  it('the words of the warning, in sentence case and not reworded', () => {
    expect(text('warning.text')).toBe('At 9:38 PM EDT, a severe thunderstorm was located over Decatur, moving northeast at 25 mph.');
    expect(text('warning.hazard')).toBe('70 mph wind gusts and quarter size hail.');
    expect(text('warning.source')).toBe('Radar indicated.');
    expect(text('warning.impact')).toBe('Hail damage to vehicles is expected. Expect considerable tree damage.');
    expect(text('warning.path')).toBe('Locations impacted include Decatur, Tucker and Lawrenceville.');
    expect(text('warning.action')).toBe('For your protection move to an interior room on the lowest floor of a building.');
    expect(sentenceCase('Already in sentence case at 938 PM EDT.')).toBe('Already in sentence case at 9:38 PM EDT.');
  });
  it('the names in a warning keep their capitals with no place list at hand (the built page read "decatur")', () => {
    const bare = stormValues(warning!);
    expect(bare['warning.text']?.text).toBe('At 9:38 PM EDT, a severe thunderstorm was located over Decatur, moving northeast at 25 mph.');
    expect(bare['warning.path']?.text).toBe('Locations impacted include Decatur, Tucker and Lawrenceville.');
    expect(namesInWords('* AT 938 PM EDT, SEVERE THUNDERSTORMS WERE LOCATED ALONG A LINE EXTENDING FROM 6 MILES NORTH OF STONE MOUNTAIN TO NEAR ST. MARYS,\nMOVING EAST AT 40 MPH.\n\n* LOCATIONS IMPACTED INCLUDE WINSTON-SALEM, COEUR D\'ALENE AND LILBURN.')).toEqual(['Winston-Salem', "Coeur D'alene", 'Lilburn', 'Stone Mountain', 'St. Marys']);
    // A text that is not in capitals gives none: it is kept as sent.
    expect(namesInWords('At 9:38 PM EDT, a storm was located over Decatur.')).toEqual([]);
    // The place list has the last word on a name's form.
    expect(sentenceCase("LOCATED OVER COEUR D'ALENE.", ["Coeur D'alene", "Coeur d'Alene"])).toBe("Located over Coeur d'Alene.");
  });
  it('the parsing rules of 8.3', () => {
    for (const sample of ['2026-12-04T22:58:00-00:00...storm...241DEG...18KT...32.39,-84.89', '2026-12-04T22:58:00-00:00...storm...244DEG...15KT...32.39,-84.89']) {
      const motion = parseMotion(sample)!;
      expect(u.pointOf(u.goingTo(motion.fromDeg))).toBe('NE');
      expect(motion).toMatchObject({ latitude: 32.39, longitude: -84.89 });
    }
    expect(u.writeStormSpeed(u.ktToMph(18))).toBe('20 mph');
    expect(u.parseHailText('Up to .75')).toBe(0.75);
    expect(parseMotion(null)).toBeNull();
    const bare = stormValues(sortStorms(alerts([feature({}, { maxHailSize: ['0.00'], maxWindGust: null, eventMotionDescription: null })]), INSTANT)[0]!);
    expect(bare['storm.hail']).toBeUndefined();
    expect(bare['storm.gust']).toBeUndefined();
    expect(bare['storm.dir']).toBeUndefined();
  });
  it('a line of storms stands at the middle of its line, not at its last point', () => {
    // SEEN Dec 14, 2026, 9:11 AM EST: "severe thunderstorms were located along a line from 8 miles west of Wildwood to over Pebble Creek".
    const line = parseMotion('2026-12-14T14:11:00-00:00...storm...260DEG...30KT...28.81,-82.17 28.48,-82.2 28.2,-82.36')!;
    expect([line.latitude, line.longitude]).toEqual([28.4888, -82.1992]);
    expect(line).toMatchObject({ fromDeg: 260, knots: 30 });
    // One pair is itself; four pairs on one parallel meet at the middle one's mark; a line of no length is its point.
    expect(middleOfLine([[32.39, -84.89]])).toEqual([32.39, -84.89]);
    expect(middleOfLine([[30, -90], [30, -91], [30, -92], [30, -93]])).toEqual([30, -91.5]);
    expect(middleOfLine([[30, -90], [30, -90]])).toEqual([30, -90]);
    expect(middleOfLine([])).toBeNull();
  });
});

describe('up to 8 storms, Tornado Warning first (8.2)', () => {
  it('a feed of 10 warnings, 2 of them Tornado Warnings, yields 8 storms with the 2 first', () => {
    const feed = Array.from({ length: 10 }, (_, i) => feature({ id: `w${i}`, event: i === 4 || i === 9 ? 'Tornado Warning' : 'Severe Thunderstorm Warning' }, { VTEC: [`/O.NEW.KFFC.${i === 4 || i === 9 ? 'TO' : 'SV'}.W.01${i}0.260619T0138Z-260619T0300Z/`], maxWindGust: [`${50 + i} MPH`] }));
    const storms = sortStorms(alerts(feed), INSTANT);
    expect(storms).toHaveLength(MAX_STORMS);
    expect(storms.slice(0, 2).map((w) => w.event)).toEqual(['Tornado Warning', 'Tornado Warning']);
    expect(storms.slice(2).every((w) => w.event === 'Severe Thunderstorm Warning')).toBe(true);
    expect(storms[2]!.maxWindGust).toBe('58 MPH');
  });
  it('a warning that has ended, or was cancelled, is not a storm', () => {
    expect(sortStorms(alerts([feature({ ends: '2026-06-18T21:40:00-04:00', expires: '2026-06-18T21:40:00-04:00' })]), INSTANT)).toHaveLength(0);
    expect(sortStorms(alerts([feature({ messageType: 'Cancel' })]), INSTANT)).toHaveLength(0);
    expect(sortStorms(null, INSTANT)).toHaveLength(0);
  });
});

describe('a warning over a saved place, through the whole path', () => {
  it('Atlanta takes the kind thunderstorm, the slot gives the storm, and Places leads with it', async () => {
    const raw = await diskSet(RECORDED);
    const at = '2026-12-05T06:39:00Z';
    const live = feature({ sent: '2026-12-05T01:30:00-05:00', ends: '2026-12-05T02:15:00-05:00', expires: '2026-12-05T02:15:00-05:00' });
    const set: RawSet = { manifest: raw.manifest, files: { ...raw.files, 'alerts.json': { type: 'FeatureCollection', features: [live] } } };
    const day = setValues(set, 'showcase');
    expect(day.instantMs).toBe(Date.parse(at));
    const atlanta = day.places.find((p) => p.id === 'atlanta-ga')!;
    expect(atlanta.kind).toBe('thunderstorm');
    expect(atlanta.warnings).toEqual(['kffc-sv-0142']);
    expect(day.places.find((p) => p.id === 'denver-co')!.warnings).toEqual([]);
    const slot = screenValues(day, 'atlanta-ga');
    expect(slot.count('storm')).toBe(1);
    expect(slot.ids('storm')).toEqual(['kffc-sv-0142']);
    expect(slot.get('storm.until')?.text).toBe('Until 2:15 AM EST');
    expect(slot.get('places.headline')?.text).toBe('Storms over Atlanta.');
  });
  it('with no warning the recorded day says where the rain ends, and nothing when the warnings did not answer', async () => {
    const raw = await diskSet(RECORDED);
    const day = setValues(raw, 'recorded');
    expect(day.storms).toEqual([]);
    expect(day.summary['places.headline']).toBeUndefined();
    // New York is the first saved place with a rain kind; Atlanta's kind at this instant is fog.
    expect(day.summary['places.line']?.text).toBe('Rain ends in New York by 4 AM. Quiet elsewhere.');
    expect(placesSummary(day.places, false)['places.line']?.text).toBe('Rain ends in New York by 4 AM.');
  });
});
