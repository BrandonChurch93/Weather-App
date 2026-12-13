// The lowest humidity where the sky finds no sunrise in the day ahead (src/data/values.ts, `until`).
// MEASURED on main 4b7d0fe1, Dec 13, 2026: a Live read of Utqiagvik in its polar night held no `hum.low_tonight`, so the
// Humidity page stood with two facts where three are drawn; and on the first recorded day Denver held none for 54 s
// after its sunrise (the next sunrise comes a minute later than 24 hours on), so the fact left the page and came back.
import { beforeAll, describe, expect, it } from 'vitest';
import { setValues, type RawSet } from '../src/data/load';
import { nextSunrise } from '../src/data/astro';
import { HOURS_HELD, type PlaceValues } from '../src/data/values';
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
