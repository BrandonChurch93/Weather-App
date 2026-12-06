// The Map's relief (kit/03-METHOD.md part 13; D2): raised 30 times on a slab 3.0 m from coast to coast, the highest
// peaks stand about 9 cm over the coast, in Colorado's mountains; Denver stands a mile high and Atlanta and Seattle low.
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import { cameraConfig } from '../src/scenes/camera';
import { buildLandMesh, landGrid, landPlace } from '../src/world/land/index';
import { RELIEF_TIMES } from '../src/world/land/settings';
import { CITIES, baked, fields, rectangle, testLay } from './land-shared';

const WALL = 0.07;
const WIDTH = cameraConfig(loadConfig()).map.slabWidthM;

describe('the Map: the relief', () => {
  it('raised 30 times on the config\'s slab width: the highest ground is in Colorado\'s mountains, 7 to 10 cm over the coast', async () => {
    const land0 = await baked();
    // The land's own width on the grid gives the scale that makes it `camera.map.slabWidthM` wide.
    const probe = buildLandMesh(land0, rectangle, testLay(1, 0, 1, 0), { cellMetres: fields.grid.cellMetres, wallM: WALL, stepTexels: 8 });
    const cells = probe.extent.east - probe.extent.west;
    const land = buildLandMesh(land0, rectangle, testLay(WIDTH / cells, 0, 0.73, 0), { cellMetres: fields.grid.cellMetres, wallM: WALL, stepTexels: 4 });
    expect(RELIEF_TIMES).toBe(30);
    expect(land.scale * cells * fields.grid.cellMetres).toBeCloseTo(WIDTH, 6);
    const top = landPlace(fields.grid, land.highest.gridX, land.highest.gridY);
    expect(top.latitude).toBeGreaterThan(37);
    expect(top.latitude).toBeLessThan(41);
    expect(top.longitude).toBeGreaterThan(-109);
    expect(top.longitude).toBeLessThan(-104.5);
    expect(land.highest.y - WALL).toBeGreaterThan(0.07);
    expect(land.highest.y - WALL).toBeLessThan(0.1);

    const over = (place: { latitude: number; longitude: number }) => { const g = landGrid(fields.grid, place.latitude, place.longitude); return (land.topAt(g.x, g.y) - WALL) / (RELIEF_TIMES * land.scale); };
    // Metres over the sea, read back from the slab: Denver a mile high, Atlanta about 300 m, Seattle near the sea.
    expect(over(CITIES.denver)).toBeGreaterThan(1500);
    expect(over(CITIES.denver)).toBeLessThan(1700);
    expect(over(CITIES.atlanta)).toBeGreaterThan(200);
    expect(over(CITIES.atlanta)).toBeLessThan(400);
    expect(over(CITIES.seattle)).toBeLessThan(150);
    expect(over(CITIES.denver)).toBeGreaterThan(over(CITIES.atlanta));
  });
});
