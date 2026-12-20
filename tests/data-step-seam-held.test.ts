// THE SEAM OF THE TEMPERATURE LAYER'S STEPS MOVES A CELL ONLY ON CELLS INSIDE THE BOUNDS OF THE LAYER.
// READ Dec 19, 2026 in src/data/stepSeam.ts (`easedTempPicture`): the step's cell, the forecast's cell of the
// hour of NOW and the cell shown at NOW were read as they came (`cellValue`), and the cell was written at
//   forecast of the step + (shown at NOW - forecast of the hour of NOW) x the share of the step,
// held to the scale of the picture. A field of NOW whose meta's offset was wrong by 1,000,000,000 made every
// such cell the top of the scale: steps 1 to 5 of the Temperature layer one colour, 130 degrees, across the
// country, while the chips (read at a point, held to the bounds of 12.3) showed the forecast.
// Held here, on pictures of two cells made by hand:
//   1. cells inside the bounds are moved as they were (the same numbers as tests/step-seam.test.ts);
//   2. where the cell shown at NOW, the forecast's cell of the hour of NOW or the step's own cell is outside
//      -80 to 135 degrees, the cell keeps the forecast's byte;
//   3. the ends of the bounds are inside.
// What this does not hold: a field that is wrong and inside the bounds, how the Map draws a cell that is
// outside them, a Live visit and what a browser does.
import { describe, expect, it } from 'vitest';
import type { FieldLayer, LayerRead } from '../src/data/fields';
import { STEP_SEAM_HOURS, easedTempPicture } from '../src/data/stepSeam';

const layerOf = (offset: number, step = 1): FieldLayer => ({ columns: 2, rows: 1, stride: 1, centreOfFirstCell: 0, offset, step, bytes: 1, noData: 255, parts: [{ offset, step }] });
const of = (a: number, b: number, layer: FieldLayer = layerOf(-60)): LayerRead => ({ meta: { grid: { any: 1 }, layers: { temp: layer } } as unknown as LayerRead['meta'], picture: { width: 2, height: 1, channels: 1, data: new Uint8Array([a, b]) } });
const bytes = (at: LayerRead, base: LayerRead, now: LayerRead, step = 3): number[] => Array.from(easedTempPicture(at, base, now, step).data);

describe('the seam: cells inside the bounds are moved as they were', () => {
  it('forecast 53 and 40, of the hour of NOW 54 and 50, shown at NOW 64 and 70, at step 3: 58 and 50 degrees', () => {
    expect(bytes(of(113, 100), of(114, 110), of(124, 130))).toEqual([118, 110]);
  });
  it('a cell with no data keeps the forecast\u2019s, as it was', () => {
    expect(bytes(of(113, 100), of(114, 255), of(124, 130))).toEqual([118, 100]);
  });
  it('past the seam it is the forecast\u2019s picture, as it was', () => {
    expect(bytes(of(113, 100), of(114, 110), of(124, 130), STEP_SEAM_HOURS)).toEqual([113, 100]);
  });
});

describe('the seam: a cell outside the bounds moves nothing', () => {
  it('a field of NOW whose offset is wrong by 1,000,000,000: the forecast\u2019s picture (it was 254 and 254, the top of the scale)', () => {
    expect(bytes(of(113, 100), of(114, 110), of(124, 130, layerOf(1e9)))).toEqual([113, 100]);
  });
  it('a field of NOW whose offset is wrong the other way (it was 0 and 0, the foot of the scale)', () => {
    expect(bytes(of(113, 100), of(114, 110), of(124, 130, layerOf(-1e9)))).toEqual([113, 100]);
  });
  it('a forecast of the hour of NOW whose offset is wrong', () => {
    expect(bytes(of(113, 100), of(114, 110, layerOf(1e9)), of(124, 130))).toEqual([113, 100]);
    expect(bytes(of(113, 100), of(114, 110, layerOf(-1e9)), of(124, 130))).toEqual([113, 100]);
  });
  it('one cell shown at NOW over 135 degrees: that cell keeps the forecast\u2019s, the other is moved', () => {
    // A byte of 200 at offset -60 is 140 degrees.
    expect(bytes(of(113, 100), of(114, 110), of(200, 130))).toEqual([113, 110]);
  });
  it('one cell shown at NOW under -80 degrees', () => {
    // A byte of 10 at offset -100 is -90 degrees; 124 there is 24 degrees: 40 + (24 - 50) / 2 = 27, a byte of 87.
    expect(bytes(of(113, 100), of(114, 110), of(10, 124, layerOf(-100)))).toEqual([113, 87]);
  });
  it('a step\u2019s own cell outside the bounds is left as it is (it was moved, to 254)', () => {
    // A byte of 250 at offset -60 is 190 degrees.
    expect(bytes(of(250, 100), of(114, 110), of(124, 130))).toEqual([250, 110]);
  });
});

describe('the seam: the ends of the bounds are inside', () => {
  it('-80 degrees shown at NOW is read', () => {
    // Offset -80: a byte of 0 is -80 degrees, 100 is 20. 20 + (-80 - 20) / 2 = -30, a byte of 50.
    expect(bytes(of(100, 100, layerOf(-80)), of(100, 100, layerOf(-80)), of(0, 100, layerOf(-80)))).toEqual([50, 100]);
  });
  it('135 degrees shown at NOW is read', () => {
    // Offset -80: a byte of 215 is 135 degrees. 20 + (135 - 20) / 2 = 77.5, a byte of 158 (157.5 rounded up).
    expect(bytes(of(100, 100, layerOf(-80)), of(100, 100, layerOf(-80)), of(215, 100, layerOf(-80)))).toEqual([158, 100]);
  });
});
