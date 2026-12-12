// The Map's relief (kit/03-METHOD.md part 13; D2): raised 30 times on a slab 3.0 m from coast to coast. The baked ground is
// the ground (Denver a mile high, Atlanta and Seattle low). The top is read from it by the relief's kind (the lead's ruling of
// 8:36 AM, Dec 6): a broad base pressed toward flat and the ridges that stand over it, so a basin is flat and a ridge narrow;
// the highest ridge stands 3 to 10 cm over the coast, in the West's mountains.
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import { cameraConfig } from '../src/scenes/camera';
import { buildLandMesh, landGrid, landPlace } from '../src/world/land/index';
import { LAND_HIGH_SHARE, RELIEF_BAND, RELIEF_KIND, RELIEF_TIMES } from '../src/world/land/settings';
import { mapLandLay } from '../src/scenes/map/land';
import { CITIES, baked, fields, rectangle, testLay } from './land-shared';

const WALL = 0.07;
const WIDTH = cameraConfig(loadConfig()).map.slabWidthM;
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;

describe('the Map: the relief', () => {
  it('raised 30 times on the config\'s slab width: the ground is the ground, a basin is flat, and the highest ridge stands 3 to 10 cm over the coast in the West', async () => {
    const land0 = await baked();
    // The land's own width on the grid gives the scale that makes it `camera.map.slabWidthM` wide.
    const probe = buildLandMesh(land0, rectangle, testLay(1, 0, 1, 0), { cellMetres: fields.grid.cellMetres, wallM: WALL, stepTexels: 8 });
    const cells = probe.extent.east - probe.extent.west;
    const land = buildLandMesh(land0, rectangle, testLay(WIDTH / cells, 0, 0.73, 0), { cellMetres: fields.grid.cellMetres, wallM: WALL, stepTexels: 8 });
    expect(RELIEF_TIMES).toBe(30);
    expect(land.scale * cells * fields.grid.cellMetres).toBeCloseTo(WIDTH, 6);

    // The ground as baked, metres over the sea: Denver a mile high, Atlanta about 300 m, Seattle near the sea.
    const ground = (place: { latitude: number; longitude: number }) => { const g = landGrid(fields.grid, place.latitude, place.longitude); return land.groundAt(g.x, g.y); };
    expect(ground(CITIES.denver)).toBeGreaterThan(1500);
    expect(ground(CITIES.denver)).toBeLessThan(1700);
    expect(ground(CITIES.atlanta)).toBeGreaterThan(200);
    expect(ground(CITIES.atlanta)).toBeLessThan(400);
    expect(ground(CITIES.seattle)).toBeLessThan(150);

    // The top as shown: its highest point, looked for on every second cell of the land.
    let most = -Infinity, at = { x: 0, y: 0 };
    for (let y = Math.ceil(rectangle.south); y < rectangle.north; y += 2) for (let x = Math.ceil(rectangle.west); x < rectangle.east; x += 2) {
      if (!land.isLand(x, y)) continue;
      const top = land.shownAt(x, y);
      if (top > most) { most = top; at = { x, y }; }
    }
    const peak = landPlace(fields.grid, at.x, at.y);
    expect(peak.longitude).toBeLessThan(-104.5);
    expect(most - WALL).toBeGreaterThan(0.03);
    expect(most - WALL).toBeLessThan(0.1);
    console.log(`the relief: highest as shown ${((most - WALL) * 100).toFixed(2)} cm at ${peak.latitude.toFixed(2)} N ${(-peak.longitude).toFixed(2)} W; the mesh's highest ${((land.highest.y - WALL) * 100).toFixed(2)} cm`);
    // The mesh carries the broad shape alone: lower than the top as shown, and over the coast.
    expect(land.highest.y).toBeLessThan(most);
    expect(land.highest.y - WALL).toBeGreaterThan(0.02);

    // A basin is flat: on the plain of Kansas the top as shown stands at the base's share of the ground, to 3 mm.
    const plain = landGrid(fields.grid, 38, -98);
    const metres = (land.shownAt(plain.x, plain.y) - WALL) / (RELIEF_TIMES * land.scale);
    expect(Math.abs(metres - RELIEF_KIND.baseShare * land.groundAt(plain.x, plain.y))).toBeLessThan(0.003 / (RELIEF_TIMES * land.scale));

    // A plain holds no crest's line (RELIEF_BAND.crest.near.noneM): over Iowa and Illinois, 40 to 41.5 N and 94 to 89.5 W, no
    // cell of the top as shown stands 40 m of ground over the base's share of the ground there. MEASURED Dec 12, 2026 on the
    // 6,240 cells of that box: at most 25.3 m with the plains left out, 57.6 m before (a crest's lip, which stood there as a
    // short raised squiggle beside approved Desktop 09's smooth plain).
    const corner = landGrid(fields.grid, 41.5, -94), other = landGrid(fields.grid, 40, -89.5);
    let lip = -Infinity, inBox = 0;
    for (let y = Math.ceil(Math.min(corner.y, other.y)); y <= Math.max(corner.y, other.y); y += 1) for (let x = Math.ceil(Math.min(corner.x, other.x)); x <= Math.max(corner.x, other.x); x += 1) {
      if (!land.isLand(x, y)) continue;
      inBox += 1;
      lip = Math.max(lip, (land.shownAt(x, y) - WALL) / (RELIEF_TIMES * land.scale) - RELIEF_KIND.baseShare * land.groundAt(x, y));
    }
    console.log(`the relief: on the plain of Iowa and Illinois the top stands at most ${lip.toFixed(1)} m of ground over the base's share, in ${inBox} cells`);
    expect(inBox).toBeGreaterThan(1000);
    expect(lip).toBeLessThan(40);
    expect(RELIEF_BAND.crest.near.noneM).toBeGreaterThan(0);
  });

  it('the highest point the stage sinks the slab by is the built body\'s own on the stage\'s laying, to a hundredth of a millimetre', async () => {
    const land0 = await baked();
    for (const layout of LAYOUTS) {
      const land = buildLandMesh(land0, rectangle, mapLandLay(loadConfig(), layout, fields.grid), { cellMetres: fields.grid.cellMetres, wallM: WALL });
      expect(Math.abs(land.highest.y - WALL - LAND_HIGH_SHARE * WIDTH), layout).toBeLessThan(0.00001);
    }
  }, 120000);
});
