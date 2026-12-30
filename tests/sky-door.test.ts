// The sky's door (the lead's order of 9:29 AM MT, Dec 7, 2026): the pipeline's own door ends on the panorama's draw
// (src/world/pipeline.ts, `warm`), and a pass the panorama draws only in a frame that has it (the soft shade's
// amount, the northern lights' map) was linked in the first such frame, a wait the visitor saw. The door's call of
// `draw` draws both once into the amount's two texels, so their programs are made at the door.
// The door says it is the door (the lead's ruling of 1:06 PM MT, Dec 7, 2026): a frame's own first call draws
// neither for the door's sake, so a page where no door was met makes only what its frame shows; and the
// materials stand once for the page, so a new panorama (a new layout) makes none of the programs again.
// The amount reads the sky's light from texels (the lead's ruling of 4:08 PM MT, Dec 7, 2026): a small pass draws
// the light at the places of the blocks into SHADE_LIGHTS before the amount, at the door and in a shaded frame, so
// the sky's text stands in that small program and not in the amount's loops.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { AURORA_MAP, PANORAMA } from '../src/world/sky/constants';
import { PANORAMA_DOOR_SCENES, SHADE_LIGHTS, SHADE_LIGHTS_FRAG, SHADE_NEED_FRAG, createPanorama } from '../src/world/sky/panorama';
import type { SkyPanorama } from '../src/world/sky/panorama';

/** A renderer that draws nothing and writes down what it was asked to draw, and where. */
function written(fullFloat = false) {
  const drawn: { text: string; width: number; height: number; type: THREE.TextureDataType | undefined }[] = [];
  let into: THREE.WebGLRenderTarget | null = null;
  const renderer = {
    getRenderTarget: () => into,
    setRenderTarget: (target: THREE.WebGLRenderTarget | null) => { into = target; },
    render: (scene: THREE.Scene) => { drawn.push({ text: ((scene.children[0] as THREE.Mesh).material as THREE.ShaderMaterial).fragmentShader, width: into?.width ?? 0, height: into?.height ?? 0, type: into?.texture.type }); },
    extensions: { has: (name: string) => fullFloat && name === 'EXT_color_buffer_float' },
  } as unknown as THREE.WebGLRenderer;
  return { renderer, drawn };
}

/** The door as the pipeline walks it (src/world/pipeline.ts, `warm`): one scene a call, each of them once. */
function door(pano: SkyPanorama, renderer: THREE.WebGLRenderer, u: Record<string, { value: unknown }> = {}): void {
  for (let n = 1; n <= PANORAMA_DOOR_SCENES; n++) pano.draw(renderer, u, undefined, n);
}

