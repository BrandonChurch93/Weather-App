// The storm cells of the Map (named stand-ins): a cell stands over its storm's point on the slab, and a storm with no point has no
// cell. Before, such a storm stood in a row east of Denver's cloud, and on a day of many storms the row ran past the slab's east
// edge, over the page's ground (the lead's find on recorded day two, Dec 5, 2026, 5:26 PM MT).
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { STORM_POINTS_DEG } from '../src/scenes/map/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
/** A day of many storms, more than the table has points for. */
const MANY = ['s-1', 's-2', 's-3', 's-4', 's-5', 's-6', 's-7'];

const cellsOf = (path: string, layout: Layout, storms: readonly string[] | null, raw: Readonly<Record<string, unknown>> = {}) => {
  const address = parseAddress(path, config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
  const values = storms ? ({ get: (name: string) => (name in raw ? { raw: raw[name] } : undefined), ids: (kind: string) => (kind === 'storm' ? storms : []), count: (kind: string) => (kind === 'storm' ? storms.length : 0) } as unknown as SceneValues) : null;
  const frame = stageFrame({ address, format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values, config });
  const slab = frame.objects.find((object) => object.id === 'map.slab')!;
  return { slab, cells: frame.objects.filter((object) => object.id.startsWith('map.cell.')) };
};

describe('the Map\'s storm cells', () => {
  it('on a day of many storms stand only where the table has a point, each over the slab, and none in a row past its edge', () => {
    const points = Object.keys(STORM_POINTS_DEG).length;
    for (const layout of LAYOUTS) {
      const { slab, cells } = cellsOf('/map', layout, MANY);
      expect(cells, layout).toHaveLength(Math.min(points, MANY.length));
      for (const cell of cells) {
        expect(cell.values.placed, `${layout} ${cell.id}`).toBe(true);
        // The cell's middle in the slab's own frame (the slab is turned about y): inside the slab's footprint.
        const turn = (slab.at.rotation[1] * Math.PI) / 180;
        const east = cell.at.position[0] - slab.at.position[0];
        const south = cell.at.position[2] - slab.at.position[2];
        const along = east * Math.cos(turn) - south * Math.sin(turn);
        const across = east * Math.sin(turn) + south * Math.cos(turn);
        expect(Math.abs(along), `${layout} ${cell.id} along`).toBeLessThan(slab.box[0] / 2);
        expect(Math.abs(across), `${layout} ${cell.id} across`).toBeLessThan(slab.box[2] / 2);
      }
    }
  });

  it('with no values one cell stands, placed; and no layer but Rain has a cell', () => {
    for (const layout of LAYOUTS) {
      expect(cellsOf('/map', layout, null).cells, layout).toHaveLength(1);
      for (const layer of ['temperature', 'wind', 'cloud']) expect(cellsOf(`/map?layer=${layer}`, layout, MANY).cells, `${layout} ${layer}`).toHaveLength(0);
    }
  });

  it('a storm whose place the values tell (`storm[<id>].lat`, `.lon`) has its cell there, over the slab, whatever its order; one with no finite place and no point of the table has none', () => {
    const raw = { 'storm[s-3].lat': 44.98, 'storm[s-3].lon': -93.27, 'storm[s-5].lat': 32.78, 'storm[s-5].lon': -96.8, 'storm[s-6].lat': 'north', 'storm[s-6].lon': -90 };
    for (const layout of LAYOUTS) {
      const { cells } = cellsOf('/map', layout, MANY, raw);
      const told = cells.filter((cell) => cell.values.told === true);
      expect(told.map((cell) => cell.values.storm), layout).toEqual(['s-3', 's-5']);
      // Minneapolis stands north of Dallas: farther from the camera on the slab.
      expect(told[0].at.position[2], layout).toBeLessThan(told[1].at.position[2]);
      expect(cells.some((cell) => cell.values.storm === 's-6'), layout).toBe(false);
      expect(cells.filter((cell) => cell.values.told === false).length, layout).toBe(Object.keys(STORM_POINTS_DEG).length);
    }
  });
});
