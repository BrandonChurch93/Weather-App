// The storm cells of the Map (named stand-ins): a cell stands over its storm's own place on the slab, which the values tell
// (`storm[<id>].lat`, `storm[<id>].lon`), and a storm with no place told has no cell. Before, such a storm stood in a row east of
// Denver's cloud, and on a day of many storms the row ran past the slab's east edge, over the page's ground (the lead's find on
// recorded day two, Dec 5, 2026, 5:26 PM MT). No table stands in for a storm's place.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { mapCamera, mapGround } from '../src/scenes/map/chips';
import { ANCHOR_POINTS_DEG, CELL_HEIGHT_SHARE, CELL_LEFT_M, CELL_MID_OVER_LAND_M, CELL_WIDTH_SHARE, SLAB_BOX_DEG, SLAB_THICK_M } from '../src/scenes/map/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
/** The storm's cloud on approved Desktop 09 and iPad 09, CSS px, MEASURED with a grid at full size, about 4 px either way: its middle, its width and its height as seen. */
const CELL_ON_PICTURE: Partial<Record<Layout, { x: number; y: number; wide: number; tall: number }>> = { desktop: { x: 925, y: 446, wide: 245, tall: 92 }, ipad: { x: 842, y: 482, wide: 245, tall: 100 } };
/** How far the staged cell's width and seen height may differ from the picture's, px (one make on two pictures: 3.2 and 3.3 px in width). */
const CELL_WITHIN_PX = 9;
/**
 * Where the staged cell's box has its middle, CSS px, MEASURED off the stage on Dec 7, 2026 (the seat the lead ruled at 1:33 AM
 * MT: on the land over its storm's point, 0.10 m lower than the raised one). iPhone's is past the 393 px frame, as on iPhone 09.
 */
const CELL_BOX_PX: Record<Layout, { x: number; y: number }> = { desktop: { x: 942.6, y: 467.4 }, ipad: { x: 848.6, y: 501.0 }, iphone: { x: 565.3, y: 495.6 } };
/** How near the staged box's middle stays to `CELL_BOX_PX`, px. */
const CELL_BOX_WITHIN_PX = 1;
/**
 * How far under the picture's cloud's middle the box's middle stands, px, least and most (21.4 on Desktop, 19.0 on iPad), and how
 * far beside it at most (17.6 east on Desktop, 6.6 on iPad). The land's body is drawn over its box's middle: MEASURED on the
 * stills of this seat with a grid, about 4 px either way, the drawn body reads 806 to 1047 by 388 to 492 on Desktop against the
 * picture's 804 to 1049 by 403 to 491, and 712 to 962 by 423 to 527 on iPad against about 719 to 965 by 436 to 526.
 */
