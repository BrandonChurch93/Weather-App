// "LOWEST TODAY" before the day's sunrise (src/data/values.ts, `LOWEST_TODAY_FROM_HOUR`).
// SEEN on a Live page, Dec 13, 2026, 4:58 AM in San Juan: "LOWEST TODAY 76%" over a chart that fell to 60% by noon.
// The kit's rule runs "from now until the next sunrise" (kit/spec/DATA.md, 3.7); from 4 AM the screen names the figure
// TODAY (kit/spec/SCREENS.md, R18), and before that day's sunrise the rule's hours were the last two of the night.
import { beforeAll, describe, expect, it } from 'vitest';
import { setValues, type RawSet } from '../src/data/load';
import { isDay, nextSunrise } from '../src/data/astro';
import { HOURS_HELD, LOWEST_TODAY_FROM_HOUR, type PlaceValues } from '../src/data/values';
import { RECORDED, diskSet } from './dataSet';

/** The first recorded day: 06:39 UTC, the night across the lower 48 (11:39 PM in Denver, 1:39 AM in New York). */
let raw: RawSet;
beforeAll(async () => {
  raw = await diskSet(RECORDED);
});
const INSTANT = Date.parse('2026-12-05T06:39:00Z');

type Point = { properties: { timeZone: string } };
type Hourly = { properties: { periods: { startTime: string; relativeHumidity: { value: number | null } | null }[] } };
/**
 * The day's places, each read as if its clock were the named zone's (the weather and the sun are left as they were).
 * A place of the place list keeps the list's zone whatever its forecast office says (tests/place-clock-by-list.test.ts),
 * so the places are read under ids the list does not hold (`denver-co-away`: the list places an id by its last letters, the state's), where the office's word is the clock;
 * the ids are put back before the places are handed on.
 */
const AWAY = '-away';
const placesIn = (zone: string | null): PlaceValues[] => {
  if (zone === null) return setValues({ manifest: raw.manifest, files: { ...raw.files } }, 'recorded').places;
  const manifest = JSON.parse(JSON.stringify(raw.manifest)) as { places: { id: string }[]; currentPlace?: string };
  const ids = manifest.places.map((place) => place.id);
  const files: Record<string, unknown> = {};
  for (const [name, file] of Object.entries(raw.files)) {
    const id = ids.find((one) => name.endsWith(`/${one}.json`));
    if (name.startsWith('points/')) {
      const point = JSON.parse(JSON.stringify(file)) as Point;
      point.properties.timeZone = zone;
      files[id ? name.replace(`/${id}.json`, `/${id}${AWAY}.json`) : name] = point;
    } else files[id ? name.replace(`/${id}.json`, `/${id}${AWAY}.json`) : name] = file;
  }
  for (const place of manifest.places) place.id = `${place.id}${AWAY}`;
  if (manifest.currentPlace) manifest.currentPlace = `${manifest.currentPlace}${AWAY}`;
  return setValues({ manifest, files }, 'recorded').places.map((place) => ({ ...place, id: place.id.slice(0, -AWAY.length) }));
};
const low = (place: PlaceValues): number | null => (place.values['hum.low_tonight'] ? Number(place.values['hum.low_tonight'].short) : null);
const byId = (places: PlaceValues[]): Map<string, PlaceValues> => new Map(places.map((place) => [place.id, place]));

describe('the lowest humidity before the day\'s sunrise', () => {
  it('the hour of the rule is 4 AM, the hour the screen starts to say TODAY', () => {
    expect(LOWEST_TODAY_FROM_HOUR).toBe(4);
  });
  it('at 7:39 AM by the clock with the sun still down, the figure takes in the day to come: the lowest hour to the sunrise after the next', () => {
    // 06:39 UTC is 7:39 AM in Paris; the zone is only a clock here, the sun stays each place's own.
    const recorded = byId(placesIn(null));
    const morning = placesIn('Europe/Paris');
    let lower = 0, seen = 0;
    for (const place of morning) {
      const figure = low(place);
      if (figure === null) continue;
      seen += 1;
      expect(place.values['hour[1].label']?.text, place.id).toBe('8 AM');
      const at = { latDeg: Number(place.values['place.lat']!.raw), lonDeg: Number(place.values['place.lon']!.raw) };
      expect(isDay(INSTANT, at), place.id).toBe(false);
      const first = nextSunrise(INSTANT, at)!;
      const second = nextSunrise(first + 12 * 3600000, at)!;
      expect(second - first, place.id).toBeGreaterThan(23 * 3600000);
      // Against the reply itself: no hour to the second sunrise is under the figure, and one of them, or the reading now, is it.
      // The hours the place holds (`HOURS_HELD` whole hours, the first of them 8 AM), and the reading now.
      const h0 = place.values['hour[1].label']!.raw as number;
      const last = Math.min(second, h0 + (HOURS_HELD - 1) * 3600000);
      const hours = (raw.files[`hourly/${place.id}.json`] as Hourly).properties.periods.filter((p) => Date.parse(p.startTime) >= h0 && Date.parse(p.startTime) <= last && p.relativeHumidity?.value != null).map((p) => Math.round(p.relativeHumidity!.value as number));
      // They reach past the first sunrise and through the day after it.
      expect(last - first, place.id).toBeGreaterThan(12 * 3600000);
      expect(hours.length, place.id).toBeGreaterThan(20);
      const all = [...hours, Number(place.values['hum.value']!.short)];
      expect(Math.min(...all), place.id).toBe(figure);
      // Against the night's figure, as recorded: never over it.
      const before = low(recorded.get(place.id)!);
      if (before !== null) {
        expect(figure, place.id).toBeLessThanOrEqual(before);
        if (figure < before) lower += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
    // The fault SEEN: the day's lowest is under the night's on some place of the day.
    expect(lower).toBeGreaterThan(0);
  });
  it('as recorded (the night, LOWEST TONIGHT) and at 3:39 PM by the clock the figure is the kit\'s: the lowest hour to the next sunrise', () => {
    for (const zone of [null, 'Asia/Tokyo']) {
      for (const place of placesIn(zone)) {
        const figure = low(place);
        if (figure === null) continue;
        const at = { latDeg: Number(place.values['place.lat']!.raw), lonDeg: Number(place.values['place.lon']!.raw) };
        const first = nextSunrise(INSTANT, at)!;
        const h0 = place.values['hour[1].label']!.raw as number;
        const hours = (raw.files[`hourly/${place.id}.json`] as Hourly).properties.periods.filter((p) => Date.parse(p.startTime) >= h0 && Date.parse(p.startTime) <= first && p.relativeHumidity?.value != null).map((p) => Math.round(p.relativeHumidity!.value as number));
        expect(Math.min(...hours, Number(place.values['hum.value']!.short)), `${place.id} ${zone}`).toBe(figure);
      }
    }
  });
});
