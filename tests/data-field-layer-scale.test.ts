// EACH PART OF A LAYER GIVES ITS OWN SCALE, A STEP IS NEVER 0, AND A CELL IS 1 TO 4 BYTES.
// READ Dec 19, 2026 in src/data/fields.ts (`parseFieldsMeta`, `cellValue`), after a sweep found other numbers
// of a meta read as they came:
//   - a step of 0 was read: a value is offset + step x byte, so every cell of the layer read its offset (a
//     `temp` layer of offset -60 gave -60 degrees everywhere, inside the bounds of 12.3);
//   - a part after the first (the wind's north, its gust) with no offset or no step was given 0 and 1, so its
//     value was the byte itself;
//   - `bytes` was read as it came: with 0, or under 0, no byte was read and every cell read the offset; with
//     1,000,000,000 a cell's read ran to the end of the picture.
// Held here:
//   1. the layers as they are written are read as they were;
//   2. a step of 0 in any part is a wrong shape (ShapeError), as a step that is not there was for the first part;
//   3. a part after the first with no offset or no step is a wrong shape;
//   4. bytes: a whole number from 1 to 4, or not said (1); any other is a wrong shape.
// What this does not hold: a scale that is wrong and still makes numbers inside the bounds of the layer (nothing
// here can tell), the Map's words, a Live visit and what a browser does.
import { describe, expect, it } from 'vitest';
import { LAYER_BYTES_BOUNDS, parseFieldsMeta, valueAt, type Picture } from '../src/data/fields';
import { ShapeError } from '../src/data/parse';

const GRID = { projection: 'lambert_conformal', earthRadiusMetres: 6371229, standardParallel: 38.5, referenceLatitude: 38.5, centralLongitude: -97.5, firstPoint: { latitude: 21.138, longitude: -122.72 }, cellMetres: 3000 };
const metaOf = (name: string, channels: unknown[]) => parseFieldsMeta({ grid: GRID, layers: { [name]: { columns: 4, rows: 4, stride: 1, centreOfFirstCell: 0, noData: 255, channels } } });
const refused = (make: () => unknown): void => {
  let thrown: unknown = null;
  try {
    make();
  } catch (error) {
    thrown = error;
  }
  expect(thrown).toBeInstanceOf(ShapeError);
};
const uniform = (...cell: number[]): Picture => ({ width: 4, height: 4, channels: cell.length, data: Uint8Array.from({ length: 16 * cell.length }, (_, i) => cell[i % cell.length]!) });
const EAST = { name: 'east', offset: -127, step: 1 }, NORTH = { name: 'north', offset: -127, step: 1 }, GUST = { name: 'gust', offset: 0, step: 1 };

describe('the scale of a layer as it is written', () => {
  it('names the bounds of a cell\u2019s bytes', () => {
    expect(LAYER_BYTES_BOUNDS).toEqual([1, 4]);
  });
  it('temp, cloud, rain: one part, one byte', () => {
    const temp = metaOf('temp', [{ name: 'temperature', offset: -60, step: 0.75, highest: 254 }]).layers.temp!;
    expect([temp.offset, temp.step, temp.bytes, temp.parts]).toEqual([-60, 0.75, 1, [{ offset: -60, step: 0.75 }]]);
    expect(metaOf('rain', [{ name: 'rate', offset: 0, step: 0.5 }]).layers.rain!.parts).toEqual([{ offset: 0, step: 0.5 }]);
  });
  it('wind: three parts, each with its own scale', () => {
    const wind = metaOf('wind', [EAST, NORTH, GUST]).layers.wind!;
    expect([wind.offset, wind.step, wind.bytes]).toEqual([-127, 1, 1]);
    expect(wind.parts).toEqual([{ offset: -127, step: 1 }, { offset: -127, step: 1 }, { offset: 0, step: 1 }]);
  });
  it('pres: two bytes', () => {
    const pres = metaOf('pres', [{ name: 'pressure', offset: 900, step: 0.01, bytes: 2 }]).layers.pres!;
    expect([pres.offset, pres.step, pres.bytes]).toEqual([900, 0.01, 2]);
  });
  it('a step under 0 is a scale, as it was', () => {
    expect(metaOf('temp', [{ offset: 130, step: -0.75 }]).layers.temp!.step).toBe(-0.75);
  });
});

describe('a step of 0 is a wrong shape', () => {
  it('in a layer of one part', () => {
    refused(() => metaOf('temp', [{ offset: -60, step: 0 }]));
    refused(() => metaOf('cloud', [{ offset: 0, step: -0 }]));
  });
  it('in a part after the first', () => {
    refused(() => metaOf('wind', [EAST, { ...NORTH, step: 0 }, GUST]));
    refused(() => metaOf('wind', [EAST, NORTH, { ...GUST, step: 0 }]));
  });
  it('what it did: every cell read the offset, whatever the picture held', () => {
    // With the scale as written, bytes of 100 and of 200 are 15 and 90 degrees.
    const whole = metaOf('temp', [{ offset: -60, step: 0.75 }]);
    expect(valueAt(whole, 'temp', uniform(100), 21.15, -122.7)).toBeCloseTo(15, 6);
    expect(valueAt(whole, 'temp', uniform(200), 21.15, -122.7)).toBeCloseTo(90, 6);
    // Until this change the line below made a meta, and both pictures read -60 degrees.
    refused(() => metaOf('temp', [{ offset: -60, step: 0 }]));
  });
});

describe('a part after the first gives its own offset and step', () => {
  it.each([
    ['no step', { name: 'north', offset: -127 }],
    ['no offset', { name: 'north', step: 1 }],
    ['neither', { name: 'north' }],
    ['a step that is no number', { name: 'north', offset: -127, step: 'x' }],
    ['an offset that is no number', { name: 'north', offset: null, step: 1 }],
  ])('%s: a wrong shape (0 and 1 were put in before)', (_what, north) => {
    refused(() => metaOf('wind', [EAST, north, GUST]));
  });
  it('the first part with no step is a wrong shape, as it was', () => {
    refused(() => metaOf('temp', [{ offset: -60 }]));
  });
});

describe('the bytes of a cell', () => {
  it.each([[1], [2], [3], [4]])('%d is read', (bytes) => {
    expect(metaOf('pres', [{ offset: 900, step: 0.01, bytes }]).layers.pres!.bytes).toBe(bytes);
  });
  it('not said: 1, as it was', () => {
    expect(metaOf('cloud', [{ offset: 0, step: 1 }]).layers.cloud!.bytes).toBe(1);
  });
  it.each([[0], [-1], [1.5], [5], [1e9], [-1e9], [null], ['x'], [{}]])('%j is a wrong shape', (bytes) => {
    refused(() => metaOf('pres', [{ offset: 900, step: 0.01, bytes }]));
  });
});
