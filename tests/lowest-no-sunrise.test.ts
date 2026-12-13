// The lowest humidity where the sky finds no sunrise in the day ahead (src/data/values.ts, `until`).
// MEASURED on main 4b7d0fe1, Dec 13, 2026: a Live read of Utqiagvik in its polar night held no `hum.low_tonight`, so the
// Humidity page stood with two facts where three are drawn; and on the first recorded day Denver held none for 54 s
// after its sunrise (the next sunrise comes a minute later than 24 hours on), so the fact left the page and came back.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { liveSet, screenValues, setValues, type RawSet } from '../src/data/load';
import { nextSunrise } from '../src/data/astro';
import { HOURS_HELD, type PlaceValues } from '../src/data/values';
import { copy } from '../src/ui/copy';
import { labelWide } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenProps, Values } from '../src/ui/screens/contract';
import humidity from '../src/ui/screens/humidity';
import { RECORDED, diskSet } from './dataSet';

let raw: RawSet;
beforeAll(async () => {
  raw = await diskSet(RECORDED);
});
const NIGHT = Date.parse('2026-12-05T06:39:00Z');
const DENVER = { latDeg: 39.7392, lonDeg: -104.9903 };
type Hourly = { properties: { periods: { startTime: string; relativeHumidity: { value: number | null } | null }[] } };

/** The day's places read at another instant: the replies are left as they were. */
const placesAt = (ms: number): PlaceValues[] => setValues({ manifest: { ...(raw.manifest as object), instant: new Date(ms).toISOString() } as RawSet['manifest'], files: raw.files }, 'recorded').places;
const low = (place: PlaceValues): number | null => (place.values['hum.low_tonight'] ? Number(place.values['hum.low_tonight'].short) : null);
/** The lowest of the hours the place holds from its first, with the reading now. */
const lowestHeld = (place: PlaceValues): number => {
  const h0 = place.values['hour[1].label']!.raw as number;
  const hours = (raw.files[`hourly/${place.id}.json`] as Hourly).properties.periods.filter((p) => Date.parse(p.startTime) >= h0 && Date.parse(p.startTime) <= h0 + (HOURS_HELD - 1) * 3600000 && p.relativeHumidity?.value != null).map((p) => Math.round(p.relativeHumidity!.value as number));
  return Math.min(...hours, Number(place.values['hum.value']!.short));
};

describe('the lowest humidity with no sunrise in the day ahead', () => {
  it('30 s after Denver\'s sunrise the sky finds no next sunrise, and the figure stands: the lowest of every hour held', () => {
    const rise = nextSunrise(NIGHT, DENVER)!;
    expect(nextSunrise(rise + 30000, DENVER)).toBeNull();
    // BEFORE: undefined at Denver (4 of the day's 5 places held the figure).
    const denver = placesAt(rise + 30000).find((place) => place.id === 'denver-co')!;
    expect(denver.values['hum.low_tonight']?.text).toBe('74%');
    expect(low(denver)).toBe(lowestHeld(denver));
  });
  it('ten minutes later the next sunrise is found again and the figure is the same: nothing steps on the page', () => {
    const rise = nextSunrise(NIGHT, DENVER)!;
    expect(nextSunrise(rise + 600000, DENVER)).not.toBeNull();
    expect(placesAt(rise + 600000).find((place) => place.id === 'denver-co')!.values['hum.low_tonight']?.text).toBe('74%');
  });
  it('every place of the day that holds a humidity holds the figure at each of the three instants', () => {
    const rise = nextSunrise(NIGHT, DENVER)!;
    for (const ms of [NIGHT, rise + 30000, rise + 600000]) {
      const places = placesAt(ms).filter((place) => place.values['hum.value']);
      expect(places.length).toBeGreaterThan(0);
      for (const place of places) expect(low(place), `${place.id} at ${new Date(ms).toISOString()}`).not.toBeNull();
    }
  });
  it('Utqiagvik on Dec 13, 2026, in its polar night: the sky finds no sunrise in the day ahead (the case SEEN on a Live read)', () => {
    expect(nextSunrise(Date.parse('2026-12-13T21:49:00Z'), { latDeg: 71.2906, lonDeg: -156.7886 })).toBeNull();
  });
  it('as recorded, in the night, the figure is as it was: the lowest hour to the next sunrise', () => {
    // The rule with a sunrise ahead is not touched: Denver, 11:39 PM, 87%.
    expect(placesAt(NIGHT).find((place) => place.id === 'denver-co')!.values['hum.low_tonight']?.text).toBe('87%');
  });
});

