// The storm cells of the Map (named stand-ins): a cell stands over its storm's own place on the slab, which the values tell
// (`storm[<id>].lat`, `storm[<id>].lon`), and a storm with no place told has no cell. Before, such a storm stood in a row east of
// Denver's cloud, and on a day of many storms the row ran past the slab's east edge, over the page's ground (the lead's find on
// recorded day two, Dec 5, 2026, 5:26 PM MT). No table stands in for a storm's place.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { SLAB_BOX_DEG } from '../src/scenes/map/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
/** A day of many storms. */
const MANY = ['s-1', 's-2', 's-3', 's-4', 's-5', 's-6', 's-7'];
/** A place for each of them, spread across the slab's own box from west to east, on its middle parallel and off it by turns. */
const SPREAD: Readonly<Record<string, unknown>> = Object.fromEntries(MANY.flatMap((id, index) => {
  const share = (index + 1) / (MANY.length + 1);
  const lat = (SLAB_BOX_DEG.south + SLAB_BOX_DEG.north) / 2 + (index % 2 === 0 ? 1 : -1) * (SLAB_BOX_DEG.north - SLAB_BOX_DEG.south) / 8;
  return [[`storm[${id}].lat`, lat], [`storm[${id}].lon`, SLAB_BOX_DEG.west + (SLAB_BOX_DEG.east - SLAB_BOX_DEG.west) * share]];
}));

const cellsOf = (path: string, layout: Layout, storms: readonly string[] | null, raw: Readonly<Record<string, unknown>> = {}) => {
  const address = parseAddress(path, config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
  const values = storms ? ({ get: (name: string) => (name in raw ? { raw: raw[name] } : undefined), ids: (kind: string) => (kind === 'storm' ? storms : []), count: (kind: string) => (kind === 'storm' ? storms.length : 0) } as unknown as SceneValues) : null;
  const frame = stageFrame({ address, format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values, config });
  const slab = frame.objects.find((object) => object.id === 'map.slab')!;
  return { slab, cells: frame.objects.filter((object) => object.id.startsWith('map.cell.')) };
};

describe('the Map\'s storm cells', () => {
  it('on a day of many storms each stands over its own place, over the slab, and none in a row past its edge; a storm with no place told has no cell', () => {
    for (const layout of LAYOUTS) {
      const { slab, cells } = cellsOf('/map', layout, MANY, SPREAD);
      expect(cells.map((cell) => cell.values.storm), layout).toEqual(MANY);
      for (const cell of cells) {
        expect(cell.values.placed, `${layout} ${cell.id}`).toBe(true);
        expect(cell.values.told, `${layout} ${cell.id}`).toBe(true);
        // The cell's middle in the slab's own frame (the slab is turned about y): inside the slab's footprint.
        const turn = (slab.at.rotation[1] * Math.PI) / 180;
        const east = cell.at.position[0] - slab.at.position[0];
        const south = cell.at.position[2] - slab.at.position[2];
        const along = east * Math.cos(turn) - south * Math.sin(turn);
        const across = east * Math.sin(turn) + south * Math.cos(turn);
        expect(Math.abs(along), `${layout} ${cell.id} along`).toBeLessThan(slab.box[0] / 2);
        expect(Math.abs(across), `${layout} ${cell.id} across`).toBeLessThan(slab.box[2] / 2);
      }
      // From west to east as their longitudes run.
      for (let index = 1; index < cells.length; index += 1) expect(cells[index].at.position[0], `${layout} ${cells[index].id}`).toBeGreaterThan(cells[index - 1].at.position[0]);
      // The same storms with no place told: no cell, and no row.
      expect(cellsOf('/map', layout, MANY).cells, layout).toHaveLength(0);
    }
  });

  it('with no values no cell stands; and no layer but Rain has a cell', () => {
    for (const layout of LAYOUTS) {
      expect(cellsOf('/map', layout, null).cells, layout).toHaveLength(0);
      for (const layer of ['temperature', 'wind', 'cloud']) expect(cellsOf(`/map?layer=${layer}`, layout, MANY, SPREAD).cells, `${layout} ${layer}`).toHaveLength(0);
    }
  });

  it('a storm whose place the values tell (`storm[<id>].lat`, `.lon`) has its cell there, over the slab, whatever its order; one with no finite place has none', () => {
    const raw = { 'storm[s-3].lat': 44.98, 'storm[s-3].lon': -93.27, 'storm[s-5].lat': 32.78, 'storm[s-5].lon': -96.8, 'storm[s-6].lat': 'north', 'storm[s-6].lon': -90 };
    for (const layout of LAYOUTS) {
      const { cells } = cellsOf('/map', layout, MANY, raw);
      expect(cells.map((cell) => cell.values.storm), layout).toEqual(['s-3', 's-5']);
      // Minneapolis stands north of Dallas: farther from the camera on the slab.
      expect(cells[0].at.position[2], layout).toBeLessThan(cells[1].at.position[2]);
    }
  });
});
