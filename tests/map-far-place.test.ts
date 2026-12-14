// A place outside the lower 48 has no chip on the Map (kit/spec/SCREENS.md, R23 and line 631: "the Map draws the lower
// 48 states only in version 1, so with such a place in view the Map opens on the lower 48 with no selected chip").
// SEEN on a Live page, Dec 13, 2026, 6:38 PM MT, /map?mode=live&place=anchorage-ak at 960x540: a chip that read
// "Anchorage", with no temperature, stood over the sea at the top left of the frame, beside the tabs.
import { describe, expect, it } from 'vitest';
import { screenValues, type SetValues } from '../src/data/load';
import { MAP_COUNTRY, inBox } from '../src/data/mapWords';

const AT: Record<string, { latitude: number; longitude: number; population: number }> = {
  'denver-co': { latitude: 39.7392, longitude: -104.9903, population: 715522 },
  'atlanta-ga': { latitude: 33.749, longitude: -84.388, population: 498715 },
  'anchorage-ak': { latitude: 61.2181, longitude: -149.9003, population: 291247 },
  'honolulu-hi': { latitude: 21.3069, longitude: -157.8583, population: 350964 },
  'san-juan-pr': { latitude: 18.4655, longitude: -66.1057, population: 342259 },
  'key-west-fl': { latitude: 24.5551, longitude: -81.78, population: 26444 },
  'eastport-me': { latitude: 44.9062, longitude: -66.99, population: 1288 },
  'angle-inlet-mn': { latitude: 49.3453, longitude: -95.0697, population: 54 },
  'neah-bay-wa': { latitude: 48.3681, longitude: -124.6249, population: 935 },
  'ketchikan-ak': { latitude: 55.3422, longitude: -131.6461, population: 8192 },
};
const set = {
  places: [],
  storms: [],
  mapWords: {},
  cityOrder: { underWarning: ['anchorage-ak'], named: { rain: ['honolulu-hi'] } },
  cities: Object.fromEntries(Object.keys(AT).map((id) => [id, {}])),
  cityPoints: AT,
} as unknown as SetValues;
const chips = (place: string, view: Parameters<typeof screenValues>[4] = null): readonly string[] => screenValues(set, place, undefined, 'rain', view).ids('city');

describe('the Map\'s chips and a place outside the lower 48 (R23)', () => {
  it.each(['anchorage-ak', 'honolulu-hi', 'san-juan-pr', 'ketchikan-ak'])('%s in view: no chip of its own, the country\'s chips as ever', (place) => {
    const listed = chips(place);
    expect(listed).not.toContain(place);
    expect(listed.slice(0, 2)).toEqual(['denver-co', 'atlanta-ga']);
  });
  it('a far city under a warning, or named by the headline, has no chip either', () => {
    expect(chips('denver-co')).toEqual(['denver-co', 'atlanta-ga']);
  });
  it.each(['key-west-fl', 'eastport-me', 'angle-inlet-mn', 'neah-bay-wa'])('%s, at an edge of the lower 48, keeps its chip, first', (place) => {
    expect(chips(place)[0]).toBe(place);
    expect(inBox(MAP_COUNTRY, AT[place]!.latitude, AT[place]!.longitude)).toBe(true);
  });
  it('a view with a box: the far place in view is not listed, a place of the country outside the box still is', () => {
    const view = { layout: 'desktop', west: -110, south: 30, east: -80, north: 45 } as Parameters<typeof screenValues>[4];
    expect(chips('anchorage-ak', view)).not.toContain('anchorage-ak');
    expect(chips('neah-bay-wa', view)[0]).toBe('neah-bay-wa');
  });
});
