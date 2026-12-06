// The land lies by the stage's ONE function (`mapGroundOfPlane`, src/scenes/map/chips.ts): a city's point by the land's own
// way (the fields' grid from the data's meta.json, then the grid's plane, then the stage's function) is the point the stage
// puts that city's dot on, on the three layouts (kit/03-METHOD.md part 13, registration; D10: half a pixel).
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { cameraConfig } from '../src/scenes/camera';
import { mapGround, mapGroundOfPlane } from '../src/scenes/map/chips';
import { ANCHOR_POINTS_DEG, DENVER_DEG, LAND_COASTS_DEG } from '../src/scenes/map/settings';
import { buildLandMesh, landGrid, planeOfGrid, type LandLay } from '../src/world/land/index';
import { readJson } from './helpers';
import { baked, fields, rectangle } from './land-shared';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const RAD = Math.PI / 180;
/** CSS px: D10's registration. */
const WITHIN_PX = 0.5;

function frameOf(layout: Layout): WorldFrame {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress('/map', config),
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: DENVER_DEG.lat, lonDeg: DENVER_DEG.lon, heightM: 1609, utcOffsetMinutes: -360 },
    config,
    values: null,
  });
}

/** Where a point of stage space lands on the frame, CSS px: the staged camera worked by hand. */
function seenAt(frame: WorldFrame, point: readonly [number, number, number]): { x: number; y: number } {
  const c = frame.camera;
  const [dx, dy, dz] = [point[0] - c.position[0], point[1] - c.position[1], point[2] - c.position[2]];
  const sin = Math.sin(c.pitchDeg * RAD), cos = Math.cos(c.pitchDeg * RAD);
  const depth = -(dy * sin + dz * cos);
  return { x: c.axisX + (c.focalPx * dx) / depth, y: (c.horizonY ?? frame.format.height / 2) - (c.focalPx * (dy * cos - dz * sin)) / depth };
}

/** The land's laying of a layout, as its drawer is given it: the grid's cells to the grid's plane, then the stage's function. */
const layOf = (layout: Layout): LandLay => (gridX, gridY) => {
  const plane = planeOfGrid(fields.grid, gridX, gridY);
  const at = mapGroundOfPlane(config, layout, plane.east, plane.north);
  return [at[0], at[2]];
};

/** Six points of the coast, degrees: where the land's own outline is measured against the approved pictures by a look. */
export const COAST_POINTS: Readonly<Record<string, readonly [number, number]>> = {
  'texas-tip': [25.96, -97.15], 'florida-tip': [25.12, -80.9], 'cape-cod': [41.67, -69.95], 'maine-corner': [44.81, -66.95], 'san-francisco': [37.78, -122.51], 'north-west-corner': [48.38, -124.72],
};

describe('the land as laid by the stage\'s one function', () => {
  it('each of the eleven cities stands, by the land\'s own way, on the stage\'s own dot, within half a pixel on the three layouts', () => {
    const rows: string[] = [];
    for (const layout of LAYOUTS) {
      const frame = frameOf(layout), lay = layOf(layout);
      let worst = 0;
      for (const [id, place] of Object.entries(ANCHOR_POINTS_DEG)) {
        const stage = mapGround(config, layout, place.lat, place.lon);
        const g = landGrid(fields.grid, place.lat, place.lon), [x, z] = lay(g.x, g.y);
        const a = seenAt(frame, stage), b = seenAt(frame, [x, stage[1], z]);
        const far = Math.hypot(a.x - b.x, a.y - b.y);
        worst = Math.max(worst, far);
        rows.push(`${layout} ${id} dot ${a.x.toFixed(2)},${a.y.toFixed(2)} land ${b.x.toFixed(2)},${b.y.toFixed(2)} apart ${far.toExponential(2)} px`);
      }
      expect(worst).toBeLessThan(WITHIN_PX);
    }
    expect(Object.keys(ANCHOR_POINTS_DEG).length).toBe(11);
    if (process.env.LAND_SAY) console.log(rows.join('\n'));
  });

  it('the body built by that laying is the config\'s width between the stage\'s two far points, and holds the inland cities as land at the stage\'s slab top', async () => {
    const lay = layOf('desktop');
    const frame = frameOf('desktop');
    const slab = frame.objects.find((object) => object.id === 'map.slab')!;
    const wallM = slab.at.position[1] + (slab.box[1] * slab.at.scale[1]) / 2;
    const land = buildLandMesh(await baked(), rectangle, lay, { cellMetres: fields.grid.cellMetres, wallM });
    expect(land.triangles).toBeLessThanOrEqual(120000);
    for (const [id, place] of Object.entries(ANCHOR_POINTS_DEG)) {
      const g = landGrid(fields.grid, place.lat, place.lon);
      if (process.env.LAND_SAY) console.log(`${id} land ${land.isLand(g.x, g.y)} top ${land.topAt(g.x, g.y).toFixed(4)}`);
    }
    // The land is the config's width between the stage's two far points (Cape Alava and West Quoddy Head) along the grid's east.
    const west = landGrid(fields.grid, LAND_COASTS_DEG.west.lat, LAND_COASTS_DEG.west.lon), east = landGrid(fields.grid, LAND_COASTS_DEG.east.lat, LAND_COASTS_DEG.east.lon);
    expect(land.scale * fields.grid.cellMetres * (east.x - west.x)).toBeCloseTo(cameraConfig(config).map.slabWidthM, 4);
    // Seattle, Denver and Dallas are land by the body's own softened outline (a city on a narrow point, Miami or San Francisco, may stand a texel off it).
    for (const id of ['seattle-wa', 'denver-co', 'dallas-tx', 'chicago-il', 'atlanta-ga'] as const) {
      const g = landGrid(fields.grid, ANCHOR_POINTS_DEG[id].lat, ANCHOR_POINTS_DEG[id].lon);
      expect(land.isLand(g.x, g.y)).toBe(true);
      expect(land.topAt(g.x, g.y)).toBeGreaterThan(wallM - 0.007);
    }
    if (process.env.LAND_SAY) {
      const rows = Object.entries(COAST_POINTS).map(([name, [lat, lon]]) => { const g = landGrid(fields.grid, lat, lon), [x, z] = lay(g.x, g.y), at = seenAt(frame, [x, wallM, z]); return `${name} ${at.x.toFixed(1)},${at.y.toFixed(1)}`; });
      console.log(rows.join('\n'));
    }
  });
});
