// `ice`'s icicles (kit/spec/MOTION.md 3.11: "about 16 icicles on its underside"): a first form in place of the stand-in's box (Brandon's order of Dec 11, 2026: the missing parts first).
import { describe, expect, it } from 'vitest';
import { iciclesDress, registerFamilyParts } from '../src/world/family';
import { iciclesMesh, openEdges, triangleCount } from '../src/world/family/geometry';
import { BUDGET, ICICLES } from '../src/world/family/settings';

const W = 0.35, H = 0.1, D = 0.08;

describe('family-icicles: the icicles under the cloud of ice', () => {
  it('is the family\'s to draw: the row is registered, so the stand-in\'s box is not drawn', () => {
    const names: string[] = [];
    registerFamilyParts((name) => { names.push(name); });
    expect(names).toContain(ICICLES.row);
    expect(ICICLES.row).toBe('ice-icicles');
  });

  it('is sixteen closed rods in one mesh, inside a large object\'s triangles, every number finite', () => {
    const mesh = iciclesMesh(W, H, D);
    expect(ICICLES.list.length).toBe(16);
    expect(openEdges(mesh)).toBe(0);
    expect(triangleCount(mesh)).toBe(16 * 2 * ICICLES.steps * (ICICLES.rings + 1));
    expect(triangleCount(mesh)).toBeLessThanOrEqual(BUDGET.medium.triangles);
    for (const v of mesh.positions) expect(Number.isFinite(v)).toBe(true);
    for (const v of mesh.normals) expect(Number.isFinite(v)).toBe(true);
  });

  it('hangs from the box\'s top: every root above it, the longest point half a box width under it at the most', () => {
    const mesh = iciclesMesh(W, H, D);
    let top = -Infinity, foot = Infinity, left = Infinity, right = -Infinity;
    for (let v = 0; v < mesh.positions.length; v += 3) { left = Math.min(left, mesh.positions[v]); right = Math.max(right, mesh.positions[v]); foot = Math.min(foot, mesh.positions[v + 1]); top = Math.max(top, mesh.positions[v + 1]); }
    expect(top).toBeGreaterThan(H / 2);
    expect(H / 2 - foot).toBeLessThanOrEqual(0.5 * W);
    expect(H / 2 - foot).toBeGreaterThan(0.3 * W);
    expect(right - left).toBeGreaterThan(0.95 * W); expect(right - left).toBeLessThan(1.15 * W);
  });

  it('is one draw of clear glass with no light of its own', () => {
    const { piece, dress } = iciclesDress(W, H, D);
    expect(piece.draws).toBe(1);
    expect(dress.body).toBe('solid');
    expect(dress.fire).toBeUndefined(); expect(dress.inner).toBeUndefined(); expect(dress.milk).toBeUndefined();
    expect(dress.glint).toEqual(ICICLES.glass.glint);
  });
});
