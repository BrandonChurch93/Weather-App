// The glass arch of Sun (MOTION 6.4; the row `arch`; src/world/glass/arch.ts), a first make (the order of Dec 11,
// 2026: a part that is missing is built first). Pinned here: that the row is built by the glass's own file and has
// left the stand-in drawer's table, that the half ellipse is read back whole from the stage's own pieces on each
// layout, that the mesh is ONE closed body at each of its three cuts with the counts it was made at, that the tube's
// middle line lies on that half ellipse and its feet end flat on the water line, and that the pipeline draws it through the
// glass's own dress with an arrival. No pixel is read.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ARCH_LEG_SHARE, ARCH_PIECES } from '../src/scenes/instruments.settings';
import { ARCH, archForm, archMesh } from '../src/world/glass/arch';
import { PART_COLOURS } from '../src/world/standin/settings';

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const rows = JSON.parse(read('parts/PARTS.json')).parts as { name: string; state: string; file: string }[];
const heroes = JSON.parse(read('config/showcase.json')).camera.heroes as Record<'archWide' | 'archNarrow', { widthM: number; heightM: number }>;
const pipeline = read('src/world/pipeline.ts');

/** The stage's pieces for an arch (src/scenes/sun/index.ts, the same lines): straight pieces along the half ellipse, about `x`. */
function staged(widthM: number, heightM: number, x: number, z: number) {
  const leg = widthM * ARCH_LEG_SHARE, acrossM = (widthM - leg) / 2, upM = heightM - leg / 2;
  const point = (index: number): [number, number] => [x + acrossM * Math.cos((Math.PI * index) / ARCH_PIECES), upM * Math.sin((Math.PI * index) / ARCH_PIECES)];
  const pieces = Array.from({ length: ARCH_PIECES }, (_, index) => {
    const [fromX, fromY] = point(index), [toX, toY] = point(index + 1);
    return { position: [(fromX + toX) / 2, (fromY + toY) / 2, z], box: [Math.hypot(toX - fromX, toY - fromY), leg, leg], scale: [1, 1, 1], turnDeg: (Math.atan2(toY - fromY, toX - fromX) * 180) / Math.PI };
  });
  return { pieces, leg, acrossM, upM };
}

describe('the glass arch of Sun', () => {
  it('the row is built by the glass\'s own file, the pipeline draws it in the glass\'s three passes, and its colour has left the stand-in drawer', () => {
    expect(rows.find((row) => row.name === 'arch')).toMatchObject({ state: 'built', file: 'src/world/glass/arch.ts' });
    expect(pipeline).toContain(`  arch: ['mirror', 'glass-back', 'glass'],`);
    expect(Object.keys(PART_COLOURS)).not.toContain('arch');
    // The stage's own lines are the ones copied above: the pieces lie along a half ellipse and each is turned along it.
    const scene = read('src/scenes/sun/index.ts');
    expect(scene).toContain('return [place.x + acrossM * Math.cos(turnAt), upM * Math.sin(turnAt)];');
    expect(scene).toContain('const acrossM = (arch.widthM - leg) / 2;');
    expect(scene).toContain('const upM = arch.heightM - leg / 2;');
  });

  it('reads the half ellipse back whole from the stage\'s pieces, the wide make and the narrow, wherever it stands', () => {
    for (const make of ['archWide', 'archNarrow'] as const) {
      for (const [x, z] of [[0, 0], [0.31, -0.4], [-1.2, 2]]) {
        const { pieces, leg, acrossM, upM } = staged(heroes[make].widthM, heroes[make].heightM, x, z), form = archForm(pieces);
        expect(form.x).toBeCloseTo(x, 9); expect(form.z).toBe(z);
        expect(form.acrossM).toBeCloseTo(acrossM, 9); expect(form.upM).toBeCloseTo(upM, 9); expect(form.tubeM).toBeCloseTo(leg / 2, 12);
        // So the glass is as wide and as tall as the config's arch, over all.
        expect(2 * (form.acrossM + form.tubeM)).toBeCloseTo(heroes[make].widthM, 9);
        expect(form.upM + form.tubeM).toBeCloseTo(heroes[make].heightM, 9);
      }
    }
  });

  it('is one closed body at each cut, every edge shared by two faces that run it opposite ways, with the counts it was made at', () => {
    const { acrossM, upM, leg } = staged(heroes.archWide.widthM, heroes.archWide.heightM, 0, 0);
    const made = { high: 5432, medium: 2600, low: 984 } as const;
    for (const level of ['high', 'medium', 'low'] as const) {
      const mesh = archMesh(acrossM, upM, leg / 2, level), edges = new Map<string, number>(), [run, sides] = ARCH.cut[level];
      // A tube of run + 1 rings: a fan at each end and two faces a side between every pair of rings.
      expect(mesh.indices.length / 3).toBe(2 * sides * run + 2 * sides);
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

  it('the tube lies on the half ellipse: over the water every point is a tube\'s radius from it, as thick behind as before; each foot ends flat on the water line', () => {
    for (const make of ['archWide', 'archNarrow'] as const) {
      const { acrossM, upM, leg } = staged(heroes[make].widthM, heroes[make].heightM, 0, 0), tubeM = leg / 2;
      const mesh = archMesh(acrossM, upM, tubeM, 'high');
      // The distance from a point of the plane to the half ellipse, by a fine walk along it.
      const line = Array.from({ length: 4001 }, (_, k) => [acrossM * Math.cos((Math.PI * k) / 4000), upM * Math.sin((Math.PI * k) / 4000)] as const);
      let low = Infinity, high = -Infinity, wide = 0, deep = 0, worst = 0;
      for (let i = 0; i < mesh.positions.length; i += 3) {
        const x = mesh.positions[i], y = mesh.positions[i + 1], z = mesh.positions[i + 2];
        low = Math.min(low, y); high = Math.max(high, y); wide = Math.max(wide, Math.abs(x)); deep = Math.max(deep, Math.abs(z));
        if (i === 0 || i === mesh.positions.length - 3) { expect(y).toBe(0); expect(z).toBe(0); continue; } // the two feet's flat faces close on the middle line itself
        let near = Infinity;
        for (const [px, py] of line) near = Math.min(near, Math.hypot(x - px, y - py));
        worst = Math.max(worst, Math.abs(Math.hypot(near, z) - tubeM));
      }
      expect(worst).toBeLessThan(0.02 * tubeM);
      expect(high).toBeCloseTo(upM + tubeM, 6);
      expect(wide).toBeGreaterThan(acrossM + 0.99 * tubeM); expect(wide).toBeLessThanOrEqual(acrossM + tubeM + 1e-6);
      expect(deep).toBeCloseTo(tubeM, 6);
      expect(low).toBe(0); // nothing of the glass is under the water line: it is drawn over the sea
    }
  });

  it('is drawn through the glass\'s own dress as a solid body with an arrival, where the stage says, with no hover; no shader, lamp or material of its own', () => {
    expect(ARCH.dress).toMatchObject({ body: 'solid', grade: 'full', arrival: {} });
    const source = read('src/world/glass/arch.ts');
    for (const word of ['THREE.', 'ShaderMaterial', 'gl_FragColor', 'uniform ', 'Math.random', 'Date.now', 'performance.now']) expect(source).not.toContain(word);
    expect(pipeline).toContain('dressGlass(r, archMesh(form.acrossM, form.upM, form.tubeM, capture ? \'high\' : l), ARCH.dress)');
    expect(pipeline).toContain('dress.draw({ name: pass.name, camera: c }, capModel.makeTranslation(form.x, 0, form.z));');
  });
});
