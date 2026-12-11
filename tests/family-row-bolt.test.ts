// The bolt over a plate of Now's row (`BOLT.row`; Brandon's order of Dec 11, 2026, by the lead at 12:49 PM MT: a head that runs and reads better for a visitor): I17's and I18's bolt there is
// bevelled, clear with a cream lit edge and a little higher, its top held. Every other bolt (the week's pillars, the lists' small icons, I19) is the bolt as it was, to the bit.
import { describe, expect, it } from 'vitest';
import { dressOf, iconPieces } from '../src/world/family';
import { boltMesh } from '../src/world/family/geometry';
import { BOLT, type PlateCode } from '../src/world/family/settings';

const SPAN = 0.05, bolt = (code: 'I17' | 'I18', grow?: number) => iconPieces(code as PlateCode, SPAN, 'medium', 'one', undefined, undefined, undefined, grow).find((piece) => piece.name === 'bolt')!;
const high = (positions: Float32Array) => { let lo = Infinity, hi = -Infinity; for (let i = 1; i < positions.length; i += 3) { lo = Math.min(lo, positions[i]); hi = Math.max(hi, positions[i]); } return hi - lo; };

describe('family-row-bolt: the bolt over a plate of Now\'s row', () => {
  it('leaves the bolt as it was where no row asks: the same mesh to the bit and the same dress', () => {
    for (const code of ['I17', 'I18'] as const) {
      const plain = bolt(code), M = SPAN * BOLT.heightShare;
      expect(Array.from(plain.mesh.positions), code).toEqual(Array.from(boltMesh(M).positions));
      expect(plain.mesh.positions.length, code).toBe(BOLT.outline.length * 6);
      expect(plain.rim, code).toBe(BOLT.rim); expect(plain.blur, code).toBe(BOLT.blur); expect(plain.milk!.cover, code).toBe(BOLT.body.cover); expect(plain.wall, code).toBeUndefined();
    }
  });

  it('gives the row a bevelled bolt, higher by the layout\'s share, clear with a cream lit edge', () => {
    for (const code of ['I17', 'I18'] as const) for (const grow of Object.values(BOLT.row.grow)) {
      const row = bolt(code, grow), dress = dressOf(row, 'medium'), M = SPAN * BOLT.heightShare;
      // Two rings a side: the outline's and the face's, a band inside it.
      expect(row.mesh.positions.length, code).toBe(BOLT.outline.length * 12);
      expect(high(row.mesh.positions) / M, code).toBeCloseTo(grow, 6);
      expect(dress.milk!.cover, code).toBe(0); expect(dress.blur, code).toBe(1); expect(dress.rim, code).toBe(BOLT.row.rim); expect(dress.rimThin, code).toBe(BOLT.row.rimThin);
      expect(dress.rimTint, code).toEqual(BOLT.row.rimTint);
      for (const v of row.mesh.normals) expect(Number.isFinite(v)).toBe(true);
    }
  });

  it('grows it no more than the room under the tip: every layout between 1 and 1.2', () => {
    for (const grow of Object.values(BOLT.row.grow)) { expect(grow).toBeGreaterThan(1); expect(grow).toBeLessThan(1.2); }
  });
});
