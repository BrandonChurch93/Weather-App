// THE GUEST CODES' OWN BODIES, GROUP 2 (the lead's order of Dec 11, 2026, 4:04 PM MT, D516: the stand-in row `unbuilt-code-bead` is closed code by code). First forms:
// I21 Blizzard (the white cloud, three ribbons from under it, three flakes), I24 Freezing rain (the grey cloud with five icicles), I28 Haze (the sun with two pale bars across it),
// I29 Smoke (the sun with three strands rising across it). Each is the family's own on a plate; none but the sun has a light of its own (D91).
import { describe, expect, it } from 'vitest';
import { iconPieces, makeOf } from '../src/world/family';
import { blizzardFlakesMesh, hungIciclesMesh, openEdges, strandsMesh, triangleCount, volume, type Scale } from '../src/world/family/geometry';
import { BLIZZARD, BUDGET, FREEZE, HAZE, PLACES, PLATE_CODES, SMOKE, type PlateCode } from '../src/world/family/settings';

const SPAN = 0.05, CODES = ['I21', 'I24', 'I28', 'I29'] as const, SCALES: Scale[] = ['medium', 'small'];
const box = (P: Float32Array) => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (let n = 0; n < P.length; n += 3) { x0 = Math.min(x0, P[n]); x1 = Math.max(x1, P[n]); y0 = Math.min(y0, P[n + 1]); y1 = Math.max(y1, P[n + 1]); } return { x0: x0 / SPAN, x1: x1 / SPAN, y0: y0 / SPAN, y1: y1 / SPAN }; };

describe('family-guests-2: group 2 of the guest codes, each its own body', () => {
  it('the four are the family\'s on a plate and each piece has its place', () => {
    for (const code of CODES) {
      expect((PLATE_CODES as readonly string[]).includes(code), code).toBe(true);
      expect(makeOf(code), code).toBe('built');
      for (const scale of SCALES) for (const piece of iconPieces(code as PlateCode, SPAN, scale, 'one')) expect((PLACES[code] as Record<string, unknown>)[piece.place], `${code} ${piece.name}`).toBeDefined();
    }
  });

  it('every piece is a closed body with its faces outward, and an icon is within the table\'s triangles at each size', () => {
    for (const code of CODES) for (const scale of SCALES) {
      const pieces = iconPieces(code as PlateCode, SPAN, scale, 'one');
      for (const piece of pieces) { expect(openEdges(piece.mesh), `${code} ${scale} ${piece.name}`).toBe(0); expect(volume(piece.mesh), `${code} ${scale} ${piece.name}`).toBeGreaterThan(0); }
      expect(pieces.reduce((sum, piece) => sum + triangleCount(piece.mesh), 0), `${code} ${scale}`).toBeLessThanOrEqual(BUDGET[scale].triangles);
    }
  });

  it('I21: the cloud, three ribbons and three flakes, all inside the span; the ribbons and the flakes have no light of their own', () => {
    for (const scale of SCALES) {
      const pieces = iconPieces('I21', SPAN, scale, 'one');
      expect(pieces.map((piece) => piece.name)).toEqual(['cloud', 'wind', 'flakes']);
      for (const piece of pieces.slice(1)) { expect(piece.inner ?? piece.pulse ?? piece.fire).toBeUndefined(); const b = box(piece.mesh.positions); expect(Math.max(-b.x0, b.x1, -b.y0, b.y1), piece.name).toBeLessThanOrEqual(0.5); }
      expect(openEdges(blizzardFlakesMesh(SPAN, scale))).toBe(0);
    }
    expect(BLIZZARD.ribbons.ribbons).toHaveLength(3);
    expect(BLIZZARD.flakes).toHaveLength(3);
  });

  it('I24: the cloud and five icicles in one draw, each hung from inside the cloud\'s foot, point down, the middle one the longest', () => {
    for (const scale of SCALES) {
      const pieces = iconPieces('I24', SPAN, scale, 'one');
      expect(pieces.map((piece) => piece.name)).toEqual(['cloud', 'icicles']);
      expect(pieces[1].inner ?? pieces[1].pulse ?? pieces[1].fire).toBeUndefined();
      const b = box(hungIciclesMesh(SPAN, scale).positions);
      expect(b.y1).toBeLessThan(PLACES.I24.cloud[1]);
      expect(b.y0).toBeGreaterThanOrEqual(-0.5);
    }
    expect(FREEZE.icicles).toHaveLength(5);
    expect(Math.max(...FREEZE.icicles.map((one) => one[1]))).toBe(FREEZE.icicles[2][1]);
  });

  it('I28: the sun behind and two pale bars before it, across its lower half', () => {
    for (const scale of SCALES) {
      const pieces = iconPieces('I28', SPAN, scale, 'one');
      expect(pieces.map((piece) => piece.name)).toEqual(['sun', 'bars']);
      expect(pieces[1].fire).toBeUndefined();
    }
    expect(HAZE.bars).toHaveLength(2);
    for (const [x, y, long] of HAZE.bars) { expect(y).toBeLessThan(PLACES.I28.sun[1]); expect(Math.abs(x) + long / 2).toBeLessThanOrEqual(0.5); }
    expect(PLACES.I28.bars[2]).toBeGreaterThan(PLACES.I28.sun[2]);
  });

  it('I29: the sun behind and three strands before it, rising from under the ball to over it, inside the span', () => {
    for (const scale of SCALES) {
      const pieces = iconPieces('I29', SPAN, scale, 'one');
      expect(pieces.map((piece) => piece.name)).toEqual(['sun', 'strands']);
      expect(pieces[1].fire).toBeUndefined();
      const b = box(strandsMesh(SPAN, scale).positions);
      expect(b.y0).toBeGreaterThanOrEqual(-0.5); expect(b.y1).toBeLessThanOrEqual(0.5);
      expect(b.y0).toBeLessThan(-0.3); expect(b.y1).toBeGreaterThan(0.3);
    }
    expect(SMOKE.strands).toHaveLength(3);
    expect(PLACES.I29.strands[2]).toBeGreaterThan(PLACES.I29.sun[2]);
  });
});
