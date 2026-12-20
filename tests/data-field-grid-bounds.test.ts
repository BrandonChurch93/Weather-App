// A GRID WHOSE NUMBERS ARE NO GRID IS A WRONG SHAPE, AND SO IS A LAYER WHOSE STRIDE IS NO STRIDE.
// FOUND Dec 19, 2026 by a read only sweep of the data repo's files as the tree holds them (no live call): the
// showcase day's rain meta with its grid's `standardParallel` put at -1,000,000,000 was read, and the Map's
// rain region stood over another part of the country; the hour's meta with a layer's `stride` put at
// 1,000,000,000, or at -1,000,000,000, gave every city on the Map one temperature (80 degrees for Omaha,
// Phoenix and Chicago alike) and one cloud cover. READ in src/data/fields.ts: every number of the grid and of
// a layer was taken as it came, so long as it was a number.
// The 33 metas in the tree (READ) all hold one grid: a sphere of 6,371,229 m, standard parallel 38.5, reference
// latitude 38.5, central longitude -97.5, first point 21.138123, -122.719528, cells of 3,000 m; strides 1, 2
// and 4 with the first cell's centre at 0, 0.5 and 1.5.
// Held here:
//   1. the grid as it is written is read, and so is each number at each end of its bounds;
//   2. each number of the grid outside its bounds is a wrong shape (ShapeError), as a number that is not there is;
//   3. a stride outside 1 to 64 is a wrong shape; the first cell's centre is from 0 to the stride;
//   4. what a stride of 1,000,000,000 did: no value is made of such a meta.
// What this does not hold: a layer's columns and rows (a cell past the picture is absent already), the scale of
// a layer (a value outside the layer's bounds takes no part already), the Map's words, a Live visit and what a
// browser does.
import { describe, expect, it } from 'vitest';
import { GRID_BOUNDS, LAYER_STRIDE_BOUNDS, parseFieldsMeta, valueAt, type Picture } from '../src/data/fields';
import { ShapeError } from '../src/data/parse';

const GRID = { projection: 'lambert_conformal', earthRadiusMetres: 6371229, standardParallel: 38.5, referenceLatitude: 38.5, centralLongitude: -97.5, firstPoint: { latitude: 21.138123, longitude: -122.71952799999997, corner: 'south-west' }, cellMetres: 3000 };
const LAYER = { columns: 4, rows: 4, stride: 1, centreOfFirstCell: 0, noData: 255, channels: [{ offset: 0, step: 1 }] };
const metaOf = (grid: Record<string, unknown> = {}, layer: Record<string, unknown> = {}, first: Record<string, unknown> = {}) =>
  parseFieldsMeta({ grid: { ...GRID, ...grid, firstPoint: { ...GRID.firstPoint, ...first } }, layers: { temp: { ...LAYER, ...layer } } });
const refused = (make: () => unknown): void => {
  let thrown: unknown = null;
  try {
    make();
  } catch (error) {
    thrown = error;
  }
  expect(thrown).toBeInstanceOf(ShapeError);
};

describe('the grid of a field: its bounds', () => {
  it('names them', () => {
    expect(GRID_BOUNDS).toEqual({
      earthRadiusMetres: [6300000, 6400000],
      standardParallel: [1, 89],
      referenceLatitude: [-89, 89],
      centralLongitude: [-360, 360],
      firstLatitude: [-89, 89],
      firstLongitude: [-360, 360],
      cellMetres: [100, 100000],
    });
    expect(LAYER_STRIDE_BOUNDS).toEqual([1, 64]);
  });
  it('the grid as it is written is read as it was', () => {
    expect(metaOf().grid).toEqual({ earthRadiusMetres: 6371229, standardParallel: 38.5, referenceLatitude: 38.5, centralLongitude: -97.5, firstLatitude: 21.138123, firstLongitude: -122.71952799999997, cellMetres: 3000 });
  });
  it('a central longitude written from 0 to 360 is read', () => {
    expect(metaOf({ centralLongitude: 262.5 }).grid.centralLongitude).toBe(262.5);
    expect(metaOf({}, {}, { longitude: 237.28 }).grid.firstLongitude).toBe(237.28);
  });
  it.each([
    ['earthRadiusMetres', 6300000],
    ['earthRadiusMetres', 6400000],
    ['standardParallel', 1],
    ['standardParallel', 89],
    ['referenceLatitude', -89],
    ['referenceLatitude', 89],
    ['centralLongitude', -360],
    ['centralLongitude', 360],
    ['cellMetres', 100],
    ['cellMetres', 100000],
  ])('%s at %d, an end of its bounds, is read', (name, value) => {
    expect((metaOf({ [name]: value }).grid as unknown as Record<string, number>)[name]).toBe(value);
  });
  it.each([
    ['latitude', -89, 'firstLatitude'],
    ['latitude', 89, 'firstLatitude'],
    ['longitude', -360, 'firstLongitude'],
    ['longitude', 360, 'firstLongitude'],
  ])('the first point\u2019s %s at %d, an end of its bounds, is read', (name, value, as) => {
    expect((metaOf({}, {}, { [name]: value }).grid as unknown as Record<string, number>)[as]).toBe(value);
  });
});

