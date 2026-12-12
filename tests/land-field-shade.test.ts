// THE RANGES IN THE TEMPERATURE'S COLOUR (src/world/land/field.ts, `fieldLight`; settings, `FIELD.temp.shade`; approved
// 10: the ranges stand deep and dark in the field's colour): a slope that falls toward the south-east takes less of the
// field's light than the same height on the slope that faces the north-west, and level ground takes all of it.
import { describe, expect, it } from 'vitest';
import type { FieldLayer, Picture } from '../src/data/fields';
import { fieldLight, type FieldRelief } from '../src/world/land/field';
import { FIELD } from '../src/world/land/settings';

const SIDE = 16;
const LAYER: FieldLayer = { columns: SIDE, rows: SIDE, stride: 1, centreOfFirstCell: 0, offset: 0, step: 1, bytes: 1, noData: 255, parts: [] };
/** Every cell 70 F. */
const PICTURE: Picture = { width: SIDE, height: SIDE, channels: 1, data: new Uint8Array(SIDE * SIDE).fill(70) };
/** Level ground at 500 m with one range from north to south: 1,000 m, 1,500 m, 1,000 m at columns 7, 8, 9. */
const reliefOf = (range: boolean): FieldRelief => {
  const data = new Uint8Array(SIDE * SIDE * 2);
  for (let v = 0; v < SIDE; v++) for (let u = 0; u < SIDE; u++) {
    const metres = !range ? 500 : u === 8 ? 1500 : u === 7 || u === 9 ? 1000 : 500;
    data[(v * SIDE + u) * 2] = metres >> 8; data[(v * SIDE + u) * 2 + 1] = metres & 255;
  }
  return { data, width: SIDE, height: SIDE, offsetMetres: 0, stepMetres: 1 };
};
const at = (light: Float32Array, u: number, v: number): number[] => Array.from(light.slice((v * SIDE + u) * 3, (v * SIDE + u) * 3 + 3));

describe('the ranges in the Temperature layer', () => {
  it('has a shade to give, less than the whole light', () => {
    expect(FIELD.temp.shade.deep).toBeGreaterThan(0);
    expect(FIELD.temp.shade.deep).toBeLessThan(1);
    expect(FIELD.temp.shade.overM).toBeGreaterThan(0);
  });

  it('darkens the slope that falls toward the south-east and leaves the one that faces the north-west', () => {
    const light = fieldLight(PICTURE, LAYER, SIDE, SIDE, reliefOf(true)), west = at(light, 7, 8), east = at(light, 9, 8);
    const least = 1 - FIELD.temp.shade.deep * Math.min(1, 1000 / FIELD.temp.shade.overM);
    for (let c = 0; c < 3; c++) expect(east[c]!).toBeCloseTo(west[c]! * least, 5);
    expect(east[0]! + east[1]! + east[2]!).toBeLessThan(west[0]! + west[1]! + west[2]!);
  });

  it('leaves level ground the light it has with no relief', () => {
    const level = fieldLight(PICTURE, LAYER, SIDE, SIDE, reliefOf(false)), none = fieldLight(PICTURE, LAYER, SIDE, SIDE, null);
    expect(level).toHaveLength(none.length);
    for (let i = 0; i < none.length; i++) expect(level[i]!).toBeCloseTo(none[i]!, 4);
    const ranged = fieldLight(PICTURE, LAYER, SIDE, SIDE, reliefOf(true)), far = at(ranged, 1, 8), plain = at(none, 1, 8);
    for (let c = 0; c < 3; c++) expect(far[c]!).toBeCloseTo(plain[c]!, 4);
  });
});
