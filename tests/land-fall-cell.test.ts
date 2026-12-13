// LAB (kit/FAULTS.md row 579; the lead's D1120 (3) and D1137): THE FALL UNDER THE PLACE'S CLOUD BY THE PLACE'S OWN CELL
// (src/world/land/field.ts, `rainOver`, `fallBySize`). The land's patch under the cloud is told by the number the place's
// chip is told by: the hour's rate at the place itself, rain from the one line; and by the cloud's own size.
import { describe, expect, it } from 'vitest';
import { gridPosition, valueAt, type FieldGrid, type FieldLayer, type Picture } from '../src/data/fields';
import { fallBySize, rainOver } from '../src/world/land/field';
import { FIELD } from '../src/world/land/settings';

// A grid of the data's own kind about Denver, 3 km a cell; a layer of one byte a cell, 0.1 mm an hour a step.
const grid: FieldGrid = { earthRadiusMetres: 6371229, standardParallel: 38.5, referenceLatitude: 38.5, centralLongitude: -97.5, firstLatitude: 21.138, firstLongitude: -122.72, cellMetres: 3000 };
const STRIDE = 16, COLUMNS = Math.ceil(1799 / STRIDE), ROWS = Math.ceil(1059 / STRIDE);
const layer: FieldLayer = { columns: COLUMNS, rows: ROWS, stride: STRIDE, centreOfFirstCell: STRIDE / 2, offset: 0, step: 0.1, bytes: 1, noData: 255, parts: [] };
const DENVER = { latitude: 39.7392, longitude: -104.9903 };
const cellOf = (latitude: number, longitude: number): [number, number] => { const at = gridPosition(grid, latitude, longitude); return [Math.round((at.x - layer.centreOfFirstCell) / layer.stride), Math.round((at.y - layer.centreOfFirstCell) / layer.stride)]; };
// The picture's rows run from the north down (src/data/fields.ts, `cellValue`); a cell here is (column, row from the south, byte).
const pictureOf = (cells: [number, number, number][]): Picture => {
  const picture: Picture = { width: COLUMNS, height: ROWS, channels: 1, data: new Uint8Array(COLUMNS * ROWS) };
  for (const [c, r, byte] of cells) picture.data[(ROWS - 1 - r) * COLUMNS + c] = byte;
  return picture;
};
const about = (c: number, r: number, byte: number): [number, number, number][] => [[c, r, byte], [c + 1, r, byte], [c - 1, r, byte], [c, r + 1, byte], [c, r - 1, byte], [c + 1, r + 1, byte], [c - 1, r - 1, byte], [c + 1, r - 1, byte], [c - 1, r + 1, byte]];

describe('the fall under the place\'s cloud reads the place\'s own cell (row 579)', () => {
  const [c, r] = cellOf(DENVER.latitude, DENVER.longitude);
  it('the test\'s own picture is read by the data\'s blend as the chip\'s number is', () => {
    const picture = pictureOf(about(c, r, 30));
    expect(valueAt({ grid, layers: { rain: layer } }, 'rain', picture, DENVER.latitude, DENVER.longitude)).toBeCloseTo(3, 6);
  });
  it('rains where the place\'s own cells hold a rate at or over the line, and not under it', () => {
    const line = Math.round(FIELD.rain.least / 0.1);
    expect(rainOver({ picture: pictureOf(about(c, r, 30)), layer }, grid, DENVER.latitude, DENVER.longitude)).toBe(1);
    expect(rainOver({ picture: pictureOf(about(c, r, line + 1)), layer }, grid, DENVER.latitude, DENVER.longitude)).toBe(1);
    expect(rainOver({ picture: pictureOf(about(c, r, 0)), layer }, grid, DENVER.latitude, DENVER.longitude)).toBe(0);
    expect(rainOver({ picture: pictureOf([]), layer }, grid, DENVER.latitude, DENVER.longitude)).toBe(0);
  });
  it('a heavy rain a few cells off does not rain over the place (the old reach was 10 texels of the land\'s light)', () => {
    for (const off of [3, 5, 8]) {
      expect(rainOver({ picture: pictureOf(about(c + off, r, 250)), layer }, grid, DENVER.latitude, DENVER.longitude)).toBe(0);
      expect(rainOver({ picture: pictureOf(about(c, r - off, 250)), layer }, grid, DENVER.latitude, DENVER.longitude)).toBe(0);
    }
  });
  it('by the cloud\'s size: none at the least cloud, whole at the whole one, between in a line', () => {
    expect(fallBySize(0.45, 0.45)).toBe(0);
    expect(fallBySize(0.3, 0.45)).toBe(0);
    expect(fallBySize(1, 0.45)).toBe(1);
    expect(fallBySize(1.4, 0.45)).toBe(1);
    expect(fallBySize(0.725, 0.45)).toBeCloseTo(0.5, 9);
    expect(fallBySize(0.5, 1)).toBe(1);
  });
});
