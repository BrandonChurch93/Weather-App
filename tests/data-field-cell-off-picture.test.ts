// A CELL THAT IS NOT IN THE PICTURE IS ABSENT, NEVER "NaN". kit/spec/DATA.md 12.3: one field wrong hides that
// value; 8.6: no fact shows anything in place of a value.
// MEASURED Dec 18, 2026, 10:15 PM MT, with stand-in replies (no live call): the `now` meta of the showcase day with
// its `temp` layer's `rows` put at 1,000,000,000 made the Map's city temperatures read "NaN°", spoken "NaN
// degrees". READ in src/data/fields.ts: the picture's rows run from the north, so the row read is the layer's rows
// less one less the row asked for; the check was made on the row asked for, not on the row read. A meta that says
// more rows than its picture holds sent the read past the picture's last byte.
// Held here, with a layer of 4 by 4 cells made by hand:
//   1. a meta and a picture of one size: every cell is the number it holds;
//   2. a meta that says more rows than the picture holds: a cell whose row is not in the picture is absent, where
//      it was NaN; every other cell is as it was (a number where it was one, absent where it was absent);
//   3. the same for a later part of a cell (north, gust);
//   4. a value of more bytes than the picture has left is absent;
//   5. through `valueAt`: absent, never NaN.
// What this does not hold: a meta that says FEWER rows than its picture holds (the rows read are then other rows,
// and nothing here can tell); the Map's words; a Live visit; what a browser does.
import { describe, expect, it } from 'vitest';
import { cellValue, parseFieldsMeta, valueAt, type FieldLayer, type Picture } from '../src/data/fields';

/** 4 by 4 cells, one byte a cell: the byte at picture row r, column c is 10 * r + c. */
const GREY: Picture = { width: 4, height: 4, channels: 1, data: Uint8Array.from({ length: 16 }, (_, i) => 10 * Math.floor(i / 4) + (i % 4)) };
/** 4 by 4 cells, three bytes a cell: 10 * r + c, then 100 + that, then 200 + that. */
const THREE: Picture = { width: 4, height: 4, channels: 3, data: Uint8Array.from({ length: 48 }, (_, i) => 100 * (i % 3) + 10 * Math.floor(i / 12) + (Math.floor(i / 3) % 4)) };
const layerOf = (rows: number, more: Partial<FieldLayer> = {}): FieldLayer => ({
  columns: 4,
  rows,
  stride: 1,
  centreOfFirstCell: 0,
  offset: 0,
  step: 1,
  bytes: 1,
  noData: 255,
  parts: [{ offset: 0, step: 1 }, { offset: 0, step: 1 }, { offset: 0, step: 1 }],
  ...more,
});
const all = (layer: FieldLayer, picture: Picture, part = 0): (number | null)[][] =>
  Array.from({ length: layer.rows > 8 ? 8 : layer.rows }, (_, rowNorth) => [0, 1, 2, 3].map((column) => cellValue(layer, picture, column, rowNorth, part)));

describe('a cell that is not in the picture is absent, never NaN (12.3)', () => {
  it('a meta and a picture of one size: every cell is the number it holds, the north row first in the picture', () => {
    expect(all(layerOf(4), GREY)).toEqual([[30, 31, 32, 33], [20, 21, 22, 23], [10, 11, 12, 13], [0, 1, 2, 3]]);
    expect(all(layerOf(4), THREE, 1)).toEqual([[130, 131, 132, 133], [120, 121, 122, 123], [110, 111, 112, 113], [100, 101, 102, 103]]);
  });

  it('a meta that says 6 rows over a picture of 4: the two rows that are not in the picture are absent', () => {
    // The last two rows were absent before too (a row asked for at or over the picture's height is not read).
    expect(all(layerOf(6), GREY)).toEqual([[null, null, null, null], [null, null, null, null], [30, 31, 32, 33], [20, 21, 22, 23], [null, null, null, null], [null, null, null, null]]);
  });

  it('a meta that says 1,000,000,000 rows: no cell in reach is in the picture, and none is NaN', () => {
    const cells = all(layerOf(1e9), GREY).flat();
    expect(cells.filter((cell) => cell !== null)).toEqual([]);
  });

  it('a later part of a cell that is not in the picture is absent', () => {
    expect(all(layerOf(6), THREE, 1)).toEqual([[null, null, null, null], [null, null, null, null], [130, 131, 132, 133], [120, 121, 122, 123], [null, null, null, null], [null, null, null, null]]);
    expect(all(layerOf(6), THREE, 2).slice(0, 2).flat()).toEqual([null, null, null, null, null, null, null, null]);
  });

  it('a value of more bytes than the picture has left is absent', () => {
    // Two bytes a cell read from a picture of one byte a cell: the last cell has one byte left.
    const two = layerOf(4, { bytes: 2, noData: 65535 });
    expect(cellValue(two, GREY, 3, 0)).toBeNull();
    expect(cellValue(two, GREY, 2, 0)).toBe(32 * 256 + 33);
  });

  it('through valueAt, at the first point of the grid: the number with a true meta, absent with the long one', () => {
    const metaOf = (rows: number) =>
      parseFieldsMeta({
        grid: { projection: 'lambert_conformal', earthRadiusMetres: 6371229, standardParallel: 38.5, referenceLatitude: 38.5, centralLongitude: -97.5, firstPoint: { latitude: 21.138, longitude: -122.72 }, cellMetres: 3000 },
        layers: { temp: { columns: 4, rows, stride: 1, centreOfFirstCell: 0, noData: 255, channels: [{ offset: 0, step: 1, bytes: 1 }] } },
      });
    // A hair inside the first cell, so the cell at column 0, row 0 from the north carries the weight.
    const at = (rows: number): number | null => valueAt(metaOf(rows), 'temp', GREY, 21.1381, -122.7199);
    expect(at(4)).not.toBeNull();
    expect(Math.abs(at(4)! - 30)).toBeLessThan(1.5);
    for (const rows of [6, 1e9]) {
      const got = at(rows);
      expect(Number.isNaN(got), `${rows}`).toBe(false);
    }
    expect(at(1e9)).toBeNull();
  });
});
