// The glass drop of Humidity (MOTION 6.2; the row `drop`; src/world/glass/drop.ts), a first make (the order of
// Dec 11, 2026: a part that is missing is built first). Pinned here: that the row is built by the glass's own file
// and has left the stand-in drawer's table, that the mesh is ONE closed body at each of its three cuts with the
// counts it was made at, that it stands in the scene's box and fills it, that its outline is the picture's (widest
// three tenths of the way up, a pendant bead joined to the foot, a round tip), and that the pipeline draws it
// through the glass's own dress with an arrival. No pixel is read.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DROP, dropGlassMesh } from '../src/world/glass/drop';
import { PART_COLOURS } from '../src/world/standin/settings';

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const rows = JSON.parse(read('parts/PARTS.json')).parts as { name: string; state: string; file: string }[];
const hero = JSON.parse(read('config/showcase.json')).camera.heroes.drop as { widthM: number; heightM: number };
const pipeline = read('src/world/pipeline.ts');
const WIDE = hero.widthM, TALL = hero.heightM;

/** The outline: for each height of the mesh, the farthest a point stands from the axis. */
function outline(level: keyof typeof DROP.cut): [number, number][] {
  const mesh = dropGlassMesh(WIDE, TALL, level), far = new Map<number, number>();
  for (let i = 0; i < mesh.positions.length; i += 3) {
    const y = Math.round(mesh.positions[i + 1] * 1e6) / 1e6;
    far.set(y, Math.max(far.get(y) ?? 0, Math.hypot(mesh.positions[i], mesh.positions[i + 2])));
  }
  return [...far].sort((a, b) => a[0] - b[0]);
}

describe('the glass drop of Humidity', () => {
  it('the row is built by the glass\'s own file, the pipeline draws it in the glass\'s three passes, and its colour has left the stand-in drawer', () => {
    expect(rows.find((row) => row.name === 'drop')).toMatchObject({ state: 'built', file: 'src/world/glass/drop.ts' });
    expect(pipeline).toContain(`  drop: ['mirror', 'glass-back', 'glass'],`);
    expect(Object.keys(PART_COLOURS)).not.toContain('drop');
  });

  it('is one closed body at each cut, every edge shared by two faces that run it opposite ways, with the counts it was made at', () => {
    const made = { high: 10656, medium: 4800, low: 1792 } as const;
    for (const level of ['high', 'medium', 'low'] as const) {
      const mesh = dropGlassMesh(WIDE, TALL, level), edges = new Map<string, number>();
      const [rings, beadRings, tipRings, steps] = DROP.cut[level];
      // A turned profile of n points: two fans at the poles and two faces a step between every other pair of rings.
      const points = 1 + beadRings + (rings + 1) + (tipRings - 1) + 1;
      expect(mesh.indices.length / 3).toBe(2 * steps * (points - 2));
      expect(mesh.indices.length / 3).toBe(made[level]);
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

  it('stands in the scene\'s box and fills it: as wide and as tall as the box, round about the vertical', () => {
    const mesh = dropGlassMesh(WIDE, TALL, 'high');
    let left = Infinity, right = -Infinity, low = Infinity, high = -Infinity, near = Infinity, far = -Infinity;
    for (let i = 0; i < mesh.positions.length; i += 3) {
      left = Math.min(left, mesh.positions[i]); right = Math.max(right, mesh.positions[i]);
      low = Math.min(low, mesh.positions[i + 1]); high = Math.max(high, mesh.positions[i + 1]);
      near = Math.min(near, mesh.positions[i + 2]); far = Math.max(far, mesh.positions[i + 2]);
    }
    expect(low).toBeCloseTo(-TALL / 2, 6); expect(high).toBeCloseTo(TALL / 2, 6);
    expect(right).toBeLessThanOrEqual(WIDE / 2 + 1e-6); expect(right).toBeGreaterThan(0.495 * WIDE);
    expect(left).toBeCloseTo(-right, 5); expect(far).toBeCloseTo(right, 3); expect(near).toBeCloseTo(-right, 3);
  });

  it('has the picture\'s outline: widest a third of the way up, a pendant bead joined to the foot, a round tip, and no step in it', () => {
    for (const level of ['high', 'medium', 'low'] as const) {
      const line = outline(level), widest = line.reduce((best, one) => (one[1] > best[1] ? one : best));
      // Read on picture Desktop 05 Humidity: widest 0.32 of the way from the foot of the bead to the tip (132 of 407 px).
      expect((widest[0] + TALL / 2) / TALL).toBeGreaterThan(0.29);
      expect((widest[0] + TALL / 2) / TALL).toBeLessThan(0.35);
      // The bead: from the foot up to where its ball is as thin as the neck the outline swells to the bead's radius and draws in to the neck's.
      const beadTop = -TALL / 2 + TALL * DROP.bead * (1 + Math.sqrt(1 - (DROP.neck / DROP.bead) ** 2)), bead = line.filter(([y]) => y <= beadTop + 1e-9);
      expect(Math.max(...bead.map(([, r]) => r))).toBeGreaterThan(0.9 * TALL * DROP.bead);
      expect(Math.max(...bead.map(([, r]) => r))).toBeLessThanOrEqual(TALL * DROP.bead + 1e-9);
      const neck = line.filter(([y]) => y > -TALL / 2 + TALL * DROP.bead && y <= beadTop + TALL * DROP.neckLong * 1.5 + 1e-9);
      expect(Math.min(...neck.map(([, r]) => r))).toBeLessThan(1.3 * TALL * DROP.neck);
      expect(Math.min(...neck.map(([, r]) => r))).toBeGreaterThan(0.5 * TALL * DROP.neck); // never pinched off: one body
      // A pendant (the picture's): the neck is most of the bead's width and has no length, so the ball runs into the foot.
      expect(DROP.neck / DROP.bead).toBeGreaterThan(0.7); expect(DROP.neckLong).toBe(0);
      // Over the neck the outline only widens to the widest, then only narrows to the tip.
      const body = line.filter(([y]) => y > beadTop + TALL * DROP.neckLong * 1.5);
      for (let k = 1; k < body.length; k++) {
        if (body[k][0] <= widest[0]) expect(body[k][1]).toBeGreaterThanOrEqual(body[k - 1][1] - 1e-9);
        else expect(body[k][1]).toBeLessThanOrEqual(body[k - 1][1] + 1e-9);
      }
      // The tip is round: a tip's radius under the top the outline is a tip's radius wide.
      const atTip = body.reduce((best, one) => (Math.abs(one[0] - (TALL / 2 - TALL * DROP.tip)) < Math.abs(best[0] - (TALL / 2 - TALL * DROP.tip)) ? one : best));
      expect(atTip[1]).toBeGreaterThan(0.9 * TALL * DROP.tip);
      expect(atTip[1]).toBeLessThan(1.1 * TALL * DROP.tip);
    }
  });

  it('is drawn through the glass\'s own dress as a solid body with an arrival, as tall as its box, no shader, lamp or material of its own', () => {
    expect(DROP.dress).toMatchObject({ body: 'solid', grade: 'full', arrival: {} });
    const source = read('src/world/glass/drop.ts');
    for (const word of ['THREE.', 'ShaderMaterial', 'gl_FragColor', 'uniform ', 'Math.random', 'Date.now', 'performance.now']) expect(source).not.toContain(word);
    expect(pipeline).toContain('dressGlass(r, dropGlassMesh(wide, object.box[1] * object.at.scale[1], capture ? \'high\' : l), DROP.dress)');
  });
});
