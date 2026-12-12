// The Map's layers with nothing to tell in view (first forms, DATA, Dec 12, 2026). Before, Rain with no rain in view,
// Wind with nothing at 20 mph and Cloud with no overcast each stood with no headline and no line, as Temperature did
// under 95 degrees. Each now says so in one sentence, and only where its field was read: no field, no words.
import { describe, expect, it } from 'vitest';
import { NO_OVERCAST_IN_VIEW, NO_RAIN_IN_VIEW, NO_STRONG_WIND_IN_VIEW, mapFieldNamed, mapFieldWords, type CityRead, type MapContext, type MapRead } from '../src/data/mapWords';
import { REGION_CELLS_LEAST, type CellsMet } from '../src/data/regions';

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
