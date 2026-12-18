// ALASKA, HAWAII AND PUERTO RICO: WHAT THE APP HOLDS FOR A PLACE THERE (kit/spec/DATA.md 12.6: "point values, and no
// map in version 1"). Held here, with no call leaving the machine:
//   1. every place of the three in the place list lies in one of the far field's boxes (src/data/farPressure.ts), so
//      each can be given its hour pressure, and no place of another state does (a place of the lower 48 never asks);
//   2. each of the three has its own clock in the written zones;
//   3. Anchorage, Honolulu and San Juan are in the list, and each asks its POINT at four decimals;
//   4. each is given every value that comes by its point: the readings, the hours and the week (the recorded replies
//      of Seattle stand in for its weather; whether the weather service answers for the real place is not run here).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { isFarPlace } from '../src/data/farPressure';
import { liveSet, pointAddress, setValues, type RawSet } from '../src/data/load';
import { parsePlaces, placeAt, placeId } from '../src/data/places';
import { utcOffsetMinutes, zoneOfPlace } from '../src/data/zones';
import { RECORDED, diskSet } from './dataSet';

const ROOT = join(__dirname, '..');
const places = parsePlaces(JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')));
const all = Array.from({ length: places.count }, (_, i) => placeAt(places, i));
const FAR_STATES = ['AK', 'HI', 'PR'];
const CITIES = [
  { name: 'Anchorage', state: 'AK', zone: 'America/Anchorage', winterMinutes: -540 },
  { name: 'Honolulu', state: 'HI', zone: 'Pacific/Honolulu', winterMinutes: -600 },
  { name: 'San Juan', state: 'PR', zone: 'America/Puerto_Rico', winterMinutes: -240 },
];
const SEATTLE_POINT = 'https://api.weather.gov/points/47.6062,-122.3321';
const NOW = Date.parse('2026-12-05T06:39:00Z');
let byAddress: Map<string, string>;

beforeAll(async () => {
  const recorded: RawSet = await diskSet(RECORDED);
  byAddress = new Map((recorded.manifest as { files: { path: string; address: string }[] }).files.map((f) => [f.address, f.path]));
});

describe('places of Alaska, Hawaii and Puerto Rico', () => {
  it('are in the place list, and every one lies in a far box; no place of another state does', () => {
    const far = all.filter((p) => FAR_STATES.includes(p.state));
    // MEASURED Dec 18, 2026 on data/places/places.json: 355 of Alaska, 161 of Hawaii, 279 of Puerto Rico.
    expect(Object.fromEntries(FAR_STATES.map((state) => [state, far.filter((p) => p.state === state).length]))).toEqual({ AK: 355, HI: 161, PR: 279 });
    expect(far.filter((p) => !isFarPlace(p)).map((p) => `${p.name}, ${p.state}`)).toEqual([]);
    expect(all.filter((p) => !FAR_STATES.includes(p.state) && isFarPlace(p)).map((p) => `${p.name}, ${p.state}`)).toEqual([]);
  });

  it('each have a clock of their own', () => {
    for (const city of CITIES) {
      const id = placeId(city.name, city.state);
      expect(zoneOfPlace(id), id).toBe(city.zone);
      expect(utcOffsetMinutes(id, NOW), id).toBe(city.winterMinutes);
    }
    // No place of the three is left without a zone.
    expect(all.filter((p) => FAR_STATES.includes(p.state) && zoneOfPlace(placeId(p.name, p.state)) === null).length).toBe(0);
  });

  it('Anchorage, Honolulu and San Juan are given every value that comes by a point', async () => {
    for (const city of CITIES) {
      const found = all.find((p) => p.name === city.name && p.state === city.state);
      expect(found, city.name).toBeDefined();
      const place = { id: placeId(city.name, city.state), name: city.name, state: city.state, latitude: found!.latitude, longitude: found!.longitude };
      const asked: string[] = [];
      const ask = async (address: string): Promise<unknown | null> => {
        asked.push(address);
        const file = byAddress.get(address.includes('/points/') ? SEATTLE_POINT : address);
        return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
      };
      const set = setValues(await liveSet([place], ask, async () => undefined), 'live', { instantMs: NOW, currentPlace: place.id });
      const values = set.places.find((p) => p.id === place.id)!.values as Record<string, { text: string } | undefined>;
      // POINT is asked for the place's own position, at four decimals and no more.
      const points = asked.filter((address) => address.includes('/points/'));
      expect(points).toEqual([pointAddress(place.latitude, place.longitude)]);
      expect(points[0]).toMatch(/\/points\/-?\d+(\.\d{1,4})?,-?\d+(\.\d{1,4})?$/);
      for (const name of ['now.temp', 'now.condition', 'wind.speed', 'hum.value', 'pres.value', 'hour[1].temp', 'hour[3].temp', 'day[0].high']) expect(values[name]?.text, `${city.name} ${name}`).toBeTruthy();
    }
  });
});
