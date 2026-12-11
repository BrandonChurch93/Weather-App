// The Map's opening view sits on the place in view (Dec 11, 2026; the lead's order of 3:03 PM MT: "the camera's seat follows the
// story's place on the three sizes"). Held here: on iPhone, whose opening view is narrower than the land, a place in view that is not
// Denver is seen at the frame's middle, at the opening view's own width; with Denver in view, and with no place known, the camera is
// the rest camera as it was; on Desktop and iPad, whose opening view holds the whole land, the seat goes part of the way (`SEAT_WIDE_SHARE`):
// the place comes inward and the land's far points stay on the frame; a written view wins over the seat; and the cities' points are projected by the same camera.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { mapCityPoints, mapPointOf, mapRestView, mapSeenBox, mapViewAsked } from '../src/scenes/map/chips';
import { ANCHOR_POINTS_DEG, DENVER_DEG, REST_VIEW_WIDTH_DEG, SEAT_WIDE_SHARE, SLAB_BOX_DEG } from '../src/scenes/map/settings';
import { FIRST_PLACE_AT, PLACE_AT_VALUES } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const MIAMI = ANCHOR_POINTS_DEG['miami-fl'];
/** CSS px: how near the frame's middle the place is seen (the view's text holds hundredths of a degree). */
const SEAT_PX = 1;
/** Degrees: how near each other the two halves of the frame's middle row are about the place (the row is read where the sight meets the slab). */
const SIDES_DEG = 1;
/** Degrees, latitude and longitude: the land's far points a seat on Desktop and iPad keeps on the frame (Cape Flattery, San Diego, Maine's north, Key Largo). */
const LAND_FAR_DEG: readonly (readonly [number, number])[] = [[48.4, -124.7], [32.5, -117.1], [47.3, -68.3], [25.1, -80.4]];
/** The least the row's degrees are of the opening view's own, on a seat south of Denver's (the land's map is a cone's: a degree of longitude widens southward). */
const ROW_LEAST_SHARE = 0.75;

const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null });
const valuesAt = (at: { lat: number; lon: number } | null): SceneValues => ({
  get: (name) => (at && name === PLACE_AT_VALUES.lat ? { raw: at.lat, text: String(at.lat) } : at && name === PLACE_AT_VALUES.lon ? { raw: at.lon, text: String(at.lon) } : undefined) as ReturnType<SceneValues['get']>,
  count: () => 0,
  ids: () => [],
});
function frameAt(path: string, layout: Layout, values: SceneValues | null): WorldFrame {
  const address = parseAddress(path, config);
  return stageFrame({ address, format: formatOf(layout), motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values, config });
}

