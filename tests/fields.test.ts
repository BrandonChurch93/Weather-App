// FIELDS: the `pres` layer read at a place (DATA 7.2, 3.5). The forecast
// family reaches this branch from the data keeper; until then a trial copy
// may be named by WEATHER_DATA_TRIAL.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { centreOfArea, cellValue, decodePng, gridPosition, parseFieldsIndex, parseFieldsMeta, pressureStepsOf, valueAt, windOf, windsAt } from '../src/data/fields';
import { ShapeError } from '../src/data/parse';
import { createSource } from '../src/data/source';
import { fromDisk } from './dataSet';

const ROOT = join(__dirname, '..');
const TRIAL = process.env.WEATHER_DATA_TRIAL ?? ROOT;
const FIELDS = 'data/showcase/day/fields';
const whole = existsSync(join(ROOT, FIELDS, 'forecast')) ? ROOT : TRIAL;
const NOW_META = join(ROOT, FIELDS, 'now/2026061902/meta.json');
const NOW_PRES = join(ROOT, FIELDS, 'now/2026061902/pres.png');
const json = (file: string): unknown => JSON.parse(readFileSync(file, 'utf8'));
const bytes = async (file: string): Promise<Uint8Array | null> => (existsSync(file) ? new Uint8Array(readFileSync(file)) : null);
const config = loadConfig();
const INSTANT = Date.parse(config.showcase.moment);
const DENVER = { id: 'denver-co', latitude: 39.7392, longitude: -104.9903 };

describe.skipIf(!existsSync(NOW_PRES))('FIELDS: a layer at a point', () => {
  it('the first point of the grid is grid position 0, 0, and the central line runs near the middle column', () => {
    const meta = parseFieldsMeta(json(NOW_META));
    const first = gridPosition(meta.grid, meta.grid.firstLatitude, meta.grid.firstLongitude);
    expect(first.x).toBeCloseTo(0, 6);
    expect(first.y).toBeCloseTo(0, 6);
    // The central line of the projection runs near the middle column of the 1799.
    const middle = gridPosition(meta.grid, 38.5, -97.5);
    expect(middle.x).toBeGreaterThan(895);
    expect(middle.x).toBeLessThan(903);
  });
  it('reads the picture: its size is the layer\'s, and the value at a cell\'s centre is that cell\'s value', async () => {
    const meta = parseFieldsMeta(json(NOW_META));
    const picture = await decodePng((await bytes(NOW_PRES))!);
    const layer = meta.layers.pres!;
    expect([picture.width, picture.height, picture.channels]).toEqual([layer.columns, layer.rows, 3]);
    const at = gridPosition(meta.grid, DENVER.latitude, DENVER.longitude);
    const column = Math.round((at.x - layer.centreOfFirstCell) / layer.stride);
    const row = Math.round((at.y - layer.centreOfFirstCell) / layer.stride);
    const cell = cellValue(layer, picture, column, row)!;
    expect(cell).toBeGreaterThan(950);
    expect(cell).toBeLessThan(1060);
    expect(Math.abs(valueAt(meta, 'pres', picture, DENVER.latitude, DENVER.longitude)! - cell)).toBeLessThan(2);
    expect(valueAt(meta, 'pres', picture, 10, -60)).toBeNull();
  });
  it('a file that is not a PNG, and an index with no families, are refused', async () => {
    await expect(decodePng(new Uint8Array([1, 2, 3]))).rejects.toThrow(ShapeError);
    expect(() => parseFieldsIndex({})).toThrow(ShapeError);
  });
});

describe.skipIf(!existsSync(join(whole, FIELDS, 'forecast')))('FIELDS: the hour pressure of the showcase day (DATA 10.5)', () => {
  const readJson = (file: string) => fromDisk(join(whole, FIELDS, file));
  const readBytes = (file: string) => bytes(join(whole, FIELDS, file));
  it('Denver: the change from step 0 at steps 1 to 7 is 0.00, +0.34, +0.68, +1.02, +1.35, +1.69, +2.03 hPa', async () => {
    const steps = (await pressureStepsOf([DENVER], INSTANT, readJson, readBytes))[DENVER.id]!;
    expect(steps).toHaveLength(8);
    const change = steps.map((s) => Math.round((s! - steps[0]!) * 100) / 100);
    expect(change).toEqual([0, 0, 0.34, 0.68, 1.02, 1.35, 1.69, 2.03]);
  });
  it('through the source: the eight columns, the next 6 hours and the sentence', async () => {
    const address = parseAddress('/pressure?mode=capture', config);
    const shipped = (file: string) => (file.includes('/fields/') ? fromDisk(join(whole, file)) : fromDisk(join(ROOT, file)));
    const source = createSource(config, address, { shipped, shippedBytes: (file) => bytes(join(whole, file)) });
    await source.load(address);
    const v = source.values(address, INSTANT);
    expect([0, 2, 3, 4, 5, 6, 7, 8].map((k) => v.get(`hour[${k}].pres`)?.text)).toEqual(['29.92', '29.92', '29.93', '29.94', '29.95', '29.96', '29.97', '29.98']);
    expect(v.get('pres.next6')?.text).toBe('+0.05 in');
    expect(v.get('pres.outlook')?.text).toBe('Rising slowly overnight.');
  });
});

