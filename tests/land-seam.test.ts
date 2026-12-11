// The seam between the land and the glass (the glass's `slabTop`): the picture on a slab's top is compiled only for a
// dress that names it. A body with no picture has the text it had, to the letter.
import { describe, expect, it } from 'vitest';
import { glassFrag, type GlassOwn } from '../src/world/glass/shaders';

const OWNS: readonly GlassOwn[] = [
  {},
  { small: true },
  { small: true, slabMore: true },
  { small: true, slabMore: true, slabRoll: true },
  { small: true, smallArrival: true },
  { small: true, body: 2, bubbles: true },
  { small: true, body: 0, fire: true },
  { floorM: 0.02, gleam: 2 },
  { pieceLook: true, outlinePx: 1.5 },
];
const ROUTES = [0, 1, 2];
const BODIES = ['solid', 'shell'] as const;

/** The four places the top's picture stands in a text: its uniforms, the normal's block, the light's lines, the line. */
const without = (text: string): string => text
  .replace(/uniform sampler2D uSlabTopNormal[^\n]*\n/, '')
  .replace(/  \{\n    vec2 stUv[\s\S]*?\n  \}\n/, '')
  .replace(/uniform sampler2D uSlabTopLight[^\n]*\n|  sunNow \*= texture2D\(uSlabTopLight[^\n]*\n|  vec4 stLight = [^\n]*\n  float stTopAt[^\n]*\n  gl_FragColor\.rgb = \(gl_FragColor\.rgb - stMirrorWas\)[^\n]*\n|  stClear = [^\n]*\n/g, '')
  .replace(/  gl_FragColor\.rgb = mix\(gl_FragColor\.rgb, uSlabTopLine[^\n]*\n/, '');

describe('the land\'s seam in the glass: a slab\'s top by picture', () => {
  it('a body with no picture names nothing of it: no word of the top\'s picture stands in its text', () => {
    for (const route of ROUTES) for (const body of BODIES) for (const own of OWNS) {
      const text = glassFrag(route, false, body, false, own);
      expect(text).not.toMatch(/SlabTop|slabTop|\bst(Uv|Top|Texel|PerPx|Far)\b/);
      expect(glassFrag(route, false, body, false, { ...own, slabTop: false })).toBe(text);
    }
    for (const split of [false, true]) expect(glassFrag(0, split, 'shell', true, { outlinePx: 1.5, arrival: true })).not.toMatch(/SlabTop|slabTop/);
  });

  it('a body with a picture has the same text and four places more: the uniforms, the normal, the light, the line', () => {
    for (const route of ROUTES) for (const body of BODIES) for (const own of OWNS) {
      const plain = glassFrag(route, false, body, false, own), pictured = glassFrag(route, false, body, false, { ...own, slabTop: true, slabLight: true });
      expect(pictured).not.toBe(plain);
      expect(without(pictured)).toBe(plain);
      expect(pictured.match(/uSlabTopNormal/g)?.length).toBe(2);   // declared once, read once
      expect(pictured.match(/slabTopLineAt/g)?.length).toBe(3);    // declared, set, read
    }
  });

  it('the light of each place is compiled only where it is named: without it a pictured body has the text it had', () => {
    for (const route of ROUTES) for (const body of BODIES) for (const own of OWNS) {
      const pictured = glassFrag(route, false, body, false, { ...own, slabTop: true }), lit = glassFrag(route, false, body, false, { ...own, slabTop: true, slabLight: true });
      expect(pictured).not.toMatch(/SlabTopLight|stLight/);
      expect(glassFrag(route, false, body, false, { ...own, slabTop: true, slabLight: false })).toBe(pictured);
      // The light with no picture of the top is nothing: the text is the plain body's.
      expect(glassFrag(route, false, body, false, { ...own, slabLight: true })).toBe(glassFrag(route, false, body, false, own));
      // With it: one line of uniforms more, the sun's glint by its alpha (the place's share of the sun), the body's colour
      // multiplied before the lines, and the lines' own light between their least share and all of it by that alpha.
      expect(lit).not.toBe(pictured);
      expect(lit.match(/uniform sampler2D uSlabTopLight;/g)?.length).toBe(1);
      expect(lit.match(/gl_FragColor\.rgb = \(gl_FragColor\.rgb - stMirrorWas\) \* \(stLight\.rgb \* uSlabTopLightMost\.x\)/g)?.length).toBe(1);
      expect(lit.match(/  sunNow \*= texture2D\(uSlabTopLight, [^\n]*\)\.a;/g)?.length).toBe(1);
      // The sun's share is taken after the light is read and before the glint is made of it.
      expect(lit.indexOf('vec3 sunNow = bodyLight(L);')).toBeLessThan(lit.indexOf('  sunNow *= texture2D(uSlabTopLight'));
      expect(lit.indexOf('  sunNow *= texture2D(uSlabTopLight')).toBeLessThan(lit.indexOf('sunNow * glintLobe(rd, L.sunDir)'));
      expect(lit.indexOf('gl_FragColor.rgb = (gl_FragColor.rgb - stMirrorWas)')).toBeLessThan(lit.indexOf('uSlabTopLine.rgb * (uSlabTopWhite.x * mix(uSlabTopLightMost.y, 1.0, stLight.a))'));
      const back = lit
        .replace(/uniform sampler2D uSlabTopLight; uniform vec2 uSlabTopLightMost; uniform vec3 uSlabTopGlow;[^\n]*\n/, '')
        .replace(/  sunNow \*= texture2D\(uSlabTopLight[^\n]*\n/, '')
        .replace(/  vec4 stLight = [^\n]*\n  float stTopAt[^\n]*\n  gl_FragColor\.rgb = \(gl_FragColor\.rgb - stMirrorWas\)[^\n]*\n/, '')
        .replace(/  stClear = [^\n]*\n/, '')
        .replace(/  gl_FragColor\.rgb = mix\(gl_FragColor\.rgb, uSlabTopLine\.rgb \* \(uSlabTopWhite\.x \* mix\(uSlabTopLightMost\.y, 1\.0, stLight\.a\)\)[^\n]*\n/, '');
      expect(back).toBe(pictured.replace(/  gl_FragColor\.rgb = mix\(gl_FragColor\.rgb, uSlabTopLine[^\n]*\n/, ''));   // all else to the letter
    }
  });

  it('the line is laid last, over the body\'s colour, and the normal stands before anything reads it', () => {
    const text = glassFrag(0, false, 'solid', false, { small: true, slabTop: true, slabLight: true });
    const main = text.lastIndexOf('void main(){'), normal = text.indexOf('uSlabTopNormal, stUv', main), fresnel = text.indexOf('float ci = max(dot(-V, N), 0.0);', main), line = text.indexOf('uSlabTopLine.rgb', main), out = text.lastIndexOf('gl_FragColor = vec4(col');
    expect(main).toBeGreaterThan(0);
    expect(normal).toBeGreaterThan(main);
    expect(fresnel).toBeGreaterThan(normal);
    expect(line).toBeGreaterThan(out);
  });
});