const CELL_BOX_UNDER_PX = [15, 25] as const;
const CELL_BOX_BESIDE_PX = 20;
/** Chicago's label ends this far under its dot's row, px (MEASURED on the stills: row 382 with the dot at 371.6 on Desktop, 417 with 405.5 on iPad). */
const CHICAGO_LABEL_UNDER_DOT_PX = 12;
/** The box's seen top stays at least this far under the row Chicago's label ends on, px (16.4, 17.5 and 13.9 on the three layouts). */
const CELL_CLEAR_OF_LABEL_PX = 10;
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

  it('Atlanta\'s storm cell is the pictures\' size and stands on the land over its storm\'s point, where approved Desktop 09 and iPad 09 draw the storm\'s cloud, clear of Chicago\'s label (the lead\'s rulings 3 b of Dec 6, 2026, 8:43 AM MT and 3 of Dec 7, 2026, 1:33 AM MT)', () => {
    // The showcase storm's own point (the values' `storm.lat`, `storm.lon` on the showcase day).
    const raw = { 'storm[atl].lat': 33.77, 'storm[atl].lon': -84.3 };
    for (const layout of LAYOUTS) {
      const { cells } = cellsOf('/map', layout, ['atl'], raw);
      expect(cells, layout).toHaveLength(1);
      const cell = cells[0]!;
      const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
      const camera = mapCamera(config, format, null);
      const pitch = (camera.pitchDeg * Math.PI) / 180;
      const seen = (point: readonly number[]) => {
        const [dx, dy, dz] = [point[0]! - camera.position[0], point[1]! - camera.position[1], point[2]! - camera.position[2]];
        const depth = -(dy * Math.sin(pitch) + dz * Math.cos(pitch));
        return { x: camera.axisX + (camera.focalPx / depth) * dx, y: camera.axisY - (camera.focalPx / depth) * (dy * Math.cos(pitch) - dz * Math.sin(pitch)), perM: camera.focalPx / depth };
      };
      const middle = seen(cell.at.position);
      // The seat: on the land over the storm's own point, `CELL_LEFT_M` west of it, its middle `CELL_MID_OVER_LAND_M` over the land.
      const ground = mapGround(config, layout, raw['storm[atl].lat'], raw['storm[atl].lon']);
      expect(cell.at.position[0], layout).toBeCloseTo(ground[0] - CELL_LEFT_M, 9);
      expect(cell.at.position[1], layout).toBeCloseTo(SLAB_THICK_M + CELL_MID_OVER_LAND_M, 9);
      expect(cell.at.position[2], layout).toBeCloseTo(ground[2], 9);
      expect(Math.hypot(middle.x - CELL_BOX_PX[layout].x, middle.y - CELL_BOX_PX[layout].y), `${layout} middle ${middle.x.toFixed(1)}, ${middle.y.toFixed(1)}`).toBeLessThan(CELL_BOX_WITHIN_PX);
      // Clear of Chicago's label: every corner of the box is seen under the row the label ends on.
      const chicago = ANCHOR_POINTS_DEG['chicago-il']!;
      const labelEnds = seen(mapGround(config, layout, chicago.lat, chicago.lon)).y + CHICAGO_LABEL_UNDER_DOT_PX;
      const top = Math.min(...[-1, 1].flatMap((sy) => [-1, 1].map((sz) => seen([cell.at.position[0], cell.at.position[1] + (sy * cell.box![1]) / 2, cell.at.position[2] + (sz * cell.box![2]) / 2]).y)));
      expect(top - labelEnds, `${layout} top ${top.toFixed(1)} label ${labelEnds.toFixed(1)}`).toBeGreaterThan(CELL_CLEAR_OF_LABEL_PX);
      expect(cell.box![1] / cell.box![0]).toBeCloseTo(CELL_HEIGHT_SHARE, 9);
      expect(cell.box![0]).toBeCloseTo(config.world.sculptureWidthM * CELL_WIDTH_SHARE, 9);
      const picture = CELL_ON_PICTURE[layout];
      if (!picture) {
        // iPhone 09 has no cell: the whole box is seen past the frame's east edge.
        expect(middle.x - (cell.box![0] / 2) * middle.perM, layout).toBeGreaterThan(config.sizes[layout].width);
        continue;
      }
      // Against the picture's cloud: the box's middle stands under and east of it, because the land's body is drawn over its
      // box's middle (see `CELL_BOX_UNDER_PX`); its width and its seen height are the picture's.
      expect(middle.y - picture.y, `${layout} under by ${(middle.y - picture.y).toFixed(1)}`).toBeGreaterThan(CELL_BOX_UNDER_PX[0]);
      expect(middle.y - picture.y, `${layout} under by ${(middle.y - picture.y).toFixed(1)}`).toBeLessThan(CELL_BOX_UNDER_PX[1]);
      expect(Math.abs(middle.x - picture.x), `${layout} beside by ${(middle.x - picture.x).toFixed(1)}`).toBeLessThan(CELL_BOX_BESIDE_PX);
      expect(Math.abs(cell.box![0] * middle.perM - picture.wide), `${layout} width ${(cell.box![0] * middle.perM).toFixed(1)}`).toBeLessThan(CELL_WITHIN_PX);
      // A round body that fills the box: how tall it is seen under the camera's pitch. This row holds the box, not the drawing: the
      // stand-in drew flat on the box's upright plane (seen 52 and 49 px) until `storm-cells` kept its depth there (Dec 6, 2026).
      const tall = Math.hypot(cell.box![1] * Math.cos(pitch), cell.box![2] * Math.sin(pitch)) * middle.perM;
      expect(Math.abs(tall - picture.tall), `${layout} height ${tall.toFixed(1)}`).toBeLessThan(CELL_WITHIN_PX);
    }
    // One make on the layouts (rigid glass, SP35).
    const sizes = LAYOUTS.map((layout) => cellsOf('/map', layout, ['atl'], raw).cells[0]!.box!);
    for (const size of sizes) expect(size).toEqual(sizes[0]);
  });
});
