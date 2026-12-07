// `cold`'s crystal (the lead's D300, item 3; kit/spec/MOTION.md 3.18): one closed body of clear glass with six arms, registered under its row, turning one arm spacing a loop.
import { describe, expect, it } from 'vitest';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { createCrystalDrawer, crystalDress, registerFamilyParts } from '../src/world/family/index';
import { crystalMesh, openEdges, triangleCount, volume } from '../src/world/family/geometry';
import { crystalTurn, loopAt } from '../src/world/family/motion';
import { CRYSTAL } from '../src/world/family/settings';
import { readJson } from './helpers';

const HEIGHT_M = 0.36;
const span = (mesh: { positions: Float32Array }, axis: 0 | 1 | 2): [number, number] => { let low = Infinity, high = -Infinity; for (let v = axis; v < mesh.positions.length; v += 3) { low = Math.min(low, mesh.positions[v]); high = Math.max(high, mesh.positions[v]); } return [low, high]; };

describe("cold's crystal", () => {
  it('registers its row once', () => {
    const names: string[] = [];
    registerFamilyParts((name) => { names.push(name); });
    expect(names.filter((name) => name === CRYSTAL.row)).toHaveLength(1);
    expect(new Set(names).size).toBe(names.length);
  });
  it('lists the row as built, in the family\'s folder, saying what it still lacks', () => {
    const part = readJson<{ parts: { name: string; unit: string; state: string; file: string; says: string }[] }>('parts/PARTS.json').parts.find((p) => p.name === CRYSTAL.row);
    expect(part).toBeTruthy();
    expect(part!.unit).toBe('cold');
    expect(part!.state).toBe('built');
    expect(part!.file).toBe('src/world/family/index.ts');
    expect(part!.says).toMatch(/LACKS/);
  });
  it('is closed bodies in one mesh, as tall as asked, an arm straight up and one straight down, narrower than tall', () => {
    const mesh = crystalMesh(HEIGHT_M);
    expect(openEdges(mesh)).toBe(0);
    expect(volume(mesh)).toBeGreaterThan(0);
    expect(span(mesh, 1)[0]).toBeCloseTo(-HEIGHT_M / 2, 6);
    expect(span(mesh, 1)[1]).toBeCloseTo(HEIGHT_M / 2, 6);
    // Six arms 60 degrees apart: the widest reach is the side arms', cos 30 of the height.
    expect(span(mesh, 0)[1]).toBeCloseTo((HEIGHT_M / 2) * Math.cos(Math.PI / 6), 3);
    expect(span(mesh, 0)[0]).toBeCloseTo(-span(mesh, 0)[1], 6);
    // A plate of ice, and no ball at its middle: the hub is smaller than a spine's foot, and nothing is deeper than the widest blade flattened.
    expect(CRYSTAL.hubShare).toBe(0.02); expect(CRYSTAL.hubShare).toBeLessThan(CRYSTAL.spine.footShare);
    // Its depth to the bit: the widest ring of all its fingers, flattened by `depthShare`. A blade's rings stand at `twig.rows`, so its widest ring is reckoned as the mesh cuts it (not the swell's own peak, where no ring stands).
    const L = HEIGHT_M / 2, T = CRYSTAL.twig;
    const widestRing = (long: number): number => { const wide = L * long * T.wideShare, root = wide * T.rootShare, tip = Math.min(L * T.tipShare, root); return Math.max(root, ...T.rows.map((u) => Math.max(tip, root * (1 - u) + (wide - root) * Math.pow(Math.sin(Math.PI * u), T.swell)))); };
    expect(span(mesh, 2)[1]).toBeCloseTo(CRYSTAL.depthShare * Math.max(L * CRYSTAL.spine.footShare, ...CRYSTAL.twigs.map(([, long]) => widestRing(long))), 8);
    expect(span(mesh, 2)[0]).toBeCloseTo(-span(mesh, 2)[1], 6);
    // The crystal's cost, pinned at the number authored (the lead's order of Dec 6, 2026, 7:00 PM MT: closed to cost).
    expect(triangleCount(mesh)).toBe(13120);
    for (const v of mesh.normals) expect(Number.isFinite(v)).toBe(true);
  });
  it('is the same body turned by an arm spacing: every vertex has its like 60 degrees on', () => {
    const mesh = crystalMesh(HEIGHT_M), c = Math.cos(Math.PI / 3), s = Math.sin(Math.PI / 3), seen = new Set<string>();
    const key = (x: number, y: number, z: number) => `${Math.round(x * 1e5)}|${Math.round(y * 1e5)}|${Math.round(z * 1e5)}`;
    for (let v = 0; v < mesh.positions.length; v += 3) seen.add(key(mesh.positions[v], mesh.positions[v + 1], mesh.positions[v + 2]));
    let lost = 0;
    for (let v = 0; v < mesh.positions.length; v += 3) { const x = mesh.positions[v], y = mesh.positions[v + 1]; if (Math.hypot(x, y) <= (HEIGHT_M / 2) * CRYSTAL.hubShare) continue; const tx = c * x - s * y, ty = s * x + c * y; let found = false; for (const dx of [-1e-5, 0, 1e-5]) for (const dy of [-1e-5, 0, 1e-5]) found ||= seen.has(key(tx + dx, ty + dy, mesh.positions[v + 2])); if (!found) lost += 1; }
    expect(lost).toBe(0);
  });
  it('keeps every twig shorter than its place on the arm is far from the hub, so no two arms\' twigs cross', () => {
    for (const [at, long] of CRYSTAL.twigs) { expect(long).toBeLessThan(at); expect(at).toBeLessThan(1); }
    // At 60 degrees a twig runs level with the next arm and at 0 it lies on its own: the authored lean is 50, pinned.
    expect(CRYSTAL.twig.deg).toBe(50);
    expect(CRYSTAL.sub.deg).toBe(50);
    // Blades with a body, not wire (the lead's word of Dec 6, 2026, 7:00 PM MT): the authored thickness, pinned.
    expect([CRYSTAL.spine.footShare, CRYSTAL.spine.tipShare, CRYSTAL.twig.wideShare, CRYSTAL.twig.rootShare, CRYSTAL.twig.swell]).toEqual([0.055, 0.014, 0.24, 0.25, 0.1]);
    expect(CRYSTAL.twig.rows).toEqual([0.12, 0.4, 0.7, 0.84]);
  });
  it('is dressed as clear glass, less than whole, with nothing in it and no light of its own', () => {
    const { piece, dress } = crystalDress(HEIGHT_M);
    expect(piece.opacity).toBe(CRYSTAL.glass.opacity);
    expect(piece.opacity!).toBeLessThan(1);
    expect(dress.milk).toBeUndefined();
    expect(dress.absorbPerM).toBeUndefined();
    expect(dress.fire).toBeUndefined();
    expect(dress.inner).toBeUndefined();
    expect(dress.body).toBe('solid');
    expect(dress.grade).toBe('full');
    expect(dress.glint).toEqual(CRYSTAL.glass.glint);
  });
  it('turns one arm spacing a loop, so the loop closes', () => {
    // It starts three quarters of an arm spacing on, so an arm is upright a quarter of the way through the loop (frame 600, where the unit is judged, is 2.5 bars of the 2 bar loop).
    expect(crystalTurn(0)).toBeCloseTo(Math.PI / 4, 12);
    expect(crystalTurn(1) - crystalTurn(0)).toBeCloseTo(Math.PI / 3, 12);
    expect(crystalTurn(loopAt(2.5))).toBeCloseTo(Math.PI / 3, 12);
  });
  it('draws in the glass\'s three passes', () => {
    const drawer = createCrystalDrawer()({ renderer: {} } as unknown as Parameters<ReturnType<typeof createCrystalDrawer>>[0]);
    expect(drawer.passes).toEqual(GLASS_PASSES);
    expect(drawer.info?.()).toMatchObject({ family: 'kind-crystal', kind: 'cold' });
  });
});
