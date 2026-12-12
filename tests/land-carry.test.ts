// THE CARRY (src/world/land/cross.ts; kit/spec/MOTION.md 9.4, Map to Storm: "The slab under the cell becomes the Storm
// page's slab"): the stage's ride hands a slab five numbers and the land draws its body grown about the point they name.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CARRY, carriedBy, carryDropM, carryInto, chartStands, countryStands, pieceIn } from '../src/world/land/cross';

const five = { carryGrow: 4, carryX: 0.3, carryZ: -0.2, carryFromX: 1, carryFromZ: 2 };
const at = (m: number[], p: readonly [number, number, number]): number[] => [0, 1, 2].map((row) => m[row]! * p[0] + m[4 + row]! * p[1] + m[8 + row]! * p[2] + m[12 + row]!);
const shift = (x: number, y: number, z: number): number[] => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];

describe('the carry of a slab', () => {
  it('a slab with no numbers, with one missing or with a growth that is no size is not carried', () => {
    expect(carriedBy({})).toBeNull();
    expect(carriedBy({ values: {} })).toBeNull();
    for (const name of Object.keys(five)) expect(carriedBy({ values: { ...five, [name]: undefined } })).toBeNull();
    for (const grow of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) expect(carriedBy({ values: { ...five, carryGrow: grow } })).toBeNull();
    expect(carriedBy({ values: five })).toEqual({ grow: 4, from: [1, 2], to: [0.3, -0.2] });
  });
  it('the named point goes to its place, every other point stands `grow` times as far from it, heights grow about the sea', () => {
    const carried = carriedBy({ values: five })!, model = shift(0.5, -0.01, 0.25);
    carryInto(model, carried);
    // The body's point that stood at (1, 0, 2) at rest: its own point (0.5, 0.01, 1.75) under the rest's shift.
    const named = at(model, [0.5, 0.01, 1.75]);
    expect(named[0]).toBeCloseTo(0.3, 12); expect(named[1]).toBeCloseTo(0, 12); expect(named[2]).toBeCloseTo(-0.2, 12);
    const other = at(model, [0.6, 0.06, 1.5]);
    expect(other[0]).toBeCloseTo(0.3 + 4 * 0.1, 12); expect(other[1]).toBeCloseTo(4 * 0.05, 12); expect(other[2]).toBeCloseTo(-0.2 - 4 * 0.25, 12);
  });
  it('two bodies of one ground lie on each other in every frame: the Map\'s grown times to the power s, the piece times to the power s less 1', () => {
    // The piece is the Map's ground grown `times` about the cell's place and laid with that place on its own rest point.
    const times = 37, cell: [number, number] = [0.42, -0.13], rest: [number, number] = [0, 0.05], ground: [number, number, number] = [0.61, 0.004, -0.3];
    const onPiece: [number, number, number] = [rest[0] + times * (ground[0] - cell[0]), times * ground[1], rest[1] + times * (ground[2] - cell[1])];
    for (let k = 0; k <= 8; k++) {
      const s = k / 8, to: [number, number] = [cell[0] + (rest[0] - cell[0]) * s, cell[1] + (rest[1] - cell[1]) * s];
      const map = shift(0, 0, 0), piece = shift(0, 0, 0);
      carryInto(map, { grow: times ** s, from: cell, to });
      carryInto(piece, { grow: times ** (s - 1), from: rest, to });
      const a = at(map, ground), b = at(piece, onPiece);
      for (let c = 0; c < 3; c++) expect(a[c]).toBeCloseTo(b[c]!, 9);
    }
  });
  it('the country round the piece stands whole to where its going begins, is under the sea where the stage takes it out, and has no step between', () => {
    expect(countryStands({})).toBe(1);
    expect(countryStands({ values: { carryShare: 0 } })).toBe(1);
    expect(countryStands({ values: { carryShare: CARRY.sinksFrom } })).toBe(1);
    expect(countryStands({ values: { carryShare: CARRY.goneAt } })).toBe(0);
    expect(countryStands({ values: { carryShare: 1 } })).toBe(0);
    let last = 1, most = 0;
    for (let k = 0; k <= 240; k++) { const now = countryStands({ values: { carryShare: k / 240 } }); expect(now).toBeLessThanOrEqual(last); most = Math.max(most, last - now); last = now; }
    expect(most).toBeLessThan(1 / 50);
  });
  it('the country goes under slowly through its low ground and never in a step', () => {
    const low = 0.07, highest = 0.19, under = 0.02, L = CARRY.low;
    expect(carryDropM(1, low, highest, under)).toBe(0);
    expect(carryDropM(0, low, highest, under)).toBeCloseTo(-(highest + under), 9);
    // The water is just under the low ground when the slow climb begins and over it when it ends.
    expect(carryDropM(1 - L.from, low, highest, under)).toBeCloseTo(-(low - L.underM), 9);
    expect(carryDropM(1 - L.to, low, highest, under)).toBeCloseTo(-(low + L.overM), 9);
    // Frame by frame (240 a bar; the going is `goneAt - sinksFrom` of the way): never up, and the low ground's band
    // (from `underM` under it to `overM` over it) takes more than half the going.
    let last = 0, inBand = 0, steps = 0;
    for (let k = 0; k <= 480; k++) {
      const now = carryDropM(1 - k / 480, low, highest, under);
      expect(now).toBeLessThanOrEqual(last + 1e-12);
      if (-now >= low - L.underM - 1e-9 && -now <= low + L.overM + 1e-9) inBand += 1;
      last = now; steps += 1;
    }
    expect(inBand / steps).toBeGreaterThan(0.5);
  });
  it('the Map\'s clouds ride the carried country', () => {
    expect(readFileSync('src/world/land/clouds.ts', 'utf8')).toMatch(/carryInto\(model\.elements, carried\)/);
  });
  it('the Rain layer\'s light on the land goes with the cell\'s glass: whole with no carry, none before the camera is near, never up again', () => {
    expect(chartStands({})).toBe(1);
    expect(chartStands({ values: { carryShare: 0 } })).toBe(1);
    expect(chartStands({ values: { carryShare: CARRY.chart[1] } })).toBe(0);
    expect(CARRY.chart[1]).toBeLessThanOrEqual(0.5);
    let last = 1;
    for (let s = 0; s <= 1.0001; s += 0.01) { const now = chartStands({ values: { carryShare: s } }); expect(now).toBeLessThanOrEqual(last + 1e-12); expect(last - now).toBeLessThan(0.06); last = now; }
    expect(readFileSync('src/world/land/index.ts', 'utf8')).toMatch(/far \* chartStands\(object\)/);
  });
  it('the Storm\'s piece is drawn where no share is told, and in a carry only past `pieceFrom`', () => {
    expect(pieceIn({})).toBe(true);
    expect(pieceIn({ values: { carryShare: CARRY.pieceFrom } })).toBe(false);
    expect(pieceIn({ values: { carryShare: CARRY.pieceFrom + 0.01 } })).toBe(true);
    expect(readFileSync('src/world/land/storm.ts', 'utf8')).toMatch(/if \(!pieceIn\(object\)\) return;/);
  });
  it('both drawers lay their body under the carry', () => {
    for (const file of ['src/world/land/index.ts', 'src/world/land/storm.ts']) expect(readFileSync(file, 'utf8')).toMatch(/carryInto\(model\.elements, carried\)/);
  });
});
