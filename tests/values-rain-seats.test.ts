// The seats of the rain (fault 375; the lead's order of Dec 10, 2026, 3:15 AM MT): where it rains now, for the clouds of the Map's
// rain layer. One seat for each named region with 200 cells or more of rain in view: its region, the mean of its cells' centres and
// how many they are; the most cells first, then by name. A scene reads them as `count('rain')`, `ids('rain')` and
// `rain[<id>].lat`, `.lon`, `.cells`, `.region` (src/scenes/contract.ts, `SceneValues`).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { rainCellsOf } from '../src/data/mapWords';
import { FRONT_RANGE, REGION_CELLS_LEAST, parseStateLines, rainSeatsOf, regionOfCells, type CellsMet } from '../src/data/regions';
import { createSource } from '../src/data/source';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { SHOWCASE, fromDisk } from './dataSet';

const config = loadConfig();
const ROOT = join(__dirname, '..');
const everywhere = (): boolean => true;
const json = (path: string): unknown | null => (existsSync(join(ROOT, path)) ? JSON.parse(readFileSync(join(ROOT, path), 'utf8')) : null);
const bytesOf = (path: string): Uint8Array | null => (existsSync(join(ROOT, path)) ? new Uint8Array(readFileSync(join(ROOT, path))) : null);

/** Cells made by hand: `count` of them in a region, all at one point, `inFrontRange` of them marked as the Front Range's. */
const cellsOf = (...groups: readonly { region: string | null; count: number; latitude: number; longitude: number; inFrontRange?: number }[]): CellsMet => {
  const out: CellsMet = { latitude: [], longitude: [], region: [], frontRange: [] };
  for (const group of groups) {
    for (let i = 0; i < group.count; i += 1) {
      out.latitude.push(group.latitude);
      out.longitude.push(group.longitude);
      out.region.push(group.region);
      out.frontRange.push(i < (group.inFrontRange ?? 0));
    }
  }
  return out;
};

describe('the seats of the rain, on cells made by hand', () => {
  it('none with no cells, and none of a region under the least', () => {
    expect(rainSeatsOf(null, everywhere)).toEqual([]);
    expect(rainSeatsOf(undefined, everywhere)).toEqual([]);
    expect(rainSeatsOf(cellsOf(), everywhere)).toEqual([]);
    expect(rainSeatsOf(cellsOf({ region: 'Southeast', count: REGION_CELLS_LEAST - 1, latitude: 33, longitude: -82 }), everywhere)).toEqual([]);
    expect(rainSeatsOf(cellsOf({ region: 'Southeast', count: REGION_CELLS_LEAST, latitude: 33, longitude: -82 }), everywhere)).toEqual([{ id: 'southeast', region: 'Southeast', lat: 33, lon: -82, cells: REGION_CELLS_LEAST }]);
  });

  it('the most cells first, then by name; a cell over no region is in no seat', () => {
    const cells = cellsOf(
      { region: 'Plains', count: 300, latitude: 40, longitude: -98 },
      { region: null, count: 5000, latitude: 28, longitude: -75 },
      { region: 'Southeast', count: 900, latitude: 33, longitude: -82 },
      { region: 'Midwest', count: 300, latitude: 41, longitude: -93 },
      { region: 'Great Lakes', count: 300, latitude: 44, longitude: -88 },
      { region: 'Northeast', count: 199, latitude: 43, longitude: -73 },
    );
    const seats = rainSeatsOf(cells, everywhere);
    expect(seats.map((seat) => `${seat.id} ${seat.cells}`)).toEqual(['southeast 900', 'great-lakes 300', 'midwest 300', 'plains 300']);
    expect(seats[1]).toEqual({ id: 'great-lakes', region: 'Great Lakes', lat: 44, lon: -88, cells: 300 });
    expect(seats[0]!.region).toBe(regionOfCells(cells, everywhere));
  });

  it('a seat is where its cells in view lie: the mean of their centres, and only those the view holds are counted', () => {
    const cells = cellsOf({ region: 'South', count: 300, latitude: 32, longitude: -90 }, { region: 'South', count: 100, latitude: 36, longitude: -86 }, { region: 'Texas', count: 250, latitude: 31, longitude: -97 });
    expect(rainSeatsOf(cells, everywhere)).toEqual([
      { id: 'south', region: 'South', lat: 33, lon: -89, cells: 400 },
      { id: 'texas', region: 'Texas', lat: 31, lon: -97, cells: 250 },
    ]);
    // A view east of -95: Texas is out, and the South's seat is unmoved.
    expect(rainSeatsOf(cells, (_latitude, longitude) => longitude > -95).map((seat) => seat.id)).toEqual(['south']);
    // A view east of -88: the 100 cells left are under the least.
    expect(rainSeatsOf(cells, (_latitude, longitude) => longitude > -88)).toEqual([]);
  });

  it('Front Range in place of Rockies by the headline\'s own share, wherever the seat stands', () => {
    const lead = cellsOf({ region: 'Rockies', count: 500, latitude: 39.7, longitude: -105, inFrontRange: 300 });
    expect(rainSeatsOf(lead, everywhere)[0]).toMatchObject({ id: 'front-range', region: FRONT_RANGE.name, cells: 500 });
    expect(regionOfCells(lead, everywhere)).toBe(FRONT_RANGE.name);
    const under = cellsOf({ region: 'Rockies', count: 500, latitude: 39.7, longitude: -105, inFrontRange: 299 });
    expect(rainSeatsOf(under, everywhere)[0]).toMatchObject({ id: 'rockies', region: 'Rockies' });
    const second = cellsOf({ region: 'Plains', count: 900, latitude: 40, longitude: -98 }, { region: 'Rockies', count: 500, latitude: 39.7, longitude: -105, inFrontRange: 400 });
    expect(rainSeatsOf(second, everywhere).map((seat) => seat.id)).toEqual(['plains', 'front-range']);
  });
});

