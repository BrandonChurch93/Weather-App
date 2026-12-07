// The sky's door (the lead's order of 9:29 AM MT, Dec 7, 2026): the pipeline's own door ends on the panorama's draw
// (src/world/pipeline.ts, `warm`), and a pass the panorama draws only in a frame that has it (the soft shade's
// amount, the northern lights' map) was linked in the first such frame, a wait the visitor saw. The first call of
// `draw` now draws both once into the amount's two texels, so their programs are linked at the door.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { AURORA_MAP, PANORAMA } from '../src/world/sky/constants';
import { createPanorama } from '../src/world/sky/panorama';

/** A renderer that draws nothing and writes down what it was asked to draw, and where. */
function written() {
  const drawn: { text: string; width: number; height: number }[] = [];
  let into: THREE.WebGLRenderTarget | null = null;
  const renderer = {
    getRenderTarget: () => into,
    setRenderTarget: (target: THREE.WebGLRenderTarget | null) => { into = target; },
    render: (scene: THREE.Scene) => { drawn.push({ text: ((scene.children[0] as THREE.Mesh).material as THREE.ShaderMaterial).fragmentShader, width: into?.width ?? 0, height: into?.height ?? 0 }); },
  } as unknown as THREE.WebGLRenderer;
  return { renderer, drawn };
}

describe('the sky meets every program of its own at the door', () => {
  it('draws the amount pass and the map pass at the first call, with no shade and no lights in the frame', () => {
    const { renderer, drawn } = written();
    const pano = createPanorama({ halfFloat: false });
    pano.draw(renderer, {});
    const texts = new Set(drawn.map((one) => one.text));
    expect(drawn.length).toBe(4);
    expect(texts.size).toBe(4);
    // The two met early are drawn into the two texels and nowhere else; the map itself is not drawn over.
    expect(drawn.slice(0, 2).map((one) => one.width)).toEqual([2, 2]);
    expect(drawn.some((one) => one.width === AURORA_MAP.width && one.height === AURORA_MAP.height)).toBe(false);
    expect([drawn[2]!.width, drawn[2]!.height]).toEqual([PANORAMA.width, PANORAMA.height]);
    pano.dispose();
  });

  it('draws neither again in a later frame that has no shade and no lights', () => {
    const { renderer, drawn } = written();
    const pano = createPanorama({ halfFloat: false });
    pano.draw(renderer, {});
    const first = drawn.map((one) => one.text);
    drawn.length = 0;
    pano.draw(renderer, {});
    expect(drawn.map((one) => one.text)).toEqual(first.slice(2));
    pano.dispose();
  });

  it('hands the amount in only in a frame that carries a shade with blocks', () => {
    const { renderer, drawn } = written();
    const pano = createPanorama({ halfFloat: false });
    const bare = { uSoftShadeNeed: { value: null as unknown }, uSoftShadeDepth: { value: 0 }, uSoftShadeBlockCount: { value: 0 } };
    pano.draw(renderer, bare);
    expect(bare.uSoftShadeNeed.value).toBe(null);
    drawn.length = 0;
    const shaded = { uSoftShadeNeed: { value: null as unknown }, uSoftShadeDepth: { value: 0.5 }, uSoftShadeBlockCount: { value: 2 } };
    pano.draw(renderer, shaded);
    expect(shaded.uSoftShadeNeed.value).not.toBe(null);
    expect(drawn.length).toBe(3);
    expect(drawn[0]!.width).toBe(2);
    pano.dispose();
  });
});
