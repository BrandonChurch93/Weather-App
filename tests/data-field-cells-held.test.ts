// THE REGIONS ARE JUDGED ON CELLS HELD TO THE BOUNDS OF THEIR LAYER, AND A WIND LAYER'S PARTS ARE READ BY NAME.
// FOUND Dec 19, 2026 in the rows of a read only sweep of the data repo's files as the tree holds them (no live
// call). The hour's meta of the showcase day, asked as the wind map:
//   - with the `wind` layer's offsets or steps put at 1,000,000,000: no city's wind was read (held to its bounds
//     since Dec 18), and the headline still read "Wind across the Southwest." for "Wind across the Plains.";
//   - with the `wind` layer's first part gone: the north part was read as east and the gust as north, and the
//     line read "South at 148 mph in Omaha." for "South at 21 mph in Omaha."
// READ in src/data/regions.ts and src/data/fields.ts: the walks of every cell read `cellValue`, with no bounds;
// the parts of a layer were taken in the order they came, and a part that was no object was dropped, so the
// parts after it moved down by one. The meta names the wind's parts: east, north, gust.
// Held here, with pictures of 4 by 4 cells made by hand:
//   1. `cellHeld`: inside the bounds of its layer a cell is the number `cellValue` gives; outside them it is
//      absent; a wind cell whose two parts make over 200 mph has no east and no north, and keeps its gust;
//      a layer with no bounds here (`rain`, `pres`) is as it was;
//   2. `cellsMeeting` and `regionByCells` judge on cells held so;
//   3. a `wind` layer named east, north, gust, or not named, or of two parts, is read as it was; one whose
//      names are not in that order is not read, and the other layers of the meta are;
//   4. a layer with a part that is no object is not read.
// What this does not hold: the Map's words (the headline rules are in mapWords.ts and are as they were), the
// pictures the Map draws its colours from, a Live visit and what a browser does.
import { describe, expect, it } from 'vitest';
import { WIND_PART_NAMES, cellHeld, cellValue, parseFieldsMeta, type Picture } from '../src/data/fields';
import { cellsMeeting, regionByCells } from '../src/data/regions';

const GRID = { projection: 'lambert_conformal', earthRadiusMetres: 6371229, standardParallel: 38.5, referenceLatitude: 38.5, centralLongitude: -97.5, firstPoint: { latitude: 21.138, longitude: -122.72 }, cellMetres: 3000 };
const metaOf = (layers: Record<string, unknown[]>) =>
  parseFieldsMeta({ grid: GRID, layers: Object.fromEntries(Object.entries(layers).map(([name, channels]) => [name, { columns: 4, rows: 4, stride: 1, centreOfFirstCell: 0, noData: 255, channels }])) });
/** A picture of 4 by 4 cells with one byte list for every cell. */
const uniform = (...cell: number[]): Picture => ({ width: 4, height: 4, channels: cell.length, data: Uint8Array.from({ length: 16 * cell.length }, (_, i) => cell[i % cell.length]!) });
const WIND = [{ name: 'east', offset: -127, step: 1 }, { name: 'north', offset: -127, step: 1 }, { name: 'gust', offset: 0, step: 1 }];
const held = (layer: string, channels: unknown[], picture: Picture, part = 0): number | null => cellHeld(layer, metaOf({ [layer]: channels }).layers[layer]!, picture, 1, 1, part);
const asItCame = (layer: string, channels: unknown[], picture: Picture, part = 0): number | null => cellValue(metaOf({ [layer]: channels }).layers[layer]!, picture, 1, 1, part);
const windy = (cell: (part: number) => number | null): boolean => {
  const east = cell(0), north = cell(1);
  return east !== null && north !== null && Math.hypot(east, north) >= 20;
};
const overcast = (cell: (part: number) => number | null): boolean => (cell(0) ?? 0) >= 88;

describe('a cell held to the bounds of its layer (12.3)', () => {
  it('inside the bounds it is the number it was', () => {
    expect(held('temp', [{ offset: -60, step: 0.75 }], uniform(100))).toBe(15);
    expect(held('cloud', [{ offset: 0, step: 1 }], uniform(100))).toBe(100);
    expect(held('wind', WIND, uniform(147, 127, 30), 0)).toBe(20);
    expect(held('wind', WIND, uniform(147, 127, 30), 1)).toBe(0);
    expect(held('wind', WIND, uniform(147, 127, 30), 2)).toBe(30);
  });
  it('outside them it is absent, where the cell as it came is a number', () => {
    const cases: [string, unknown[], Picture, number][] = [
      ['temp', [{ offset: 1e9, step: 0.75 }], uniform(100), 0],
      ['temp', [{ offset: -60, step: 1 }], uniform(254), 0],
      ['cloud', [{ offset: 0, step: 1 }], uniform(200), 0],
      ['cloud', [{ offset: 0, step: -1 }], uniform(20), 0],
      ['wind', WIND.map((part) => ({ ...part, offset: 1e9 })), uniform(147, 127, 30), 0],
      ['wind', WIND.map((part) => ({ ...part, offset: 1e9 })), uniform(147, 127, 30), 1],
      ['wind', WIND.map((part) => ({ ...part, step: -1e9 })), uniform(147, 127, 30), 0],
      ['wind', WIND, uniform(147, 127, 251), 2],
    ];
    for (const [layer, channels, picture, part] of cases) {
      expect(asItCame(layer, channels, picture, part), `${layer} ${part}`).not.toBeNull();
      expect(held(layer, channels, picture, part), `${layer} ${part}`).toBeNull();
    }
  });
  it('a wind of over 200 mph made of two parts that are each inside has no east and no north; its gust is as it was', () => {
    const wide = [{ name: 'east', offset: -150, step: 2 }, { name: 'north', offset: -150, step: 2 }, { name: 'gust', offset: 0, step: 1 }];
    // East 150 and north 150: each inside -200 to 200, and 212 mph together.
    expect(asItCame('wind', wide, uniform(150, 150, 30), 0)).toBe(150);
    expect(held('wind', wide, uniform(150, 150, 30), 0)).toBeNull();
    expect(held('wind', wide, uniform(150, 150, 30), 1)).toBeNull();
    expect(held('wind', wide, uniform(150, 150, 30), 2)).toBe(30);
    // East 140 and north 140: 198 mph.
    expect(held('wind', wide, uniform(145, 145, 30), 0)).toBe(140);
    expect(held('wind', wide, uniform(145, 145, 30), 1)).toBe(140);
  });
  it('a layer with no bounds here is as it was', () => {
    expect(held('rain', [{ offset: 0, step: 1 }], uniform(200))).toBe(200);
    expect(held('pres', [{ offset: 900, step: 0.01, bytes: 2 }], uniform(255, 0, 0))).toBeCloseTo(900 + 0.01 * 65280, 6);
  });
  it('a cell with no data, or off the picture, is absent as it was', () => {
    expect(held('temp', [{ offset: -60, step: 0.75 }], uniform(255))).toBeNull();
    expect(cellHeld('temp', metaOf({ temp: [{ offset: -60, step: 0.75 }] }).layers.temp!, uniform(100), 9, 1)).toBeNull();
  });
});

