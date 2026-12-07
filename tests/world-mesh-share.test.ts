import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CLOUD_LOBES, GLASS } from '../src/world/glass/settings';
import { buildCloudGeometry, type Lobe } from '../src/world/glass/shape';

// The glass's share of the frame's triangles on a page (fault 163, the lead's ruling of Dec 7, 2026): the cloud is
// drawn five times a frame (the mirror, the back wall, the vapour's half-size pair, the glass), each on the mesh
// `GLASS.meshBy` names for the layout and the level.
describe('the cloud\'s meshes by level and by draw', () => {
  const triangles = GLASS.meshRungs.map((share) => buildCloudGeometry(CLOUD_LOBES as Lobe[], GLASS.smoothK, Math.round(GLASS.meshDetail * share)).triangles);
  const drawn = (layout: 'desktop' | 'ipad' | 'iphone', level: 'high' | 'medium' | 'low') => { const [outline, others] = GLASS.meshBy[layout][level]; return triangles[outline]! + 4 * triangles[others]!; };

  it('stands inside the share ruled for the phone and the tablet, and Desktop is as it was', () => {
    expect(triangles).toEqual([40500, 20480, 10580]);
    expect(drawn('iphone', 'low')).toBeLessThanOrEqual(60000);
    expect(drawn('iphone', 'high')).toBeLessThanOrEqual(140000);
    expect(drawn('iphone', 'medium')).toBeLessThanOrEqual(140000);
    expect(drawn('ipad', 'low')).toBeLessThanOrEqual(100000);
    expect([drawn('desktop', 'high'), drawn('desktop', 'medium'), drawn('desktop', 'low')]).toEqual([202500, 202500, 102400]);
    // A level never takes a finer mesh than the level above it, and no draw a finer one than the outline's.
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const by = GLASS.meshBy[layout];
      for (const level of ['high', 'medium', 'low'] as const) expect(by[level][1]).toBeGreaterThanOrEqual(by[level][0]);
      expect(by.medium[0]).toBeGreaterThanOrEqual(by.high[0]); expect(by.low[0]).toBeGreaterThanOrEqual(by.medium[0]);
      expect(by.medium[1]).toBeGreaterThanOrEqual(by.high[1]); expect(by.low[1]).toBeGreaterThanOrEqual(by.medium[1]);
    }
  });

  it('is read by the pipeline at its making and at a step of level, and a capture keeps one mesh for all five', () => {
    const src = readFileSync(join(__dirname, '../src/world/pipeline.ts'), 'utf8');
    expect(src).toContain("const rungsAt = (at: Level): readonly [number, number] => (capture ? (at === 'low' ? [1, 1] : [0, 0]) : GLASS.meshBy[layout][at]);");
    // Every rung a page's layout names is built with the pipeline: a step of level builds none.
    expect(src).toContain('const cloudBy = new Map(rungsHeld.map((rung, n) => [rung, n === 0 ? cloud : buildCloudGeometry(lobes, GLASS.smoothK, detailOf(rung))]));');
    const relevel = src.slice(src.indexOf('  function relevel('), src.indexOf('  function drawPart('));
    expect(relevel).toContain('meshNow = meshAt(level); cloudMesh.geometry = meshNow.outline.geometry;');
    expect(relevel).not.toContain('buildCloudGeometry');
    // The pair, the mirror and the back wall take the second rung, and the outline's mesh is in hand again after each.
    const pair = src.slice(src.indexOf('function drawVapourHalf('), src.indexOf('function render('));
    expect(pair.indexOf('cloudMesh.geometry = meshNow.others.geometry;')).toBeLessThan(pair.indexOf('halfMarchMat; r.setRenderTarget(rtVapourHalf);'));
    expect(pair.indexOf('cloudMesh.geometry = meshNow.outline.geometry;')).toBeGreaterThan(pair.indexOf('halfKeyMat; r.setRenderTarget(rtVapourKey);'));
    expect(src).toContain("      if (pass.name !== 'glass') cloudMesh.geometry = meshNow.others.geometry; // the mirror and the back wall: the second rung\n      r.render(sCloud, seen);\n      cloudMesh.geometry = meshNow.outline.geometry;\n");
  });
});
