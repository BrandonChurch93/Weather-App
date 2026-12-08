// The bodies behind the sculpture (the lead's ruling of Dec 6, 2026, 6:06 PM MT): every glass reads ONE picture of
// what is behind it, made before the glass pass, so a body of the glass pass that stands behind the cloud (the sun of
// partly cloudy and showers) was hidden by the cloud's depth and never seen through its clear glass. Such bodies are
// drawn first and the scene is copied into that picture; then the rest of the pass. Held on the pipeline's lines and
// on the rule's own numbers; the drawn frames are in the report (stills of the kinds with no such body equal by bytes).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';

const pipe = readFileSync(join(__dirname, '..', 'src', 'world', 'pipeline.ts'), 'utf8');

describe('a body behind the sculpture is seen through its glass', () => {
  it('tells such a body by where every object of it stands, a named share of the glass\'s width behind its middle', () => {
    expect(GLASS.behindShare).toBeGreaterThan(0); expect(GLASS.behindShare).toBeLessThan(0.5); // behind the middle, inside the body's own depth
    expect(pipe).toContain('const farZ = glass === undefined ? 0 : glass.at.position[2] - GLASS.behindShare * glass.box[0] * glass.at.scale[0];');
    // never a stand-in, never the sculpture or what lies on it, never a drawer with nothing to draw
    expect(pipe).toContain("const far = glass === undefined ? [] : inGlass.filter((d) => !d.standIn && d.part !== 'glass' && d.part !== 'snow-cap' && d.objects.length > 0 && d.objects.every((object) => object.at.position[2] <= farZ));");
  });

  it('draws them first, copies the scene into the picture behind, then draws the rest; with none, the pass in its one order and no copy', () => {
    const from = pipe.indexOf("    const inGlass = inPass('glass');"), to = pipe.indexOf("    call('front', rtScene, false);");
    expect(from).toBeGreaterThan(0); expect(to).toBeGreaterThan(from);
    const step = pipe.slice(from, to);
    expect(step).toContain("    if (far.length > 0) {\n      call('glass', rtScene, false, far);\n      r.setRenderTarget(rtBehind); copyMat.uniforms.uTex.value = rtScene.texture; r.render(sCopy, cam);\n    }\n");
    expect(step).toContain("    const others = far.length + near.length > 0 ? inGlass.filter((d) => !far.includes(d) && !near.includes(d)) : inGlass;\n");
    expect(step).toContain("    call('glass', rtScene, false, near.length > 0 ? others.filter((d) => d.part !== 'glass') : others);\n");
    expect(step.split("call('glass', rtScene, false").length).toBe(5); // the two draws of the pass, and on Tornado the cloud alone and the spiral between them (tests/world-tornado.test.ts), no fifth
    // the copy after the panels (tests/world-over-pass.test.ts) keeps its own line: this one is written in another order of words
    expect(pipe.split('copyMat.uniforms.uTex.value = rtScene.texture; r.setRenderTarget(rtBehind); r.render(sCopy, cam);').length).toBe(2);
  });
});