describe('the sky meets every program of its own at the door', () => {
  it('draws the amount pass and the map pass at the door\'s call, with no shade and no lights in the frame', () => {
    const { renderer, drawn } = written();
    const pano = createPanorama({ halfFloat: false });
    door(pano, renderer);
    const texts = new Set(drawn.map((one) => one.text));
    expect(drawn.length).toBe(5);
    // The lights' pass and the sky are one program (R45): four texts in five draws.
    expect(texts.size).toBe(4);
    expect(drawn[3]!.text).toBe(SHADE_LIGHTS_FRAG);
    // The lights' pass is drawn into its own texels, first; the two met early are drawn into the two texels and
    // nowhere else; the map itself is not drawn over.
    expect([drawn[0]!.text, drawn[0]!.width, drawn[0]!.height]).toEqual([SHADE_LIGHTS_FRAG, SHADE_LIGHTS.width, SHADE_LIGHTS.height]);
    expect(drawn.slice(1, 3).map((one) => one.width)).toEqual([2, 2]);
    expect(drawn[2]!.text).toBe(SHADE_NEED_FRAG);
    expect(drawn.some((one) => one.width === AURORA_MAP.width && one.height === AURORA_MAP.height)).toBe(false);
    expect([drawn[3]!.width, drawn[3]!.height]).toEqual([PANORAMA.width, PANORAMA.height]);
    pano.dispose();
  });

  it('draws one scene a call at the door, five calls in all, and gives back what was bound each time (the lead\'s ruling of 7:52 PM MT, Dec 7, 2026)', () => {
    const { renderer, drawn } = written();
    const pano = createPanorama({ halfFloat: false });
    const bound = new THREE.WebGLRenderTarget(7, 3);
    // With lights in the frame the fourth call draws the map itself before the sky: the map's program was made by the second.
    for (const [u, most] of [[{}, 1], [{ uAurora: { value: { x: 1 } } }, 2]] as const) {
      const texts: string[][] = [];
      for (let n = 1; n <= PANORAMA_DOOR_SCENES; n++) {
        drawn.length = 0;
        renderer.setRenderTarget(bound);
        pano.draw(renderer, u, undefined, n);
        expect(renderer.getRenderTarget()).toBe(bound);
        texts.push(drawn.map((one) => one.text));
      }
      expect(texts.map((one) => one.length)).toEqual([1, 1, 1, most, 1]);
      // Each call draws at most one text no earlier call drew: the fourth's sky is the first's own program (R45), four in all.
      const seen = new Set<string>();
      const fresh = texts.map((one) => { const n = one.filter((text) => !seen.has(text)).length; for (const text of one) seen.add(text); return n; });
      expect(fresh).toEqual([1, 1, 1, 0, 1]);
      expect(seen.size).toBe(PANORAMA_DOOR_SCENES - 1);
    }
    bound.dispose();
    pano.dispose();
  });

  it('binds every target of its own at the door, the kept picture of a move and the lights\' map with nothing drawn into them, so none is made inside a frame', () => {
    const bound: THREE.WebGLRenderTarget[] = [], drawnInto: THREE.WebGLRenderTarget[] = [];
    let into: THREE.WebGLRenderTarget | null = null;
    const renderer = {
      getRenderTarget: () => into,
      setRenderTarget: (target: THREE.WebGLRenderTarget | null) => { into = target; if (target && !bound.includes(target)) bound.push(target); },
      render: () => { if (into && !drawnInto.includes(into)) drawnInto.push(into); },
      extensions: { has: () => false },
    } as unknown as THREE.WebGLRenderer;
    const pano = createPanorama({ halfFloat: false });
    door(pano, renderer);
    // Six in all: the sky, its blurred copy, the amount, the lights, the kept picture and the map.
    expect(bound.length).toBe(6);
    expect(bound.filter((one) => !drawnInto.includes(one)).map((one) => [one.width, one.height])).toEqual([[PANORAMA.width, PANORAMA.height], [AURORA_MAP.width, AURORA_MAP.height]]);
    // A frame of a still sky with no lights and no shade binds none it had not: nothing is left to make there.
    const before = bound.length;
    pano.draw(renderer, {});
    expect(bound.length).toBe(before);
    // And a frame's own call, no door met, binds only what it draws.
    const fresh = createPanorama({ halfFloat: false });
    bound.length = 0; drawnInto.length = 0;
    fresh.draw(renderer, {});
    expect(bound.length).toBe(2);
    expect(drawnInto.length).toBe(2);
    pano.dispose(); fresh.dispose();
  });

  it('draws neither in a frame that has no shade and no lights, the first frame as any later one, door met or not', () => {
    const { renderer, drawn } = written();
    const pano = createPanorama({ halfFloat: false });
    pano.draw(renderer, {});
    expect(drawn.length).toBe(2);
    expect([drawn[0]!.width, drawn[0]!.height]).toEqual([PANORAMA.width, PANORAMA.height]);
    drawn.length = 0;
    door(pano, renderer);
    const first = drawn.map((one) => one.text);
    drawn.length = 0;
    pano.draw(renderer, {});
    expect(drawn.map((one) => one.text)).toEqual(first.slice(3));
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
    // The lights' texels, then the amount that reads them, then the sky and its soft copy.
    expect(drawn.length).toBe(4);
    expect(drawn.slice(0, 2).map((one) => one.text)).toEqual([SHADE_LIGHTS_FRAG, SHADE_NEED_FRAG]);
    expect(drawn.slice(0, 2).map((one) => one.width)).toEqual([SHADE_LIGHTS.width, 2]);
    pano.dispose();
  });

  // The order's mend (the lead's ruling of 7:44 AM MT, Dec 8, 2026): the lights' pass reads the northern lights from
  // their map, and the map was drawn after it, beside the sky. In a frame with a shade and curtains the lights read a
  // map nothing had drawn (MEASURED: the need read on a sky with curtains was 0), so the amount shaded a sky without them.
  it('draws the northern lights\' map before the lights that read it, in a frame with a shade and curtains: the need is reckoned on the sky with its curtains', () => {
    expect(SHADE_LIGHTS_FRAG).toContain('texture(uAuroraMap');
    const { renderer, drawn } = written();
    const pano = createPanorama({ halfFloat: false });
    const lit = { uSoftShadeNeed: { value: null as unknown }, uSoftShadeDepth: { value: 0.5 }, uSoftShadeBlockCount: { value: 2 }, uAurora: { value: { x: 1 } } };
    pano.draw(renderer, lit);
    // The map, the lights' texels, the amount, then the sky and its soft copy: the map once and no more.
    expect(drawn.length).toBe(5);
    expect(drawn.map((one) => one.width === AURORA_MAP.width && one.height === AURORA_MAP.height)).toEqual([true, false, false, false, false]);
    expect(drawn.slice(1, 3).map((one) => one.text)).toEqual([SHADE_LIGHTS_FRAG, SHADE_NEED_FRAG]);
    // With curtains and no shade the map stands before the sky as it did, and with no curtains it is not drawn.
    drawn.length = 0;
    pano.draw(renderer, { uAurora: { value: { x: 1 } } });
    expect(drawn.map((one) => one.width)).toEqual([AURORA_MAP.width, PANORAMA.width, PANORAMA.softWidth]);
    drawn.length = 0;
    pano.draw(renderer, { ...lit, uAurora: { value: { x: 0 } } });
    expect(drawn.map((one) => one.text).slice(0, 2)).toEqual([SHADE_LIGHTS_FRAG, SHADE_NEED_FRAG]);
    expect(drawn.length).toBe(4);
    pano.dispose();
  });

  it('keeps the three passes\' materials for the page: a second panorama draws the very same three, alive after the first is let go', () => {
    const seen: THREE.Material[][] = [];
    for (let n = 0; n < 2; n++) {
      const two: THREE.Material[] = [];
      let into: THREE.WebGLRenderTarget | null = null;
      const renderer = {
        getRenderTarget: () => into,
        setRenderTarget: (target: THREE.WebGLRenderTarget | null) => { into = target; },
        render: (scene: THREE.Scene) => { if (into?.width === 2 || into?.width === SHADE_LIGHTS.width) two.push((scene.children[0] as THREE.Mesh).material as THREE.Material); },
        extensions: { has: () => false },
      } as unknown as THREE.WebGLRenderer;
      const pano = createPanorama({ halfFloat: false });
      door(pano, renderer);
      seen.push(two);
      let gone = 0;
      for (const one of two) one.addEventListener('dispose', () => { gone += 1; });
      pano.dispose();
      expect(gone).toBe(0);
    }
    expect(seen[0]!.length).toBe(3);
    expect(seen[1]![0]).toBe(seen[0]![0]);
    expect(seen[1]![1]).toBe(seen[0]![1]);
    expect(seen[1]![2]).toBe(seen[0]![2]);
  });

  it('holds the lights in a full float where the card draws to one, and in the page\'s type where it does not; no other target changes its type', () => {
    for (const [fullFloat, halfFloat, lights, rest] of [
      [true, true, THREE.FloatType, THREE.HalfFloatType],
      [false, true, THREE.HalfFloatType, THREE.HalfFloatType],
      [false, false, THREE.UnsignedByteType, THREE.UnsignedByteType],
    ] as const) {
      const { renderer, drawn } = written(fullFloat);
      door(createPanorama({ halfFloat }), renderer);
      expect(drawn[0]!.text).toBe(SHADE_LIGHTS_FRAG);
      expect(drawn.map((one) => one.type)).toEqual([lights, rest, rest, rest, rest]);
    }
  });

  it('writes a light over a power of two with the power beside it, so a target of bytes holds it as one of floats does: read back from bytes a light comes within one part in 250, however bright or dim', () => {
    // The text's own two lines, and the reading's one.
    expect(SHADE_LIGHTS_FRAG).toContain('float power = ceil(log2(max(max(lit.r, max(lit.g, lit.b)), 1e-9)));');
    expect(SHADE_LIGHTS_FRAG).toContain('gl_FragColor = vec4(lit * exp2(-power), (power + 128.0) / 255.0);');
    expect(SHADE_NEED_FRAG).toContain('vec3 lit = texel.rgb * exp2(floor(texel.a * 255.0 + 0.5) - 128.0);');
    // The same lines in the script, through a byte a number.
    const byte = (v: number) => Math.round(Math.min(Math.max(v, 0), 1) * 255) / 255;
    const through = (lit: number[]) => {
      const power = Math.ceil(Math.log2(Math.max(...lit, 1e-9)));
      const texel = [...lit.map((c) => byte(c * 2 ** -power)), byte((power + 128) / 255)];
      return texel.slice(0, 3).map((c) => c * 2 ** (Math.floor(texel[3]! * 255 + 0.5) - 128));
    };
    expect(through([0, 0, 0])).toEqual([0, 0, 0]);
    let worst = 0;
    for (let light = 1e-6; light <= 1e6; light *= 1.07) {
      const back = through([light, light * 0.8, light * 0.55]);
      worst = Math.max(worst, Math.abs(back[0]! - light) / light);
      expect(back[1]! / light).toBeCloseTo(0.8, 2);
    }
    expect(worst).toBeLessThan(1 / 250);
    // A float holds the three as it would the light: a power of two moves no bit of it.
    expect(0.7361 * 2 ** -3 * 2 ** 3).toBe(0.7361);
  });
});
