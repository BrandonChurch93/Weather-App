// THE ONE PROJECTION FUNCTION (kit/03-METHOD.md part 13, registration): the land, the four layers, the state lines and
// the chips all pass through `landGrid`. It is the fields' own projection (the forecast model's grid), and its numbers
// are the data's `meta.json`, read by `parseFieldsMeta` (src/data/fields.ts) and written nowhere else: a `FieldGrid` is
// handed in, never made here. The unit is the grid's own: cells, x east and y north of the grid's first point.
//
// What lays that plane on the stage (a turn, a squash north to south, a turn) is the stage's one function, not this file's.
import { gridPosition, type FieldGrid, type FieldLayer } from '../../data/fields';

const RAD = Math.PI / 180;

export interface GridPoint { x: number; y: number }

/** A place on Earth to its position on the fields' grid, in cells. The data's own function: one formula in the app. */
export function landGrid(grid: FieldGrid, latitude: number, longitude: number): GridPoint {
  return gridPosition(grid, latitude, longitude);
}

/** The other way: the place on Earth at a grid position (the cone's own inverse, from the same numbers). */
export function landPlace(grid: FieldGrid, x: number, y: number): { latitude: number; longitude: number } {
  const n = Math.sin(grid.standardParallel * RAD);
  const f = (Math.cos(grid.standardParallel * RAD) * Math.tan(Math.PI / 4 + (grid.standardParallel * RAD) / 2) ** n) / n;
  const rho = (lat: number) => (grid.earthRadiusMetres * f) / Math.tan(Math.PI / 4 + (lat * RAD) / 2) ** n;
  const theta0 = n * (((grid.firstLongitude - grid.centralLongitude + 540) % 360) - 180) * RAD;
  const east = rho(grid.firstLatitude) * Math.sin(theta0) + x * grid.cellMetres;
  const south = rho(grid.firstLatitude) * Math.cos(theta0) - y * grid.cellMetres;
  const r = Math.sign(n) * Math.hypot(east, south);
  return {
    latitude: (2 * Math.atan(((grid.earthRadiusMetres * f) / r) ** (1 / n)) - Math.PI / 2) / RAD,
    longitude: grid.centralLongitude + Math.atan2(east, south) / n / RAD,
  };
}

/**
 * A grid position in THE GRID'S PLANE on a sphere of radius 1: east and north of the point where the standard parallel crosses
 * the central meridian (the grid's metres over the earth's radius, both the data's). What the stage's one laying function takes.
 */
export function planeOfGrid(grid: FieldGrid, x: number, y: number): { east: number; north: number } {
  const n = Math.sin(grid.standardParallel * RAD);
  const f = (Math.cos(grid.standardParallel * RAD) * Math.tan(Math.PI / 4 + (grid.standardParallel * RAD) / 2) ** n) / n;
  const rho = (lat: number) => f / Math.tan(Math.PI / 4 + (lat * RAD) / 2) ** n;
  const theta0 = n * (((grid.firstLongitude - grid.centralLongitude + 540) % 360) - 180) * RAD;
  const cell = grid.cellMetres / grid.earthRadiusMetres;
  return { east: rho(grid.firstLatitude) * Math.sin(theta0) + x * cell, north: rho(grid.standardParallel) - rho(grid.firstLatitude) * Math.cos(theta0) + y * cell };
}

/** The rectangle a picture of the map covers, in grid positions: west, east, south, north. */
export interface GridRectangle { west: number; east: number; south: number; north: number }

/** The rectangle a layer's picture covers: from half a cell of its own before its first centre to half a cell past its last. */
export function rectangleOf(layer: Pick<FieldLayer, 'columns' | 'rows' | 'stride' | 'centreOfFirstCell'>): GridRectangle {
  const west = layer.centreOfFirstCell - layer.stride / 2;
  return { west, east: west + layer.stride * layer.columns, south: west, north: west + layer.stride * layer.rows };
}

/** A grid position to a position on a picture of the rectangle, in texels from its north-west corner (the north row first). */
export function texelOf(rectangle: GridRectangle, width: number, height: number, x: number, y: number): { u: number; v: number } {
  return {
    u: ((x - rectangle.west) / (rectangle.east - rectangle.west)) * width,
    v: ((rectangle.north - y) / (rectangle.north - rectangle.south)) * height,
  };
}

/** The other way: the grid position of a point of the picture. */
export function gridOfTexel(rectangle: GridRectangle, width: number, height: number, u: number, v: number): GridPoint {
  return {
    x: rectangle.west + (u / width) * (rectangle.east - rectangle.west),
    y: rectangle.north - (v / height) * (rectangle.north - rectangle.south),
  };
}
