// THE RAIN LAYER BY THE HOUR, the data's half (kit/spec/MOTION.md 8.1 and 8.2; a first form, Dec 11, 2026): the rain's
// picture at a step of the time bar (src/data/fieldDoor.ts, `readRainAtStep`) and where a storm stands at the hour
// shown (src/data/storm.ts, `stormPlaceAt`, told through the values as `storm[<id>].lat` and `.lon` at the address's step).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { mapHours, openFieldDoor, readMapHourAtStep, readRainAtStep } from '../src/data/fieldDoor';
import { stepHourMs } from '../src/data/fields';
import { milesBetween } from '../src/data/places';
import { createSource } from '../src/data/source';
import { stormPlaceAt } from '../src/data/storm';
import { SHOWCASE, fromDisk } from './dataSet';

const ROOT = join(__dirname, '..');
const FIELDS = join(ROOT, 'data', 'showcase', 'day', 'fields');
const config = loadConfig();
const DAY_MS = Date.parse(config.showcase.moment);
const json = async (path: string): Promise<unknown> => (existsSync(join(FIELDS, path)) ? JSON.parse(readFileSync(join(FIELDS, path), 'utf8')) : null);
const bytes = async (path: string): Promise<Uint8Array | null> => (existsSync(join(FIELDS, path)) ? new Uint8Array(readFileSync(join(FIELDS, path))) : null);
const none = async (): Promise<null> => null;
const HOUR = 3600000;

describe('where a storm stands at an hour shown', () => {
  const atlanta = { latitude: 33.77, longitude: -84.3 };
  it('stands where it is at NOW, and where no motion is told', () => {
    expect(stormPlaceAt(atlanta, 60, 25, null, 0, 0)).toEqual(atlanta);
    expect(stormPlaceAt(atlanta, null, null, null, 0, 3 * HOUR)).toEqual(atlanta);
    expect(stormPlaceAt(atlanta, 60, 0, null, 0, 3 * HOUR)).toEqual(atlanta);
  });
  it('is carried along its own way at its own speed: 25 mph for 2 hours is 50 miles, to the north-east', () => {
    const at = stormPlaceAt(atlanta, 45, 25, null, 0, 2 * HOUR)!;
    expect(milesBetween(atlanta.latitude, atlanta.longitude, at.latitude, at.longitude)).toBeCloseTo(50, 0);
    expect(at.latitude).toBeGreaterThan(atlanta.latitude);
    expect(at.longitude).toBeGreaterThan(atlanta.longitude);
  });
  it('stands at the hour its warning ends and is nowhere after it', () => {
    expect(stormPlaceAt(atlanta, 45, 25, 2 * HOUR, 0, 2 * HOUR)).not.toBeNull();
    expect(stormPlaceAt(atlanta, 45, 25, 2 * HOUR, 0, 2 * HOUR + 1)).toBeNull();
  });
});

describe.skipIf(!existsSync(join(FIELDS, 'index.json')))('the rain by the hour on the showcase day', () => {
  afterEach(() => openFieldDoor(null));

  it('step 0 is the radar\'s own picture, a later step the forecast\'s rain of that hour, and the door is never tried on a made page', async () => {
    const asked: string[] = [];
    openFieldDoor({ json: async (path) => { asked.push(path); return null; }, bytes: async (path) => { asked.push(path); return null; } });
    const now = await readRainAtStep(DAY_MS, 0, json, bytes), one = await readRainAtStep(DAY_MS, 1, json, bytes), last = await readRainAtStep(DAY_MS, 24, json, bytes);
    expect(now?.from).toBe('radar');
    expect(one?.from).toBe('forecast');
    expect(one?.validMs).toBe(stepHourMs(DAY_MS, 1));
    expect(last?.validMs).toBe(stepHourMs(DAY_MS, 24));
    for (const read of [now, one, last]) {
      const layer = read!.meta.layers.rain!;
      expect(read!.picture.width).toBe(layer.columns);
      expect(read!.picture.height).toBe(layer.rows);
    }
    expect(asked).toEqual([]);
  });

  it('with no radar picture step 0 falls to the forecast\'s rain of the hour of NOW; with nothing it is null', async () => {
    const noRadar = async (path: string): Promise<unknown> => {
      const raw = (await json(path)) as { families?: Record<string, unknown> } | null;
      if (path !== 'index.json' || raw === null || !raw.families) return raw;
      const { rain: _rain, ...families } = raw.families;
      return { ...raw, families };
    };
    const now = await readRainAtStep(DAY_MS, 0, noRadar, bytes);
    expect(now?.from).toBe('forecast');
    expect(now?.validMs).toBe(stepHourMs(DAY_MS, 0));
    expect(await readRainAtStep(DAY_MS, 0, none, none)).toBeNull();
    expect(await readRainAtStep(DAY_MS, 3, none, none)).toBeNull();
  });

  it('a Live page reads the step through the open door when the shipped day has nothing for the hour', async () => {
    const FAR_MS = Date.parse('2026-12-11T22:00:00Z');
    const asked: string[] = [];
    // The door hands the showcase day's own files as if they were today's: every time of the index moved to the far day.
    const moved = async (path: string): Promise<unknown> => {
      asked.push(path);
      const raw = await json(path);
      if (path !== 'index.json' || raw === null) return raw;
      const shift = Math.round((FAR_MS - DAY_MS) / HOUR) * HOUR;
      return JSON.parse(JSON.stringify(raw), (key, value) => ((key === 'valid' || key === 'generated') && typeof value === 'string' ? new Date(Date.parse(value) + shift).toISOString() : key === 'run' ? undefined : value));
    };
    openFieldDoor({ json: moved, bytes });
    const one = await readRainAtStep(FAR_MS, 2, json, bytes);
    expect(one?.from).toBe('forecast');
    expect(one?.validMs).toBe(stepHourMs(FAR_MS, 2));
    expect(asked).toContain('index.json');
  });
});