/** The view the stage hands the values for an address on a layout (`values.seen` on `map.slab`, tests/map-seen.test.ts). */
const seenOf = (text: string, layout: 'desktop' | 'ipad' | 'iphone', worldMs: number) => {
  const address = parseAddress(text, config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
  const frame = stageFrame({ address, format, motionBars: 0, worldMs, place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
  const [west, south, east, north] = frame.objects.find((object) => object.id === 'map.slab')!.values.seen as readonly number[];
  return { layout, west: west!, south: south!, east: east!, north: north! };
};
/** A seat as a scene reads it, by the value names alone. */
const seatsRead = (values: SceneValues): string[] =>
  values.ids('rain').map((id) => `${id} | ${values.get(`rain[${id}].region`)?.raw} | ${values.get(`rain[${id}].cells`)?.raw} | ${(values.get(`rain[${id}].lat`)?.raw as number).toFixed(2)} ${(values.get(`rain[${id}].lon`)?.raw as number).toFixed(2)}`);

describe.skipIf(!existsSync(join(SHOWCASE, 'manifest.json')))('the seats of the rain on the showcase day, through the source', () => {
  const shownAt = Date.parse(config.showcase.moment);
  const map = parseAddress('/map?mode=capture', config);
  const source = createSource(config, map, { shipped: (file) => fromDisk(join(ROOT, file)), shippedBytes: async (file) => bytesOf(file) });
  beforeAll(async () => {
    await source.load(map);
  });

  it('one seat, over Denver, on every layout: the Front Range, where the approved pictures hold the cloud', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const values: SceneValues = source.values(map, shownAt, seenOf('/map?mode=capture', layout, shownAt));
      expect(values.count('rain'), layout).toBe(1);
      expect(seatsRead(values), layout).toEqual(['front-range | Front Range | 670 | 39.73 -104.99']);
    }
  });

  it('a seat is the four parts and no more; a seat not there, and a part not named, are absent', () => {
    const values = source.values(map, shownAt, seenOf('/map?mode=capture', 'desktop', shownAt));
    expect(values.get('rain[front-range].cells')).toEqual({ text: '670', spoken: '670', raw: 670 });
    expect(values.get('rain[front-range].region')).toEqual({ text: 'Front Range', spoken: 'Front Range', raw: 'Front Range' });
    expect(values.get('rain[southeast].lat')).toBeUndefined();
    expect(values.get('rain[front-range].id')).toBeUndefined();
    expect(values.get('rain[front-range].constructor')).toBeUndefined();
  });

  it('with no view the seats are the whole country\'s, and off the rain layer before it was ever in view there is none', async () => {
    expect(seatsRead(source.values(map, shownAt))).toEqual(['front-range | Front Range | 670 | 39.73 -104.99']);
    const wind = parseAddress('/map?mode=capture&layer=wind', config);
    const other = createSource(config, wind, { shipped: (file) => fromDisk(join(ROOT, file)), shippedBytes: async (file) => bytesOf(file) });
    await other.load(wind);
    expect(other.values(wind, shownAt).count('rain')).toBe(0);
    expect(other.values(wind, shownAt).ids('rain')).toEqual([]);
  });

  it('the first seat is the region of the headline when the words are the rain\'s own (iPhone, no warning in view)', () => {
    const values = source.values(map, shownAt, seenOf('/map?mode=capture', 'iphone', shownAt));
    expect(values.get('map.headline')?.text).toBe('Rain over the Front Range.');
    expect(values.get(`rain[${values.ids('rain')[0]}].region`)?.raw).toBe(values.get('map.headline')?.raw);
  });
});

const DAY_TWO = '20261206T0001Z';
describe.skipIf(!existsSync(join(ROOT, 'data/recorded', DAY_TWO, 'fields/rain/meta.json')))('the seats of the rain on recorded day two', () => {
  const instant = Date.parse('2026-12-06T00:01:00Z');
  const sourceAt = async (text: string) => {
    const address = parseAddress(text, config);
    const source = createSource(config, address, { sameOrigin: async (path) => json(path), sameOriginBytes: async (path) => bytesOf(path) });
    await source.load(address);
    return { address, source };
  };

  // THE PROOF the lead asked for: /map?recorded=20261206T0001Z&view=36,-85,14, the seats as numbers.
  it('/map?recorded=20261206T0001Z&view=36,-85,14 on Desktop: two seats, the South then the Midwest', async () => {
    const text = `/map?recorded=${DAY_TWO}&view=36,-85,14`;
    const { address, source } = await sourceAt(text);
    const seen = seenOf(text, 'desktop', instant);
    expect([seen.west, seen.south, seen.east, seen.north].map((edge) => edge.toFixed(2))).toEqual(['-92.87', '31.44', '-77.29', '43.13']);
    const values = source.values(address, instant, seen);
    expect(seatsRead(values)).toEqual(['south | South | 1240 | 35.47 -90.24', 'midwest | Midwest | 626 | 37.93 -91.58']);
    expect(values.get('map.headline')?.text).toBe('Rain over the South.');
  });

  it('the same address on iPhone, and the whole country with no view', async () => {
    const text = `/map?recorded=${DAY_TWO}&view=36,-85,14`;
    const { address, source } = await sourceAt(text);
    expect(seatsRead(source.values(address, instant, seenOf(text, 'iphone', instant)))).toEqual(['south | South | 1193 | 34.96 -89.99', 'great-lakes | Great Lakes | 309 | 44.02 -87.45', 'midwest | Midwest | 305 | 38.00 -90.94']);
    const whole = await sourceAt(`/map?recorded=${DAY_TWO}`);
    expect(seatsRead(whole.source.values(whole.address, instant, seenOf(`/map?recorded=${DAY_TWO}`, 'desktop', instant)))).toEqual([
      'plains | Plains | 4948 | 41.31 -99.53',
      'south | South | 2177 | 34.28 -91.46',
      'rockies | Rockies | 1744 | 41.78 -105.36',
      'great-lakes | Great Lakes | 1218 | 46.64 -93.73',
      'southwest | Southwest | 1050 | 35.65 -106.16',
      'texas | Texas | 989 | 32.73 -98.11',
      'midwest | Midwest | 967 | 37.92 -92.35',
    ]);
  });

  it('on the day\'s own cells the first seat is the region `regionOfCells` names, under every box tried', async () => {
    const base = `data/recorded/${DAY_TWO}/fields/`;
    const rain = await rainCellsOf(async () => parseStateLines(json('pipeline/showcase/states.json')), instant, async (file) => json(base + file), async (file) => bytesOf(base + file));
    expect(rain).not.toBeNull();
    for (const [west, south, east, north] of [[-125, 24, -66, 50], [-92.87, 31.44, -77.29, 43.13], [-112, 35.8, -97.88, 45.86], [-100, 25, -90, 37], [-80, 40, -66, 48]] as const) {
      const holds = (latitude: number, longitude: number): boolean => latitude >= south && latitude <= north && longitude >= west && longitude <= east;
      expect(rainSeatsOf(rain!.cells, holds)[0]?.region ?? null, `${west} ${south} ${east} ${north}`).toBe(regionOfCells(rain!.cells, holds));
    }
  });
});
