// The kinds' thermometers (the lead's D300, item 3): one glass body with its liquid inside, registered under the kind's row, the liquid at the stage's level.
import { describe, expect, it } from 'vitest';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { createThermometerDrawer, registerFamilyParts, thermometerLevel, thermometerPieces } from '../src/world/family/index';
import { bulbTubeMesh, openEdges, volume } from '../src/world/family/geometry';
import { KIND_THERMOMETERS, THERMOMETER } from '../src/world/family/settings';
import { readJson } from './helpers';

const WIDTH_M = 0.028, HEIGHT_M = 0.28;
const span = (mesh: { positions: Float32Array }, axis: 0 | 1): [number, number] => { let low = Infinity, high = -Infinity; for (let v = axis; v < mesh.positions.length; v += 3) { low = Math.min(low, mesh.positions[v]); high = Math.max(high, mesh.positions[v]); } return [low, high]; };

describe("the kinds' thermometers", () => {
  it('registers each kind\'s row once', () => {
    const names: string[] = [];
    registerFamilyParts((name) => { names.push(name); });
    for (const kind of Object.values(KIND_THERMOMETERS)) expect(names.filter((name) => name === kind.row)).toHaveLength(1);
    expect(new Set(names).size).toBe(names.length);
  });
  it('lists the rows as built, in the family\'s folder, each saying what it still lacks', () => {
    const parts = readJson<{ parts: { name: string; unit: string; state: string; file: string; says: string }[] }>('parts/PARTS.json').parts;
    for (const [kind, set] of Object.entries(KIND_THERMOMETERS)) {
      const part = parts.find((p) => p.name === set.row);
      expect(part, set.row).toBeTruthy();
      expect(part!.unit).toBe(kind);
      expect(part!.state).toBe('built');
      expect(part!.file).toBe('src/world/family/index.ts');
      expect(part!.says).toMatch(/LACKS/);
    }
  });
  it('is a closed round body as tall as asked: a bulb under a narrower tube', () => {
    const mesh = bulbTubeMesh(-0.14, 0.14, 0.02, 0.01, 48, 12);
    expect(openEdges(mesh)).toBe(0);
    expect(volume(mesh)).toBeGreaterThan(0);
    expect(span(mesh, 1)[0]).toBeCloseTo(-0.14, 6);
    expect(span(mesh, 1)[1]).toBeCloseTo(0.14, 6);
    expect(span(mesh, 0)[1]).toBeCloseTo(0.02, 4);
    for (let v = 0; v < mesh.positions.length; v += 3) if (mesh.positions[v + 1] > -0.1) expect(Math.hypot(mesh.positions[v], mesh.positions[v + 2])).toBeLessThanOrEqual(0.01 + 1e-9);
  });
  it('keeps the liquid inside the glass, its top by the stage\'s level', () => {
    for (const kind of Object.keys(KIND_THERMOMETERS) as (keyof typeof KIND_THERMOMETERS)[]) {
      const tops: number[] = [];
      for (const level of [0, 0.2, 0.7, 1]) {
        const { glass, liquid } = thermometerPieces(kind, WIDTH_M, HEIGHT_M, level);
        expect(openEdges(glass.piece.mesh)).toBe(0);
        expect(openEdges(liquid.piece.mesh)).toBe(0);
        const g = span(glass.piece.mesh, 1), l = span(liquid.piece.mesh, 1);
        expect(g[0]).toBeCloseTo(-HEIGHT_M / 2, 6);
        expect(g[1]).toBeCloseTo(HEIGHT_M / 2, 6);
        expect(l[0]).toBeGreaterThan(g[0]);
        expect(l[1]).toBeLessThan(g[1]);
        expect(span(liquid.piece.mesh, 0)[1]).toBeLessThan(span(glass.piece.mesh, 0)[1]);
        tops.push(l[1]);
      }
      for (let k = 1; k < tops.length; k++) expect(tops[k]).toBeGreaterThan(tops[k - 1]);
    }
  });
  it('dresses the glass clear and less than whole, the liquid with a white body its colour is taken from, and gives neither a light of its own', () => {
    for (const kind of Object.keys(KIND_THERMOMETERS) as (keyof typeof KIND_THERMOMETERS)[]) {
      const K = KIND_THERMOMETERS[kind], { glass, liquid } = thermometerPieces(kind, WIDTH_M, HEIGHT_M, 0.5);
      expect(glass.piece.opacity).toBe(THERMOMETER.glass.opacity);
      expect(glass.piece.opacity!).toBeLessThan(1);
      expect(glass.dress.absorbPerM).toBeUndefined();
      expect(glass.dress.blur).toBe(K.blur);
      expect(glass.dress.glint).toEqual(THERMOMETER.glass.glint);
      expect(liquid.dress.milk).toBeTruthy();
      const per = liquid.dress.absorbPerM!; for (const c of [1, 2]) expect(per[c] / K.across[c]).toBeCloseTo(per[0] / K.across[0], 6);
      for (const dress of [glass.dress, liquid.dress]) { expect(dress.fire).toBeUndefined(); expect(dress.inner).toBeUndefined(); expect(dress.body).toBe('solid'); expect(dress.grade).toBe('full'); }
    }
    // Hot's liquid keeps the red and cold's the blue.
    expect(KIND_THERMOMETERS.hot.across[0]).toBeLessThan(KIND_THERMOMETERS.hot.across[2]);
    expect(KIND_THERMOMETERS.cold.across[2]).toBeLessThan(KIND_THERMOMETERS.cold.across[0]);
  });
  it('reads the level the stage gives, held between empty and full, a half where it gives none', () => {
    const object = (values: Record<string, unknown>) => ({ values }) as unknown as Parameters<typeof thermometerLevel>[0];
    expect(thermometerLevel(object({ levelShare: 0.7 }))).toBe(0.7);
    expect(thermometerLevel(object({ levelShare: 4 }))).toBe(1);
    expect(thermometerLevel(object({ levelShare: -1 }))).toBe(0);
    expect(thermometerLevel(object({}))).toBe(0.5);
    expect(thermometerLevel(object({ levelShare: Number.NaN }))).toBe(0.5);
  });
  it('draws in the glass\'s three passes', () => {
    const drawer = createThermometerDrawer('hot')({ renderer: {} } as unknown as Parameters<ReturnType<typeof createThermometerDrawer>>[0]);
    expect(drawer.passes).toEqual(GLASS_PASSES);
    expect(drawer.info?.()).toMatchObject({ family: 'kind-thermometer', kind: 'hot' });
  });
});