// The wind at a storm's place (DATA 3.9). The figures were worked out apart from this code, from the bytes of the
// picture: at 33.862, -84.177 the four cells give east 16, north 9, gust 70 mph, in both families.
describe.skipIf(!existsSync(join(ROOT, FIELDS, 'now/2026061902/wind.png')))('FIELDS: the wind at the storm (3.9)', () => {
  const readJson = (file: string) => fromDisk(join(whole, FIELDS, file));
  const readBytes = (file: string) => bytes(join(whole, FIELDS, file));
  const RING: [number, number][] = [[-84.5, 33.66], [-84.44, 33.9], [-83.92, 34.06], [-83.86, 33.84], [-84.5, 33.66]];
  it('the centre of area of the warning, not the mean of its corners', () => {
    const centre = centreOfArea(RING)!;
    expect(centre.latitude).toBeCloseTo(33.862, 3);
    expect(centre.longitude).toBeCloseTo(-84.1768, 3);
    expect(centreOfArea([[0, 0], [4, 0], [4, 2], [0, 2]])).toEqual({ latitude: 1, longitude: 2 });
    expect(centreOfArea([])).toBeNull();
  });
  it('speed and the way the wind comes from, out of the east and north parts', () => {
    expect(windOf(16, 9, 70)).toEqual({ mph: 18, fromDeg: 241, gustMph: 70 });
    expect(windOf(0, -10, null)).toEqual({ mph: 10, fromDeg: 0, gustMph: null });
    expect(windOf(-10, 0, 12.4)).toEqual({ mph: 10, fromDeg: 90, gustMph: 12 });
    expect(windOf(0, 0, 0)).toEqual({ mph: 0, fromDeg: null, gustMph: 0 });
  });
  it('the now family first; the forecast step for the hour when now is too old or missing; neither: absent', async () => {
    const point = { id: 's', ...centreOfArea(RING)! };
    expect(await windsAt([point], INSTANT, readJson, readBytes)).toEqual({ s: { mph: 18, fromDeg: 241, gustMph: 70 } });
    const asked: string[] = [];
    const noNow = async (file: string) => {
      const raw = (await readJson(file)) as { families: Record<string, unknown> };
      if (file !== 'index.json') return raw;
      const { now: _now, ...families } = raw.families;
      return { ...raw, families };
    };
    const counted = (file: string) => (asked.push(file), readBytes(file));
    expect(await windsAt([point], INSTANT, noNow, counted)).toEqual({ s: { mph: 18, fromDeg: 241, gustMph: 70 } });
    expect(asked).toEqual(['forecast/2026061818/wind-f08.png']);
    // 31 hours on: the now family is over 2 hours off and the forecast run over 30 hours old (6.5).
    expect(await windsAt([point], INSTANT + 31 * 3600000, readJson, readBytes)).toEqual({});
    // Outside the grid, and with no field at all.
    expect(await windsAt([{ id: 'far', latitude: 64.8, longitude: -147.7 }], INSTANT, readJson, readBytes)).toEqual({});
    expect(await windsAt([point], INSTANT, async () => null, readBytes)).toEqual({});
  });
  it('through the source: storm.wind, storm.wind_deg and storm.wind_gust on the showcase day; absent with no pictures', async () => {
    const address = parseAddress('/storm?mode=capture', config);
    const shipped = (file: string) => (file.includes('/fields/') ? fromDisk(join(whole, file)) : fromDisk(join(ROOT, file)));
    const source = createSource(config, address, { shipped, shippedBytes: (file) => bytes(join(whole, file)) });
    await source.load(address);
    const v = source.values(address, INSTANT);
    expect([v.get('storm.wind')?.text, v.get('storm.wind')?.raw, v.get('storm.wind_deg')?.raw, v.get('storm.wind_gust')?.raw, v.get('storm.wind_gust')?.text]).toEqual(['18 mph', 18, 241, 70, '70 mph']);
    const bare = createSource(config, address, { shipped });
    await bare.load(address);
    const none = bare.values(address, INSTANT);
    expect(none.get('storm.event')?.text).toBe('SEVERE THUNDERSTORM WARNING');
    expect([none.get('storm.wind'), none.get('storm.wind_deg'), none.get('storm.wind_gust')]).toEqual([undefined, undefined, undefined]);
  });
});
