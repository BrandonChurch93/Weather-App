import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RAIN } from '../src/world/weather/settings';
import { rainCoats, rainUniforms } from '../src/world/weather/setup';
import { RAIN_FRAG, VEIL_FRAG } from '../src/world/weather/shaders';

// Fault 185 (the lead's ruling of Dec 7, 2026, 8:29 AM MT): a mark in the open is laid twice, once in the picture
// behind the glass, which is the scene's ground, and once in the front pass. On a live iPhone at the low level the
// picture behind takes no mark and the front's one coat counts for two. No capture takes it, so no judged still moves.
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const LEVELS = ['high', 'medium', 'low'] as const;
const PASSES = ['mirror', 'behind', 'front'] as const;
const LINE = 'gl_FragColor *= 1.0 + uCoat * (1.0 - gl_FragColor.a);';
const own = () => rainUniforms({ shutterS: 1 / 60, minDrawPx: 1, focalPx: 1000, pixelRatio: 3 });

describe('the coats of a mark', () => {
  it('names the live iPhone at low alone', () => {
    expect(LAYOUTS.flatMap((layout) => LEVELS.filter((level) => RAIN.oneCoat[layout][level]).map((level) => `${layout} ${level}`))).toEqual(['iphone low']);
  });

  it('lays one coat in every pass of a capture, on every size and level, and leaves the coat at none', () => {
    for (const layout of LAYOUTS) for (const level of LEVELS) for (const pass of PASSES) {
      const u = own(); u.uCoat.value = 1;
      expect(rainCoats(u, pass, layout, level, true)).toBe(1);
      expect(u.uCoat.value).toBe(0);
    }
  });

  it('on a live page draws no mark behind and counts the front for two where the setting says so, and nowhere else', () => {
    for (const layout of LAYOUTS) for (const level of LEVELS) {
      const u = own(), one = layout === 'iphone' && level === 'low';
      expect(PASSES.map((pass) => [rainCoats(u, pass, layout, level, false), u.uCoat.value])).toEqual(one ? [[1, 0], [0, 0], [2, 1]] : [[1, 0], [1, 0], [1, 0]]);
    }
  });

  it('gives the coat back at a step of level on the same uniforms, and to the mirror after the front', () => {
    const u = own();
    expect(rainCoats(u, 'front', 'iphone', 'low', false)).toBe(2);
    expect(u.uCoat.value).toBe(1);
    expect(rainCoats(u, 'mirror', 'iphone', 'low', false)).toBe(1);
    expect(u.uCoat.value).toBe(0);
    rainCoats(u, 'front', 'iphone', 'low', false);
    expect(rainCoats(u, 'front', 'iphone', 'high', false)).toBe(1);
    expect(u.uCoat.value).toBe(0);
  });

  it('keeps a boxed rain in every pass with one coat (over a land the picture behind is all that shows of it)', () => {
    const u = own(); u.uBox.value.set(2, 1, 1, 0.5);
    expect(PASSES.map((pass) => [rainCoats(u, pass, 'iphone', 'low', false), u.uCoat.value])).toEqual([[1, 0], [1, 0], [1, 0]]);
  });

  it('the one line stands once in the strokes\' and the veil\'s shader, the veil\'s last and the strokes\' last but the land\'s share, and is two coats of a premultiplied mark', () => {
    for (const text of [RAIN_FRAG, VEIL_FRAG]) {
      expect(text.split(LINE)).toHaveLength(2);
      expect(text).toContain('uniform float uCoat;');
    }
    expect(VEIL_FRAG.trimEnd().endsWith(`${LINE}\n}`)).toBe(true);
    expect(RAIN_FRAG.trimEnd().endsWith(`${LINE}\n  gl_FragColor *= uLand;\n}`)).toBe(true); // the land's share keeps the last word (tests/rain-land.test.ts)
    // Two coats of light c and cover a over a ground d, against one coat by the line.
    for (const [c, a, d] of [[0.3, 0.4, 0.8], [0.9, 1, 0.2], [0.5, 0, 0.6], [0.05, 0.07, 0.33]]) {
      const once = (ground: number) => c + ground * (1 - a), k = 1 + 1 * (1 - a);
      expect(c * k + d * (1 - a * k)).toBeCloseTo(once(once(d)), 12);
    }
  });

  it('the pipeline asks at each draw of the rain\'s part, by the level in force', () => {
    const lines = readFileSync('src/world/pipeline.ts', 'utf8').split('\n').map((line) => line.trim());
    expect(lines).toContain("if (part === 'rain' && rainHere && rainCoats(rainOwn, pass.name, layout, level, capture) > 0) r.render(mirrored ? sRainMirror : sRain, c);");
    expect(lines.filter((line) => line.includes('rainCoats('))).toHaveLength(1);
  });
});
