// The small things' shapes, on numbers: every mesh made in src/world/small/ is closed (glass needs closed bodies),
// its faces turn outward, and every code this piece draws has its pieces at both scales.
import { describe, expect, it } from 'vitest';
import { openEdges, volume, type FamilyMesh, type Scale } from '../src/world/family/geometry';
import { arrowMesh, ball, crescentMesh, crescentMiddle, crescentOutline, domeMesh, dropBodyMesh, gaugeMesh, mirrorMesh, needleMesh, pointOn, ribbonPath, starMesh, sunsetFrameMesh, windMesh } from '../src/world/small/geometry';
import { clearDress, piecesOf } from '../src/world/small';
import { SMALL_GLASS } from '../src/world/family/settings';
import { DRAWN_CODES, EDGE_PX, THIN_EDGE_PX, LAB_BOXES, MOON_SHAPES, RIM_LIGHT, SILVER, SMALL_PX, STAND_IN_GLEAM_BEAD, STAND_IN_PIECE_DRAWS, STAND_IN_RING_BODY, STAND_IN_SMALL_SHAPES, WIND } from '../src/world/small/settings';

const SPAN = 0.02;
const finite = (mesh: FamilyMesh) => [...mesh.positions, ...mesh.normals, ...mesh.radius].every(Number.isFinite);
const SHAPES: Record<string, () => FamilyMesh> = {
  crescent: () => crescentMesh(SPAN), star: () => starMesh(SPAN), wind: () => windMesh(SPAN), drop: () => dropBodyMesh(SPAN), gauge: () => gaugeMesh(SPAN),
  needle: () => needleMesh(SPAN), sunsetFrame: () => sunsetFrameMesh(SPAN), dome: () => domeMesh(SPAN * 0.2), arrow: () => arrowMesh(SPAN), ball: () => ball(SPAN * 0.07, 8, 4),
};

