// The cloud's detail a caller may pass (the lead's word of Dec 6, 2026, 9:35 AM MT, 4): the default is the scale's own, the same mesh as before; a caller's own is its own mesh.
import { describe, expect, it } from 'vitest';
import { iconPieces } from '../src/world/family';
import { cloudMesh, triangleCount } from '../src/world/family/geometry';
import { CLOUD } from '../src/world/family/settings';

const SPAN = 0.05;

describe('family-cloud-detail: how fine the cloud is cut, by the caller', () => {
  it('left out, is the scale\'s own: the same mesh as with the scale\'s number passed', () => {
    for (const scale of ['medium', 'small'] as const) {
      const plain = cloudMesh(SPAN, scale), named = cloudMesh(SPAN, scale, CLOUD.detail[scale]);
      expect(Array.from(plain.positions)).toEqual(Array.from(named.positions));
      expect(Array.from(plain.indices)).toEqual(Array.from(named.indices));
    }
    // MEASURED before this argument was added: the small cloud is 500 triangles, the medium 3,380.
    expect(triangleCount(cloudMesh(SPAN, 'small'))).toBe(500);
    expect(triangleCount(cloudMesh(SPAN, 'medium'))).toBe(3380);
  });
  it('passed, cuts the cloud finer and leaves every other piece and the cloud\'s size alone', () => {
    const plain = iconPieces('I03', SPAN, 'small'), fine = iconPieces('I03', SPAN, 'small', 'each', 6);
    const cloud = (pieces: typeof plain) => pieces.find((piece) => piece.name === 'cloud')!;
    expect(triangleCount(cloud(fine).mesh)).toBe(980);
    expect(triangleCount(cloud(plain).mesh)).toBe(500);
    expect(fine.length).toBe(plain.length);
    for (let n = 0; n < plain.length; n++) if (plain[n].name !== 'cloud') expect(triangleCount(fine[n].mesh)).toBe(triangleCount(plain[n].mesh));
    const wide = (mesh: { positions: Float32Array }) => { let lo = Infinity, hi = -Infinity; for (let v = 0; v < mesh.positions.length; v += 3) { lo = Math.min(lo, mesh.positions[v]); hi = Math.max(hi, mesh.positions[v]); } return hi - lo; };
    expect(wide(cloud(fine).mesh)).toBeCloseTo(wide(cloud(plain).mesh), 4);
    // A later call with nothing passed is not the finer cloud (the two are kept apart).
    expect(triangleCount(cloud(iconPieces('I03', SPAN, 'small')).mesh)).toBe(500);
  });
});