describe('the grid of a field: a number outside its bounds is a wrong shape', () => {
  it.each([
    ['standardParallel', -1e9],
    ['standardParallel', 1e9],
    ['standardParallel', -38.5],
    ['standardParallel', 0],
    ['standardParallel', 0.5],
    ['standardParallel', 90],
    ['earthRadiusMetres', 0],
    ['earthRadiusMetres', -6371229],
    ['earthRadiusMetres', 6371],
    ['earthRadiusMetres', 1e9],
    ['referenceLatitude', -90],
    ['referenceLatitude', 90],
    ['referenceLatitude', 1e9],
    ['referenceLatitude', -1e9],
    ['centralLongitude', 360.5],
    ['centralLongitude', -1e9],
    ['centralLongitude', 1e9],
    ['cellMetres', 0],
    ['cellMetres', -3000],
    ['cellMetres', 99],
    ['cellMetres', 1e9],
  ])('%s at %d', (name, value) => {
    refused(() => metaOf({ [name]: value }));
  });
  it.each([
    ['latitude', -90],
    ['latitude', 90],
    ['latitude', 1e9],
    ['longitude', -361],
    ['longitude', 1e9],
  ])('the first point\u2019s %s at %d', (name, value) => {
    refused(() => metaOf({}, {}, { [name]: value }));
  });
  it('a number that is not there is still a wrong shape', () => {
    refused(() => metaOf({ standardParallel: 'x' }));
    refused(() => metaOf({ cellMetres: null }));
  });
});

describe('a layer of a field: its stride and its first cell', () => {
  it.each([
    [1, 0],
    [2, 0.5],
    [4, 1.5],
    [64, 31.5],
    [2, 0],
    [2, 2],
  ])('a stride of %d with the first cell\u2019s centre at %d is read', (stride, centreOfFirstCell) => {
    const layer = metaOf({}, { stride, centreOfFirstCell }).layers.temp!;
    expect(layer.stride).toBe(stride);
    expect(layer.centreOfFirstCell).toBe(centreOfFirstCell);
  });
  it.each([[0], [-1], [-2], [0.5], [65], [1e9], [-1e9]])('a stride of %d is a wrong shape', (stride) => {
    refused(() => metaOf({}, { stride }));
  });
  it.each([
    [1, -0.5],
    [1, 1.5],
    [2, 2.5],
    [4, -1e9],
    [4, 1e9],
  ])('with a stride of %d, a first cell\u2019s centre at %d is a wrong shape', (stride, centreOfFirstCell) => {
    refused(() => metaOf({}, { stride, centreOfFirstCell }));
  });
  it('what a stride of 1,000,000,000 did: two places 1,500 miles apart read one cell; now no value is made', () => {
    // 4 by 4 cells, each its own value: 0 to 15 from the north row's first cell.
    const picture: Picture = { width: 4, height: 4, channels: 1, data: Uint8Array.from({ length: 16 }, (_, i) => i) };
    // With the grid as written, a place at the first point reads the south row's first cell.
    const whole = metaOf();
    expect(valueAt(whole, 'temp', picture, 21.138123, -122.719528)).toBeCloseTo(12, 3);
    // Omaha and Phoenix are far off this small picture: absent.
    expect(valueAt(whole, 'temp', picture, 41.26, -95.94)).toBeNull();
    expect(valueAt(whole, 'temp', picture, 33.45, -112.07)).toBeNull();
    // Until this change the line below made a meta, and both places read 12, the first cell.
    refused(() => metaOf({}, { stride: 1e9 }));
    refused(() => metaOf({}, { stride: -1e9 }));
  });
});
