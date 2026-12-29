import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CLOUD_LOBES, GLASS } from '../src/world/glass/settings';
import { buildCloudGeometry, type Lobe } from '../src/world/glass/shape';

// The glass's share of the frame's triangles on a page (fault 163, the lead's ruling of Dec 7, 2026): the cloud is
// drawn five times a frame (the mirror, the back wall, the vapour's half-size pair, the glass), each on the mesh
// `GLASS.meshBy` names for the layout and the level: the outline's, the mirror's, the three others'.
describe('the cloud\'s meshes by level and by draw', () => {
  const triangles = GLASS.meshRungs.map((share) => buildCloudGeometry(CLOUD_LOBES as Lobe[], GLASS.smoothK, Math.round(GLASS.meshDetail * share)).triangles);
  const drawn = (layout: 'desktop' | 'ipad' | 'iphone', level: 'high' | 'medium' | 'low') => { const [outline, mirror, others] = GLASS.meshBy[layout][level]; return triangles[outline]! + triangles[mirror]! + 3 * triangles[others]!; };

  it('stands inside the share ruled for the phone and the tablet, and Desktop is as it was but for the three others at low', () => {
    expect(triangles).toEqual([40500, 20480, 9680, 5780]);
    expect(drawn('iphone', 'low')).toBe(47500); // fault 185: the three others on the fourth rung, 11,700 fewer than 59,200
    expect(GLASS.meshBy.iphone.low).toEqual([2, 1, 3]);
    expect(drawn('iphone', 'high')).toBeLessThanOrEqual(140000);
    expect(drawn('iphone', 'medium')).toBe(90020); // fault 144: the three others on the third rung, 32,400 fewer than 122,420
    expect(GLASS.meshBy.iphone.medium).toEqual([0, 1, 2]);
    expect(GLASS.meshBy.iphone.high).toEqual([0, 1, 1]);
    expect(drawn('ipad', 'low')).toBeLessThanOrEqual(100000);
    expect([drawn('desktop', 'high'), drawn('desktop', 'medium'), drawn('desktop', 'low')]).toEqual([202500, 202500, 70000]); // row 314: the three others on the third rung at `low`, 32,400 fewer than 102,400
    expect(GLASS.meshBy.desktop.low).toEqual([1, 1, 2]);
    // A level never takes a finer mesh than the level above it, and the pair and the back wall never a finer one than the outline's.
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const by = GLASS.meshBy[layout];
      for (const level of ['high', 'medium', 'low'] as const) expect(by[level][2]).toBeGreaterThanOrEqual(by[level][0]);
      for (const draw of [0, 1, 2] as const) { expect(by.medium[draw]).toBeGreaterThanOrEqual(by.high[draw]); expect(by.low[draw]).toBeGreaterThanOrEqual(by.medium[draw]); }
    }
    // The mirror on the phone at `low` keeps the second rung (by look: on the third the warm pool on the sea lost its left third).
    expect(GLASS.meshBy.iphone.low[1]).toBe(1);
  });

  it('is read by the pipeline at its making and at a step of level, and a capture keeps one mesh for all five', () => {
    const src = readFileSync(join(__dirname, '../src/world/pipeline.ts'), 'utf8');
    expect(src).toContain("const rungsAt = (at: Level): readonly [number, number, number] => (capture ? (at === 'low' ? [1, 1, 1] : [0, 0, 0]) : GLASS.meshBy[layout][at]);");
    // Every rung a page's layout names is built with the pipeline: a step of level builds none.
    // Dec 28, 2026: the fit and its meshes' numbers are one making (./glass/shape.ts, `fitCloud`: a worker's ahead of a visitor's pipeline, src/world/prebuild.ts), a mesh a rung held, in the rungs' order.
    expect(src).toContain('const cloudBy = new Map(rungsHeld.map((rung, n) => [rung, cloudGeometryOf(fit.clouds[n])]));');
    // Dec 29, 2026: the fit's input is kept in src/world/asks.ts (the pipeline reads it from there), as it stood.
    expect(readFileSync(join(__dirname, '../src/world/asks.ts'), 'utf8')).toContain('details: cloudRungsHeld(layout, capture, level).map((rung) => Math.round(GLASS.meshDetail * GLASS.meshRungs[rung])),');
    expect(src).toContain("import { cloudFitInput, crownTube, fitStartHeightM, keepCrown, keepMirror, rainCard } from './asks';");
    const relevel = src.slice(src.indexOf('  function relevel('), src.indexOf('  function drawPart('));
    expect(relevel).toContain('meshNow = meshAt(level); cloudMesh.geometry = meshNow.outline.geometry;');
    expect(relevel).not.toContain('buildCloudGeometry');
    // The pair and the back wall take their rung, the mirror its own, and the outline's mesh is in hand again after each.
    const pair = src.slice(src.indexOf('function drawVapourHalf('), src.indexOf('function render('));
    expect(pair.indexOf('cloudMesh.geometry = meshNow.others.geometry;')).toBeLessThan(pair.indexOf('halfMarchMat; r.setRenderTarget(rtVapourHalf);'));
    expect(pair.indexOf('cloudMesh.geometry = meshNow.outline.geometry;')).toBeGreaterThan(pair.indexOf('halfKeyMat; r.setRenderTarget(rtVapourKey);'));
    expect(src).toContain("      if (pass.name !== 'glass') cloudMesh.geometry = (pass.name === 'mirror' ? meshNow.mirror : meshNow.others).geometry; // the mirror's rung, the back wall's\n      r.render(sCloud, seen);\n      cloudMesh.geometry = meshNow.outline.geometry;\n");
  });
});
