// Storm and Warning values (kit/spec/DATA.md 3.9, 8.2, 8.3, 10.7) and the Places summary (3.11).
import { describe, expect, it } from 'vitest';
import { setValues, screenValues, type RawSet } from '../src/data/load';
import { withRain } from '../src/data/mapWords';
import { REGION_CELLS_LEAST, ROCKIES } from '../src/data/regions';
import { parseAlerts } from '../src/data/parse';
import { MAX_STORMS, namesInWords, parseMotion, placesSummary, sentenceCase, sortStorms, stormValues } from '../src/data/storm';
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

describe('warning clock on a held forecast', () => {
  const end = Date.parse('2026-06-19T03:00:00Z')
  const laterEnd = Date.parse('2026-06-19T03:30:00Z')
  const later = () =>
    feature(
      {
        id: 'kffc-sv-0143',
        ends: '2026-06-18T23:30:00-04:00',
        expires: '2026-06-18T23:30:00-04:00',
      },
      {
        VTEC: ['/O.NEW.KFFC.SV.W.0143.260619T0138Z-260619T0330Z/'],
        maxWindGust: ['60 MPH'],
      },
    )

  it('includes the final millisecond but not the end instant itself', () => {
    const issued = alerts([feature()])
    expect(sortStorms(issued, end - 1)).toHaveLength(1)
    expect(sortStorms(issued, end)).toHaveLength(0)
    expect(sortStorms(issued, INSTANT)).toHaveLength(1)
  })

  it('promotes only the surviving warning without changing the original answer', () => {
    const issued = alerts([feature(), later()])
    const before = sortStorms(issued, end - 1)
    expect(before).toHaveLength(2)
    const surviving = sortStorms(issued, end)
    expect(surviving).toHaveLength(1)
    expect(surviving).toEqual(sortStorms(alerts([later()]), end))
    expect(sortStorms(issued, laterEnd)).toHaveLength(0)
    expect(sortStorms(issued, end - 1)).toEqual(before)
  })
})

