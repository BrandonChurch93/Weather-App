// THE GUEST CODES' OWN BODIES, THE LAST SIX (the lead's word of Dec 11, 2026, 5:35 PM MT: so that no code stands on the stand-in row). First forms:
// I22 Rain and snow (the cloud, a drop at each side and a flake between), I23 Sleet (the cloud and three round beads), I26 Windy and cloudy (the cloud and two ribbons),
// I34 Hurricane and I35 Tropical storm (an eye's ring with two arms), I36 Northern lights (a curtain of five folds, violet and green). None has a light of its own (D91).
import { describe, expect, it } from 'vitest';
import { dressOf, iconPieces, makeOf } from '../src/world/family';
import { curtainMesh, openEdges, spiralMesh, triangleCount, volume, type Scale } from '../src/world/family/geometry';
import { BUDGET, CURTAIN, PLACES, PLATE_CODES, RAINS, SPIRAL, WINDY_CLOUD, type PlateCode } from '../src/world/family/settings';

const SPAN = 0.05, CODES = ['I22', 'I23', 'I26', 'I34', 'I35', 'I36'] as const, SCALES: Scale[] = ['medium', 'small'];
const box = (P: Float32Array) => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (let n = 0; n < P.length; n += 3) { x0 = Math.min(x0, P[n]); x1 = Math.max(x1, P[n]); y0 = Math.min(y0, P[n + 1]); y1 = Math.max(y1, P[n + 1]); } return { x0: x0 / SPAN, x1: x1 / SPAN, y0: y0 / SPAN, y1: y1 / SPAN }; };

