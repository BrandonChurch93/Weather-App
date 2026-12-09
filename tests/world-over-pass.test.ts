import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS_OVER_PASS } from '../src/world/glass/dress';
import { PASSES } from '../src/world/index';

// The pass over the scene: what lies over the world and under the small icons (the interface's panels) is drawn into
// the scene after the front and before the glow and the post, and never into the mirror.
describe('the pass over the scene', () => {
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  const frame = pipeline.slice(pipeline.indexOf("call('stamp', rtRings, true);"));

  it('comes right after the front', () => {
    expect(PASSES.indexOf('over')).toBe(PASSES.indexOf('front') + 1);
  });

  it('is called once, into the scene, without a clear, after the front and before the glow', () => {
    const over = "call('over', rtScene, false);";
    expect(pipeline.split(over).length - 1).toBe(1);
    expect(frame.indexOf(over)).toBeGreaterThan(frame.indexOf("call('front', rtScene, false);"));
    expect(frame.indexOf(over)).toBeLessThan(frame.indexOf('drawGlow(r);'));
  });

  it('is not drawn into the mirror', () => {
    expect(pipeline).not.toContain("call('over', rtMirror");
    expect(pipeline).toContain("const mirrored = name === 'mirror';");
  });
});

// The pass after the panels (O25): an icon that stands on a panel lay under the panel's glass, because the small
// bodies are drawn in `glass` and the panels after them in `over`. What stands on a panel is drawn in `over-glass`.
describe('the pass after the panels', () => {
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  const dress = readFileSync('src/world/glass/dress.ts', 'utf8');
  const frame = pipeline.slice(pipeline.indexOf("call('stamp', rtRings, true);"));
  const called = 'call(OVER_GLASS, rtScene, false, onPanels);';

  it('is named over-glass, and where the registry names it, it comes right after over', () => {
    expect(GLASS_OVER_PASS).toBe('over-glass');
    const at = (PASSES as readonly string[]).indexOf(GLASS_OVER_PASS);
    if (at >= 0) expect(at).toBe(PASSES.indexOf('over') + 1);
  });
  it.todo('the registry names it (the line of PASSES in src/world/index.ts is the stage\'s)');

  // Fault 303 (Dec 8, 2026): a rider made by a spread kept the drawer's `passes` as they stood when it was made, so a
  // drawer that takes the pass over the glass only in some frames (the small icons') was never called in it.
  it('a rider asks its drawer for its passes each time and keeps no copy of them', () => {
    const door = readFileSync('src/world/index.ts', 'utf8');
    expect(door).toContain('one = { ...drawer, get passes() { return drawer.passes; }, draw(pass) { drawer.draw(carried(pass)); } };');
  });

  it('is called once, into the scene, after the panels and before the glow, and never into the mirror', () => {
    expect(pipeline.split(called).length - 1).toBe(1);
    expect(frame.indexOf(called)).toBeGreaterThan(frame.indexOf("call('over', rtScene, false);"));
    expect(frame.indexOf(called)).toBeLessThan(frame.indexOf('drawGlow(r);'));
    expect(pipeline).not.toContain('call(OVER_GLASS, rtMirror');
  });

  it('first copies the scene with its panels to where the glass reads the picture behind it, and clears the depth alone', () => {
    const copy = 'copyMat.uniforms.uTex.value = rtScene.texture; r.setRenderTarget(rtBehind); r.render(sCopy, cam);';
    const clear = 'r.setRenderTarget(rtScene); r.clear(false, true, false);';
    expect(frame.indexOf(copy)).toBeGreaterThan(frame.indexOf("call('over', rtScene, false);"));
    expect(frame.indexOf(clear)).toBeGreaterThan(frame.indexOf(copy));
    expect(frame.indexOf(called)).toBeGreaterThan(frame.indexOf(clear));
    expect(pipeline).toContain('uBehind: { value: rtBehind.texture }');
  });

  it('copies, clears and draws nothing while no drawer has anything for it', () => {
    expect(pipeline).toContain('const onPanels = inPass(OVER_GLASS);\n    if (onPanels.length > 0 && (frame.icons.length > 0 || onPanels.some((d) => d.objects.length > 0))) {');
  });

  it('a dressed mesh is drawn in it with its material of the pass glass', () => {
    expect(dress).toContain("const as = pass.name === GLASS_OVER_PASS ? 'glass' : (pass.name as GlassPass);");
    expect(dress).toContain('object.material = materials(u)[as];');
  });
});