describe('the small things: shapes', () => {
  for (const [name, make] of Object.entries(SHAPES)) {
    it(`${name} is a closed mesh with finite numbers and its faces outward`, () => {
      const mesh = make();
      expect(finite(mesh)).toBe(true);
      expect(openEdges(mesh)).toBe(0);
      expect(volume(mesh)).toBeGreaterThan(0);
      for (let v = 0; v < mesh.radius.length; v++) expect(mesh.radius[v]).toBeGreaterThan(0);
    });
  }
  it('the crescent is a simple counter-clockwise outline with two horns', () => {
    const o = crescentOutline();
    let area = 0;
    for (let i = 0; i < o.length; i++) { const a = o[i], b = o[(i + 1) % o.length]; area += a[0] * b[1] - b[0] * a[1]; }
    expect(area / 2).toBeGreaterThan(0.05);
    for (const p of o) expect(Math.hypot(p[0], p[1])).toBeLessThanOrEqual(0.5);
  });
  it('each wind ribbon stays inside the square and runs from its tail into its curl', () => {
    WIND.ribbons.forEach((ribbon, index) => {
      const path = ribbonPath(index);
      for (const p of path) { expect(Math.abs(p[0])).toBeLessThanOrEqual(0.5); expect(Math.abs(p[1])).toBeLessThanOrEqual(0.5); }
      const from = pointOn(path, 0), to = pointOn(path, 1), end = path[path.length - 1];
      expect(from[0]).toBeCloseTo(ribbon.tail[0], 9); expect(from[1]).toBeCloseTo(ribbon.tail[1], 9);
      expect(to[0]).toBeCloseTo(end[0], 9); expect(to[1]).toBeCloseTo(end[1], 9);
    });
  });
  it('every code this piece draws has pieces at both scales, and any other code has none', () => {
    for (const code of DRAWN_CODES) for (const scale of ['small', 'medium'] as Scale[]) {
      const pieces = piecesOf(code, SPAN, scale, scale === 'small' ? 30 : 96);
      expect(pieces, code).not.toBeNull();
      expect(pieces!.length).toBeGreaterThan(0);
      // At 48 CSS px and under the glass is light (ruling D77).
      for (const piece of pieces!) expect(piece.dress.grade).toBe(scale === 'small' ? 'light' : 'full');
    }
    expect(piecesOf('I33', SPAN, 'small', 30)).toBeNull();
    expect(piecesOf('search', SPAN, 'small', 20)).toBeNull();
  });
  it('the ten boxes of Desktop Now are small, and every one has a code this piece draws', () => {
    expect(LAB_BOXES.length).toBe(10);
    for (const box of LAB_BOXES) { expect(box.size).toBeLessThanOrEqual(SMALL_PX); expect(DRAWN_CODES as readonly string[]).toContain(box.code); }
    expect(LAB_BOXES.map((box) => box.code)).toEqual(['I12', 'I09', 'I06', 'I06', 'I07', 'I07', 'wind', 'drop', 'gauge', 'sunset']);
  });
  it('the caps on triangles hold (METHOD part 15: a small thing 1,200, an hour sculpture 6,000), and the draw counts are said', () => {
    const counts: string[] = [];
    for (const [where, scale, px, cap] of [['box', 'small', 30, 1200], ['ring', 'medium', 96, 6000]] as const) for (const code of DRAWN_CODES) {
      const pieces = piecesOf(code, SPAN, scale, px, where)!;
      const triangles = pieces.reduce((sum, piece) => sum + piece.mesh().indices.length / 3, 0);
      counts.push(`${where} ${code}: ${triangles} triangles, ${pieces.length} draws`);
      expect(triangles, `${where} ${code}`).toBeLessThanOrEqual(cap);
    }
    console.log(counts.join('\n'));
  });
  it('a mirrored mesh is the same body turned left for right: closed, faces outward, the same volume', () => {
    const moon = crescentMesh(SPAN), turned = mirrorMesh(moon);
    expect(openEdges(turned)).toBe(0);
    expect(volume(turned)).toBeCloseTo(volume(moon), 12);
    expect(volume(turned)).toBeGreaterThan(0);
    for (let v = 0; v < moon.positions.length; v += 3) { expect(turned.positions[v]).toBe(-moon.positions[v]); expect(turned.positions[v + 1]).toBe(moon.positions[v + 1]); }
  });
  it('the stand-ins flag themselves', () => {
    expect([STAND_IN_SMALL_SHAPES, STAND_IN_GLEAM_BEAD, STAND_IN_PIECE_DRAWS, STAND_IN_RING_BODY]).toEqual([true, true, true, true]);
  });
  it('fills the list-size cloud with an even field of masses, paler where it is thin, and leaves the ring\'s cloud to the family (D164, D232)', () => {
    for (const code of ['I12', 'I03', 'I09']) {
      const list = piecesOf(code, SPAN, 'small', 30)!.find((piece) => piece.key === 'cloud')!, ring = piecesOf(code, SPAN, 'medium', 96, 'ring')!.find((piece) => piece.key === 'cloud')!;
      expect(list.dress.milk?.bright, code).toBe(RIM_LIGHT.cloud.bright);
      expect(list.dress.milk?.lobes.length, code).toBeGreaterThan(RIM_LIGHT.cloud.bins / 2);
      expect(ring.dress.milk?.lobes.length ?? 0, code).toBeLessThan(RIM_LIGHT.cloud.bins / 2);
      expect(list.dress.milk?.thinBright, code).toBe(RIM_LIGHT.cloud.body.thinBright);
      expect(list.dress.milk?.sunEven, code).toBe(1);
    }
  });
  it('gives the iPad ring\'s moon no gleam, and every moon the lean of its own picture (D164)', () => {
    expect(piecesOf('I06', SPAN, 'medium', 96, 'ring')!.map((piece) => piece.key)).toEqual([`moon${MOON_SHAPES.ringMedium.size}`]);
    expect(piecesOf('I06', SPAN, 'small', 30)!.map((piece) => piece.key)).toEqual(['moon1.08', 'beadmoon']);
    // The line from horn to horn stands off upright by the lean measured on the moon's own picture.
    const lean = (shape: { tiltDeg: number; thick: number }): number => { const line = crescentMiddle(shape), a = line[0], b = line[line.length - 1]; return (Math.atan2(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 180) / Math.PI; };
    for (const shape of Object.values(MOON_SHAPES)) expect(lean(shape)).toBeCloseTo(shape.tiltDeg, 6);
  });
  it('fades its own bodies over more pixels than the family does, and its thin bodies over fewer (D174 item 2)', () => {
    expect(EDGE_PX).toBeGreaterThan(SMALL_GLASS.edgeCoverPx);
    expect(THIN_EDGE_PX).toBeLessThan(EDGE_PX);
    expect(clearDress('small', SPAN).edgeCoverPx).toBe(EDGE_PX);
    expect(MOON_SHAPES.ringMedium.skew).toBeGreaterThan(1);
    expect(MOON_SHAPES.ringMedium.size).toBeLessThan(1);
  });
  it('lights its pale bodies by the horizon, not by the vapour\'s zenith fill, and cuts its stars in facets (D185)', () => {
    for (const fill of [SILVER.cloud, SILVER.thin, SILVER.moon, SILVER.star, SILVER.sparkle]) expect(fill[1] * 0.2).toBeGreaterThan(fill[0] * 0.016);
    expect(clearDress('small', SPAN).milk?.fill).toEqual(SILVER.thin);
    const star = piecesOf('I07', SPAN, 'small', 30)!.find((piece) => piece.key === 'star')!;
    expect(star.dress.milk?.fill).toEqual(SILVER.star);
    expect(star.dress.milk?.facet).toBeGreaterThan(0);
  });
});
