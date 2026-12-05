// The small family's shapes, on numbers (kit/03-METHOD.md part 11): every mesh is closed, since glass needs closed
// bodies; its faces turn outward; and every icon stays under the table's triangles and draws at its scale.
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import { boltMesh, cloudMesh, dropMesh, openEdges, plateMesh, sunMesh, triangleCount, volume, type FamilyMesh, type Scale } from '../src/world/family/geometry';
import { iconPieces } from '../src/world/family';
import { BOLT, BUDGET, BUILT_CODES, DROPS, ICON, PLATE, STAND_IN_DROP_DRAWS, STAND_IN_SHOWCASE_CODES, SUN } from '../src/world/family/settings';
import { PLATE_THICK_SHARE } from '../src/scenes/now/settings';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const plates = (config.camera as unknown as { plates: Record<string, { widthM: number; pitchM: number; distanceM: number }> }).plates;
const focal = (config.camera as unknown as { focalPx: Record<string, number> }).focalPx;
const SCALES: Scale[] = ['medium', 'small'];
const finite = (mesh: FamilyMesh) => [...mesh.positions, ...mesh.normals, ...mesh.radius].every(Number.isFinite);
const unit = (mesh: FamilyMesh) => { let worst = 0; for (let v = 0; v < mesh.normals.length; v += 3) worst = Math.max(worst, Math.abs(Math.hypot(mesh.normals[v], mesh.normals[v + 1], mesh.normals[v + 2]) - 1)); return worst; };
/** The share of triangles whose face turns the way its corners' normals point. */
const outward = (mesh: FamilyMesh) => {
  const P = mesh.positions, N = mesh.normals, I = mesh.indices; let good = 0;
  for (let t = 0; t < I.length; t += 3) {
    const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3];
    const u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], w = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]];
    const face = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const n = [N[a] + N[b] + N[c], N[a + 1] + N[b + 1] + N[c + 1], N[a + 2] + N[b + 2] + N[c + 2]];
    if (face[0] * n[0] + face[1] * n[1] + face[2] * n[2] > 0) good += 1;
  }
  return good / (I.length / 3);
};

describe('family shapes: closed bodies for the one glass', () => {
  const width = plates.desktop.widthM, span = width * ICON.spanShare;
  const shapes: [string, () => FamilyMesh][] = [['plate', () => plateMesh(width, width * PLATE_THICK_SHARE)], ['bolt', () => boltMesh(span * BOLT.heightShare)]];
  for (const scale of SCALES) shapes.push([`sun ${scale}`, () => sunMesh(span, scale)], [`cloud ${scale}`, () => cloudMesh(span, scale)], [`drop ${scale}`, () => dropMesh(span * DROPS.heightShare, scale)]);
  for (const [name, make] of shapes) {
    it(`${name}: every edge is shared by two triangles, once each way; the faces turn outward; no number is missing`, () => {
      const mesh = make();
      expect(openEdges(mesh)).toBe(0);
      expect(volume(mesh)).toBeGreaterThan(0);
      expect(finite(mesh)).toBe(true);
      expect(unit(mesh)).toBeLessThan(1e-3);
      expect(outward(mesh)).toBeGreaterThan(0.99);
      expect(mesh.radius.every((r) => r > 0)).toBe(true);
    });
  }

  it('the plate is as wide and as thick as the object it is drawn for, and its rim is round', () => {
    for (const layout of LAYOUTS) {
      const w = plates[layout].widthM, t = w * PLATE_THICK_SHARE, mesh = plateMesh(w, t);
      let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
      for (let v = 0; v < mesh.positions.length; v += 3) { x0 = Math.min(x0, mesh.positions[v]); x1 = Math.max(x1, mesh.positions[v]); y0 = Math.min(y0, mesh.positions[v + 1]); y1 = Math.max(y1, mesh.positions[v + 1]); }
      expect(x1 - x0).toBeCloseTo(w, 6);
      expect(y1 - y0).toBeCloseTo(t, 6);
      // A round rim: the widest ring is neither at the top nor at the foot.
      const widest = [...mesh.positions].findIndex((_, i) => i % 3 === 0 && Math.abs(mesh.positions[i] - x1) < 1e-9);
      expect(Math.abs(mesh.positions[widest + 1])).toBeLessThan(t / 2 - 1e-6);
    }
  });

  it('the sun has the kit\'s 12 rays, each a closed body of its own beside the ball', () => {
    expect(SUN.rays).toBe(12);
    const mesh = sunMesh(1, 'medium');
    let widest = 0;
    for (let v = 0; v < mesh.positions.length; v += 3) widest = Math.max(widest, Math.hypot(mesh.positions[v], mesh.positions[v + 1]));
    expect(widest).toBeCloseTo(SUN.rayToShare, 6);
  });
});

