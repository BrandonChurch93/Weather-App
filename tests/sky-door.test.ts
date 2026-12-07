// The sky's door (the lead's order of 9:29 AM MT, Dec 7, 2026): the pipeline's own door ends on the panorama's draw
// (src/world/pipeline.ts, `warm`), and a pass the panorama draws only in a frame that has it (the soft shade's
// amount, the northern lights' map) was linked in the first such frame, a wait the visitor saw. The door's call of
// `draw` draws both once into the amount's two texels, so their programs are made at the door.
// The door says it is the door (the lead's ruling of 1:06 PM MT, Dec 7, 2026): a frame's own first call draws
// neither for the door's sake, so a page where no door was met makes only what its frame shows; and the two
// materials stand once for the page, so a new panorama (a new layout) makes neither program again.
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
  it('draws the amount pass and the map pass at the door\'s call, with no shade and no lights in the frame', () => {
    const { renderer, drawn } = written();
    const pano = createPanorama({ halfFloat: false });
    pano.draw(renderer, {}, undefined, true);
    const texts = new Set(drawn.map((one) => one.text));
    expect(drawn.length).toBe(4);
    expect(texts.size).toBe(4);
    // The two met early are drawn into the two texels and nowhere else; the map itself is not drawn over.
    expect(drawn.slice(0, 2).map((one) => one.width)).toEqual([2, 2]);
    expect(drawn.some((one) => one.width === AURORA_MAP.width && one.height === AURORA_MAP.height)).toBe(false);
    expect([drawn[2]!.width, drawn[2]!.height]).toEqual([PANORAMA.width, PANORAMA.height]);
    pano.dispose();
  });

  it('draws neither in a frame that has no shade and no lights, the first frame as any later one, door met or not', () => {
    const { renderer, drawn } = written();
    const pano = createPanorama({ halfFloat: false });
    pano.draw(renderer, {});
    expect(drawn.length).toBe(2);
    expect([drawn[0]!.width, drawn[0]!.height]).toEqual([PANORAMA.width, PANORAMA.height]);
    drawn.length = 0;
    pano.draw(renderer, {}, undefined, true);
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

  it('keeps the two passes\' materials for the page: a second panorama draws the very same two, alive after the first is let go', () => {
    const seen: THREE.Material[][] = [];
    for (let n = 0; n < 2; n++) {
      const two: THREE.Material[] = [];
      let into: THREE.WebGLRenderTarget | null = null;
      const renderer = {
        getRenderTarget: () => into,
        setRenderTarget: (target: THREE.WebGLRenderTarget | null) => { into = target; },
        render: (scene: THREE.Scene) => { if (into?.width === 2) two.push((scene.children[0] as THREE.Mesh).material as THREE.Material); },
      } as unknown as THREE.WebGLRenderer;
      const pano = createPanorama({ halfFloat: false });
      pano.draw(renderer, {}, undefined, true);
      seen.push(two);
      let gone = 0;
      for (const one of two) one.addEventListener('dispose', () => { gone += 1; });
      pano.dispose();
      expect(gone).toBe(0);
    }
    expect(seen[0]!.length).toBe(2);
    expect(seen[1]![0]).toBe(seen[0]![0]);
    expect(seen[1]![1]).toBe(seen[0]![1]);
  });
});
