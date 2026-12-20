// The aurora grid: a value outside 0 to 100 takes no part, and a grid with no rows or no columns is not a grid (12.3).
//
// STATED (kit/spec DATA 4.5): "Values are whole numbers from 0 to 100 on a 1 degree grid." Rule 4 shows the northern
// lights from 30 up.
// READ before this file: `auroraAt` took the highest value in reach whatever it was, so one cell at 1,000,000,000 in
// the kept copy gave a clear night its northern lights; `parseAurora` held only `values.length === rows * columns`,
// so `rows` 1,000,000,000 with `columns` 0 and no values passed, and every place then walked a thousand million rows.
//   1. a value over 100 or under 0 in reach takes no part: the next highest value in reach is the number;
//   2. with no other value in reach the number is null, and rule 4 is false;
//   3. 0, 30 and 100 are read as they were;
//   4. a grid with `rows` or `columns` of 0, under 0 or not whole is a ShapeError; the real shape still parses.
import { describe, expect, it } from 'vitest';
import { AURORA_FROM, AURORA_VALUE_MOST, auroraAt, kindOf, type KindInputs } from '../src/data/codes';
import { ShapeError, parseAurora } from '../src/data/parse';

const T = Date.parse('2026-01-19T05:00:00Z');
const DENVER: [number, number] = [39.7392, -104.9903];
// Whole degrees, 54 to 24 north and 126 to 66 west (31 by 61), as the data repo publishes it.
const at = (lat: number, lon: number): number => (54 - lat) * 61 + (lon - -126);
const grid = (cells: [number, number, number][]) => {
  const values = new Array<number>(31 * 61).fill(0);
  for (const [lat, lon, value] of cells) values[at(lat, lon)] = value;
  return { observation: T - 600000, north: 54, south: 24, west: -126, east: -66, rows: 31, columns: 61, values };
};
const night: KindInputs = { code: 'skc', day: false, intensity: 'moderate', moon: null, sunAltitudeDeg: -40, inTornadoWarning: false, inThunderstormWarning: false, skyCoverPercent: 10, auroraA: null, windMph: 5, gustMph: null, tempF: 40, feelsF: 38 };

describe('an aurora value outside 0 to 100 takes no part (12.3)', () => {
  it('names the highest value the source can send', () => {
    expect(AURORA_VALUE_MOST).toBe(100);
  });
  it.each([1e9, 101, 100.5, -1, -1e9])('a cell at %d in reach is passed over for the next highest', (wrong) => {
    expect(auroraAt(grid([[43, -105, wrong], [42, -105, 12]]), ...DENVER, T)).toBe(12);
  });
  it.each([1e9, 101, -1])('a cell at %d does not give a clear night its northern lights', (wrong) => {
    const a = auroraAt(grid([[43, -105, wrong]]), ...DENVER, T);
    expect(a).toBe(0);
    expect(kindOf({ ...night, auroraA: a })?.kind).not.toBe('northern_lights');
  });
  it('with every value in reach outside the bounds the number is null', () => {
    const values = new Array<number>(31 * 61).fill(250);
    expect(auroraAt({ observation: T - 600000, north: 54, south: 24, west: -126, east: -66, rows: 31, columns: 61, values }, ...DENVER, T)).toBeNull();
  });
  it.each([0, AURORA_FROM, 60, 100])('a cell at %d is read as it was', (right) => {
    expect(auroraAt(grid([[43, -105, right]]), ...DENVER, T)).toBe(right);
  });
  it('a true 60 still gives the northern lights', () => {
    expect(kindOf({ ...night, auroraA: auroraAt(grid([[43, -105, 60]]), ...DENVER, T) })?.kind).toBe('northern_lights');
  });
});

describe('an aurora grid with no rows or no columns is not a grid (12.3)', () => {
  const reply = (rows: unknown, columns: unknown, values: unknown[]) => ({ observation: '2026-01-19T04:50:00Z', north: 54, south: 24, west: -126, east: -66, rows, columns, values });
  it.each([
    [1e9, 0],
    [0, 1e9],
    [0, 0],
    [-1, -6],
    [1.5, 4],
  ])('rows %d and columns %d are a ShapeError', (rows, columns) => {
    const count = Math.max(0, Math.round(rows * columns));
    expect(() => parseAurora(reply(rows, columns, new Array<number>(count > 100 ? 0 : count).fill(0)))).toThrow(ShapeError);
  });
  it('the shape the data repo publishes still parses', () => {
    const parsed = parseAurora(reply(31, 61, new Array<number>(31 * 61).fill(0)));
    expect([parsed.rows, parsed.columns, parsed.values.length]).toEqual([31, 61, 1891]);
  });
  it('one row of three still parses', () => {
    expect(parseAurora(reply(1, 3, [0, 40, 0])).values).toEqual([0, 40, 0]);
  });
});