describe('the Map\'s opening view sits on the place in view', () => {
  it('iPhone: Miami in view is seen at the frame\'s middle, at the opening view\'s width', () => {
    const format = formatOf('iphone'), address = parseAddress('/map', config);
    const view = mapViewAsked(address, valuesAt(MIAMI), format, config);
    expect(view).toBe(`${MIAMI.lat},${MIAMI.lon},${REST_VIEW_WIDTH_DEG.iphone}`);
    const seen = mapPointOf({ config, format, address: { view } }, MIAMI.lat, MIAMI.lon)!;
    expect(Math.abs(seen.x - format.width / 2)).toBeLessThan(SEAT_PX);
    expect(Math.abs(seen.y - format.height / 2)).toBeLessThan(SEAT_PX);
    const [west, , east] = mapSeenBox(config, format, view);
    expect(west).toBeLessThan(MIAMI.lon);
    // The east side of the frame's middle row looks past the slab's east edge there, and is held to it.
    expect(east).toBeLessThanOrEqual(SLAB_BOX_DEG.east);
    // The camera stands as near as at rest (the view's width is the opening one's), so the frame's middle row is as wide on the slab as Denver's; a degree
    // of longitude is wider on the land's own map at Miami's latitude than at Denver's, so the row holds fewer degrees, and Miami stands at its middle.
    expect(Math.abs(MIAMI.lon - west - (east - MIAMI.lon))).toBeLessThan(SIDES_DEG);
    expect(east - west).toBeLessThan(REST_VIEW_WIDTH_DEG.iphone);
    expect(east - west).toBeGreaterThan(REST_VIEW_WIDTH_DEG.iphone * ROW_LEAST_SHARE);
  });

  it('iPhone: the stage\'s camera is that view\'s, and differs from Denver\'s; the slab says the box seen', () => {
    const miami = frameAt('/map', 'iphone', valuesAt(MIAMI)), denver = frameAt('/map', 'iphone', valuesAt(DENVER_DEG)), none = frameAt('/map', 'iphone', null);
    expect(denver.camera).toEqual(none.camera);
    expect(miami.camera.position[0]).toBeGreaterThan(denver.camera.position[0]);
    expect(miami.camera.position[2]).toBeGreaterThan(denver.camera.position[2]);
    expect(miami.camera.position[1]).toBeCloseTo(denver.camera.position[1], 9);
    expect(miami.camera.focalPx).toBe(denver.camera.focalPx);
    const seen = miami.objects.find((object) => object.id === 'map.slab')!.values.seen as number[];
    expect(seen[0]).toBeLessThan(MIAMI.lon);
    expect(seen[2]).toBeGreaterThan(MIAMI.lon);
  });

  it('with no values the address\'s place is read on the anchors\' table; a place not on it, and Denver, is the rest camera', () => {
    const format = formatOf('iphone');
    expect(mapViewAsked({ view: null, place: 'miami-fl' }, null, format, config)).toBe(`${MIAMI.lat},${MIAMI.lon},${REST_VIEW_WIDTH_DEG.iphone}`);
    expect(mapViewAsked({ view: null, place: 'denver-co' }, null, format, config)).toBeNull();
    expect(mapViewAsked({ view: null, place: 'nowhere-zz' }, null, format, config)).toBeNull();
    expect(mapViewAsked({ view: null }, null, format, config)).toBeNull();
    expect(frameAt('/map?place=miami-fl', 'iphone', null).camera).not.toEqual(frameAt('/map', 'iphone', null).camera);
  });

  it('Desktop and iPad: the opening view holds the whole land; the seat goes part of the way, the place comes inward and the land\'s corners of the picture stay on the frame', () => {
    for (const layout of ['desktop', 'ipad'] as const) {
      const format = formatOf(layout), address = parseAddress('/map', config);
      const open = mapRestView(config, format), view = mapViewAsked(address, valuesAt(MIAMI), format, config)!;
      const [lat, lon, width] = view.split(',').map(Number);
      expect(width, layout).toBe(REST_VIEW_WIDTH_DEG[layout]);
      expect(lat, layout).toBeCloseTo(open.latDeg + (MIAMI.lat - DENVER_DEG.lat) * SEAT_WIDE_SHARE, 1);
      expect(lon, layout).toBeCloseTo(open.lonDeg + (MIAMI.lon - DENVER_DEG.lon) * SEAT_WIDE_SHARE, 1);
      const was = mapPointOf({ config, format, address }, MIAMI.lat, MIAMI.lon)!, now = mapPointOf({ config, format, address: { view } }, MIAMI.lat, MIAMI.lon)!;
      expect(was.inFrame && now.inFrame, layout).toBe(true);
      // Inward: nearer the frame's middle on both axes than under the rest camera.
      expect(Math.abs(now.x - format.width / 2), layout).toBeLessThan(Math.abs(was.x - format.width / 2));
      expect(Math.abs(now.y - format.height / 2), layout).toBeLessThan(Math.abs(was.y - format.height / 2));
      // The land's far points, for Miami and for New York (the place farthest east): Cape Flattery, San Diego, Maine's north, Key Largo.
      for (const place of [MIAMI, ANCHOR_POINTS_DEG['new-york-ny']]) {
        const seat = mapViewAsked(address, valuesAt(place), format, config);
        for (const [farLat, farLon] of LAND_FAR_DEG) expect(mapPointOf({ config, format, address: { view: seat } }, farLat, farLon)!.inFrame, `${layout} ${farLat},${farLon}`).toBe(true);
      }
      // The stage's camera is that view's, and Denver's own is the rest camera as it was.
      expect(frameAt('/map', layout, valuesAt(MIAMI)).camera, layout).not.toEqual(frameAt('/map', layout, null).camera);
      expect(frameAt('/map', layout, valuesAt(DENVER_DEG)).camera, layout).toEqual(frameAt('/map', layout, null).camera);
    }
  });

  it('a written view wins over the seat, on every layout', () => {
    for (const layout of LAYOUTS) {
      const format = formatOf(layout);
      expect(mapViewAsked({ view: '40,-100,20', place: 'miami-fl' }, valuesAt(MIAMI), format, config), layout).toBe('40,-100,20');
    }
  });

  it('the cities\' points are projected by the stage\'s own camera: Miami\'s dot at the frame\'s middle on iPhone', () => {
    const format = formatOf('iphone');
    const values = { ...valuesAt(MIAMI), ids: (of: string) => (of === 'city' ? ['miami-fl', 'denver-co'] : []) } as SceneValues;
    const points = mapCityPoints({ config, format, address: parseAddress('/map', config), values });
    const miami = points.find((point) => point.id === 'miami-fl')!;
    expect(Math.abs(miami.x - format.width / 2)).toBeLessThan(SEAT_PX);
    expect(Math.abs(miami.y - format.height / 2)).toBeLessThan(SEAT_PX);
    expect(points.find((point) => point.id === 'denver-co')!.inFrame).toBe(false);
  });
});