describe('the walks of every cell judge on cells held so', () => {
  const met = (layer: string, channels: unknown[], picture: Picture, rule: (cell: (part: number) => number | null) => boolean): number =>
    cellsMeeting(null, metaOf({ [layer]: channels }), layer, picture, rule).latitude.length;
  it('wind of 20 mph in every cell: 16 cells are windy', () => {
    expect(met('wind', WIND, uniform(147, 127, 30), windy)).toBe(16);
  });
  it('the same picture under offsets of 1,000,000,000: no cell is windy (16 before)', () => {
    expect(met('wind', WIND.map((part) => ({ ...part, offset: 1e9 })), uniform(147, 127, 30), windy)).toBe(0);
  });
  it('the same picture under steps of -1,000,000,000: no cell is windy (16 before)', () => {
    expect(met('wind', WIND.map((part) => ({ ...part, step: -1e9 })), uniform(147, 127, 30), windy)).toBe(0);
  });
  it('cloud cover of 100 percent in every cell: 16 are overcast; of 200 percent: none (16 before)', () => {
    expect(met('cloud', [{ offset: 0, step: 1 }], uniform(100), overcast)).toBe(16);
    expect(met('cloud', [{ offset: 0, step: 1 }], uniform(200), overcast)).toBe(0);
  });
  it('regionByCells asks the same cells: a rule sees no number outside the bounds', () => {
    const seen: (number | null)[] = [];
    regionByCells({ states: [] }, metaOf({ cloud: [{ offset: 0, step: 1 }] }), 'cloud', uniform(200), (cell) => {
      seen.push(cell(0));
      return false;
    });
    expect(seen).toHaveLength(16);
    expect(seen.every((value) => value === null)).toBe(true);
  });
});

describe('the parts of a wind layer are read by name', () => {
  it('names them', () => {
    expect(WIND_PART_NAMES).toEqual(['east', 'north', 'gust']);
  });
  it('east, north, gust: read as it was', () => {
    expect(metaOf({ wind: WIND }).layers.wind!.parts).toEqual([{ offset: -127, step: 1 }, { offset: -127, step: 1 }, { offset: 0, step: 1 }]);
  });
  it('parts with no names: read as it was', () => {
    expect(metaOf({ wind: WIND.map(({ offset, step }) => ({ offset, step })) }).layers.wind!.parts).toHaveLength(3);
  });
  it('east and north alone: read as it was', () => {
    expect(metaOf({ wind: WIND.slice(0, 2) }).layers.wind!.parts).toHaveLength(2);
  });
  it('the first part gone (north, gust): no wind layer, and the other layers are read', () => {
    const meta = metaOf({ wind: WIND.slice(1), temp: [{ name: 'temperature', offset: -60, step: 0.75 }] });
    expect(meta.layers.wind).toBeUndefined();
    expect(meta.layers.temp).toBeDefined();
  });
  it('the parts in another order: no wind layer', () => {
    expect(metaOf({ wind: [WIND[1], WIND[0], WIND[2]] }).layers.wind).toBeUndefined();
    expect(metaOf({ wind: [WIND[0], WIND[2], WIND[1]] }).layers.wind).toBeUndefined();
  });
  it('a name is read for the wind alone: any other layer is read whatever its part is called', () => {
    expect(metaOf({ temp: [{ name: 'north', offset: -60, step: 0.75 }] }).layers.temp).toBeDefined();
  });
});

describe('a layer with a part that is no object is not read', () => {
  it.each([[null], ['x'], [7], [[]]])('a wind layer whose second part is %j (the gust was read as north before)', (part) => {
    const meta = metaOf({ wind: [WIND[0], part, WIND[2]], cloud: [{ offset: 0, step: 1 }] });
    expect(meta.layers.wind).toBeUndefined();
    expect(meta.layers.cloud).toBeDefined();
  });
  it('a layer whose first part is no object is not read, as it was', () => {
    expect(metaOf({ temp: ['x'] }).layers.temp).toBeUndefined();
  });
});
