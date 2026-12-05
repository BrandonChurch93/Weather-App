import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PASSES } from '../src/world/index';

// The pass over the scene: what lies over the world and under the small icons (the interface's panels) is drawn into
// the scene after the front and before the glow and the post, and never into the mirror.
describe('the pass over the scene', () => {
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  const frame = pipeline.slice(pipeline.indexOf("call('stamp', rtRings, true);"));

  it('is the last pass of the frame, after the front', () => {
    expect(PASSES[PASSES.length - 1]).toBe('over');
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
