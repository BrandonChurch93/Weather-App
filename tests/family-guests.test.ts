// THE GUEST CODES' OWN BODIES (the lead's order of Dec 11, 2026, 4:04 PM MT, D516: the stand-in row `unbuilt-code-bead` is closed code by code, "give each code its own body"). GROUP 1, first forms:
// I20 Snow (the white cloud over three flakes), I27 Fog (the cloud over three pale bars), I25 Windy (three ribbons of clear glass), I16 Rain with a rainbow (the grey cloud, three drops, a bow of three
// tinted bands). Each is the family's own on a plate; none has a light of its own (D91: a bow's colour is light() through coloured glass).
import { describe, expect, it } from 'vitest';
import { dressOf, iconPieces, makeOf } from '../src/world/family';
import { bowBandMesh, flakeMesh, fogBarsMesh, openEdges, triangleCount, tubeMesh, volume, windMesh, type Scale } from '../src/world/family/geometry';
import { BOW, BUDGET, FLAKE, FOG, PLACES, PLATE_CODES, RAINS, WIND, type PlateCode } from '../src/world/family/settings';

const SPAN = 0.05, CODES = ['I20', 'I27', 'I25', 'I16'] as const, SCALES: Scale[] = ['medium', 'small'];

describe('family-guests: group 1 of the guest codes, each its own body', () => {
  it('the four are the family\'s on a plate and each has its places', () => {
    for (const code of CODES) {
      expect((PLATE_CODES as readonly string[]).includes(code), code).toBe(true);
      expect(makeOf(code), code).toBe('built');
      for (const scale of SCALES) for (const piece of iconPieces(code as PlateCode, SPAN, scale, 'one')) if (piece.place !== 'drop') expect((PLACES[code] as Record<string, unknown>)[piece.place], `${code} ${piece.name}`).toBeDefined();
    }
  });

  it('every piece is a closed body with its faces outward, and an icon is within the table\'s triangles at each size', () => {
    for (const code of CODES) for (const scale of SCALES) {
      const pieces = iconPieces(code as PlateCode, SPAN, scale, 'one');
      for (const piece of pieces) { expect(openEdges(piece.mesh), `${code} ${scale} ${piece.name}`).toBe(0); expect(volume(piece.mesh), `${code} ${scale} ${piece.name}`).toBeGreaterThan(0); }
      expect(pieces.reduce((sum, piece) => sum + triangleCount(piece.mesh), 0), `${code} ${scale}`).toBeLessThanOrEqual(BUDGET[scale].triangles);
    }
  });

  it('a tube is closed and outward whichever way its line runs, and as long as its line and its two round ends', () => {
    for (const path of [[[0, 0], [1, 0]], [[1, 0], [0, 0]], [[0, 0], [0.5, 0.5], [1, 0]]] as [number, number][][]) {
      const mesh = tubeMesh(path, path.map(() => 0.1), 8);
      expect(openEdges(mesh)).toBe(0);
      expect(volume(mesh)).toBeGreaterThan(0);
    }
    const P = tubeMesh([[0, 0], [1, 0]], [0.1, 0.1], 8).positions, xs = Array.from(P).filter((_, n) => n % 3 === 0);
    expect(Math.min(...xs)).toBeCloseTo(-0.1, 6);
    expect(Math.max(...xs)).toBeCloseTo(1.1, 6);
  });

  it('I20: the cloud and three flakes in one mesh that names a piece a lane (two draws); a flake has six arms and is as tall as the row says', () => {
    for (const scale of SCALES) {
      const pieces = iconPieces('I20', SPAN, scale, 'one');
      expect(pieces.map((piece) => piece.name)).toEqual(['cloud', 'drops']);
      expect(new Set(pieces[1].mesh.piece).size).toBe(RAINS.I20.lanes.length);
      expect(pieces[1].tint).toBe(null);
      const flake = flakeMesh(SPAN * RAINS.I20.flake!, scale), ys = Array.from(flake.positions).filter((_, n) => n % 3 === 1);
      expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(SPAN * RAINS.I20.flake!, 4);
      expect(FLAKE.arms).toBe(6);
      // Dec 13, 2026: the three flakes hold one even pale body lit by light() (FLAKE.body) and hang clear of the cloud's foot (FLAKE.into); I22's one flake among clear drops holds none.
      expect(pieces[1].milk!.cover).toBeGreaterThan(0);
      expect(pieces[1].milk!.noise).toBe(0);
      expect(FLAKE.into).toBeLessThan(0);
      expect(iconPieces('I22', SPAN, scale, 'one')[1].milk).toBeUndefined();
    }
  });

  it('I27: the cloud over three bars in one draw, each bar under the cloud and inside the span', () => {
    const pieces = iconPieces('I27', SPAN, 'medium', 'one');
    expect(pieces.map((piece) => piece.name)).toEqual(['cloud', 'bars']);
    expect(FOG.bars).toHaveLength(3);
    for (const [x, y, long] of FOG.bars) { expect(y).toBeLessThan(PLACES.I27.cloud[1]); expect(Math.abs(x) + long / 2).toBeLessThanOrEqual(0.5); }
    for (const scale of SCALES) expect(openEdges(fogBarsMesh(SPAN, scale))).toBe(0);
  });

  it('I25: three ribbons in one draw, inside the span, with no light of their own', () => {
    for (const scale of SCALES) {
      const pieces = iconPieces('I25', SPAN, scale, 'one');
      expect(pieces.map((piece) => piece.name)).toEqual(['wind']);
      expect(pieces[0].inner ?? pieces[0].pulse ?? pieces[0].fire).toBeUndefined();
      const P = windMesh(SPAN, scale).positions;
      for (let n = 0; n < P.length; n += 3) { expect(Math.abs(P[n])).toBeLessThanOrEqual(SPAN * 0.56); expect(Math.abs(P[n + 1])).toBeLessThanOrEqual(SPAN * 0.5); }
    }
    expect(WIND.ribbons).toHaveLength(3);
  });

  it('I16: three bands of the bow drawn first, each tinted by what it takes of light() across its own thickness and with no light of its own; then the cloud and three drops', () => {
    for (const scale of SCALES) {
      const pieces = iconPieces('I16', SPAN, scale, 'one');
      expect(pieces.map((piece) => piece.name)).toEqual(['bow0', 'bow1', 'bow2', 'cloud', 'drops']);
      pieces.slice(0, 3).forEach((band, n) => {
        const dress = dressOf(band, scale);
        expect(dress.absorbPerM).toEqual(BOW.takes[n].map((v) => v / (SPAN * BOW.bandShare)));
        expect(dress.fire).toBeUndefined();
        // RESTATED Dec 12, 2026 (the line read: expect(dress.inner).toBeUndefined()): at the medium scale a band now holds the gleam that runs along the bow (BOW.gleam; tests/family-bow-gleam.test.ts),
        // in light()'s colour: still no light of its own (no `own`).
        expect(dress.inner).toEqual(scale === 'medium' ? {} : undefined);
        expect(openEdges(bowBandMesh(SPAN, scale, n))).toBe(0);
      });
    }
    // The outer band takes least of the red, the middle least of the green, the inner least of the blue.
    expect(BOW.takes.map((takes) => ([...takes] as number[]).indexOf(Math.min(...takes)))).toEqual([0, 1, 2]);
  });
});
