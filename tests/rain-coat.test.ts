import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RAIN } from '../src/world/weather/settings';
import { rainCoats, rainUniforms } from '../src/world/weather/setup';
import { RAIN_FRAG, RAIN_VERT, VEIL_FRAG } from '../src/world/weather/shaders';

// Fault 185 (the lead's ruling of Dec 7, 2026, 8:29 AM MT): a mark in the open is laid twice, once in the picture
// behind the glass, which is the scene's ground, and once in the front pass. On a live iPhone at the low level the
// picture behind takes no mark and the front's one coat counts for two. No capture takes it, so no judged still moves.
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const LEVELS = ['high', 'medium', 'low'] as const;
const PASSES = ['mirror', 'behind', 'front'] as const;
const LINE = 'gl_FragColor *= 1.0 + vCoat * (1.0 - gl_FragColor.a);', VEIL_LINE = 'gl_FragColor *= 1.0 + uCoat * (1.0 - gl_FragColor.a);';
const own = () => rainUniforms({ shutterS: 1 / 60, minDrawPx: 1, focalPx: 1000, pixelRatio: 3 });

describe('the coats of a mark', () => {
  it('names the live iPhone at low alone', () => {
    expect(RAIN.oneCoat).toBe('iphone low');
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

  // Fault 184 (the lead's rulings of Dec 7, 2026, 8:32 AM MT): a fall boxed under a cloud is a body of the scene, drawn
  // once, after the glass, at its own depth, on every page and capture. Through a move the marks turn one by one.
  it('draws a rain boxed whole once, in front, its coat counting for two, on every size and level, live and in a capture', () => {
    for (const layout of LAYOUTS) for (const level of LEVELS) for (const capture of [true, false]) {
      const u = own(); u.uBox.value.set(2, 1, 1, 0.5);
      expect(PASSES.map((pass) => [rainCoats(u, pass, layout, level, capture), u.uCoat.value, u.uOwn.value])).toEqual([[1, 0, 0], [0, 0, 0], [2, 1, 0]]);
    }
  });

  it('through a move keeps the passes and draws once only the marks that have turned: none of them behind, two coats of them in front', () => {
    for (const layout of LAYOUTS) for (const level of LEVELS) for (const capture of [true, false]) for (const share of [0.001, 0.5, 0.999]) {
      const u = own(); u.uBox.value.set(2, 1, share, 0.5);
      const once = !capture && `${layout} ${level}` === RAIN.oneCoat; // the page that draws every mark once goes on doing so
      expect(PASSES.map((pass) => [rainCoats(u, pass, layout, level, capture), u.uCoat.value, u.uOwn.value])).toEqual(once ? [[1, 0, 0], [0, 0, 0], [2, 1, 0]] : [[1, 0, 0], [1, 0, -1], [2 - 1, 0, 1]]);
    }
    // a rain in the open turns no mark
    const u = own();
    for (const pass of PASSES) { rainCoats(u, pass, 'desktop', 'high', true); expect(u.uOwn.value).toBe(0); }
  });

  it('a mark turns by its own seed against the share, keeps its own depth once turned, and is laid at the far end of the depth until then', () => {
    expect(RAIN_VERT).toContain(`float turned = boxed ? step(fract(aSlot2.z * ${RAIN.box.own[0].toFixed(1)} + ${RAIN.box.own[1].toFixed(2)}), uBox.z) : 0.0;`);
    expect(RAIN_VERT).toContain('vCoat = uCoat + uOwn * turned;');
    expect(RAIN_VERT).toContain('live *= step(-0.5, vCoat);\n  gl_Position = live > 0.5 ?'); // a turned mark takes no coat in the picture behind: it is not drawn there
    expect(RAIN_VERT).toContain('if (live > 0.5 && turned < 0.5) gl_Position.z = gl_Position.w * (1.0 - uBehindAll);');
    expect(RAIN_VERT.match(/uBehindAll\)/g)).toHaveLength(1);
    // the fold of the seeds is even: at a share s about s of the marks have turned
    const fold = (seed: number) => { const v = seed * RAIN.box.own[0] + RAIN.box.own[1]; return v - Math.floor(v); };
    const seeds = Array.from({ length: 4000 }, (_, n) => (n + 0.5) / 4000);
    for (const share of [0.1, 0.5, 0.9]) expect(Math.abs(seeds.filter((seed) => fold(seed) <= share).length / seeds.length - share)).toBeLessThan(0.01);
  });

  it('the one line stands once in the strokes\' and the veil\'s shader, the veil\'s last and the strokes\' last but the land\'s share, and is two coats of a premultiplied mark', () => {
    // the strokes read the coat of each mark (vCoat, from the vertex), the veil the pass's (uCoat)
    expect(RAIN_FRAG.split(LINE)).toHaveLength(2); expect(VEIL_FRAG.split(VEIL_LINE)).toHaveLength(2);
    expect(RAIN_FRAG).toContain('varying float vCoat;'); expect(VEIL_FRAG).toContain('uniform float uCoat;');
    expect(VEIL_FRAG.trimEnd().endsWith(`${VEIL_LINE}\n}`)).toBe(true);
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
    expect(lines.filter((line) => line.includes('rainCoats('))).toHaveLength(2); // the rain's own draw, and the list left's through a turn of layout, which asks the same (tests/rain-turn.test.ts pins that line)
  });
});