// THE WORD OVER THE FIGURE (the lead's D1358, Dec 13, 2026): where the place has neither a sunrise nor a sunset in the
// day ahead the fact reads LOWEST AHEAD; everywhere else it reads as before, the minute after a sunrise included.
describe('the label of the lowest humidity', () => {
  // Utqiagvik, Alaska, with the recorded replies of Seattle for its weather (as tests/polar-sun.test.ts): the sun is the sky's own at the place.
  const UTQIAGVIK = { id: 'utqiagvik-ak', name: 'Utqiagvik', state: 'AK', latitude: 71.2906, longitude: -156.7886 };
  const SEATTLE_POINT = 'https://api.weather.gov/points/47.6062,-122.3321';
  const never = () => undefined;
  /** The third fact of the Humidity page as drawn: its label, its number, its unit. */
  const thirdFact = (values: Values): string => {
    const props = { frame: frameLayout(1408, 792), address: { route: 'humidity', place: 'denver-co' }, nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' }, values, state: { name: null, words: [], slot: null, note: null, bare: false }, time: { motionBars: 0, worldMinutes: 0 }, reducedMotion: false } as unknown as ScreenProps;
    const part = humidity.parts(props).find((one) => one.name === 'fact:2');
    return part === undefined ? '' : renderToStaticMarkup(part.content as ReactElement).replace(/<[^>]+>/g, '\u0001').replace(/\u0001+/g, '|').replace(/^\||\|$/g, '');
  };

  it('Utqiagvik in its polar night: three facts, the third LOWEST AHEAD over the lowest hour held', async () => {
    const byAddress = new Map((raw.manifest as unknown as { files: { path: string; address: string }[] }).files.map((f) => [f.address, f.path]));
    const ask = async (address: string): Promise<unknown | null> => {
      const file = byAddress.get(address.includes('/points/') ? SEATTLE_POINT : address);
      return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
    };
    const values = screenValues(setValues(await liveSet([UTQIAGVIK], ask, async () => undefined), 'live', { instantMs: NIGHT, currentPlace: UTQIAGVIK.id }), UTQIAGVIK.id) as unknown as Values;
    expect(values.get('sun.next')?.raw).toBe('sunrise');
    expect(values.get('sun.next_time')).toBeUndefined();
    // BEFORE: no `hum.low_tonight` and no third fact.
    const low = values.get('hum.low_tonight');
    expect(low).toBeDefined();
    expect(thirdFact(values)).toBe(`LOWEST AHEAD|${low!.short}|%`);
  });

  it('Denver 30 s after its sunrise: the sunset is ahead, so the word is LOWEST TODAY as it was a minute before', () => {
    const rise = nextSunrise(NIGHT, DENVER)!;
    const at = (ms: number): Values => screenValues(setValues({ manifest: { ...(raw.manifest as object), instant: new Date(ms).toISOString() } as RawSet['manifest'], files: raw.files }, 'recorded'), 'denver-co') as unknown as Values;
    expect(thirdFact(at(rise - 60000))).toBe('LOWEST TODAY|74|%');
    expect(thirdFact(at(rise + 30000))).toBe('LOWEST TODAY|74|%');
    expect(thirdFact(at(NIGHT))).toBe('LOWEST TONIGHT|87|%');
  });

  it('the new word is no wider than the widest of the two it stands beside, so it fits where they fit', () => {
    expect(copy.factLabel.lowestAhead).toBe('LOWEST AHEAD');
    for (const layout of ['iphone', 'ipad', 'desktop'] as const) expect(labelWide(copy.factLabel.lowestAhead, layout)).toBeLessThanOrEqual(labelWide(copy.factLabel.lowestTonight, layout));
  });
});
