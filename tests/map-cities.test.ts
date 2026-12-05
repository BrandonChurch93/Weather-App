// Where a city stands on the Map's frame (kit/spec/MOTION.md 12.7, SP34; kit/spec/SCREENS.md, The Map, Chips, R23, R24): the points the
// interface draws its chips by are the staged camera's own, the same on the four layers, and they follow the view.
import { describe, expect, it } from 'vitest';
import { LAYERS, parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { mapCityPoints, mapPointOf, mapRestView, mapStagingOf, mapViewOf, type MapCityValues } from '../src/scenes/map/chips';
import { ANCHOR_POINTS_DEG, DENVER_DEG, REST_VIEW_WIDTH_DEG, SLAB_BOX_DEG, SLAB_THICK_M, VIEW_WIDTH_DEG } from '../src/scenes/map/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const RAD = Math.PI / 180;
/** CSS px: the kit's own test (MOTION 12.7), the dot of every city within this of the same spot on all four layers. */
const LAYERS_WITHIN_PX = 0.5;
/** CSS px: how near a point comes to the staged camera's own projection of the same spot, worked here by hand. */
const SAME_PX = 1e-6;
/** CSS px: MOTION 12.7 reads Denver's dot on iPhone at about 196, 438, by eye to 3 to 5 px; the stand-in stage has it on the camera's axis, 12 px higher. */
const DENVER_IPHONE = { x: 196, y: 438, withinX: 5, withinY: 13 };
/** A view half as wide spreads a city twice as far from the frame's middle, within this share (the perspective's own part). */
const HALF_VIEW_WITHIN = 0.05;
const ANCHORS = Object.keys(ANCHOR_POINTS_DEG);

function frameOf(layout: Layout, path: string, scale = 1): WorldFrame {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress(path, config),
    format: { layout, width: size.width * scale, height: size.height * scale, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: DENVER_DEG.lat, lonDeg: DENVER_DEG.lon, heightM: 1609, utcOffsetMinutes: -360 },
    config,
    values: null,
  });
}

/** Where a point of stage space lands on the frame: the camera of src/world/index.ts worked by hand. */
function seenAt(frame: WorldFrame, point: readonly [number, number, number]): { x: number; y: number } {
  const c = frame.camera;
  const [dx, dy, dz] = [point[0] - c.position[0], point[1] - c.position[1], point[2] - c.position[2]];
  const sin = Math.sin(c.pitchDeg * RAD);
  const cos = Math.cos(c.pitchDeg * RAD);
  const depth = -(dy * sin + dz * cos);
  return { x: c.axisX + (c.focalPx * dx) / depth, y: (c.horizonY ?? frame.format.height / 2) - (c.focalPx * (dy * cos - dz * sin)) / depth };
}

const formatOf = (layout: Layout, scale = 1) => ({ layout, width: config.sizes[layout].width * scale, height: config.sizes[layout].height * scale });
const pointsOf = (layout: Layout, path: string, values: MapCityValues | null = null, scale = 1) => mapCityPoints({ config, format: formatOf(layout, scale), address: parseAddress(path, config), values });

