// A CELL OF A FIELD OUTSIDE THE BOUNDS OF ITS LAYER TAKES NO PART. kit/spec/DATA.md 12.3: "A value outside these
// bounds is treated as absent: temperature and dew point -80 to 135 °F; wind speed 0 to 200 mph; gust 0 to 250
// mph; humidity 0 to 100 percent"; 11: cloud cover "under 0 or over 100 as sent is absent (12.3)".
// READ Dec 18, 2026 in src/data/fields.ts and src/data/mapWords.ts: a station's reading is held to these bounds
// (values.ts), a value read from a field was not. The Map's city temperature, wind and cloud cover, and a storm's
// wind, were whatever the meta's offset and step made of the picture's byte: a meta whose offset is wrong by
// 1,000,000,000 gave a city a temperature of that many degrees, and a byte of 200 in a `cloud` picture a cover
// of 200 percent.
// Held here, with pictures of 4 by 4 cells made by hand and read at a point among the first four cells:
//   1. inside the bounds a value is the number it was: temperature, cloud cover, the wind's parts, a gust;
//   2. outside them the cell takes no part, as a cell with no data takes none: with all four cells outside, the
//      value is absent; with some inside, the value is made of those alone;
//   3. a wind of over 200 mph made of two parts that are each inside is no wind; a gust over 250 mph is no gust
//      and the wind beside it is as it was;
//   4. a layer with no bounds here (`pres`, held where it is written; `rain`) is as it was.
// What this does not hold: the pictures the Map draws its colours from, the regions judged on cells, a Live visit
// and what a browser does.
import { describe, expect, it } from 'vitest';
import { FIELD_BOUNDS, parseFieldsMeta, valueAt, windOfLayer, type Picture } from '../src/data/fields';

/** A picture of 4 by 4 cells with one byte list for every cell. */
const uniform = (...cell: number[]): Picture => ({ width: 4, height: 4, channels: cell.length, data: Uint8Array.from({ length: 16 * cell.length }, (_, i) => cell[i % cell.length]!) });
/** The same, but the cell at the grid's first point (the south row's first cell) holds `first`. */
const withFirst = (first: number, rest: number): Picture => {
  const picture = uniform(rest);
  picture.data[12] = first;
  return picture;
};
const metaOf = (layer: string, channels: { offset: number; step: number; bytes?: number }[], noData = 255) =>
  parseFieldsMeta({
    grid: { projection: 'lambert_conformal', earthRadiusMetres: 6371229, standardParallel: 38.5, referenceLatitude: 38.5, centralLongitude: -97.5, firstPoint: { latitude: 21.138, longitude: -122.72 }, cellMetres: 3000 },
    layers: { [layer]: { columns: 4, rows: 4, stride: 1, centreOfFirstCell: 0, noData, channels } },
  });
// Inside the square of the first four cell centres: the four cells around it all take part.
const AT = [21.15, -122.7] as const;
const at = (layer: string, channels: { offset: number; step: number; bytes?: number }[], picture: Picture, part = 0): number | null => valueAt(metaOf(layer, channels), layer, picture, AT[0], AT[1], part);
const near = (got: number | null, want: number): void => {
  expect(got).not.toBeNull();
  expect(Math.abs(got! - want)).toBeLessThan(1e-6);
};
const TEMP = [{ offset: -60, step: 0.75 }];
const CLOUD = [{ offset: 0, step: 1 }];
const WIND = [{ offset: -127, step: 1 }, { offset: -127, step: 1 }, { offset: 0, step: 1 }];

describe('a cell of a field outside the bounds of its layer takes no part (12.3)', () => {
  it('the bounds are those of 12.3', () => {
    expect(FIELD_BOUNDS).toEqual({ temp: [[-80, 135]], cloud: [[0, 100]], wind: [[-200, 200], [-200, 200], [0, 250]] });
  });

  it('inside the bounds a value is the number it was', () => {
    near(at('temp', TEMP, uniform(120)), 30);
    near(at('temp', TEMP, uniform(0)), -60);
    near(at('temp', TEMP, uniform(254)), 130.5);
    near(at('cloud', CLOUD, uniform(0)), 0);
    near(at('cloud', CLOUD, uniform(100)), 100);
    near(at('wind', WIND, uniform(143, 136, 70), 0), 16);
    near(at('wind', WIND, uniform(143, 136, 70), 1), 9);
    near(at('wind', WIND, uniform(143, 136, 70), 2), 70);
    near(at('wind', WIND, uniform(143, 136, 250), 2), 250);
  });

  it('a temperature outside -80 to 135: absent', () => {
    expect(at('temp', [{ offset: 1e9, step: 0.75 }], uniform(120))).toBeNull();
    expect(at('temp', [{ offset: -1e9, step: 0.75 }], uniform(120))).toBeNull();
    expect(at('temp', [{ offset: 46, step: 0.75 }], uniform(120))).toBeNull(); // 136
    expect(at('temp', [{ offset: -171, step: 0.75 }], uniform(120))).toBeNull(); // -81
    near(at('temp', [{ offset: 44, step: 0.75 }], uniform(120)), 134);
    near(at('temp', [{ offset: -169, step: 0.75 }], uniform(120)), -79);
  });

  it('a cloud cover over 100 or under 0: absent', () => {
    expect(at('cloud', CLOUD, uniform(101))).toBeNull();
    expect(at('cloud', CLOUD, uniform(200))).toBeNull();
    expect(at('cloud', [{ offset: -1, step: 1 }], uniform(0))).toBeNull();
  });

  it('with some cells inside, the value is made of those alone', () => {
    // The cell at the point holds 200 percent, the three around it 40: the value is 40, not a blend with 200.
    near(at('cloud', CLOUD, withFirst(200, 40)), 40);
    near(at('cloud', CLOUD, withFirst(60, 60)), 60);
  });

  it('a wind over 200 mph is no wind; a gust over 250 mph is no gust beside a wind that is as it was', () => {
    const read = (channels: typeof WIND, picture: Picture) => windOfLayer({ meta: metaOf('wind', channels), picture }, AT[0], AT[1]);
    expect(read(WIND, uniform(143, 136, 70))).toEqual({ mph: 18, fromDeg: 241, gustMph: 70 });
    expect(read(WIND, uniform(143, 136, 251))).toEqual({ mph: 18, fromDeg: 241, gustMph: null });
    // Each part 150 mph, inside its own bounds; together 212 mph.
    expect(read([{ offset: 23, step: 1 }, { offset: 23, step: 1 }, { offset: 0, step: 1 }], uniform(127, 127, 70))).toBeNull();
    // A part outside its bounds: no wind.
    expect(read([{ offset: 1e9, step: 1 }, { offset: -127, step: 1 }, { offset: 0, step: 1 }], uniform(143, 136, 70))).toBeNull();
  });

  it('a layer with no bounds here is as it was', () => {
    near(at('pres', [{ offset: 900, step: 0.01, bytes: 2 }], uniform(255, 0, 0)), 900 + 0.01 * 65280);
    near(at('rain', [{ offset: 0, step: 1 }], uniform(200)), 200);
  });
});
