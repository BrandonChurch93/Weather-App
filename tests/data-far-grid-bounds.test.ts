// THE FAR FIELD'S GRID: A NUMBER THAT IS NO GRID IS NOT READ.
// READ Dec 19, 2026 in src/data/farPressure.ts, after the same was found in the country's field by a sweep:
// `parseFarMeta` took the first point and the size of a cell as they came, so long as the cell was over 0. A
// cell of 1,000,000,000 degrees puts every place of Alaska, Hawaii and Puerto Rico in the picture's first
// cell, and each reads that cell's pressure for its own.
// The job writes cells of 0.25 degrees from 17 north, 188 west (READ: lab/sources/far-sample).
// Held here:
//   1. the meta as it is written is read as it was;
//   2. a cell outside 0.01 to 5 degrees, a first latitude outside -90 to 90 or a first longitude outside -360
//      to 360 is not read (null), as a grid of another projection is not;
//   3. what a cell of 1,000,000,000 degrees did, on a picture of 4 by 4 cells made by hand.
//   4. the scale as the country's field holds it: a step of 0 (every cell read the offset) and a cell that is
//      not a whole number of bytes from 1 to 4 are not read (null); bytes not said is 1, as it was.
// What this does not hold: the layer's columns and rows (a cell past the picture is absent), an offset or a
// step that is wrong and not 0 (a pressure outside its bounds is not written), a Live visit and what a
// browser does.
import { describe, expect, it } from 'vitest';
import { FAR_GRID_BOUNDS, farValueAt, parseFarMeta } from '../src/data/farPressure';
import type { Picture } from '../src/data/fields';

const META = {
  schema: 1,
  grid: { projection: 'latitude_longitude', firstPoint: { latitude: 17, longitude: -188, corner: 'south-west' }, cellDegrees: 0.25, columns: 4, rows: 4 },
  layers: { pres: { unit: 'hPa', columns: 4, rows: 4, noData: 65535, channels: [{ name: 'pressure', offset: 400, step: 0.02, bytes: 2 }] } },
};
const withPart = (part: Record<string, unknown>) => parseFarMeta({ ...META, layers: { pres: { ...META.layers.pres, channels: [{ ...META.layers.pres.channels[0], ...part }] } } });
const withGrid = (grid: Record<string, unknown>, first: Record<string, unknown> = {}) => parseFarMeta({ ...META, grid: { ...META.grid, ...grid, firstPoint: { ...META.grid.firstPoint, ...first } } });
/** 4 by 4 cells of two bytes and a spare: the cell at column c of the picture's row r holds 30000 + 100 x (4r + c). */
const PICTURE: Picture = {
  width: 4,
  height: 4,
  channels: 3,
  data: Uint8Array.from({ length: 48 }, (_, i) => {
    const stored = 30000 + 100 * Math.floor(i / 3);
    return i % 3 === 0 ? stored >> 8 : i % 3 === 1 ? stored & 255 : 0;
  }),
};

describe('the far field: the bounds of its grid', () => {
  it('names them', () => {
    expect(FAR_GRID_BOUNDS).toEqual({ cellDegrees: [0.01, 5], firstLatitude: [-90, 90], firstLongitude: [-360, 360] });
  });
  it('the meta as it is written is read as it was', () => {
    const meta = parseFarMeta(META)!;
    expect([meta.firstLatitude, meta.firstLongitude, meta.cellDegrees]).toEqual([17, -188, 0.25]);
    // The first point is the south row's first cell: the picture's last row, 30000 + 100 x 12 stored.
    expect(farValueAt(meta, PICTURE, 17, -188)).toBeCloseTo(400 + 0.02 * 31200, 6);
    // Half a cell east: between the first cell and the next.
    expect(farValueAt(meta, PICTURE, 17, -187.875)).toBeCloseTo(400 + 0.02 * 31250, 6);
  });
  it.each([[0.01], [5]])('a cell of %d degrees, an end of its bounds, is read', (cellDegrees) => {
    expect(withGrid({ cellDegrees })?.cellDegrees).toBe(cellDegrees);
  });
  it.each([[-90], [90]])('a first latitude of %d is read', (latitude) => {
    expect(withGrid({}, { latitude })?.firstLatitude).toBe(latitude);
  });
  it.each([[-360], [172], [360]])('a first longitude of %d is read', (longitude) => {
    expect(withGrid({}, { longitude })?.firstLongitude).toBe(longitude);
  });
});

describe('the far field: a number outside its bounds is not read', () => {
  it.each([[0], [-0.25], [0.005], [5.5], [1e9]])('a cell of %d degrees', (cellDegrees) => {
    expect(withGrid({ cellDegrees })).toBeNull();
  });
  it.each([[-91], [91], [1e9], [-1e9]])('a first latitude of %d', (latitude) => {
    expect(withGrid({}, { latitude })).toBeNull();
  });
  it.each([[-361], [361], [1e9], [-1e9]])('a first longitude of %d', (longitude) => {
    expect(withGrid({}, { longitude })).toBeNull();
  });
  it('what a cell of 1,000,000,000 degrees did: Anchorage and Honolulu both read the first cell; now no value is made', () => {
    const whole = parseFarMeta(META)!;
    // With the grid as written both are far off this small picture: absent.
    expect(farValueAt(whole, PICTURE, 61.22, -149.9)).toBeNull();
    expect(farValueAt(whole, PICTURE, 21.31, -157.86)).toBeNull();
    // Until this change the line below made a meta, and both places read 1024 hPa, the first cell.
    expect(withGrid({ cellDegrees: 1e9 })).toBeNull();
  });
});

describe('the far field: the scale of its layer', () => {
  it('a step of 0 is not read: every cell read the offset, 400 hPa', () => {
    expect(withPart({ step: 0 })).toBeNull();
    expect(withPart({ step: -0 })).toBeNull();
  });
  it.each([[1], [2], [3], [4]])('%d bytes are read', (bytes) => {
    expect(parseFarMeta({ ...META, layers: { pres: { ...META.layers.pres, noData: 256 ** bytes - 1, channels: [{ ...META.layers.pres.channels[0], bytes }] } } })?.layer.bytes).toBe(bytes);
  });
  it('bytes not said: 1, as it was', () => {
    const { bytes: _left, ...part } = META.layers.pres.channels[0]!;
    expect(parseFarMeta({ ...META, layers: { pres: { ...META.layers.pres, noData: 255, channels: [part] } } })?.layer.bytes).toBe(1);
  });
  it.each([[0], [-1], [1.5], [5], [1e9], [null], ['x']])('bytes of %j are not read', (bytes) => {
    expect(withPart({ bytes })).toBeNull();
  });
});
