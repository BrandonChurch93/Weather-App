// THE FAR FIELD: THE NO-DATA MARK OF ITS LAYER IS A WHOLE NUMBER ITS CELL CAN HOLD.
// READ Dec 19, 2026 in src/data/farPressure.ts, after the same was mended in the country's field (fields.ts):
// `parseFarMeta` took the mark as it came, so long as it was a number. A meta that leaves its bytes out is read
// with 1 byte a cell; the job's mark is 65535, which 1 byte cannot hold, so that meta was read, each pressure came
// from the first byte of its cell alone, and the hours of Alaska, Hawaii and Puerto Rico stood flat: the page works
// the hours from the change between the steps (values.ts), and the first byte does not change in 5 hPa.
// Held here:
//   1. the meta as the job writes it (2 bytes, mark 65535) is read as it was, and so is a mark of 0;
//   2. a mark that is no whole number, is under 0 or is over the most its cell can hold is not read (null);
//   3. bytes not said and a mark of two bytes: not read; bytes not said and a mark of one byte: 1 byte, as it was;
//   4. what the read of one byte made of two pictures 2 hPa apart, on a layer made by hand.
// What this does not hold: an offset or a step that is wrong and not 0, the layer's columns and rows, a Live
// visit and what a browser does.
import { describe, expect, it } from 'vitest';
import { farValueAt, parseFarMeta, type FarMeta } from '../src/data/farPressure';
import type { Picture } from '../src/data/fields';

const META = {
  schema: 1,
  grid: { projection: 'latitude_longitude', firstPoint: { latitude: 17, longitude: -188, corner: 'south-west' }, cellDegrees: 0.25, columns: 4, rows: 4 },
  layers: { pres: { unit: 'hPa', columns: 4, rows: 4, noData: 65535, channels: [{ name: 'pressure', offset: 400, step: 0.02, bytes: 2 }] } },
};
const withMark = (noData: unknown, part: Record<string, unknown> = {}) =>
  parseFarMeta({ ...META, layers: { pres: { ...META.layers.pres, noData, channels: [{ ...META.layers.pres.channels[0], ...part }] } } });
const withoutBytes = (noData: unknown) => {
  const { bytes: _left, ...part } = META.layers.pres.channels[0]!;
  return parseFarMeta({ ...META, layers: { pres: { ...META.layers.pres, noData, channels: [part] } } });
};
/** 4 by 4 cells of two bytes and a spare, every cell holding `stored`. */
const pictureOf = (stored: number): Picture => ({
  width: 4,
  height: 4,
  channels: 3,
  data: Uint8Array.from({ length: 48 }, (_, i) => (i % 3 === 0 ? stored >> 8 : i % 3 === 1 ? stored & 255 : 0)),
});

describe('the far field: the no-data mark as it is written', () => {
  it('2 bytes and a mark of 65535, as the job writes it, is read', () => {
    const meta = parseFarMeta(META);
    expect(meta?.layer.noData).toBe(65535);
    expect(meta?.layer.bytes).toBe(2);
  });
  it.each([
    [0, 2],
    [65534, 2],
    [255, 1],
    [0, 1],
    [16777215, 3],
    [4294967295, 4],
  ])('a mark of %d in a cell of %d bytes is read', (noData, bytes) => {
    expect(withMark(noData, { bytes })?.layer.noData).toBe(noData);
  });
  it('a cell that holds the mark is absent, and one that does not is a pressure', () => {
    const meta = parseFarMeta(META)!;
    expect(farValueAt(meta, pictureOf(65535), 17.25, -187.75)).toBeNull();
    expect(farValueAt(meta, pictureOf(30000), 17.25, -187.75)).toBeCloseTo(1000, 6);
  });
});

describe('the far field: a mark its cell cannot hold is not read', () => {
  it.each([
    [65536, 2],
    [70000, 2],
    [256, 1],
    [65535, 1],
    [16777216, 3],
    [4294967296, 4],
    [1e9, 2],
  ])('a mark of %d in a cell of %d bytes', (noData, bytes) => {
    expect(withMark(noData, { bytes })).toBeNull();
  });
  it.each([[-1], [-65535], [1.5], [65534.5], [0.1]])('a mark of %d in a cell of 2 bytes', (noData) => {
    expect(withMark(noData)).toBeNull();
  });
  it.each([[null], ['65535'], [undefined], [Number.NaN], [Number.POSITIVE_INFINITY]])('a mark of %j is not read, as it was', (noData) => {
    expect(withMark(noData)).toBeNull();
  });
});

describe('the far field: bytes not said', () => {
  it('and a mark of two bytes: not read', () => {
    expect(withoutBytes(65535)).toBeNull();
    expect(withoutBytes(256)).toBeNull();
  });
  it('and a mark of one byte: 1 byte, as it was', () => {
    expect(withoutBytes(255)?.layer.bytes).toBe(1);
    expect(withoutBytes(0)?.layer.bytes).toBe(1);
  });
});

describe('the far field: what one byte read of a cell of two', () => {
  // The layer such a meta gave until Dec 19, 2026, made by hand: 1 byte a cell, and the mark of two.
  const read = parseFarMeta(META)!;
  const one: FarMeta = { ...read, layer: { ...read.layer, bytes: 1 } };
  it('two pictures 2 hPa apart read the same: the hours stood flat', () => {
    const first = pictureOf(30000);
    const second = pictureOf(30100);
    expect(farValueAt(read, second, 17.25, -187.75)! - farValueAt(read, first, 17.25, -187.75)!).toBeCloseTo(2, 6);
    expect(farValueAt(one, second, 17.25, -187.75)).toBe(farValueAt(one, first, 17.25, -187.75));
  });
  it('and a cell with no data read as a pressure', () => {
    expect(farValueAt(one, pictureOf(65535), 17.25, -187.75)).not.toBeNull();
  });
});
