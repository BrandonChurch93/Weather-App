// The Map's layers with nothing to tell in view (first forms, DATA, Dec 12, 2026). Before, Rain with no rain in view,
// Wind with nothing at 20 mph and Cloud with no overcast each stood with no headline and no line, as Temperature did
// under 95 degrees. Each now says so in one sentence, and only where its field was read: no field, no words.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseFieldsMeta, type Picture } from '../src/data/fields';
import { NO_OVERCAST_IN_VIEW, NO_RAIN_IN_VIEW, NO_STRONG_WIND_IN_VIEW, MIXED_ON_PHONE, MIXED_SHARE_FROM, SCATTERED_MIXED_IN_VIEW, SCATTERED_SNOW_IN_VIEW, SNOW_AT_OR_UNDER_F, SNOW_SHARE_OVER, fallOf, mapFieldNamed, mapFieldWords, withRain, type CityRead, type MapContext, type MapRead } from '../src/data/mapWords';
import { REGION_CELLS_LEAST, coldShareOf, type CellsMet } from '../src/data/regions';

const QUIET: MapContext = { current: null, storm: null, underWarning: new Set() };
const city = (name: string, state: string, latitude: number, longitude: number, read: Partial<CityRead> = {}): CityRead =>
  ({ id: `${name.toLowerCase().replace(/ /g, '-')}-${state.toLowerCase()}`, name, state, latitude, longitude, population: 500_000, tempF: null, wind: null, cloud: null, ...read }) as CityRead;
const none: CellsMet = { latitude: [], longitude: [], region: [], frontRange: [] };
const cell = (latitude: number, longitude: number, region: string | null = null): CellsMet => ({ latitude: [latitude], longitude: [longitude], region: [region], frontRange: [false] });
const DENVER = city('Denver', 'CO', 39.7392, -104.9903, { wind: { mph: 12, fromDeg: 180 } as never, cloud: 0 });
const AURORA = city('Aurora', 'CO', 39.7294, -104.8319, { wind: { mph: 9, fromDeg: 180 } as never, cloud: 40, population: 386_000 });
const DALLAS = city('Dallas', 'TX', 32.7767, -96.797, { wind: { mph: 6, fromDeg: 90 } as never, cloud: 62 });
const read = (more: Partial<MapRead> = {}): MapRead => ({ cities: [DENVER, DALLAS], windRegion: null, cloudRegion: null, ...more });
const many = (count: number, latitude: number, longitude: number, region: string | null): CellsMet => ({ latitude: Array(count).fill(latitude), longitude: Array(count).fill(longitude), region: Array(count).fill(region), frontRange: Array(count).fill(false) });
const WEST = { west: -118, south: 26, east: -90, north: 46 };

