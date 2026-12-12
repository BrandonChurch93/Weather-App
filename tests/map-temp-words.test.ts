// The Temperature layer with no heat in view (a first form, DATA, Dec 12, 2026). SEEN on a Live page at 6:19 AM MT:
// the layer stood with chips and no words at all, where Rain, Wind and Cloud each said theirs. 3.11 rules a headline
// from 95 degrees only, so the layer was wordless on most days of the year. It now says where it is warmest and how
// cold it gets, and names only cities whose chip can stand.
import { describe, expect, it } from 'vitest';
import { HEAT_FROM_F, NEIGHBOUR_WITHIN_MILES, mapFieldNamed, mapFieldWords, type CityRead, type MapContext } from '../src/data/mapWords';

const QUIET: MapContext = { current: null, storm: null, underWarning: new Set() };
const city = (name: string, state: string, latitude: number, longitude: number, tempF: number | null, population = 500_000): CityRead =>
  ({ id: `${name.toLowerCase().replace(/ /g, '-')}-${state.toLowerCase()}`, name, state, latitude, longitude, population, tempF, wind: null, cloudPercent: null }) as unknown as CityRead;
const read = (cities: CityRead[]) => ({ cities, windRegion: null, cloudRegion: null });
const MIAMI = city('Miami', 'FL', 25.7617, -80.1918, 61);
const DENVER = city('Denver', 'CO', 39.7392, -104.9903, 27, 715_000);
const AURORA = city('Aurora', 'CO', 39.7294, -104.8319, 25, 386_000);
const CHICAGO = city('Chicago', 'IL', 41.8781, -87.6298, 30, 2_700_000);

describe('the Temperature layer with no headline city at 95 degrees', () => {
  it('says where it is warmest, then the warmest and the coldest city', () => {
    const words = mapFieldWords(read([DENVER, MIAMI, CHICAGO]), QUIET).temperature;
    expect(words?.['map.headline']?.text).toBe('Warmest in the Southeast.');
    expect(words?.['map.line']?.text).toBe('61° in Miami. 27° in Denver.');
    expect(words?.['map.line']?.spoken).toBe('61 degrees in Miami. 27 degrees in Denver.');
    expect(mapFieldNamed(read([DENVER, MIAMI, CHICAGO]), QUIET).temperature).toEqual(['miami-fl', 'denver-co']);
  });

  it('a city with a larger headline city within 35 miles is passed by: Aurora at 25° beside Denver at 27°', () => {
    expect(NEIGHBOUR_WITHIN_MILES).toBe(35);
    const words = mapFieldWords(read([DENVER, AURORA, MIAMI]), QUIET).temperature;
    expect(words?.['map.line']?.text).toBe('61° in Miami. 27° in Denver.');
    expect(mapFieldNamed(read([DENVER, AURORA, MIAMI]), QUIET).temperature).not.toContain('aurora-co');
  });

  it('one city, or every city at one figure: one sentence only', () => {
    expect(mapFieldWords(read([MIAMI]), QUIET).temperature?.['map.line']?.text).toBe('61° in Miami.');
    expect(mapFieldWords(read([MIAMI, { ...CHICAGO, tempF: 61 }]), QUIET).temperature?.['map.line']?.text).toBe('61° in Chicago.');
  });

  it('no city with a temperature: no words, as before', () => {
    expect(mapFieldWords(read([{ ...MIAMI, tempF: null }]), QUIET).temperature).toBeUndefined();
    expect(mapFieldWords(read([]), QUIET).temperature).toBeUndefined();
  });

  it('heat keeps its own words from 95 degrees', () => {
    expect(HEAT_FROM_F).toBe(95);
    const words = mapFieldWords(read([{ ...MIAMI, tempF: 96 }, DENVER]), QUIET).temperature;
    expect(words?.['map.headline']?.text).toBe('Heat in the Southeast.');
    expect(words?.['map.line']?.text).toBe('96° in Miami.');
  });

  it('under a view only the cities in it speak', () => {
    const west = { layout: 'desktop' as const, west: -125, south: 30, east: -95, north: 49 };
    const words = mapFieldWords(read([DENVER, MIAMI, city('Seattle', 'WA', 47.6062, -122.3321, 44)]), QUIET, west as never).temperature;
    expect(words?.['map.headline']?.text).toBe('Warmest in the Northwest.');
    expect(words?.['map.line']?.text).toBe('44° in Seattle. 27° in Denver.');
  });
});