describe.skipIf(!existsSync(join(SHOWCASE, 'manifest.json')))('the storm\'s place in the values at a step of the Map (MOTION 8.2)', () => {
  const SHOWN_AT = Date.parse('2026-06-19T01:42:00Z');
  const source = createSource(config, parseAddress('/map?mode=capture', config), {
    shipped: (file) => fromDisk(join(ROOT, file)),
    shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
  });
  beforeAll(async () => {
    await source.load(parseAddress('/map?mode=capture', config));
  });
  const placeAt = (step: number): { lat: unknown; lon: unknown; ids: readonly string[] } => {
    const values = source.values(parseAddress(`/map?mode=capture&layer=rain${step ? `&step=${step}` : ''}`, config), SHOWN_AT);
    const ids = values.ids('storm');
    return { lat: values.get(`storm[${ids[0]}].lat`)?.raw, lon: values.get(`storm[${ids[0]}].lon`)?.raw, ids };
  };

  it('Atlanta\'s storm stands at its place at NOW, about 33 miles north-east of it at step 1 (the hour its warning ends), and nowhere from step 2', () => {
    const now = placeAt(0), one = placeAt(1), two = placeAt(2), last = placeAt(24);
    expect(now.ids).toEqual(['kffc-sv-0142']);
    expect(now.lat).toBeCloseTo(33.77, 2);
    expect(now.lon).toBeCloseTo(-84.3, 2);
    // 22 knots is 25 mph; NOW is 9:42 PM EDT and step 1 is 11 PM EDT: 1.3 hours, 33 miles.
    const miles = milesBetween(now.lat as number, now.lon as number, one.lat as number, one.lon as number);
    if (process.env.SEAM_TABLE) console.log(`STORM step 1: ${(one.lat as number).toFixed(3)}, ${(one.lon as number).toFixed(3)}, ${miles.toFixed(1)} miles from NOW's place`);
    expect(miles).toBeGreaterThan(30);
    expect(miles).toBeLessThan(36);
    expect(one.lat as number).toBeGreaterThan(now.lat as number);
    expect(one.lon as number).toBeGreaterThan(now.lon as number);
    expect(two.lat).toBeUndefined();
    expect(two.lon).toBeUndefined();
    expect(last.lat).toBeUndefined();
    // The list of storms is not shortened: the screens read it for the storm's chip and its page.
    expect(two.ids).toEqual(now.ids);
  });

  // The land's ask of 5:17 PM MT: the hour in numbers, for the Map's stager.
  const DENVER = { latitude: 39.7392, longitude: -104.9903 };
  const valuesAt = (step: number) => source.values(parseAddress(`/map?mode=capture&layer=rain${step ? `&step=${step}` : ''}`, config), SHOWN_AT);
  it('the hour in numbers: each storm in force or not with its place, and over Denver the share of cloud and the rain in inches an hour', async () => {
    const now = await readMapHourAtStep(DAY_MS, 0, valuesAt(0), DENVER, json, bytes), two = await readMapHourAtStep(DAY_MS, 2, valuesAt(2), DENVER, json, bytes);
    if (process.env.SEAM_TABLE) for (const hour of [now, two]) console.log(`HOUR step ${hour.step}: storms ${JSON.stringify(hour.storms)}, Denver cloud ${hour.place?.cloudShare}, rain ${hour.place?.rainInHr} in/h, rain from ${hour.rain?.from}`);
    expect(now.shownMs).toBe(DAY_MS);
    expect(two.shownMs).toBe(stepHourMs(DAY_MS, 2));
    expect(now.storms).toHaveLength(1);
    expect(now.storms[0]!.inForce).toBe(true);
    expect(now.storms[0]!.lat).toBeCloseTo(33.77, 2);
    expect(two.storms).toEqual([{ id: 'kffc-sv-0142', inForce: false, lat: null, lon: null }]);
    for (const hour of [now, two]) {
      expect(hour.place!.cloudShare).toBeGreaterThanOrEqual(0);
      expect(hour.place!.cloudShare).toBeLessThanOrEqual(1);
      expect(hour.place!.rainInHr).toBeGreaterThanOrEqual(0);
      expect(hour.rain).not.toBeNull();
    }
    // The chip of Denver on the Cloud layer says 70% at NOW (the showcase day).
    expect(now.place!.cloudShare).toBeCloseTo(0.7, 1);
    expect((await readMapHourAtStep(DAY_MS, 1, valuesAt(1), null, json, bytes)).place).toBeNull();
  });
  it('for a drawer that cannot wait: null until the hour is read, then the hour, the storms from the values of each call', async () => {
    const hours = mapHours(json, bytes);
    expect(hours.at(DAY_MS, 1, valuesAt(1), DENVER)).toBeNull();
    await hours.settled();
    const one = hours.at(DAY_MS, 1, valuesAt(1), DENVER)!;
    expect(one.step).toBe(1);
    expect(one.storms[0]!.inForce).toBe(true);
    expect(hours.at(DAY_MS, 1, valuesAt(2), DENVER)!.storms[0]!.inForce).toBe(false);
  });

  // The stage's ask of 5:26 PM MT: the same two numbers through the values, so no stager awaits a read.
  it('the values tell the cloud share and the rain rate over the address\'s place at the address\'s step, on the Rain layer, once read', async () => {
    const at = (step: number) => parseAddress(`/map?mode=capture&layer=rain${step ? `&step=${step}` : ''}`, config);
    for (const step of [1, 6]) {
      await source.load(at(step));
      const values = source.values(at(step), SHOWN_AT), share = values.get('map.cloud_share')?.raw, rate = values.get('map.rain_rate')?.raw;
      const direct = (await readMapHourAtStep(DAY_MS, step, values, DENVER, json, bytes)).place!;
      if (process.env.SEAM_TABLE) console.log(`VALUES step ${step}: map.cloud_share ${share}, map.rain_rate ${rate}; the door over Denver: ${direct.cloudShare}, ${direct.rainInHr}`);
      expect(typeof share).toBe('number');
      expect(typeof rate).toBe('number');
      expect(share as number).toBeCloseTo(direct.cloudShare!, 1);
      expect(rate as number).toBeCloseTo(direct.rainInHr!, 2);
    }
    // At NOW no field is read: the place's own air answers (`air.cover` over 100, `air.rain`), on the Rain layer alone.
    await source.load(at(0));
    const now = source.values(at(0), SHOWN_AT);
    if (process.env.SEAM_TABLE) console.log(`VALUES step 0: map.cloud_share ${now.get('map.cloud_share')?.raw}, map.rain_rate ${now.get('map.rain_rate')?.raw}; air.cover ${now.get('air.cover')?.raw}, air.rain ${now.get('air.rain')?.raw}, kind ${now.get('now.kind')?.raw}`);
    expect(now.get('map.cloud_share')?.raw).toBe((now.get('air.cover')!.raw as number) / 100);
    expect(now.get('map.rain_rate')?.raw).toBe(now.get('air.rain')!.raw);
    expect(source.values(parseAddress('/map?mode=capture&layer=cloud', config), SHOWN_AT).get('map.cloud_share')).toBeUndefined();
    // Kept by set, place and step: told on another layer once read, and not at a step that was never loaded.
    expect(source.values(parseAddress('/map?mode=capture&layer=cloud&step=1', config), SHOWN_AT).get('map.cloud_share')?.raw).toBeTypeOf('number');
    expect(source.values(at(9), SHOWN_AT).get('map.cloud_share')).toBeUndefined();
  });
});
