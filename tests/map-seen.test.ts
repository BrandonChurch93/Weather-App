// `values.seen` on `map.slab` (asked by the values' builder, Dec 5, 2026): the box of the earth the frame sees on the slab's top
// face, degrees west, south, east, north, held to the slab's own box (`values.box`).
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { mapPointOf } from '../src/scenes/map/chips';
import { SLAB_BOX_DEG } from '../src/scenes/map/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const DENVER = { lat: 39.74, lon: -104.99 };
/** Degrees of slack where a point is tried just inside or outside the seen box. */
const STEP_DEG = 0.5;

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

  it('holds every point of the earth that is seen in the frame, and Denver at the opening view', () => {
    for (const layout of LAYOUTS) for (const path of ['/map', '/map?view=39.7,-105,10', '/map?view=33,-84,6']) {
      const { address, format, seen } = slabOf(path, layout);
      const [west, south, east, north] = seen;
      if (path === '/map') {
        expect(DENVER.lon, layout).toBeGreaterThan(west);
        expect(DENVER.lon, layout).toBeLessThan(east);
        expect(DENVER.lat, layout).toBeGreaterThan(south);
        expect(DENVER.lat, layout).toBeLessThan(north);
      }
      for (let lat = SLAB_BOX_DEG.south; lat <= SLAB_BOX_DEG.north; lat += 1) for (let lon = SLAB_BOX_DEG.west; lon <= SLAB_BOX_DEG.east; lon += 1) {
        const point = mapPointOf({ address, format, config }, lat, lon);
        if (!point || !point.inFrame) continue;
        expect(lon, `${layout} ${path} ${lat},${lon}`).toBeGreaterThanOrEqual(west - STEP_DEG);
        expect(lon, `${layout} ${path} ${lat},${lon}`).toBeLessThanOrEqual(east + STEP_DEG);
        expect(lat, `${layout} ${path} ${lat},${lon}`).toBeGreaterThanOrEqual(south - STEP_DEG);
        expect(lat, `${layout} ${path} ${lat},${lon}`).toBeLessThanOrEqual(north + STEP_DEG);
      }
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
