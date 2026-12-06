// `values.seen` on `map.slab` (asked by the values' builder, Dec 5, 2026): the box of the earth a visitor reads on the slab's top
// face, degrees west, south, east, north, held to the slab's own box (`values.box`). The rule (fault 129; the lead's order of Dec 6,
// 2026, 1:32 PM MT): west and east are where the frame's middle row meets its two sides, south and north where its middle column meets
// its bottom and top, each cast onto the top face. Until then it was the box round the frame's whole edge, which on iPhone held land
// no visitor sees (38 degrees wide where the middle row shows 23.4).
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { mapPointOf, mapRestView } from '../src/scenes/map/chips';
import { REST_VIEW_WIDTH_DEG, SLAB_BOX_DEG } from '../src/scenes/map/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const DENVER = { lat: 39.74, lon: -104.99 };
/** Degrees of slack where a point is tried just inside or outside the seen box. */
const STEP_DEG = 0.5;
/** CSS px: how near the frame's middle row or middle column a point of the grid counts as on it, and the grid's step, degrees. */
const ON_LINE_PX = 4;
const GRID_DEG = 0.25;
/** The one layout whose opening view is narrower than the slab: its box at the opening view, degrees, MEASURED Dec 6, 2026. */
const IPHONE_SEEN = { west: -117.12, east: -93.71 };
/** How far the width a named view shows on the middle row may stand from the width named, as a share of it (MEASURED: 0.4% at 12 degrees, 0.5% at 6). */
const NAMED_WIDTH_SHARE = 0.02;
/** Degrees of longitude: a view's box is no wider than R23's widest view. */
const VIEW_MOST_DEG = 62;

