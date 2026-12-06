// The soft shade in the sky's drawer (kit/spec/SCREENS.md 8; the lead's ruling of 6:37 AM MT, Dec 6, 2026: the sky's drawer
// goes first). The source form: the sharp sky alone reads the shared field (src/world/shared/shade.ts), it gives up the
// field's share of its own light by one multiply, and with no depth it is the sky as it was. The holders ride with the
// light's own and are filled by `setSkyShade` from the frame's shade. The field's own arithmetic is held by
// tests/shade.test.ts and tests/shade-chunk.test.ts; the drawn form is the look beside this head.
import { describe, expect, it } from 'vitest';
import type { WorldShade } from '../src/core/frame';
import { SKY, setSkyShade, skyUniforms } from '../src/world/sky';
import { SHADE_GLSL, shadeUniforms } from '../src/world/shared/shade';
import { ENV, ENV_PANO } from '../src/world/light/env';

const count = (text: string, part: string) => text.split(part).length - 1;
const shade: WorldShade = {
  blocks: [{ rect: { x: 40, y: 60, width: 300, height: 120 }, limit: 0.183 }, { rect: { x: 40, y: 400, width: 200, height: 40 }, limit: 0.115, share: 0.5 }],
  keep: [{ x: 500, y: 200, width: 400, height: 400 }],
  fallPx: 250,
  depth: 0.5,
};

describe('sky-shade', () => {
  it('the sky carries the shared chunk once, whole, and no copy of its arithmetic', () => {
    expect(count(SKY, SHADE_GLSL)).toBe(1);
    expect(count(SKY, 'float softShadeField(vec2 p){')).toBe(1);
    expect(count(SKY, 'uniform vec2 uSkyFrame;')).toBe(1);
  });

  it('only the sharp sky reads the field: one call, behind a depth over 0, by the pixel in CSS px from the top left', () => {
    expect(count(SKY, 'softShadeField(')).toBe(2); // the chunk's own line and the sharp sky's
    const sharp = SKY.slice(SKY.indexOf('vec3 skySharp(vec3 d){'));
    expect(sharp).toContain('vec3 col = skyBlendWith(d, 0.0, 1.0);');
    expect(sharp).toContain('if(uSoftShadeDepth > 0.0) col *= 1.0 - softShadeField(vec2(gl_FragCoord.x, uSkyFrame.x - gl_FragCoord.y) / max(uSkyFrame.y, 1e-4));');
    // No mirror, no blurred copy and no light reads it: every other door of the sky stands before the sharp one.
    const before = SKY.slice(0, SKY.indexOf('vec3 skySharp(vec3 d){'));
    expect(count(before, 'gl_FragCoord')).toBe(0);
    expect(count(before, 'uSkyFrame')).toBe(1); // its declaration
    expect(count(before, 'softShadeField(')).toBe(1); // the chunk's own
  });

  it('the light that reads the sky from the panorama carries no shade', () => {
    expect(count(ENV_PANO, 'softShade')).toBe(0);
    expect(count(ENV, 'softShadeField(')).toBe(2);
  });

  it('the holders ride with the light\'s own, and stand at no shade until a frame gives one', () => {
    const u = skyUniforms();
    const none = shadeUniforms(null);
    for (const name of Object.keys(none)) expect(u[name].value).toEqual(none[name as keyof typeof none]);
    expect(u.uSoftShadeDepth.value).toBe(0);
    expect(u.uSoftShadeBlockCount.value).toBe(0);
    expect(u.uSkyFrame.value).toEqual([0, 1]);
  });

  it('setSkyShade writes the frame\'s shade by the field\'s own names, the target\'s height and its px a CSS px', () => {
    const u = skyUniforms();
    setSkyShade(u, shade, 1584, 2);
    const want = shadeUniforms(shade);
    for (const name of Object.keys(want)) expect(u[name].value).toEqual(want[name as keyof typeof want]);
    expect(u.uSoftShadeBlockCount.value).toBe(2);
    expect(u.uSoftShadeKeepCount.value).toBe(1);
    expect(u.uSoftShadeDepth.value).toBe(0.5);
    expect(u.uSkyFrame.value).toEqual([1584, 2]);
    // No shade again: the field is 0 everywhere, as before the first frame.
    setSkyShade(u, null, 1584, 2);
    expect(u.uSoftShadeDepth.value).toBe(0);
    expect(u.uSoftShadeBlockCount.value).toBe(0);
    // A px a CSS px of 0 is held off 0: nothing is divided by 0.
    setSkyShade(u, shade, 1584, 0);
    expect((u.uSkyFrame.value as number[])[1]).toBeGreaterThan(0);
  });
});