describe('a layer with nothing to tell in view says so', () => {
  it('Rain: the picture was read and holds no cell in view', () => {
    const words = mapFieldWords(read({ rain: { cells: none, older: null, betweenMs: 0 } }), QUIET).rain;
    expect(NO_RAIN_IN_VIEW).toBe('Little or no rain in view.');
    expect(words?.['map.headline']?.text).toBe(NO_RAIN_IN_VIEW);
    expect(words?.['map.line']).toBeUndefined();
    // Rain in Florida, the view over the West: none in view.
    const far = read({ rain: { cells: cell(27.9, -82.4, 'the Southeast'), older: null, betweenMs: 0 } });
    expect(mapFieldWords(far, QUIET, { layout: 'desktop', ...WEST } as never).rain?.['map.headline']?.text).toBe(NO_RAIN_IN_VIEW);
    expect(mapFieldWords(far, QUIET).rain?.['map.headline']?.text).toBe(NO_RAIN_IN_VIEW);
  });

  it('fewer cells than a region needs: little; enough, in no one region: scattered; enough with no region read: no words', () => {
    const cells = (overcast: CellsMet, windy: CellsMet) => read({ rain: { cells: overcast, older: null, betweenMs: 0 }, cells: { windy, overcast, clear: null } });
    const few = mapFieldWords(cells(many(REGION_CELLS_LEAST - 1, 35, -100, 'Plains'), many(3, 35, -100, 'Plains')), QUIET);
    expect([few.rain?.['map.headline']?.text, few.wind?.['map.headline']?.text, few.cloud?.['map.headline']?.text]).toEqual(['Little or no rain in view.', 'Hardly any strong wind in view.', 'Hardly any overcast in view.']);
    // On iPhone the two leave out "in view" (TYPE's words): the headline keeps to two lines.
    const phone = mapFieldWords(cells(many(REGION_CELLS_LEAST - 1, 35, -100, 'Plains'), many(3, 35, -100, 'Plains')), QUIET, { layout: 'iphone', ...WEST } as never);
    expect([phone.wind?.['map.headline']?.text, phone.cloud?.['map.headline']?.text]).toEqual(['Hardly any strong wind.', 'Hardly any overcast.']);
    const half = Math.ceil(REGION_CELLS_LEAST / 2);
    const two = (a: CellsMet, b: CellsMet): CellsMet => ({ latitude: [...a.latitude, ...b.latitude], longitude: [...a.longitude, ...b.longitude], region: [...a.region, ...b.region], frontRange: [...a.frontRange, ...b.frontRange] });
    const spread = two(many(half, 35, -100, 'Plains'), many(half, 33, -84, 'Southeast'));
    const wide = mapFieldWords(cells(spread, spread), QUIET);
    expect([wide.rain?.['map.headline']?.text, wide.wind?.['map.headline']?.text, wide.cloud?.['map.headline']?.text]).toEqual(['Scattered rain in view.', 'Strong wind in places.', 'Overcast in places.']);
    const blind = mapFieldWords(cells(many(REGION_CELLS_LEAST, 35, -100, null), many(REGION_CELLS_LEAST, 35, -100, null)), QUIET);
    expect([blind.rain, blind.wind, blind.cloud]).toEqual([undefined, undefined, undefined]);
  });

  it('Rain: no picture read, no words; a storm in view keeps the layer for the storm', () => {
    expect(mapFieldWords(read(), QUIET).rain).toBeUndefined();
    expect(mapFieldWords(read({ rain: null }), QUIET).rain).toBeUndefined();
    const storm: MapContext = { ...QUIET, storm: { city: 'Dallas', gustMph: 60 } };
    expect(mapFieldWords(read({ rain: { cells: none, older: null, betweenMs: 0 } }), storm).rain).toBeUndefined();
  });

  it('Wind: no cell and no headline city in view at 20 mph; the line gives the windiest city', () => {
    const calm = read({ cells: { windy: none, overcast: null, clear: null } });
    const words = mapFieldWords(calm, QUIET).wind;
    expect(words?.['map.headline']?.text).toBe('No strong wind in view.');
    expect(NO_STRONG_WIND_IN_VIEW).toBe('No strong wind in view.');
    expect(words?.['map.line']?.text).toBe('12 mph in Denver.');
    expect(words?.['map.line']?.spoken).toBe('12 miles per hour in Denver.');
    expect(mapFieldNamed(calm, QUIET).wind).toEqual(['denver-co']);
  });

  it('Wind: no field read, no words, as before', () => {
    expect(mapFieldWords(read(), QUIET).wind).toBeUndefined();
    expect(mapFieldWords(read({ cells: { windy: null, overcast: null, clear: null } }), QUIET).wind).toBeUndefined();
  });

  it('Cloud: no cell in view at 88 percent; the line gives the most cloud a headline city has', () => {
    const fair = read({ cells: { windy: null, overcast: none, clear: null } });
    const words = mapFieldWords(fair, QUIET).cloud;
    expect(words?.['map.headline']?.text).toBe('No overcast in view.');
    expect(NO_OVERCAST_IN_VIEW).toBe('No overcast in view.');
    expect(words?.['map.line']?.text).toBe('62% in Dallas.');
    expect(words?.['map.line']?.spoken).toBe('62 percent in Dallas.');
    expect(mapFieldNamed(fair, QUIET).cloud).toEqual(['dallas-tx']);
    expect(mapFieldWords(read(), QUIET).cloud).toBeUndefined();
  });

  it('on iPhone the Cloud line passes by a city next to the place the Map is opened for (Aurora by Denver)', () => {
    const shown: MapContext = { ...QUIET, shown: { id: 'denver-co', latitude: DENVER.latitude, longitude: DENVER.longitude } };
    const sky = read({ cities: [DENVER, AURORA, DALLAS], cells: { windy: null, overcast: many(REGION_CELLS_LEAST, 38.5, -103.5, 'Plains'), clear: null } });
    const line = (context: MapContext) => mapFieldWords(sky, context, { layout: 'iphone', ...WEST } as never).cloud?.['map.line']?.text;
    expect(line(QUIET)).toBe('Overcast southeast of Aurora.');
    expect(line(shown)).toBe('Overcast southeast of Denver.');
  });
});

