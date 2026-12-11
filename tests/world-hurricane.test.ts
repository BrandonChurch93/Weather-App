// The glass of Hurricane (MOTION 3.20; the rows `hurricane-spiral` and `hurricane-eye`; src/world/glass/hurricane.ts),
// a first make (the order of Dec 11, 2026: a part that is missing is built first). Pinned here: that both rows are
// built by the glass's own file, that the mesh is three closed bodies at each of its three cuts with the counts they
// were made at, that it stands inside the scene's box, that no arm crosses the ring, and that the pipeline draws it
// through the glass's own dress with an arrival. No pixel is read.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SCULPTURE_HEIGHT_SHARE } from '../src/scenes/hurricane/settings';
import { HURRICANE, hurricaneMesh } from '../src/world/glass/hurricane';

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const rows = JSON.parse(read('parts/PARTS.json')).parts as { name: string; state: string; file: string }[];
const pipeline = read('src/world/pipeline.ts');
const WIDE = 0.562;

describe('the two arms and the eye of glass', () => {
  it('both rows are built by the glass\'s own file; the eye draws nothing of its own (the ring is in the arms\' mesh)', () => {
    for (const name of ['hurricane-spiral', 'hurricane-eye']) expect(rows.find((row) => row.name === name)).toMatchObject({ state: 'built', file: 'src/world/glass/hurricane.ts' });
    expect(pipeline).toContain(`'hurricane-spiral': ['mirror', 'glass-back', 'glass'],`);
    expect(pipeline).toContain(`'hurricane-eye': [],`);
  });

  it('is closed at each cut, every edge shared by two faces that run it opposite ways, with the counts it was made at', () => {
    const made = { high: 7168, medium: 3168, low: 1440 } as const;
    for (const level of ['high', 'medium', 'low'] as const) {
      const mesh = hurricaneMesh(WIDE, level), edges = new Map<string, number>();
      expect(mesh.indices.length / 3).toBe(made[level]);
      const [run, sides, steps, tubeSteps] = HURRICANE.cut[level];
      expect(mesh.indices.length / 3).toBe(2 * 2 * sides * run + 2 * steps * tubeSteps);
      for (let f = 0; f < mesh.indices.length; f += 3) {
        for (let k = 0; k < 3; k++) {
          const a = mesh.indices[f + k], b = mesh.indices[f + ((k + 1) % 3)];
          expect(a).not.toBe(b);
          edges.set(`${a}>${b}`, (edges.get(`${a}>${b}`) ?? 0) + 1);
        }
      }
      for (const [edge, count] of edges) {
        const [a, b] = edge.split('>');
        expect(count).toBe(1);
        expect(edges.get(`${b}>${a}`)).toBe(1);
      }
      for (const v of mesh.positions) expect(Number.isFinite(v)).toBe(true);
      for (let n = 0; n < mesh.normals.length; n += 3) expect(Math.hypot(mesh.normals[n], mesh.normals[n + 1], mesh.normals[n + 2])).toBeCloseTo(1, 4);
    }
  });

  it('stands in the scene\'s box and fills its width; no arm comes nearer the eye than the ring\'s outside', () => {
    const mesh = hurricaneMesh(WIDE, 'high'), over = 0.01 * WIDE, [run, sides] = HURRICANE.cut.high, arms = 2 * (2 + run * sides);
    let left = Infinity, right = -Infinity, low = Infinity, high = -Infinity, deep = 0, near = Infinity;
    for (let i = 0; i < mesh.positions.length; i += 3) {
      left = Math.min(left, mesh.positions[i]); right = Math.max(right, mesh.positions[i]);
      low = Math.min(low, mesh.positions[i + 1]); high = Math.max(high, mesh.positions[i + 1]);
      deep = Math.max(deep, Math.abs(mesh.positions[i + 2]));
      if (i / 3 < arms) near = Math.min(near, Math.hypot(mesh.positions[i] - HURRICANE.eye[0] * WIDE, mesh.positions[i + 1] - HURRICANE.eye[1] * WIDE));
    }
    expect(left).toBeGreaterThanOrEqual(-WIDE / 2 - over); expect(right).toBeLessThanOrEqual(WIDE / 2 + over);
    expect(right - left).toBeGreaterThan(0.95 * WIDE);
    expect(Math.max(high, -low)).toBeLessThanOrEqual((SCULPTURE_HEIGHT_SHARE * WIDE) / 2 + over);
    expect(deep).toBeLessThan(0.25 * WIDE); // the box is half its width deep
    expect(near).toBeGreaterThan((HURRICANE.ring + HURRICANE.tube) * WIDE);
  });

  it('is drawn through the glass\'s own dress as a small solid body with an arrival, no shader, lamp or material of its own', () => {
    expect(HURRICANE.dress).toMatchObject({ body: 'solid', grade: 'full', arrival: {} });
    const source = read('src/world/glass/hurricane.ts');
    for (const word of ['THREE.', 'ShaderMaterial', 'gl_FragColor', 'uniform ', 'Math.random', 'Date.now', 'performance.now']) expect(source).not.toContain(word);
    expect(pipeline).toContain('dressGlass(r, hurricaneMesh(wide, capture ? \'high\' : l), HURRICANE.dress)');
  });
});