const slabOf = (path: string, layout: Layout) => {
  const address = parseAddress(path, config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
  const frame = stageFrame({ address, format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
  const slab = frame.objects.find((object) => object.id === 'map.slab')!;
  return { address, format, seen: slab.values.seen as readonly number[], box: slab.values.box as readonly number[] };
};

describe('the seen box on the Map\'s slab', () => {
  it('is four degrees in the order west, south, east, north, inside the slab\'s own box, and the slab\'s box is unchanged', () => {
    for (const layout of LAYOUTS) for (const path of ['/map', '/map?layer=temperature', '/map?view=39.7,-105,10']) {
      const { seen, box } = slabOf(path, layout);
      expect(box, `${layout} ${path}`).toEqual([SLAB_BOX_DEG.west, SLAB_BOX_DEG.south, SLAB_BOX_DEG.east, SLAB_BOX_DEG.north]);
      expect(seen, `${layout} ${path}`).toHaveLength(4);
      const [west, south, east, north] = seen;
      expect(west).toBeLessThan(east);
      expect(south).toBeLessThan(north);
      expect(west).toBeGreaterThanOrEqual(SLAB_BOX_DEG.west);
      expect(east).toBeLessThanOrEqual(SLAB_BOX_DEG.east);
      expect(south).toBeGreaterThanOrEqual(SLAB_BOX_DEG.south);
      expect(north).toBeLessThanOrEqual(SLAB_BOX_DEG.north);
    }
  });

  it('holds Denver at the opening view, and every point of the earth seen on the frame\'s middle row and middle column', () => {
    for (const layout of LAYOUTS) for (const path of ['/map', '/map?view=39.7,-105,10', '/map?view=33,-84,6']) {
      const { address, format, seen } = slabOf(path, layout);
      const [west, south, east, north] = seen;
      if (path === '/map') {
        expect(DENVER.lon, layout).toBeGreaterThan(west);
        expect(DENVER.lon, layout).toBeLessThan(east);
        expect(DENVER.lat, layout).toBeGreaterThan(south);
        expect(DENVER.lat, layout).toBeLessThan(north);
      }
      let [onRow, onColumn] = [0, 0];
      for (let lat = SLAB_BOX_DEG.south; lat <= SLAB_BOX_DEG.north; lat += GRID_DEG) for (let lon = SLAB_BOX_DEG.west; lon <= SLAB_BOX_DEG.east; lon += GRID_DEG) {
        const point = mapPointOf({ address, format, config }, lat, lon);
        if (!point || !point.inFrame) continue;
        if (Math.abs(point.y - format.height / 2) <= ON_LINE_PX) {
          onRow += 1;
          expect(lon, `${layout} ${path} ${lat},${lon}`).toBeGreaterThanOrEqual(west - STEP_DEG);
          expect(lon, `${layout} ${path} ${lat},${lon}`).toBeLessThanOrEqual(east + STEP_DEG);
        }
        if (Math.abs(point.x - format.width / 2) <= ON_LINE_PX) {
          onColumn += 1;
          expect(lat, `${layout} ${path} ${lat},${lon}`).toBeGreaterThanOrEqual(south - STEP_DEG);
          expect(lat, `${layout} ${path} ${lat},${lon}`).toBeLessThanOrEqual(north + STEP_DEG);
        }
      }
      expect(onRow, `${layout} ${path}`).toBeGreaterThan(0);
      expect(onColumn, `${layout} ${path}`).toBeGreaterThan(0);
    }
  });

  it('is what a visitor reads and not the shadow of the frame\'s edge: a side that is not the slab\'s own lies on the frame\'s side, at its middle', () => {
    for (const layout of LAYOUTS) for (const path of ['/map', '/map?view=39.7,-105,10', '/map?view=33,-84,6', '/map?view=45,-110,20']) {
      const { address, format, seen } = slabOf(path, layout);
      const [west, south, east, north] = seen;
      // The latitude and the longitude at the frame's middle: found by halving, the row's by the point's height and the column's by its place across.
      // A point at or behind the camera's own plane lies under the frame's bottom.
      const at = (lat: number, lon: number) => mapPointOf({ address, format, config }, lat, lon) ?? { x: Number.NaN, y: Number.POSITIVE_INFINITY };
      const latOnRow = (lon: number): number => {
        let [low, high] = [-10, 80];
        for (let step = 0; step < 60; step++) { const middle = (low + high) / 2; if (at(middle, lon).y > format.height / 2) low = middle; else high = middle; }
        return (low + high) / 2;
      };
      const lonOnColumn = (lat: number): number => {
        let [low, high] = [-170, -20];
        for (let step = 0; step < 60; step++) { const middle = (low + high) / 2; if (at(lat, middle).x < format.width / 2) low = middle; else high = middle; }
        return (low + high) / 2;
      };
      if (west > SLAB_BOX_DEG.west) expect(at(latOnRow(west), west).x, `${layout} ${path} west`).toBeCloseTo(0, 3);
      if (east < SLAB_BOX_DEG.east) expect(at(latOnRow(east), east).x, `${layout} ${path} east`).toBeCloseTo(format.width, 3);
      if (south > SLAB_BOX_DEG.south) expect(at(south, lonOnColumn(south)).y, `${layout} ${path} south`).toBeCloseTo(format.height, 3);
      if (north < SLAB_BOX_DEG.north) expect(at(north, lonOnColumn(north)).y, `${layout} ${path} north`).toBeCloseTo(0, 3);
      expect(east - west).toBeLessThanOrEqual(VIEW_MOST_DEG);
    }
  });

  it('at the opening view Desktop and iPad read the whole slab, and iPhone the region round the place: 23.4 degrees wide, no city off the frame in it', () => {
    for (const layout of ['desktop', 'ipad'] as const) expect(slabOf('/map', layout).seen, layout).toEqual([SLAB_BOX_DEG.west, SLAB_BOX_DEG.south, SLAB_BOX_DEG.east, SLAB_BOX_DEG.north]);
    const { address, format, seen } = slabOf('/map', 'iphone');
    expect(seen[0]).toBeCloseTo(IPHONE_SEEN.west, 2);
    expect(seen[2]).toBeCloseTo(IPHONE_SEEN.east, 2);
    expect([seen[1], seen[3]]).toEqual([SLAB_BOX_DEG.south, SLAB_BOX_DEG.north]);
    // The opening view's named width is this width (`REST_VIEW_WIDTH_DEG.iphone`, in the hundredths an address holds), so a view an
    // address names by a width shows that width on the frame's middle row: at the opening view's own middle, to a fiftieth.
    expect(seen[2] - seen[0]).toBeCloseTo(REST_VIEW_WIDTH_DEG.iphone, 2);
    const rest = mapRestView(config, format);
    for (const widthDeg of [REST_VIEW_WIDTH_DEG.iphone, 12, 6]) {
      const named = slabOf(`/map?view=${rest.latDeg.toFixed(2)},${rest.lonDeg.toFixed(2)},${widthDeg}`, 'iphone').seen;
      expect((named[2] - named[0]) / widthDeg, String(widthDeg)).toBeGreaterThan(1 - NAMED_WIDTH_SHARE);
      expect((named[2] - named[0]) / widthDeg, String(widthDeg)).toBeLessThan(1 + NAMED_WIDTH_SHARE);
    }
    // The four cities the old box named that the frame does not show, and three it does (degrees north and east).
    const off = { 'los-angeles': [34.05, -118.24], minneapolis: [44.98, -93.27], 'san-diego': [32.72, -117.16], seattle: [47.61, -122.33] } as const;
    const on = { phoenix: [33.45, -112.07], dallas: [32.78, -96.8], 'el-paso': [31.76, -106.49] } as const;
    const inBox = ([, lon]: readonly [number, number]): boolean => lon >= seen[0] && lon <= seen[2];
    for (const [name, deg] of Object.entries(off)) {
      expect(mapPointOf({ address, format, config }, deg[0], deg[1])!.inFrame, name).toBe(false);
      expect(inBox(deg), name).toBe(false);
    }
    for (const [name, deg] of Object.entries(on)) {
      expect(mapPointOf({ address, format, config }, deg[0], deg[1])!.inFrame, name).toBe(true);
      expect(inBox(deg), name).toBe(true);
    }
  });

  it('a narrower view sees a smaller box', () => {
    for (const layout of LAYOUTS) {
      const wide = slabOf('/map?view=39.7,-105,20', layout).seen;
      const narrow = slabOf('/map?view=39.7,-105,6', layout).seen;
      expect(narrow[2] - narrow[0], layout).toBeLessThan(wide[2] - wide[0]);
      expect(narrow[3] - narrow[1], layout).toBeLessThan(wide[3] - wide[1]);
    }
  });
});
