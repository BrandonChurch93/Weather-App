// ONE DRAW (the lead's ruling of Dec 6, 2026, 7:58 PM MT, 4c: a Small thing is one draw, the table of
// kit/03-METHOD.md part 15). On numbers: every glyph is one piece or pieces joined under one dress, inside the
// glass's own count of pieces and the Small cap on triangles; the joined mesh names its pieces; a piece's light
// goes with its piece.
import { describe, expect, it } from 'vitest';
import { BUDGET } from '../src/world/family/settings';
import { ball } from '../src/world/small/geometry';
import { GLASS } from '../src/world/glass/settings';
import { drawsOf, piecesOf, type Moment } from '../src/world/small';
import { against, joinMeshes, lightIn } from '../src/world/small/join';
import { GLYPH_NAMES } from '../src/world/small/settings';

const SPAN = 0.02, PX = 30;
const now: Moment = { loop: 0.3, px: PX, windMph: 9 };

describe('one draw for a Small thing', () => {
  it('every glyph is one piece, or pieces joined under ONE dress with one anchor at most', () => {
    for (const name of GLYPH_NAMES) {
      const pieces = piecesOf(name, SPAN, 'small', PX)!;
      expect(drawsOf(pieces), name).toBe(BUDGET.small.draws);
      if (pieces.length === 1) continue;
      const dress = pieces[0].join?.dress;
      expect(dress, name).toBeDefined();
      for (const piece of pieces) expect(piece.join?.dress, `${name} ${piece.key}`).toBe(dress);
      expect(pieces.filter((piece) => piece.join?.anchor).length, name).toBeLessThanOrEqual(1);
    }
  });
  it('a joined glyph holds no more pieces than the glass places in one draw, and no more triangles than a Small thing may', () => {
    for (const name of GLYPH_NAMES) {
      const pieces = piecesOf(name, SPAN, 'small', PX)!, { mesh, counts } = joinMeshes(pieces.map((piece) => piece.mesh()));
      const placed = counts.reduce((sum, count) => sum + count, 0);
      expect(placed, name).toBeLessThanOrEqual(GLASS.piecesMost);
      expect(mesh.indices.length / 3, name).toBeLessThanOrEqual(BUDGET.small.triangles);
      // Each piece's poses fill its places, in order (a piece of several lanes brings one per lane).
      pieces.forEach((piece, n) => { if (piece.lanes) expect(piece.lanes(now).length, `${name} ${piece.key}`).toBe(counts[n]); else expect(counts[n], `${name} ${piece.key}`).toBe(1); });
    }
  });
  it('the joined mesh names every piece, counted on from the meshes before it', () => {
    const a = ball(1, 6, 4), b = ball(2, 6, 4), two = joinMeshes([a, b]), { mesh, counts } = joinMeshes([two.mesh, a]);
    expect(two.counts).toEqual([1, 1]);
    expect(counts).toEqual([2, 1]);
    const va = a.radius.length, vb = b.radius.length;
    expect(mesh.radius.length).toBe(2 * va + vb);
    expect(mesh.indices.length).toBe(2 * a.indices.length + b.indices.length);
    expect(Array.from(new Set(mesh.piece!.subarray(0, va)))).toEqual([0]);
    expect(Array.from(new Set(mesh.piece!.subarray(va, va + vb)))).toEqual([1]);
    expect(Array.from(new Set(mesh.piece!.subarray(va + vb)))).toEqual([2]);
  });
  it('a piece stands against the anchor, and its light turns and moves with it', () => {
    const anchor = { x: 0.1, y: -0.2, z: 0, turn: 0, size: 1 }, stand = against({ x: 0.3, y: 0.1, z: 0.05, turn: Math.PI / 2, size: 2 }, anchor)!;
    expect([stand.x, stand.y, stand.z]).toEqual([0.3 - 0.1, 0.1 + 0.2, 0.05]);
    const lit = lightIn({ at: [1, 0, 0], radiusM: 0.5, amount: 3 }, stand, anchor, 10);
    // Turned a quarter and doubled: (1, 0) goes to (0, 2); then the piece's place, in metres.
    expect(lit.at[0]).toBeCloseTo(stand.x * 10, 9);
    expect(lit.at[1]).toBeCloseTo(2 + stand.y * 10, 9);
    expect(lit.at[2]).toBeCloseTo(0.5, 9);
    expect(lit.radiusM).toBe(1);
    expect(lit.amount).toBe(3);
    // A light given in the body's own space moves by the anchor alone.
    expect(lightIn({ at: [1, 1, 1], radiusM: 0.5, amount: 3 }, null, anchor, 10).at).toEqual([1 - 1, 1 + 2, 1]);
    expect(against(null, anchor)).toBeNull();
  });
});