describe('family-guests-4: the last six of the guest codes, each its own body', () => {
  it('the six are the family\'s on a plate and each piece has its place', () => {
    for (const code of CODES) {
      expect((PLATE_CODES as readonly string[]).includes(code), code).toBe(true);
      expect(makeOf(code), code).toBe('built');
      for (const scale of SCALES) for (const piece of iconPieces(code as PlateCode, SPAN, scale, 'one')) expect((PLACES[code] as Record<string, unknown>)[piece.place === 'drop' ? 'cloud' : piece.place], `${code} ${piece.name}`).toBeDefined();
    }
  });

  it('every piece is a body with its faces outward, the single bodies closed, and an icon is within the table\'s triangles at each size', () => {
    for (const code of CODES) for (const scale of SCALES) {
      const pieces = iconPieces(code as PlateCode, SPAN, scale, 'one');
      for (const piece of pieces) { expect(openEdges(piece.mesh), `${code} ${scale} ${piece.name}`).toBe(0); expect(volume(piece.mesh), `${code} ${scale} ${piece.name}`).toBeGreaterThan(0); }
      expect(pieces.reduce((sum, piece) => sum + triangleCount(piece.mesh), 0), `${code} ${scale}`).toBeLessThanOrEqual(BUDGET[scale].triangles);
    }
  });

  it('I22 and I23: the white cloud over three lanes, clear glass; I22\'s middle lane is a flake, I23\'s three are beads', () => {
    for (const scale of SCALES) for (const code of ['I22', 'I23'] as const) {
      const pieces = iconPieces(code, SPAN, scale, 'one');
      expect(pieces.map((piece) => piece.name)).toEqual(['cloud', 'drops']);
      expect(pieces[1].tint).toBeNull();
      expect(iconPieces(code, SPAN, scale, 'each').map((piece) => piece.name)).toEqual(['cloud', 'drop0', 'drop1', 'drop2']);
    }
    expect(RAINS.I22.lanes.map((lane) => lane.flake !== undefined)).toEqual([false, true, false]);
    expect(RAINS.I23.bead).toBeGreaterThan(RAINS.I11.bead!);
    // The flake is finer cut than a drop: the middle lane's mesh is the larger.
    const each = iconPieces('I22', SPAN, 'medium', 'each');
    expect(triangleCount(each[2].mesh)).toBeGreaterThan(triangleCount(each[1].mesh));
  });

  it('I26: the cloud, then two ribbons in one draw that begin under it and end inside the span', () => {
    for (const scale of SCALES) {
      const pieces = iconPieces('I26', SPAN, scale, 'one');
      expect(pieces.map((piece) => piece.name)).toEqual(['cloud', 'wind']);
      const b = box(pieces[1].mesh.positions);
      expect(b.x1).toBeLessThanOrEqual(0.5); expect(b.y0).toBeGreaterThanOrEqual(-0.5); expect(b.y1).toBeLessThan(PLACES.I26.cloud[1]);
    }
    expect(WINDY_CLOUD.ribbons.ribbons).toHaveLength(2);
  });

  it('I34 and I35: one draw each, an eye\'s ring and two arms a half turn apart, inside the span; the hurricane\'s arms are the longer and wind the further', () => {
    for (const scale of SCALES) for (const code of ['I34', 'I35'] as const) {
      const pieces = iconPieces(code, SPAN, scale, 'one');
      expect(pieces.map((piece) => piece.name)).toEqual(['spiral']);
      const dress = dressOf(pieces[0], scale); expect(dress.fire).toBeUndefined(); expect(dress.inner).toBeUndefined();
      const P = spiralMesh(SPAN, scale, code).positions, b = box(P);
      expect(Math.max(-b.x0, b.x1, -b.y0, b.y1)).toBeLessThanOrEqual(0.5);
      // A half turn about the middle carries the body onto itself: its box is even about the middle.
      expect(b.x0).toBeCloseTo(-b.x1, 4); expect(b.y0).toBeCloseTo(-b.y1, 4);
    }
    expect(SPIRAL.I34.to).toBeGreaterThan(SPIRAL.I35.to);
    expect(Math.abs(SPIRAL.I34.sweepDeg)).toBeGreaterThan(Math.abs(SPIRAL.I35.sweepDeg));
    expect(SPIRAL.I34.eye - SPIRAL.I34.tube).toBeGreaterThan(0);
  });

  // RESTATED Dec 12, 2026 (the name ended "and by no light of its own"; line 75 read: expect(dress.inner).toBeUndefined()): each tint's dress now holds the fold of light that travels along the
  // curtain (CURTAIN.pass; tests/family-curtain-pass.test.ts), the kit's leading motion of I36, in that tint's colour. The folds' body is still coloured by what the glass takes of light(); no fire.
  it('I36: five folds in two draws, violet at the sides and green between, coloured by what the glass takes of light(); no fire; the one light inside is the travelling fold\'s', () => {
    for (const scale of SCALES) {
      const pieces = iconPieces('I36', SPAN, scale, 'one');
      expect(pieces.map((piece) => piece.name)).toEqual(['curtain0', 'curtain1']);
      for (const [n, piece] of pieces.entries()) {
        const dress = dressOf(piece, scale);
        expect(dress.absorbPerM).toEqual(CURTAIN.takes[n].map((v) => v / (2 * SPAN * CURTAIN.folds[1][1])));
        expect(dress.fire).toBeUndefined(); expect(dress.inner).toEqual({ own: CURTAIN.pass.rgb[n] });
        const b = box(curtainMesh(SPAN, scale, n).positions);
        expect(b.y0).toBeGreaterThanOrEqual(CURTAIN.foot - 1e-6); expect(b.y1).toBeLessThanOrEqual(CURTAIN.top + 1e-6); expect(Math.max(-b.x0, b.x1)).toBeLessThanOrEqual(0.5);
      }
    }
    expect(CURTAIN.folds.map((fold) => fold[2])).toEqual([0, 1, 1, 1, 0]);
    // Green: it takes the green least. Violet: it takes the green most.
    expect(CURTAIN.takes[1][1]).toBeLessThan(Math.min(CURTAIN.takes[1][0], CURTAIN.takes[1][2]));
    expect(CURTAIN.takes[0][1]).toBeGreaterThan(Math.max(CURTAIN.takes[0][0], CURTAIN.takes[0][2]));
  });
});
