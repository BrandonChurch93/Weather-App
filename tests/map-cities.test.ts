// Where a city stands on the Map's frame (kit/spec/MOTION.md 12.7, SP34; kit/spec/SCREENS.md, The Map, Chips, R23, R24): the points the
// interface draws its chips by are the staged camera's own, the same on the four layers, and they follow the view.
import { beforeAll, describe, expect, it } from 'vitest';
import { LAYERS, parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { gridPlane, mapCityPoints, mapGround, mapGroundOfPlane, mapPointOf, mapRestView, mapStagingOf, mapViewOf, type MapCityValues } from '../src/scenes/map/chips';
import { ANCHOR_POINTS_DEG, DENVER_DEG, LAND_LAY, REST_VIEW_WIDTH_DEG, SLAB_BOX_DEG, VIEW_WIDTH_DEG } from '../src/scenes/map/settings';
import { screenValues, setValues } from '../src/data/load';
import { diskSet, SHOWCASE } from './dataSet';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const RAD = Math.PI / 180;
/** CSS px: the kit's own test (MOTION 12.7), the dot of every city within this of the same spot on all four layers. */
const LAYERS_WITHIN_PX = 0.5;
/** CSS px: how near a point comes to the staged camera's own projection of the same spot, worked here by hand. */
const SAME_PX = 1e-6;
/**
 * CSS px: the chips' dots on the three approved rain maps (Desktop 09, iPad 09, iPhone 09), MEASURED Dec 5, 2026 by machine: the centre
 * of each white disc (6 px, Denver's 10 px), about 0.5 px. Atlanta's dot is the storm's (lilac, on a leader) and is not the city's.
 * iPad 09 draws no chip for Los Angeles; iPhone 09 draws Denver, Albuquerque and El Paso.
 */
const DOTS_SEEN: Readonly<Record<Layout, Readonly<Record<string, readonly [number, number]>>>> = {
  desktop: { 'san-francisco-ca': [191, 396], 'los-angeles-ca': [231.5, 470], 'seattle-wa': [293.5, 256], 'phoenix-az': [354, 498], 'denver-co': [533, 404.5], 'dallas-tx': [688.5, 530], 'minneapolis-mn': [753.5, 328], 'chicago-il': [860.5, 371.5], 'new-york-ny': [1113.5, 364.5], 'miami-fl': [1114.5, 642] },
  ipad: { 'san-francisco-ca': [107.5, 429.5], 'seattle-wa': [205.5, 286.5], 'phoenix-az': [273, 532], 'denver-co': [449.5, 438], 'dallas-tx': [605, 564], 'minneapolis-mn': [670, 360.5], 'chicago-il': [777.5, 404.5], 'new-york-ny': [1031, 397.5], 'miami-fl': [1023.5, 673.5] },
  iphone: { 'denver-co': [197, 438.3], 'albuquerque-nm': [156, 505.7], 'el-paso-tx': [148.3, 561.3] },
};
/** The two cities of iPhone 09 that are not anchors, degrees: the values give no point yet, so the test brings its own. */
const OTHERS_DEG: Readonly<Record<string, readonly [number, number]>> = { 'albuquerque-nm': [35.08, -106.65], 'el-paso-tx': [31.76, -106.49] };
/** The shipped fields' grid (`scripts/fields`): every field of the showcase is on this one grid. */
const FIELDS_META = 'data/showcase/day/fields/rain/meta.json';
/** Cells of the fields' grid stepped east and north of its first point in the test of the grid's plane, and how near two spots of the slab count as one, metres. */
const CELLS_STEPPED = 500;
const SAME_M = 1e-12;
/** CSS px: the lead's bar (D149), every dot of the three pictures within this of its city's point. */
const DOT_WITHIN_PX = 6;
/**
 * CSS px: the storm's lilac dot by Atlanta on Desktop 09 and iPad 09, and how near the storm's point stands to each. The point is the
 * showcase day's own (`storm.lat`, `storm.lon`: 33.77, -84.30, read from the day here and never typed), no table's. The two pictures put
 * the dot 13 px apart on one land, so no one point is near both: MEASURED Dec 6, 2026, the day's point is 2.2 px from Desktop's and
 * 11.1 px from iPad's (over the lead's bar of 6 on iPad, and named). The table that stood between the two (6.6 and 6.6 px) is gone.
 */
const ATLANTA_STORM_DOT: Readonly<Record<'desktop' | 'ipad', readonly [number, number]>> = { desktop: [961.5, 502], ipad: [888, 536] };
const ATLANTA_WITHIN_PX: Readonly<Record<'desktop' | 'ipad', number>> = { desktop: 3, ipad: 12 };

/** The showcase day's values, for the storm's place. */
let day: MapCityValues;
beforeAll(async () => {
  day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as MapCityValues;
});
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

  it('a point is the staged camera\'s own projection of the city\'s spot on the slab, on every layer, at rest, on a view and on a frame of another size', () => {
    for (const layout of LAYOUTS) {
      for (const path of ['/map', '/map?layer=wind', '/map?view=41.00,-88.00,12.00', '/map?layer=temperature&view=30.00,-110.00,62.00']) {
        for (const scale of [1, 1.5]) {
          const frame = frameOf(layout, path, scale);
          for (const point of pointsOf(layout, path, null, scale)) {
            const seen = seenAt(frame, mapGround(config, layout, point.latDeg, point.lonDeg));
            expect(Math.hypot(point.x - seen.x, point.y - seen.y), `${layout} ${path} ${point.id}`).toBeLessThan(SAME_PX);
          }
        }
      }
    }
  });

  it('every dot of the three approved rain maps is within 6 px of its city\'s point (D149, D150); on the showcase day Atlanta\'s chip stands on its storm\'s point as the values tell it, and with no values no chip stands on a storm\'s', () => {
    const worst: string[] = [];
    for (const layout of LAYOUTS) {
      const format = formatOf(layout);
      let most = 0;
      let which = '';
      for (const [id, [x, y]] of Object.entries(DOTS_SEEN[layout])) {
        const at = ANCHOR_POINTS_DEG[id] ? [ANCHOR_POINTS_DEG[id].lat, ANCHOR_POINTS_DEG[id].lon] : OTHERS_DEG[id];
        const point = mapPointOf({ config, format, address: { view: null } }, at[0], at[1])!;
        const off = Math.hypot(point.x - x, point.y - y);
        expect(off, `${layout} ${id}: ${point.x.toFixed(1)}, ${point.y.toFixed(1)} against ${x}, ${y}`).toBeLessThanOrEqual(DOT_WITHIN_PX);
        if (off > most) [most, which] = [off, id];
      }
      worst.push(`${layout} ${which} ${most.toFixed(2)}`);
    }
    for (const layout of ['desktop', 'ipad'] as const) {
      const atlanta = pointsOf(layout, '/map', day).find((point) => point.id === 'atlanta-ga')!;
      expect(atlanta.storm).toBe(true);
      expect([atlanta.latDeg, atlanta.lonDeg]).toEqual([day.get('storm.lat')?.raw, day.get('storm.lon')?.raw]);
      const off = Math.hypot(atlanta.x - ATLANTA_STORM_DOT[layout][0], atlanta.y - ATLANTA_STORM_DOT[layout][1]);
      expect(off, layout).toBeLessThanOrEqual(ATLANTA_WITHIN_PX[layout]);
      worst.push(`${layout} atlanta's storm dot ${off.toFixed(1)}`);
    }
    expect(pointsOf('desktop', '/map', day).filter((point) => point.storm).map((point) => point.id)).toEqual(['atlanta-ga']);
    expect(pointsOf('desktop', '/map').some((point) => point.storm)).toBe(false);
    if (process.env.STAGE_OFFSETS) console.log(`map dots, worst: ${worst.join('; ')}`);
  });

  it('the land lies in the fields\' own projection (D287 N1): the standard parallel and the central meridian are the shipped fields\', and a cell\'s corner lies where its place on the earth does', () => {
    const { grid } = readJson<{ grid: { projection: string; standardParallel: number; referenceLatitude: number; centralLongitude: number; earthRadiusMetres: number; cellMetres: number; columns: number; rows: number; firstPoint: { latitude: number; longitude: number; corner: string } } }>(FIELDS_META);
    expect(grid.projection).toBe('lambert_conformal');
    expect(LAND_LAY.standardParallelDeg).toBe(grid.standardParallel);
    expect(grid.referenceLatitude).toBe(grid.standardParallel);
    expect(LAND_LAY.centralLongitudeDeg).toBe(grid.centralLongitude);
    // The grid's plane is flat: a step of cells east and north of the first point, laid plain, lands where the earth's point there lands.
    const first = gridPlane(grid.firstPoint.latitude, grid.firstPoint.longitude);
    // The grid stands about the point the plane is measured from: its south-west corner half the grid west and south of it, within a cell.
    expect(grid.firstPoint.corner).toBe('south-west');
    expect(Math.abs(first.east * grid.earthRadiusMetres + ((grid.columns - 1) / 2) * grid.cellMetres)).toBeLessThan(grid.cellMetres);
    expect(Math.abs(first.north * grid.earthRadiusMetres + ((grid.rows - 1) / 2) * grid.cellMetres)).toBeLessThan(grid.cellMetres);
    const step = (CELLS_STEPPED * grid.cellMetres) / grid.earthRadiusMetres;
    for (const layout of LAYOUTS) {
      const [x, , z] = mapGroundOfPlane(config, layout, first.east + step, first.north + step);
      const [x0, , z0] = mapGroundOfPlane(config, layout, first.east, first.north);
      const [x1, , z1] = mapGroundOfPlane(config, layout, first.east + step, first.north);
      const [x2, , z2] = mapGroundOfPlane(config, layout, first.east, first.north + step);
      // A cell is a parallelogram on the slab: the far corner is the sum of the two sides.
      expect(Math.hypot(x - (x1 + x2 - x0), z - (z1 + z2 - z0)), layout).toBeLessThan(SAME_M);
      const [dx, , dz] = mapGround(config, layout, DENVER_DEG.lat, DENVER_DEG.lon);
      const denver = gridPlane(DENVER_DEG.lat, DENVER_DEG.lon);
      const [px, , pz] = mapGroundOfPlane(config, layout, denver.east, denver.north);
      expect(Math.hypot(dx - px, dz - pz), layout).toBe(0);
      expect(dx, layout).toBeCloseTo(LAND_LAY.layouts[layout].denverX / LAND_LAY.layouts[layout].widthShare, 12);
      expect(dz, layout).toBeCloseTo(LAND_LAY.layouts[layout].denverZ / LAND_LAY.layouts[layout].widthShare, 12);
    }
  });

  it('the opening view shows the anchors the pictures show: all eleven on Desktop and iPad, Denver but neither coast on iPhone', () => {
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
    expect(inFrame('new-york-ny')).toBe(false);
    expect(inFrame('seattle-wa')).toBe(false);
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

  it('the storm in view told by the values (`storm.city`, `storm.lat`, `storm.lon`): that city\'s chip alone stands on the storm\'s point, and no table stands in', () => {
    const told: Record<string, unknown> = { 'storm.city': 'dallas-tx', 'storm.lat': 33.5, 'storm.lon': -96 };
    const values = (raw: Record<string, unknown>): MapCityValues => ({ ids: () => ['atlanta-ga', 'dallas-tx', 'denver-co'], get: (name) => (name in raw ? { raw: raw[name] } : undefined) });
    const points = pointsOf('desktop', '/map', values(told));
    expect(points.map((point) => [point.id, point.storm])).toEqual([['atlanta-ga', false], ['dallas-tx', true], ['denver-co', false]]);
    expect(points[1]).toMatchObject({ latDeg: 33.5, lonDeg: -96 });
    // Atlanta stands on its own point, the anchor's.
    expect(points[0]).toMatchObject({ latDeg: ANCHOR_POINTS_DEG['atlanta-ga'].lat, lonDeg: ANCHOR_POINTS_DEG['atlanta-ga'].lon });
    // A storm's city with no finite place: no chip stands on a storm's point.
    expect(pointsOf('desktop', '/map', values({ 'storm.city': 'dallas-tx' })).some((point) => point.storm)).toBe(false);
    // No storm's city in the values: every city on its own point, Atlanta among them.
    expect(pointsOf('desktop', '/map', values({})).some((point) => point.storm)).toBe(false);
  });

  it('a frame of the interface\'s two small layouts is staged as the frame is drawn: by the reference frame nearest in shape', () => {
    expect(mapStagingOf({ layout: 'short', width: 700, height: 380 }, config)).toBe('desktop');
    expect(mapStagingOf({ layout: 'glance', width: 300, height: 600 }, config)).toBe('iphone');
    expect(mapStagingOf({ layout: 'ipad', width: 300, height: 600 }, config)).toBe('ipad');
    const wide = { layout: 'short' as const, width: 700, height: 380 };
    // The keeper's restatement, Dec 12, 2026: a Short frame's land stands right of the text's column (tests/stage-short-layout.test.ts), so
    // its points are those of the staging's frame that says it is Short, and no longer those of the plain Desktop frame of that size.
    const ofShort = mapCityPoints({ config, format: wide, address: parseAddress('/map', config), values: null });
    expect(ofShort).toEqual(mapCityPoints({ config, format: { ...wide, layout: 'desktop', short: true }, address: parseAddress('/map', config), values: null }));
    const plain = mapCityPoints({ config, format: { ...wide, layout: 'desktop' }, address: parseAddress('/map', config), values: null });
    expect(ofShort.find((point) => point.id === 'denver-co')!.x).toBeGreaterThan(plain.find((point) => point.id === 'denver-co')!.x);
  });
});
