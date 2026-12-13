// THE SPECKS' OWN LIGHT BY NIGHT (src/world/small/specks.ts, settings NIGHT_SPECKS): the fine bubbles in Tonight's tube and in Wind's streams keep a pale light
// of their own by night, where the pillars' speck program lit them by the frame's sun and sky alone and they were gone.
import { readFileSync } from 'node:fs';
import type { Mesh, Scene, ShaderMaterial, Vector3, WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/core/config';
import { publishGlass } from '../src/world/glass/dress';
import type { PartContext, PartDrawer } from '../src/world/index';
import { NIGHT_LINE, NIGHT_SPECKS } from '../src/world/small/settings';
import { OWN_SPECK_VERT, nightSpeckLight, ownSpeckVert } from '../src/world/small/specks';
import { createTubeBubblesDrawer } from '../src/world/small/tube';
import { createWindBubblesDrawer } from '../src/world/small/windbubbles';
import { BUBBLE_FRAG, BUBBLE_VERT } from '../src/world/weather/shaders';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;

describe("the specks' own light by night", () => {
  it("is the pillars' speck text with one more light and nothing else changed", () => {
    expect(OWN_SPECK_VERT).toContain('uniform vec3 uOwn;');
    expect(OWN_SPECK_VERT).toContain('* aBub.w * min(px * px, 1.0) + uOwn * aBub.w * min(px * px, 1.0);');
    // Take the added words away and the pillars' own text is left, to the letter.
    expect(OWN_SPECK_VERT.replace(' uniform vec3 uOwn;', '').replace(' + uOwn * aBub.w * min(px * px, 1.0)', '')).toBe(BUBBLE_VERT);
    // A text that is not the pillars' speck text is refused, loudly.
    expect(() => ownSpeckVert('void main(){}')).toThrow(/speck text has changed/);
    expect(() => ownSpeckVert(OWN_SPECK_VERT + OWN_SPECK_VERT)).toThrow();
  });

  it('is none by day and at the horizon, comes in as the night does, and is held against the hour', () => {
    expect(nightSpeckLight(30)).toEqual([0, 0, 0]);
    expect(nightSpeckLight(0)).toEqual([0, 0, 0]);
    expect(nightSpeckLight(undefined)).toEqual([0, 0, 0]);
    expect(nightSpeckLight(null)).toEqual([0, 0, 0]);
    const half = nightSpeckLight(NIGHT_LINE.fullDeg / 2), full = nightSpeckLight(NIGHT_LINE.fullDeg), deep = nightSpeckLight(NIGHT_LINE.fullDeg - 20);
    for (const light of [half, full, deep]) for (const n of light) expect(n).toBeGreaterThan(0);
    // Never over the setting's own light, and in its colour.
    for (const light of [half, full, deep]) {
      expect(light[0]).toBeLessThanOrEqual(NIGHT_SPECKS.rgb[0] * NIGHT_SPECKS.amount + 1e-12);
      expect(light[2] / light[0]).toBeCloseTo(NIGHT_SPECKS.rgb[2] / NIGHT_SPECKS.rgb[0], 9);
    }
  });

  it("both drawers of fine bubbles wear it: the pillars' fragment text, the vertex text with the own light, and the light given by the frame's hour", () => {
    for (const make of [createTubeBubblesDrawer, createWindBubblesDrawer] as ((context: PartContext) => PartDrawer)[]) {
      const seen: ShaderMaterial[] = [];
      const renderer = { render: (scene: Scene) => { seen.push((scene.children[0] as Mesh).material as ShaderMaterial); }, autoClear: true } as unknown as WebGLRenderer;
      const drawer = make({ renderer, config, seed: config.seed });
      publishGlass(renderer, {});
      expect(drawer.warmBuffers!(renderer, undefined as never, undefined as never, 'empty')).toBe(false);
      expect(seen.length).toBe(1);
      expect(seen[0].vertexShader).toBe(OWN_SPECK_VERT);
      expect(seen[0].fragmentShader).toBe(BUBBLE_FRAG);
      expect((seen[0].uniforms.uOwn.value as Vector3).toArray()).toEqual([0, 0, 0]);
      drawer.dispose!();
    }
    // The drawers read the hour of the pass (the world's shared light) and, where none is shared, of the frame.
    for (const file of ['src/world/small/tube.ts', 'src/world/small/windbubbles.ts']) expect(readFileSync(file, 'utf8')).toContain('night.fromArray(nightSpeckLight(pass.shared?.light?.sunAltitudeDeg ?? lightOf(frame).sunAltitudeDeg));');
  });
});
