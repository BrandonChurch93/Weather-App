// THE NO-DATA MARK OF A LAYER IS A WHOLE NUMBER ITS CELL CAN HOLD.
// FOUND Dec 19, 2026 by a sweep of stand-in replies (no call left the machine): the forecast's meta with the
// `bytes` of its `pres` part left out. 1 byte was read where the picture holds 2, so each pressure came from
// the first byte alone, 900.00 to 902.55 hPa, inside the bounds of a pressure: on the Pressure page the hours
// stood flat ("29.92" where the field said 29.93 and 29.94) and the change over 6 hours read "0.00 in" where
// it was "+0.05 in". The mark of that layer is 65535, which 1 byte cannot hold.
// READ the same day in src/data/fields.ts (`parseFieldsMeta`): the mark was read as it came. With a mark no
// cell can hold (1,000,000,000) no cell is ever without data, and a cell of 255 in a `temp` picture, the sea,
// reads 131.25 degrees.
// Held here:
//   1. the marks as they are written (255 for one byte, 65535 for two) are read as they were;
//   2. a mark over what the cell's bytes can hold, under 0 or no whole number is a wrong shape (ShapeError);
//   3. a `pres` layer with the mark of two bytes and its bytes not said is a wrong shape.
// What this does not hold: a layer of two bytes whose meta says neither its bytes nor a mark over 255 (nothing
// here can tell), the far field (its own reader), a Live visit and what a browser does.
import { describe, expect, it } from 'vitest';
import { parseFieldsMeta, valueAt, type Picture } from '../src/data/fields';
import { ShapeError } from '../src/data/parse';

const GRID = { projection: 'lambert_conformal', earthRadiusMetres: 6371229, standardParallel: 38.5, referenceLatitude: 38.5, centralLongitude: -97.5, firstPoint: { latitude: 21.138, longitude: -122.72 }, cellMetres: 3000 };
const metaOf = (name: string, part: Record<string, unknown>, noData: unknown) => parseFieldsMeta({ grid: GRID, layers: { [name]: { columns: 4, rows: 4, stride: 1, centreOfFirstCell: 0, noData, channels: [part] } } });
const refused = (make: () => unknown): void => {
  let thrown: unknown = null;
  try {
    make();
  } catch (error) {
    thrown = error;
  }
  expect(thrown).toBeInstanceOf(ShapeError);
};
const TEMP = { name: 'temperature', offset: -60, step: 0.75 }, PRES = { name: 'pressure', offset: 900, step: 0.01 };
const uniform = (...cell: number[]): Picture => ({ width: 4, height: 4, channels: cell.length, data: Uint8Array.from({ length: 16 * cell.length }, (_, i) => cell[i % cell.length]!) });

describe('the no-data mark as it is written', () => {
  it('255 for a cell of one byte, 65535 for a cell of two', () => {
    expect(metaOf('temp', TEMP, 255).layers.temp!.noData).toBe(255);
    expect(metaOf('pres', { ...PRES, bytes: 2 }, 65535).layers.pres!.noData).toBe(65535);
  });
  it.each([[1, 0], [1, 254], [2, 255], [2, 256], [3, 16777215], [4, 4294967295]])('a cell of %d bytes holds a mark of %d', (bytes, noData) => {
    expect(metaOf('pres', { ...PRES, bytes }, noData).layers.pres!.noData).toBe(noData);
  });
  it('a cell at the mark has no data, and a pressure of two bytes is read whole, as they were', () => {
    const meta = metaOf('pres', { ...PRES, bytes: 2 }, 65535);
    // 11300 stored: bytes 44 and 36; 900 + 0.01 x 11300 = 1013 hPa.
    expect(valueAt(meta, 'pres', uniform(44, 36, 0), 21.15, -122.7)).toBeCloseTo(1013, 6);
    expect(valueAt(meta, 'pres', uniform(255, 255, 0), 21.15, -122.7)).toBeNull();
  });
});

describe('a mark the cell cannot hold is a wrong shape', () => {
  it.each([[1, 256], [1, 65535], [2, 65536], [3, 16777216], [1, 1e9], [2, 1e9]])('a cell of %d bytes and a mark of %d', (bytes, noData) => {
    refused(() => metaOf('pres', { ...PRES, bytes }, noData));
  });
  it.each([[-1], [-1e9], [1.5], [254.5]])('a mark of %d', (noData) => {
    refused(() => metaOf('temp', TEMP, noData));
  });
  it('a mark that is not there or is no number is a wrong shape, as it was', () => {
    refused(() => metaOf('temp', TEMP, undefined));
    refused(() => metaOf('temp', TEMP, null));
    refused(() => metaOf('temp', TEMP, 'x'));
  });
  it('what a mark of 1,000,000,000 did: a cell of 255, the sea, read 131.25 degrees', () => {
    expect(valueAt(metaOf('temp', TEMP, 255), 'temp', uniform(255), 21.15, -122.7)).toBeNull();
    // Until this change the line below made a meta, and the same picture read 131.25 degrees there.
    refused(() => metaOf('temp', TEMP, 1e9));
  });
});

describe('the find: a pres layer whose bytes are not said', () => {
  it('with the mark of two bytes it is a wrong shape (it was read at one byte: 900.44 hPa where the picture holds 1013)', () => {
    refused(() => metaOf('pres', PRES, 65535));
  });
  it('with its bytes said it is read', () => {
    expect(metaOf('pres', { ...PRES, bytes: 2 }, 65535).layers.pres!.bytes).toBe(2);
  });
});