describe('the Map\'s city points', () => {
  it('the dot of every city sits within 0.5 px of the same spot on all four layers (MOTION 12.7), at rest and on a view', () => {
    expect(LAYERS.length).toBe(4);
    for (const layout of LAYOUTS) {
      for (const view of ['', 'view=36.00,-98.00,30.00']) {
        const first = pointsOf(layout, `/map?layer=${LAYERS[0]}${view ? `&${view}` : ''}`);
        expect(first.map((point) => point.id)).toEqual(ANCHORS);
        for (const layer of LAYERS) {
          const here = pointsOf(layout, `/map?layer=${layer}${view ? `&${view}` : ''}`);
          here.forEach((point, index) => {
            expect(Math.hypot(point.x - first[index].x, point.y - first[index].y), `${layout} ${layer} ${point.id}`).toBeLessThanOrEqual(LAYERS_WITHIN_PX);
          });
        }
      }
    }
  });

  it('a point is the staged camera\'s own: Denver on the camera\'s axis under its cloud, on every layer, at rest, on a view and on a frame of another size', () => {
    for (const layout of LAYOUTS) {
      for (const path of ['/map', '/map?layer=wind', '/map?view=41.00,-88.00,12.00', '/map?layer=temperature&view=30.00,-110.00,62.00']) {
        for (const scale of [1, 1.5]) {
          const frame = frameOf(layout, path, scale);
          const denver = pointsOf(layout, path, null, scale).find((point) => point.id === 'denver-co');
          const cloud = frame.objects.find((object) => object.id === 'map.cloud.denver');
          expect(denver && cloud).toBeTruthy();
          const seen = seenAt(frame, [cloud!.at.position[0], SLAB_THICK_M, cloud!.at.position[2]]);
          expect(Math.abs(denver!.x - seen.x), `${layout} ${path}`).toBeLessThan(SAME_PX);
          expect(Math.abs(denver!.y - seen.y), `${layout} ${path}`).toBeLessThan(SAME_PX);
        }
      }
      const rest = pointsOf(layout, '/map').find((point) => point.id === 'denver-co')!;
      expect(rest.x).toBeCloseTo(frameOf(layout, '/map').camera.axisX, 9);
      expect(rest.y).toBeCloseTo(config.sizes[layout].height / 2, 9);
    }
    const phone = pointsOf('iphone', '/map').find((point) => point.id === 'denver-co')!;
    expect(Math.abs(phone.x - DENVER_IPHONE.x)).toBeLessThanOrEqual(DENVER_IPHONE.withinX);
    expect(Math.abs(phone.y - DENVER_IPHONE.y)).toBeLessThanOrEqual(DENVER_IPHONE.withinY);
  });

  it('the opening view shows the anchors the pictures show: all eleven on Desktop and iPad, Denver and Phoenix but not New York on iPhone', () => {
    for (const layout of ['desktop', 'ipad'] as const) {
      const points = pointsOf(layout, '/map');
      expect(points.filter((point) => point.inFrame && point.onSlab).length).toBe(ANCHORS.length);
      const at = (id: string) => points.find((point) => point.id === id)!;
      expect(at('seattle-wa').x).toBeLessThan(at('denver-co').x);
      expect(at('new-york-ny').x).toBeGreaterThan(at('chicago-il').x);
      expect(at('miami-fl').y).toBeGreaterThan(at('atlanta-ga').y);
      expect(at('seattle-wa').y).toBeLessThan(at('san-francisco-ca').y);
    }
    const phone = pointsOf('iphone', '/map');
    const inFrame = (id: string) => phone.find((point) => point.id === id)!.inFrame;
    expect(inFrame('denver-co')).toBe(true);
    expect(inFrame('phoenix-az')).toBe(true);
    expect(inFrame('new-york-ny')).toBe(false);
    // Never clamped: a city off the frame keeps its true point.
    expect(phone.find((point) => point.id === 'new-york-ny')!.x).toBeGreaterThan(config.sizes.iphone.width);
  });

  it('a view puts its middle at the frame\'s middle, a narrower view spreads the cities in proportion, and the opening view names the rest camera', () => {
    for (const layout of LAYOUTS) {
      const format = formatOf(layout);
      const middle = mapPointOf({ config, format, address: { view: '36.00,-98.00,30.00' } }, 36, -98)!;
      expect(middle.x).toBeCloseTo(format.width / 2, 6);
      expect(middle.y).toBeCloseTo(format.height / 2, 6);
      const rest = mapRestView(config, format);
      expect(rest.widthDeg).toBe(REST_VIEW_WIDTH_DEG[layout]);
      const named = `${rest.latDeg},${rest.lonDeg},${rest.widthDeg}`;
      const byName = pointsOf(layout, `/map?view=${named}`);
      pointsOf(layout, '/map').forEach((point, index) => {
        expect(Math.hypot(point.x - byName[index].x, point.y - byName[index].y), `${layout} ${point.id}`).toBeLessThan(SAME_PX);
      });
      // Half the width, the same middle: a city about twice as far from the frame's middle (the lens is not flat, so about).
      const wide = mapPointOf({ config, format, address: { view: '36.00,-98.00,30.00' } }, 36, -90)!;
      const near = mapPointOf({ config, format, address: { view: '36.00,-98.00,15.00' } }, 36, -90)!;
      expect(Math.abs((near.x - format.width / 2) / (wide.x - format.width / 2) - 2)).toBeLessThan(HALF_VIEW_WITHIN);
    }
  });

  it('a view is held to R23: 3 to 62 degrees wide, its middle over the lower 48; a text of another form is the opening view', () => {
    const format = formatOf('desktop');
    expect(mapViewOf('39.00,-100.00,1.00', format, config).widthDeg).toBe(VIEW_WIDTH_DEG.least);
    expect(mapViewOf('39.00,-100.00,90.00', format, config).widthDeg).toBe(VIEW_WIDTH_DEG.most);
    expect(mapViewOf('64.00,-150.00,20.00', format, config)).toEqual({ latDeg: SLAB_BOX_DEG.north, lonDeg: SLAB_BOX_DEG.west, widthDeg: 20 });
    expect(mapViewOf('nowhere', format, config)).toEqual(mapRestView(config, format));
    expect(mapViewOf(null, format, config)).toEqual(mapRestView(config, format));
  });

  it('the cities come in the values\' order, a value of `lat` and `lon` wins over the table, and a city with no known point is left out', () => {
    const raw: Record<string, number> = { 'city[omaha-ne].lat': 41.26, 'city[omaha-ne].lon': -95.93, 'city[denver-co].lat': 40, 'city[denver-co].lon': -105 };
    const values: MapCityValues = { ids: () => ['miami-fl', 'omaha-ne', 'nowhere-xx', 'denver-co'], get: (name) => (name in raw ? { raw: raw[name] } : undefined) };
    const points = pointsOf('desktop', '/map', values);
    expect(points.map((point) => point.id)).toEqual(['miami-fl', 'omaha-ne', 'denver-co']);
    expect(points[2]).toMatchObject({ latDeg: 40, lonDeg: -105 });
    expect(points[1].x).toBeGreaterThan(points[2].x);
  });

  it('the interface\'s two small layouts use the narrow staging', () => {
    expect(mapStagingOf('short')).toBe('iphone');
    expect(mapStagingOf('glance')).toBe('iphone');
    expect(pointsOf('iphone', '/map')).toEqual(mapCityPoints({ config, format: { ...formatOf('iphone'), layout: 'short' }, address: parseAddress('/map', config), values: null }));
  });
});
