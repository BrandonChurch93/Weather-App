// The wind sculpture of Windy and of Dust (MOTION 3.16 and 3.15; the rows `windy-streams` and `dust-streams`;
// src/world/glass/streams.ts), a first version (the lead's rulings of 5:45 and 6:17 PM MT, Dec 8, 2026). Pinned here:
// that both rows are built by the glass's own file, that the mesh is one closed body at each of its three cuts with
// the counts that were ruled, that it stands inside the scene's box, and that the pipeline draws it through the
// glass's own dress with an arrival. No pixel is read.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SCULPTURE_HEIGHT_SHARE as DUST_TALL } from '../src/scenes/dust/settings';
import { SCULPTURE_HEIGHT_SHARE as WINDY_TALL } from '../src/scenes/windy/settings';
import { STREAMS, streamsMesh } from '../src/world/glass/streams';

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const rows = JSON.parse(read('parts/PARTS.json')).parts as { name: string; state: string; file: string }[];
const pipeline = read('src/world/pipeline.ts');
const WIDE = 0.5;

describe('the three streams of glass', () => {
  it('both rows are built by the glass\'s own file and no table of the stand-in names them', () => {
    for (const name of ['windy-streams', 'dust-streams']) {
      expect(rows.find((row) => row.name === name)).toMatchObject({ state: 'built', file: 'src/world/glass/streams.ts' });
      expect(pipeline).toContain(`'${name}': ['mirror', 'glass-back', 'glass'],`);
      expect(read('src/world/standin/settings.ts')).not.toContain(name);
    }
  });

  it('is one closed body at each cut, every edge shared by two faces that run it opposite ways, with the counts that were ruled', () => {
    const ruled = { high: 5376, medium: 2880, low: 1248 } as const;
    for (const level of ['high', 'medium', 'low'] as const) {
      const mesh = streamsMesh(WIDE, level), edges = new Map<string, number>();
      expect(mesh.indices.length / 3).toBe(ruled[level]);
      const [run, curl, sides] = STREAMS.cut[level];
      expect(mesh.indices.length / 3).toBe(STREAMS.three.length * 2 * sides * (run + curl));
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

  it('stands in the scene\'s box as the picture\'s stand in theirs: Windy to within 0.005 of the width, Dust (less tall, shifted right) to within 0.015', () => {
    // MEASURED Dec 8, in shares of the width: x -0.4994 to 0.5003, y -0.2731 to 0.2675, 0.0596 deep. Windy's box is 0.54 tall, so the low
    // curl stands 0.0031 under it; Dust's is 0.49 tall and its three stand 0.0123 over at the right and 0.0090 under (the fit to picture
    // Dust, said to the lead). A number here is a bound on what stands over, not a leave to grow.
    const mesh = streamsMesh(WIDE, 'high'), over = 0.005 * WIDE, overDust = 0.015 * WIDE;
    let left = Infinity, right = -Infinity, low = Infinity, high = -Infinity, deep = 0;
    for (let i = 0; i < mesh.positions.length; i += 3) {
      left = Math.min(left, mesh.positions[i]); right = Math.max(right, mesh.positions[i]);
      low = Math.min(low, mesh.positions[i + 1]); high = Math.max(high, mesh.positions[i + 1]);
      deep = Math.max(deep, Math.abs(mesh.positions[i + 2]));
    }
    expect(left).toBeGreaterThanOrEqual(-WIDE / 2 - over); expect(right).toBeLessThanOrEqual(WIDE / 2 + over);
    expect(right - left).toBeGreaterThan(0.95 * WIDE); // and it fills the box's width
    expect(Math.max(high, -low)).toBeLessThanOrEqual((WINDY_TALL * WIDE) / 2 + over);
    expect(deep).toBeLessThan(0.15 * WIDE); // the box is 0.3 of its width deep
    expect(right + STREAMS.dust.across * WIDE).toBeLessThanOrEqual(WIDE / 2 + overDust);
    expect(Math.max(high, -low) * STREAMS.dust.tall).toBeLessThanOrEqual((DUST_TALL * WIDE) / 2 + overDust);
  });

  it('is drawn through the glass\'s own dress as a small solid body with an arrival, no shader, lamp or material of its own', () => {
    expect(STREAMS.dress).toMatchObject({ body: 'solid', grade: 'full', arrival: {} });
    const source = read('src/world/glass/streams.ts');
    for (const word of ['THREE.', 'ShaderMaterial', 'gl_FragColor', 'uniform ']) expect(source).not.toContain(word);
    expect(pipeline).toContain('dressGlass(r, streamsMesh(wide, capture ? \'high\' : l), STREAMS.dress)');
    expect(pipeline).toContain('        formed(dress, object);\n        dress.draw({ name: pass.name, camera: c }, capModel);');
    expect(pipeline).toContain('        formed(snowCap, pass.objects[0]);'); // the cap of snow forms by the same hands (tests/world-cap.test.ts)
  });
});
