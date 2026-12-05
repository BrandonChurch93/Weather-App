// mirror-depth: the mirror hands the water its depth beside its colour (the world's drawer, pipeline.ts). The water
// cuts a plate's image off by how far the mirrored thing stands above the water, so the two must read one camera:
// the depth is the mirror target's own, and the near and far the water is told are the ones the cameras are built with.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const src = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');

describe('mirror-depth', () => {
  it('the mirror target carries one depth texture, read to the nearest texel with no small copies', () => {
    expect(src).toContain('const mirrorDepth = new THREE.DepthTexture(rtMirror.width, rtMirror.height);');
    expect(src).toContain('mirrorDepth.minFilter = THREE.NearestFilter; mirrorDepth.magFilter = THREE.NearestFilter; mirrorDepth.generateMipmaps = false;');
    expect(src).toContain('rtMirror.depthTexture = mirrorDepth;');
  });

  it('the water is told the near and far the two cameras are built with, and no other', () => {
    expect(src).toContain('const CAMERA_NEAR_M = 0.05, CAMERA_FAR_M = 400;');
    expect(src).toContain('const n = CAMERA_NEAR_M, f = CAMERA_FAR_M;');
    expect(src).toContain('uMirrorDepth: { value: mirrorDepth }, uMirrorNearFar: { value: new THREE.Vector2(CAMERA_NEAR_M, CAMERA_FAR_M) }');
  });

  it('the mirror is cleared, depth with colour, before its first draw of a frame, so nothing drawn reads 1', () => {
    expect(src).toContain('pass(rtMirror, sBow, camMirror, true);');
    expect(src).toContain('if (clear) r.clear(true, true, false);');
  });

  it('a change of size keeps the one depth texture on the target', () => {
    const resize = src.slice(src.indexOf('function resize('));
    expect(resize).toContain('rtMirror.setSize(');
    expect(resize.slice(0, resize.indexOf('\n  }\n'))).not.toContain('depthTexture');
  });
  it('the mirror\'s smaller copies are made once a frame after its last draw, and asked for again after a change of size', () => {
    // every draw into the mirror stands before the frame's one `mirrorCopies()`; none after it
    for (const frame of src.split('mirrorCopies(); // the water\'s').slice(1)) expect(frame.split('\n  }\n')[0]).not.toMatch(/pass\(rtMirror|call\('mirror'/);
    expect(src.split('mirrorCopies(); // the water\'s').length - 1).toBe(2); // the app's frame and the capture's
    const resize = src.slice(src.indexOf('rtMirror.setSize('));
    expect(resize.slice(0, resize.indexOf('glowRT.forEach'))).toContain('rtMirror.texture.generateMipmaps = true; renderer.initRenderTarget(rtMirror); rtMirror.texture.generateMipmaps = false;');
    // where it is first made: the depth texture is on the target before the renderer makes the target
    expect(src.indexOf('rtMirror.depthTexture = mirrorDepth;')).toBeLessThan(src.indexOf('renderer.initRenderTarget(rtMirror); rtMirror.texture.generateMipmaps = false;'));
  });
});
