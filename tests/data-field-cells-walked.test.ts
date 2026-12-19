// A WALK OF A LAYER'S CELLS GOES NO FURTHER THAN THE PICTURE. kit/spec/DATA.md 12.3: one field wrong hides that
// value; it does not stop the page.
// MEASURED Dec 18, 2026, 11:16 to 11:18 PM MT, with stand-in replies (no live call): the `now` meta of the
// showcase day with its `wind` layer's `columns` put at 1,000,000,000, asked as the wind map, did not end in the
// 140 seconds it was given (the run was ended from outside, exit 124). READ in src/data/regions.ts: the windy and
// the overcast regions are judged on every cell of the layer, and the walk went as far as the meta said, 530
// rows of 1,000,000,000 columns. A cell past the picture is absent, so nothing past it can be found.
// Held here, with a `cloud` layer over a picture of 4 by 4 cells made by hand, every cell 90 percent:
//   1. `cellsIn`: the columns and rows the meta says, and no more than the picture has; never under 0;
//   2. a true meta: the 16 cells are asked for and found, as before;
//   3. a meta of 1,000,000 columns, or of 1,000,000 rows: 16 cells are asked for (4,000,000 before);
//   4. a meta of fewer cells than the picture: the meta's cells are asked for, as before;
//   5. `regionByCells` walks the same cells.
// READ, not held by a test of its own: `easedTempPicture` (src/data/stepSeam.ts) walks by `cellsIn` too.
// What this does not hold: the Map's words, a Live visit and what a browser does.
import { describe, expect, it } from 'vitest';
import { cellsIn, parseFieldsMeta, type FieldLayer, type Picture } from '../src/data/fields';
import { cellsMeeting, regionByCells } from '../src/data/regions';

const PICTURE: Picture = { width: 4, height: 4, channels: 1, data: Uint8Array.from({ length: 16 }, () => 90) };
const metaOf = (columns: number, rows: number) =>
  parseFieldsMeta({
    grid: { projection: 'lambert_conformal', earthRadiusMetres: 6371229, standardParallel: 38.5, referenceLatitude: 38.5, centralLongitude: -97.5, firstPoint: { latitude: 21.138, longitude: -122.72 }, cellMetres: 3000 },
    layers: { cloud: { columns, rows, stride: 1, centreOfFirstCell: 0, noData: 255, channels: [{ offset: 0, step: 1 }] } },
  });
/** How many cells a walk asked for, and how many it found at 80 percent or more. */
const walk = (columns: number, rows: number): { asked: number; found: number } => {
  let asked = 0;
  const met = cellsMeeting(null, metaOf(columns, rows), 'cloud', PICTURE, (cell) => {
    asked += 1;
    return (cell(0) ?? 0) >= 80;
  });
  return { asked, found: met.latitude.length };
};

describe('a walk of a layer cells goes no further than the picture (12.3)', () => {
  it('cellsIn: what the meta says, and no more than the picture has', () => {
    const layer = (columns: number, rows: number): FieldLayer => metaOf(columns, rows).layers.cloud!;
    expect(cellsIn(layer(4, 4), PICTURE)).toEqual({ columns: 4, rows: 4 });
    expect(cellsIn(layer(1e9, 4), PICTURE)).toEqual({ columns: 4, rows: 4 });
    expect(cellsIn(layer(4, 1e9), PICTURE)).toEqual({ columns: 4, rows: 4 });
    expect(cellsIn(layer(1e9, 1e9), PICTURE)).toEqual({ columns: 4, rows: 4 });
    expect(cellsIn(layer(2, 3), PICTURE)).toEqual({ columns: 2, rows: 3 });
    expect(cellsIn(layer(-1e9, -1), PICTURE)).toEqual({ columns: 0, rows: 0 });
  });

  it('a true meta: the 16 cells are asked for and found', () => {
    expect(walk(4, 4)).toEqual({ asked: 16, found: 16 });
  });

  it('a meta of 1,000,000 columns: the 16 cells of the picture are asked for, and found', () => {
    expect(walk(1e6, 4)).toEqual({ asked: 16, found: 16 });
  });

  it('a meta of 1,000,000 rows: 16 cells are asked for; none of them is in the picture', () => {
    expect(walk(4, 1e6)).toEqual({ asked: 16, found: 0 });
  });

  it('a meta of fewer cells than the picture: the cells the meta says', () => {
    expect(walk(2, 3).asked).toBe(6);
  });

  it('regionByCells walks the same cells', () => {
    let asked = 0;
    const region = regionByCells({ states: [] }, metaOf(1e6, 4), 'cloud', PICTURE, (cell) => {
      asked += 1;
      return (cell(0) ?? 0) >= 80;
    });
    expect([asked, region]).toEqual([16, null]);
  });
});
