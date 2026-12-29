// MADE EARLY (METHOD part 16, the counter): the pipeline's own flat shapes and targets are handed the card when the pipeline is
// made, behind the cover, and not in the first frame a visitor watches. FRAME's count ME04 of Dec 11, 2026 (a live window, level
// high): 9 textures, 8 buffers and 9 targets were made at the first frame of Now. MEASURED after this line, the same walk of Now
// alone (tests/warm-door.mjs --made-early): 0, 0, 0 and 0. And every dress names its materials, so a program made late names its maker.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
const pipeline = read('../src/world/pipeline.ts'), dress = read('../src/world/glass/dress.ts');

describe('the pipeline makes its own things behind the cover', () => {
  it('meets its own flat shapes with no triangle beside the held meshes', () => {
    expect(pipeline).toContain('glitterGeo, ringGeo, quad, unit, cyl, softGeo, ...bolt.scene.children.map((one) => (one as THREE.Mesh).geometry)]) { const m = new THREE.Mesh(g, copyMat); m.frustumCulled = false; g.setDrawRange(0, 0); unseen.add(m); }');
  });
  it('makes its own targets there: the scene, the back, the mirror, the sea, the vapour halves, the glow copies', () => {
    expect(pipeline).toContain('for (const target of [rtScene, rtBack, rtMirror, rtSea, rtVapourHalf, rtVapourKey, ...glowRT.flat()]) if (target) renderer.initRenderTarget(target);');
  });
  it('a live page alone does it: capture draws as it did', () => {
    // Dec 28, 2026: the meeting is `meet()`, begun as already gone through in a capture (`let met = capture;`), and called in the making unless the holder says it will (`meetLater`).
    const at = pipeline.indexOf('renderer.initRenderTarget(target);'), block = pipeline.lastIndexOf('  let met = capture;\n  function meet(): void {\n    if (met) return;\n', at);
    expect(block).toBeGreaterThan(0);
    expect(pipeline.slice(block, at)).not.toContain('\n  }\n');
    expect(pipeline.slice(at)).toContain('    met = true;\n  }\n  if (!opts.meetLater) meet();\n');
  });
  it('names every material of a dress by its maker, its body and its grade', () => {
    expect(dress).toContain("m.name = `dress-${opts.name ?? 'glass'}-${opts.body}-${opts.grade}`;");
  });
});