// LAB, Dec 15, 2026. Found on a Live page at 6:59 AM MT: "Rain over the Northwest." while 54 percent of the wet cells
// there stood at 32 degrees or less in the pipeline's own temperature picture (MEASURED), and the stations in its valleys
// read rain (Boise 41 degrees, Light Rain). The kit has the Rain form alone.
describe('the rain layer says Snow where the wet cells stand at freezing or below', () => {
  const meta = parseFieldsMeta(JSON.parse(readFileSync('data/showcase/day/fields/now/2026061902/meta.json', 'utf8')));
  const layer = meta.layers.temp!;
  const all = (): boolean => true;
  /** A temperature picture of one value everywhere but east of a column, where it holds another. */
  const picture = (westF: number, eastF = westF, fromColumn = layer.columns): Picture => {
    const data = new Uint8Array(layer.columns * layer.rows);
    for (let row = 0; row < layer.rows; row += 1) for (let column = 0; column < layer.columns; column += 1) data[row * layer.columns + column] = Math.round(((column < fromColumn ? westF : eastF) - layer.offset) / layer.step);
    return { width: layer.columns, height: layer.rows, channels: 1, data };
  };
  const two = (a: CellsMet, b: CellsMet): CellsMet => ({ latitude: [...a.latitude, ...b.latitude], longitude: [...a.longitude, ...b.longitude], region: [...a.region, ...b.region], frontRange: [...a.frontRange, ...b.frontRange] });
  const wet = (cells: CellsMet, temp: Picture | null): MapRead => withRain(read(temp ? { tempField: { meta, picture: temp } } : {}), { cells, older: null, betweenMs: 0 });
  const headline = (whole: MapRead, view: object | null = null): string | undefined => mapFieldWords(whole, QUIET, view as never).rain?.['map.headline']?.text;
  const IDAHO = many(REGION_CELLS_LEAST, 44.5, -114.5, 'Northwest');

  it('the terms: freezing; snow over three quarters, rain and snow from one quarter', () => {
    expect([SNOW_AT_OR_UNDER_F, SNOW_SHARE_OVER, MIXED_SHARE_FROM, SCATTERED_SNOW_IN_VIEW, SCATTERED_MIXED_IN_VIEW]).toEqual([32, 0.75, 0.25, 'Scattered snow in view.', 'Scattered rain and snow.']);
    expect([null, 0, 0.24, 0.25, 0.5, 0.75, 0.76, 1].map(fallOf)).toEqual([0, 0, 0, 1, 1, 1, 2, 2]);
  });

  it('cold cells: "Snow over the Northwest."; the same cells at 40 degrees, or with no temperature read: "Rain over the Northwest."', () => {
    expect(headline(wet(IDAHO, picture(20)))).toBe('Snow over the Northwest.');
    expect(headline(wet(IDAHO, picture(40)))).toBe('Rain over the Northwest.');
    expect(headline(wet(IDAHO, null))).toBe('Rain over the Northwest.');
    // The picture steps by 0.75 degrees: 31.5 is snow, the next step, 32.25, is not.
    expect(headline(wet(IDAHO, picture(31.5)))).toBe('Snow over the Northwest.');
    expect(headline(wet(IDAHO, picture(32.25)))).toBe('Rain over the Northwest.');
  });

  it('the share of the region\'s cells in view decides, and a cold region out of the count does not', () => {
    // The picture is cold east of its middle column only. The Northwest's cells warm, the fewer cells in the east cold: the headline names the Northwest, and it is rain there.
    const mixed = two(IDAHO, many(REGION_CELLS_LEAST - 1, 41, -85, 'Plains'));
    const column = Math.round(layer.columns / 2);
    const coldEast = wet(mixed, picture(45, 10, column));
    expect(coldShareOf(coldEast.rain!.cells, all, 'Northwest')).toBe(0);
    expect(coldShareOf(coldEast.rain!.cells, all, 'Plains')).toBe(1);
    expect(headline(coldEast)).toBe('Rain over the Northwest.');
    // Seen Dec 15, 2026: mountains cold, valleys wet and warm. Half cold: "Rain and snow over the Northwest."
    const west = (count: number): CellsMet => many(count, 44.5, -114.5, 'Northwest'), east = (count: number): CellsMet => many(count, 44.5, -85, 'Northwest');
    const share = (cold: number, warm: number): MapRead => wet(two(west(cold), east(warm)), picture(20, 45, column));
    expect(coldShareOf(share(200, 200).rain!.cells, all, 'Northwest')).toBe(0.5);
    expect(headline(share(200, 200))).toBe('Rain and snow over the Northwest.');
    // On iPhone the mix leaves the region out: with it the headline took three lines (SEEN Dec 15, 2026).
    expect([MIXED_ON_PHONE, headline(share(200, 200), { layout: 'iphone', west: -125, south: 24, east: -66, north: 50 })]).toEqual(['Rain and snow in view.', 'Rain and snow in view.']);
    expect(headline(share(301, 99), { layout: 'iphone', west: -125, south: 24, east: -66, north: 50 })).toBe('Snow over the Northwest.');
    // One quarter and three quarters are still the mix; under one quarter is rain, over three quarters is snow.
    expect([share(100, 300), share(300, 100), share(99, 301), share(301, 99)].map((whole) => headline(whole))).toEqual(['Rain and snow over the Northwest.', 'Rain and snow over the Northwest.', 'Rain over the Northwest.', 'Snow over the Northwest.']);
  });

  it('scattered over regions: snow when cold, rain and snow when half is, rain when not', () => {
    const half = Math.ceil(REGION_CELLS_LEAST / 2);
    const spread = two(many(half, 44.5, -114.5, 'Northwest'), many(half, 41, -85, 'Plains'));
    expect(headline(wet(spread, picture(20)))).toBe('Scattered snow in view.');
    expect(headline(wet(spread, picture(20, 50, Math.round(layer.columns / 2))))).toBe('Scattered rain and snow.');
    expect(headline(wet(spread, picture(50)))).toBe('Scattered rain in view.');
  });

  it('the made day, June, has no cold wet cell: its words cannot change', () => {
    const temp = { meta, picture: picture(64) };
    expect(coldShareOf(wet(IDAHO, temp.picture).rain!.cells, all, null)).toBe(0);
  });
});