describe('held Atlanta snapshot', () => {
  const place = 'atlanta-ga'
  const first = 'kffc-sv-0142'
  const second = 'kffc-sv-0143'
  const expiry = Date.parse('2026-12-05T07:15:00Z')
  const finalExpiry = Date.parse('2026-12-05T07:30:00Z')
  const sent = '2026-12-05T01:30:00-05:00'
  const until = '2026-12-05T02:15:00-05:00'
  const laterUntil = '2026-12-05T02:30:00-05:00'

  async function held(mapRead?: ReturnType<typeof withRain>) {
    const raw = await diskSet(RECORDED)
    const features = [
      feature({ sent, ends: until, expires: until }),
      feature({ sent, ends: laterUntil, expires: laterUntil }, {
        maxWindGust: ['60 MPH'],
        VTEC: ['/O.NEW.KFFC.SV.W.0143.261205T0630Z-261205T0730Z/'],
      }),
    ]
    const set: RawSet = {
      ...raw,
      files: { ...raw.files, 'alerts.json': { type: 'FeatureCollection', features } },
    }
    return setValues(set, 'showcase', mapRead ? { mapRead } : {})
  }

  it('promotes the surviving storm by id and leaves the recorded forecast intact', async () => {
    const set = await held()
    const before = screenValues(set, place, first)
    const after = screenValues(set, place, second, 'rain', null, 0, expiry)
    const clear = screenValues(set, place, undefined, 'rain', null, 0, finalExpiry)
    expect(before.ids('storm')).toEqual([first, second])
    expect(after.ids('storm')).toEqual([second])
    expect(after.count('storm')).toBe(1)
    expect(after.get('storm.until')?.text).toBe('Until 2:30 AM EST')
    expect(clear.ids('storm')).toEqual([])
    expect(clear.count('storm')).toBe(0)
    expect(set.instantMs).toBe(Date.parse('2026-12-05T06:39:00Z'))
    expect(before.get('storm.until')?.text).toBe('Until 2:15 AM EST')
    expect(screenValues(set, place, first).ids('storm')).toEqual([first, second])
  })

  it('keeps the warning clock on nested place views and on a detached snapshot', async () => {
    const set = await held()
    const detached = { ...set }
    const nested = screenValues(set, 'new-york-ny', undefined, 'rain', null, 0, expiry).of(place)
    if (nested == null) throw new Error('Expected storm readings for the selected place')
    expect(nested.ids('storm')).toEqual([second])
    expect(screenValues(detached, place, second, 'rain', null, 0, expiry).ids('storm')).toEqual([second])
    expect(screenValues(detached, place, undefined, 'rain', null, 0, finalExpiry).ids('storm')).toEqual([])
    expect(screenValues(detached, place).ids('storm')).toEqual([first, second])
  })
  it('does not substitute the next warning in an expired or unknown storm detail', async () => {
    const set = await held()
    const at = Date.parse('2026-12-05T07:15:00Z')
    const detail = (id?: string) => screenValues(set, 'atlanta-ga', id, undefined, null, 0, at)
    expect(detail().get('storm.gust')?.text).toBe('60 mph')
    expect(detail('kffc-sv-0143').get('storm.gust')?.text).toBe('60 mph')
    for (const id of ['kffc-sv-0142', 'unlisted']) {
      const page = detail(id)
      expect(page.get('storm.gust')).toBeUndefined()
      expect(page.get('place.warning_storm')?.raw).toBe('kffc-sv-0143')
    }
  })

  it('restores the recorded Atlanta gust after expiry on the original and a spread snapshot', async () => {
    const set = await held()
    const baseline = screenValues(setValues(await diskSet(RECORDED), 'showcase'), 'atlanta-ga')
    const gust = 'city[atlanta-ga].gust' as never
    const firstEnd = Date.parse('2026-12-05T07:15:00Z')
    const lastEnd = Date.parse('2026-12-05T07:30:00Z')
    for (const input of [set, { ...set }]) {
      const at = (ms: number, step = 0) =>
        screenValues(input, 'atlanta-ga', undefined, undefined, null, step, ms)
      expect(at(firstEnd - 1).get(gust)?.short).toBe('70')
      expect(at(firstEnd).get(gust)?.short).toBe('60')
      expect(at(lastEnd).get(gust)).toEqual(baseline.get(gust))
      expect(at(firstEnd, 4).get(gust)).toEqual(at(lastEnd, 4).get(gust))
      expect(at(firstEnd - 1).get(gust)?.short).toBe('70')
    }
  })

  it('restores Atlanta’s observed fog on the final expiry, even through a spread copy', async () => {
    const day = await held()
    const end = Date.parse('2026-12-05T07:30:00Z')
    for (const set of [day, { ...day }]) {
      const condition = (ms: number) => screenValues(set, 'atlanta-ga', undefined, 'rain', null, 0, ms)
        .get('now.condition')?.text
      expect(condition(end - 1)).toBe('Thunderstorms')
      expect(condition(end)).toBe('Fog')
      expect(condition(day.instantMs)).toBe('Thunderstorms')
      expect(condition(end + 1)).toBe('Fog')
    }
  })

  it('distinguishes a missing ALERTS answer from a confirmed empty list in Places', async () => {
    const raw = await diskSet(RECORDED)
    const clear = setValues(raw, 'showcase')
    const files = { ...raw.files }
    delete files['alerts.json']
    const outage = setValues({ ...raw, files }, 'showcase')
    const line = (day: typeof clear) => screenValues(day, 'atlanta-ga').get('places.line')?.text
    expect(line(clear)).toBe('Rain ends in New York by 4 AM. Quiet elsewhere.')
    expect(line(outage)).toBe('Rain ends in New York by 4 AM.')
    expect(line(clear)).toBe('Rain ends in New York by 4 AM. Quiet elsewhere.')
  })

  it('does not carry an expired warning back through a cached copy of the same map view', async () => {
    const day = await held()
    const copy = { ...day }
    const wide = { layout: 'desktop', west: -125, south: 25, east: -66, north: 50 } as const
    const end = Date.parse('2026-12-05T07:30:00Z')
    const headline = (set: typeof day, ms: number) =>
      screenValues(set, 'atlanta-ga', undefined, 'rain', wide, 0, ms).get('map.headline')?.text
    const clear = setValues(await diskSet(RECORDED), 'showcase')
    const baseline = headline(clear, end)
    expect(baseline).not.toBe('Storms over Atlanta.')
    for (const set of [day, copy]) {
      expect(headline(set, day.instantMs)).toBe('Storms over Atlanta.')
      expect(headline(set, end - 1)).toBe('Storms over Atlanta.')
      expect(headline(set, end)).toBe(baseline)
      expect(headline(set, day.instantMs)).toBe('Storms over Atlanta.')
      expect(headline(set, end + 1)).toBe(baseline)
    }
  })
  it('isolates viewport, hour, explicit selection and warning time across interleaved reads', async () => {
    const snapshot = await held(withRain(null, {
      cells: {
        latitude: Array(REGION_CELLS_LEAST).fill(39.7392),
        longitude: Array(REGION_CELLS_LEAST).fill(-104.9903),
        region: Array(REGION_CELLS_LEAST).fill(ROCKIES),
        frontRange: Array(REGION_CELLS_LEAST).fill(true),
      },
      older: null,
      betweenMs: 600000,
    }))
    const copy = { ...snapshot }
    const wide = { layout: 'desktop', west: -125, south: 25, east: -66, north: 50 } as const
    const west = { layout: 'phone', west: -112, south: 32, east: -98, north: 45 } as const
    const original = () => JSON.stringify(snapshot, (_, value) =>
      value instanceof Map || value instanceof Set ? [...value] : value,
    )
    const inputs = original()
    const read = (screen: ReturnType<typeof screenValues>) => ({
      headline: screen.get('map.headline')?.text,
      selected: screen.get('storm.gust')?.text,
      gust: screen.get('city[atlanta-ga].gust' as never)?.text,
      condition: screen.get('city[atlanta-ga].condition' as never)?.text,
    })
    const active = screenValues(snapshot, place, first, 'rain', wide, 0, expiry - 1)
    const forecast = screenValues(snapshot, place, second, 'rain', wide, 4, expiry - 1)
    const before = read(active)
    const later = read(forecast)
    expect(before.headline).toBe('Storms over Atlanta.')
    expect(before.selected).toBe('70 mph')
    expect(later.gust).not.toBe(before.gust)
    for (const set of [copy, snapshot]) {
      const phone = screenValues(set, place, second, 'rain', west, 0, expiry)
      const expired = screenValues(set, place, first, 'rain', wide, 0, expiry)
      const promoted = screenValues(set, place, second, 'rain', wide, 0, expiry)
      const clear = screenValues(set, place, second, 'rain', wide, 0, finalExpiry)
      expect(read(phone).headline).toBe('Rain over the Front Range.')
      expect(read(promoted).selected).toBe('60 mph')
      expect(read(expired).selected).toBeUndefined()
      expect(read(clear).selected).toBeUndefined()
      expect(read(clear).headline).not.toBe(before.headline)
      expect(read(screenValues(set, place, first, 'rain', wide, 0, expiry - 1))).toEqual(before)
      expect(read(screenValues(set, place, second, 'rain', wide, 4, expiry - 1))).toEqual(later)
    }
    expect(read(active)).toEqual(before)
    expect(read(forecast)).toEqual(later)
    expect(original()).toBe(inputs)
  })
})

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