describe('family-count: the table of METHOD part 11', () => {
  it('a plate is a medium object: under 6,000 triangles, one draw', () => {
    const mesh = plateMesh(plates.desktop.widthM, plates.desktop.widthM * PLATE_THICK_SHARE);
    expect(triangleCount(mesh)).toBeLessThanOrEqual(BUDGET.medium.triangles);
    expect(PLATE.steps).toBeGreaterThanOrEqual(32);
  });

  for (const scale of SCALES) for (const code of BUILT_CODES) {
    it(`${code} at ${scale} size is under the table's triangles`, () => {
      const pieces = iconPieces(code, plates.desktop.widthM * ICON.spanShare, scale);
      const triangles = pieces.reduce((sum, piece) => sum + triangleCount(piece.mesh) * piece.draws, 0);
      expect(triangles).toBeLessThanOrEqual(BUDGET[scale].triangles);
    });
  }

  for (const code of BUILT_CODES.filter((c) => c !== 'I12')) {
    it(`${code} at medium size is at most 2 draws`, () => {
      expect(iconPieces(code, 0.05, 'medium').reduce((sum, piece) => sum + piece.draws, 0)).toBeLessThanOrEqual(BUDGET.medium.draws);
    });
  }
  it('the rain icon is its cloud and one draw a drop while the stand-in for the drops stands', () => {
    expect(STAND_IN_DROP_DRAWS).toBe(true);
    expect(iconPieces('I12', 0.05, 'medium').reduce((sum, piece) => sum + piece.draws, 0)).toBe(1 + DROPS.lanes.length);
  });
  it.todo('I12 at most 2 draws: waits for the glass dress to take moving positions or instances, so the drops are one draw');
  it.todo('small icons at 1 draw each: waits for the kit\'s answer to Q9 of kit/sheets/rainbow.md (a shell and a solid are two dresses today)');

  it('the row is 7 plates and 7 icons at most: 14 medium objects, the table\'s cap', () => {
    expect(STAND_IN_SHOWCASE_CODES.length * 2).toBeLessThanOrEqual(BUDGET.medium.onScreen);
    for (const code of STAND_IN_SHOWCASE_CODES) expect(BUILT_CODES as readonly string[]).toContain(code);
  });
});

describe('family-fine: nothing finer than 1.5 px at the drawn size, as far as geometry can say (law M9)', () => {
  for (const layout of LAYOUTS) {
    it(`${layout}: the thinnest part of each icon is at least 1.5 CSS px`, () => {
      const px = (m: number) => (m * focal[layout]) / plates[layout].distanceM;
      const span = plates[layout].widthM * ICON.spanShare;
      const scale: Scale = px(span) <= BUDGET.smallPx ? 'small' : 'medium';
      expect(scale).toBe(layout === 'iphone' ? 'small' : 'medium');
      // A ray's foot (the sun behind a cloud is the smallest sun), a drop at its widest, the bolt's narrowest arm, the plate's thickness.
      expect(px(2 * SUN.rayFootShare[scale] * SUN.behindShare * span)).toBeGreaterThanOrEqual(BUDGET.finestPx);
      expect(px(2 * DROPS.radiusShare * DROPS.heightShare * span)).toBeGreaterThanOrEqual(BUDGET.finestPx);
      expect(px(BOLT.narrowShare * BOLT.heightShare * span)).toBeGreaterThanOrEqual(BUDGET.finestPx);
      expect(px(plates[layout].widthM * PLATE_THICK_SHARE * (1 - PLATE.draughtShare))).toBeGreaterThanOrEqual(BUDGET.finestPx);
    });
  }
  it.todo('family-fine on pixels: waits for a drawn icon box cut from a still (the thinnest lit run of pixels of each small icon)');
});
