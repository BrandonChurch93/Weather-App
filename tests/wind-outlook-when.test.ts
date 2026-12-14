// The wind outlook says when (src/data/values.ts, `WIND_OVERNIGHT_FROM_HOUR`).
// SEEN on a Live page, Dec 12, 2026, 8:44 AM MT, Stanley, Idaho: "Rising to 6 mph overnight." over hours that ran
// to 4 PM. From 4 PM to 4 AM the seven hours are the night's and the sentence says "overnight" for a figure whose own
// hour is before 6 AM; at any other time, and for a later figure, it names the hour of the figure it gives.
import { beforeAll, describe, expect, it } from 'vitest';
import { join } from 'node:path';
import { setValues, type RawSet } from '../src/data/load';
import { WIND_NIGHT_ENDS_HOUR, WIND_OVERNIGHT_FROM_HOUR, WIND_OVERNIGHT_TO_HOUR, type PlaceValues } from '../src/data/values';
import { RECORDED, diskSet } from './dataSet';

/** The second recorded day: 00:01 UTC, late afternoon and evening across the lower 48, 2:01 PM in Honolulu. */
const DAY_TWO = join(RECORDED, '..', '20261206T0001Z');
let raw: RawSet;
beforeAll(async () => {
  raw = await diskSet(DAY_TWO);
});

type Point = { properties: { timeZone: string } };
/**
 * The day's places, each read as if its clock were the named zone's (the weather is left as it was sent).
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
const outlooks = (places: PlaceValues[]): { place: PlaceValues; text: string }[] => places.flatMap((place) => (place.values['wind.outlook'] ? [{ place, text: place.values['wind.outlook'].text }] : []));

describe('the wind outlook says when', () => {
  it('the hours of the rule are 4 PM and 4 AM', () => {
    expect([WIND_OVERNIGHT_FROM_HOUR, WIND_OVERNIGHT_TO_HOUR]).toEqual([16, 4]);
  });
  it('as recorded, from 4 PM on: every outlook says "overnight"', () => {
    const said = outlooks(placesIn(null));
    expect(said.length).toBeGreaterThan(0);
    for (const { text } of said) expect(text).toMatch(/^(Easing|Rising) to \d+ mph overnight\.$/);
  });
  it('the same weather at 2:01 PM: every outlook names the hour of its figure, an hour of the chart with that speed', () => {
    const said = outlooks(placesIn('Pacific/Honolulu'));
    expect(said.length).toBeGreaterThan(0);
    for (const { place, text } of said) {
      const match = /^(?:Easing|Rising) to (\d+) mph by (\d{1,2} (?:AM|PM))\.$/.exec(text);
      expect(match, `${place.id}: ${text}`).not.toBeNull();
      const columns = [2, 3, 4, 5, 6, 7, 8].map((k) => `${place.values[`hour[${k}].wind`]?.text} at ${place.values[`hour[${k}].label`]?.text}`);
      expect(columns, `${place.id}: ${text}`).toContain(`${match![1]} at ${match![2]}`);
    }
  });
  /** The local hour (0 to 23) of the chart column whose label and speed the sentence gives, or of the night's lowest or highest. */
  const hourOfFigure = (place: PlaceValues, mph: string, zone: string): number[] =>
    [2, 3, 4, 5, 6, 7, 8].filter((k) => place.values[`hour[${k}].wind`]?.text === mph).map((k) => Number(new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', hourCycle: 'h23' }).format(new Date(place.values[`hour[${k}].label`]!.raw as number))));
  it('before 4 AM it is still the night: "overnight" for a figure before 6 AM, the hour for a later one', () => {
    // 00:01 UTC is 1:01 AM in Paris and 3:01 AM in Moscow; the zone is only a clock here. SEEN on a Live page, Dec 13,
    // 2026, 3:50 AM in New York: "Rising to 8 mph overnight." for a figure of 11 AM.
    let named = 0;
    for (const zone of ['Europe/Paris', 'Europe/Moscow']) {
      const said = outlooks(placesIn(zone));
      expect(said.length).toBeGreaterThan(0);
      for (const { place, text } of said) {
        const night = /^(?:Easing|Rising) to (\d+) mph overnight\.$/.exec(text);
        const by = /^(?:Easing|Rising) to (\d+) mph by (\d{1,2} (?:AM|PM))\.$/.exec(text);
        expect(night ?? by, `${place.id}: ${text}`).not.toBeNull();
        if (night) expect(hourOfFigure(place, night[1]!, zone).some((h) => h < WIND_NIGHT_ENDS_HOUR), `${place.id}: ${text}`).toBe(true);
        if (by) {
          named += 1;
          expect(Number(/^\d+/.exec(by[2]!)![0]) % 12 + (by[2]!.endsWith('PM') ? 12 : 0), `${place.id}: ${text}`).toBeGreaterThanOrEqual(WIND_NIGHT_ENDS_HOUR);
          expect([2, 3, 4, 5, 6, 7, 8].map((k) => `${place.values[`hour[${k}].wind`]?.text} at ${place.values[`hour[${k}].label`]?.text}`), `${place.id}: ${text}`).toContain(`${by[1]} at ${by[2]}`);
        }
      }
    }
    // The case SEEN is among them: at 3:01 AM the seven hours run to 10 AM.
    expect(named).toBeGreaterThan(0);
  });
});
