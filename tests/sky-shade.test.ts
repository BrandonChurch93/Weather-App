// The soft shade in the sky's drawer (kit/spec/SCREENS.md 8; kit/03-METHOD.md part 15; the lead's rulings of 6:37 and
// 8:02 AM MT, Dec 6, 2026). The source form: the sharp sky alone reads the shared field's blocks, keep-outs and fall
// (src/world/shared/shade.ts), block by block at the block's own amount: the share of its light that brings the
// brightest part of the sky inside the block to the block's limit, 0 for a block under it, worked once a frame from
// the sky's own light (SHADE_NEED, the panorama's small pass). With no depth it is the sky as it was. The field's own
// arithmetic is held by tests/shade.test.ts and tests/shade-chunk.test.ts; the drawn form is the look beside the head.
import { describe, expect, it } from 'vitest';
import type { WorldShade } from '../src/core/frame';
import { SKY, exposureOf, setSky, setSkyShade, shadeRayOf, skyUniforms } from '../src/world/sky';
import { SHADE_NEED_FRAG } from '../src/world/sky/panorama';
import { SHADE_NEED } from '../src/world/sky/constants';
import { SHADE_BLOCKS_MOST, SHADE_GLSL, shadeUniforms } from '../src/world/shared/shade';
import { ENV, ENV_PANO } from '../src/world/light/env';
import { POST_FRAG } from '../src/world/light/post';
import { GRADE } from '../src/world/light/settings';

const count = (text: string, part: string) => text.split(part).length - 1;
const shade: WorldShade = {
  blocks: [{ rect: { x: 40, y: 60, width: 300, height: 120 }, limit: 0.183 }, { rect: { x: 40, y: 400, width: 200, height: 40 }, limit: 0.115, share: 0.5 }],
  keep: [{ x: 500, y: 200, width: 400, height: 400 }],
  fallPx: 250,
  depth: 0.5,
};
// Desktop at rest: 1408 by 792 CSS px, the horizon on row 492, the axis on column 672, the focal length 1046 px.
const camera = { yawDeg: 0, pitchDeg: 0, focalPx: 1046, axisX: 672, horizonY: 492 };

describe('sky-shade', () => {
  it('the sky carries the shared chunk once, whole, and reads its blocks, its keep-outs and its fall', () => {
    expect(count(SKY, SHADE_GLSL)).toBe(1);
    expect(count(SKY, 'float softShadeField(vec2 p){')).toBe(1);
    expect(count(SKY, 'uniform vec2 uSkyFrame;')).toBe(1);
    const field = SKY.slice(SKY.indexOf('float skyShadeField(vec2 p){'), SKY.indexOf('const vec3 SKY_RAYLEIGH'));
    // The shared field's own helpers and holders, block by block at the block's amount; no number of its own.
    expect(field).toContain('texelFetch(uSoftShadeNeed, ivec2(i, 0), 0).r * uSoftShadeBlockShares[i] * softShadeNear(softShadeOff(p, uSoftShadeBlocks[i]), uSoftShadeFallPx)');
    expect(field).toContain('softShadeNear(softShadeOff(p, uSoftShadeKeeps[i]), uSoftShadeKeepFalls[i])');
    expect(field).toContain('return block * (1.0 - keep);');
    expect(field).not.toMatch(/[0-9]\.[0-9]*[1-9]/); // 0.0 and 1.0 alone
  });

  it('only the sharp sky reads the field: one call, behind a depth over 0, by the pixel in CSS px from the top left', () => {
    expect(count(SKY, 'skyShadeField(')).toBe(2); // its own line and the sharp sky's
    expect(count(SKY, 'softShadeField(')).toBe(1); // the chunk's own; the sky calls its own, block by block
    const sharp = SKY.slice(SKY.indexOf('vec3 skySharp(vec3 d){'));
    expect(sharp).toContain('vec3 col = skyBlendWith(d, 0.0, 1.0);');
    expect(sharp).toContain('if(uSoftShadeDepth > 0.0) col *= 1.0 - skyShadeField(vec2(gl_FragCoord.x, uSkyFrame.x - gl_FragCoord.y) / max(uSkyFrame.y, 1e-4));');
    // No mirror, no blurred copy and no light reads it: every other door of the sky stands before the sharp one.
    const before = SKY.slice(0, SKY.indexOf('vec3 skySharp(vec3 d){'));
    expect(count(before, 'gl_FragCoord')).toBe(0);
    expect(count(before, 'uSkyFrame')).toBe(1); // its declaration
    expect(count(before, 'skyShadeField(')).toBe(1); // its own line
    expect(count(before, 'uSoftShadeNeed')).toBe(2); // its declaration and the field's read
  });

  it('the light that reads the sky from the panorama carries no shade', () => {
    expect(count(ENV_PANO, 'softShade')).toBe(0);
    expect(count(ENV_PANO, 'SoftShade')).toBe(0);
    expect(count(ENV, 'skyShadeField(')).toBe(2);
  });

  it('the holders ride with the light\'s own, and stand at no shade until a frame gives one', () => {
    const u = skyUniforms();
    const none = shadeUniforms(null);
    for (const name of Object.keys(none)) expect(u[name].value).toEqual(none[name as keyof typeof none]);
    expect(u.uSoftShadeDepth.value).toBe(0);
    expect(u.uSoftShadeBlockCount.value).toBe(0);
    expect(u.uSkyFrame.value).toEqual([0, 1]);
    expect(u.uSoftShadeNeed.value).toBe(null);
    expect(u.uSoftShadeLimits.value).toEqual(new Array(SHADE_BLOCKS_MOST).fill(0));
  });

  it('setSkyShade writes the frame\'s shade by the field\'s own names, the blocks\' limits and the frame\'s camera', () => {
    const u = skyUniforms();
    setSkyShade(u, shade, 1584, 2, camera);
    const want = shadeUniforms(shade);
    for (const name of Object.keys(want)) expect(u[name].value).toEqual(want[name as keyof typeof want]);
    expect(u.uSoftShadeBlockCount.value).toBe(2);
    expect(u.uSoftShadeKeepCount.value).toBe(1);
    expect(u.uSoftShadeDepth.value).toBe(0.5);
    expect(u.uSkyFrame.value).toEqual([1584, 2]);
    expect((u.uSoftShadeLimits.value as number[]).slice(0, 3)).toEqual([0.183, 0.115, 0]);
    expect((u.uSoftShadeCam.value as number[]).slice(0, 3)).toEqual([1046, 672, 492]);
    expect(u.uSoftShadeTurn.value).toEqual([1, 0, 1, 0]);
    // The frame's exposure is the last pass's own for the sun's height, written with the light.
    setSky(u, { sunDirection: [0, 0.96, -0.28], sunAltitudeDeg: 73.68, loop01: 0 });
    expect((u.uSoftShadeCam.value as number[])[3]).toBe(exposureOf(73.68));
    expect((u.uSoftShadeCam.value as number[]).slice(0, 3)).toEqual([1046, 672, 492]);
    // No shade again: the field is 0 everywhere, as before the first frame.
    setSkyShade(u, null, 1584, 2, camera);
    expect(u.uSoftShadeDepth.value).toBe(0);
    expect(u.uSoftShadeBlockCount.value).toBe(0);
    expect(u.uSoftShadeLimits.value).toEqual(new Array(SHADE_BLOCKS_MOST).fill(0));
    // No camera, or a view with no horizon (the Map looking down): no sky stands behind the type, and no shade.
    setSkyShade(u, shade, 1584, 2);
    expect(u.uSoftShadeDepth.value).toBe(0);
    setSkyShade(u, shade, 1584, 2, { ...camera, horizonY: null });
    expect(u.uSoftShadeBlockCount.value).toBe(0);
    // A px a CSS px of 0 is held off 0: nothing is divided by 0.
    setSkyShade(u, shade, 1584, 0, camera);
    expect((u.uSkyFrame.value as number[])[1]).toBeGreaterThan(0);
  });

  it('a place of the frame has the camera\'s own ray: level on the horizon\'s row, up above it, turned and pitched with the camera', () => {
    const ahead = shadeRayOf(camera, 672, 492)!;
    expect(ahead[0]).toBeCloseTo(0, 12); expect(ahead[1]).toBeCloseTo(0, 12); expect(ahead[2]).toBeCloseTo(-1, 12);
    // One focal length above the horizon's row is 45 degrees up; one to the right is 45 degrees right (+x).
    const up = shadeRayOf(camera, 672, 492 - 1046)!;
    expect(up[1]).toBeCloseTo(Math.SQRT1_2, 12); expect(up[2]).toBeCloseTo(-Math.SQRT1_2, 12);
    const right = shadeRayOf(camera, 672 + 1046, 492)!;
    expect(right[0]).toBeCloseTo(Math.SQRT1_2, 12); expect(right[1]).toBeCloseTo(0, 12);
    // Every place on the horizon's row is level, whatever the column; every row above it looks up.
    for (const x of [0, 300, 1408]) { expect(shadeRayOf(camera, x, 492)![1]).toBeCloseTo(0, 12); expect(shadeRayOf(camera, x, 100)![1]).toBeGreaterThan(0); }
    // A yaw counter-clockwise seen from above turns the view from -z toward -x (src/core/frame.ts, WorldCamera).
    const turned = shadeRayOf({ ...camera, yawDeg: 90 }, 672, 492)!;
    expect(turned[0]).toBeCloseTo(-1, 12); expect(turned[2]).toBeCloseTo(0, 12);
    // Pitched down, the horizon's row is still level: the axis looks down by the pitch and the horizon stands above it.
    const pitched = { ...camera, pitchDeg: 20 };
    expect(shadeRayOf(pitched, 672, 492)![1]).toBeCloseTo(0, 12);
    expect(shadeRayOf(pitched, 672, 492 + 1046 * Math.tan((20 * Math.PI) / 180))![1]).toBeCloseTo(-Math.sin((20 * Math.PI) / 180), 12);
    expect(shadeRayOf({ ...camera, horizonY: null }, 672, 492)).toBe(null);
  });

  it('the amount\'s pass works the same ray and the last pass\'s own curve, and gives up nothing under the limit', () => {
    // The ray: the lines of shadeRayOf, in the chunk's own words.
    expect(SHADE_NEED_FRAG).toContain('vec3 c = vec3(p.x - uSoftShadeCam.y, uSoftShadeCam.z - p.y, -uSoftShadeCam.x);');
    expect(SHADE_NEED_FRAG).toContain('c = vec3(c.x, c.y * uSoftShadeTurn.z + c.z * uSoftShadeTurn.w, c.z * uSoftShadeTurn.z - c.y * uSoftShadeTurn.w);');
    expect(SHADE_NEED_FRAG).toContain('return safeNormalize(vec3(c.x * uSoftShadeTurn.x + c.z * uSoftShadeTurn.y, c.y, c.z * uSoftShadeTurn.x - c.x * uSoftShadeTurn.y));');
    // The curve: the last pass's own steps in its own order (exposure, tone curve, saturation, contrast), by its own
    // numbers; the luminance is read before the display's transfer, which is what a contrast ratio is worked from.
    for (const step of ['AgXToneMapping(max(c, vec3(0.0)))', 'float l = dot(c, vec3(0.2126, 0.7152, 0.0722));']) { expect(POST_FRAG).toContain(step); expect(SHADE_NEED_FRAG).toContain(step); }
    expect(POST_FRAG).toContain('c = mix(vec3(l), c, uSat);');
    expect(SHADE_NEED_FRAG).toContain(`c = mix(vec3(l), c, ${GRADE.saturation.toFixed(4)});`);
    expect(POST_FRAG).toContain('c = vec3(safePow(c.r, uContrast), safePow(c.g, uContrast), safePow(c.b, uContrast));');
    expect(count(SHADE_NEED_FRAG, `safePow(c.r, ${GRADE.contrast.toFixed(4)})`)).toBe(1);
    expect(SHADE_NEED_FRAG).toContain('skyBlendWith(d, 0.0, 0.0) * uSoftShadeCam.w');
    expect(SHADE_NEED_FRAG).toContain('#include <tonemapping_pars_fragment>');
    // Nothing under the horizon is read, and a block with no limit is not touched.
    expect(SHADE_NEED_FRAG).toContain('if(d.y > 0.0){');
    expect(SHADE_NEED_FRAG).toContain('if(i < uSoftShadeBlockCount && uSoftShadeLimits[i] > 0.0){');
    // Under the limit: the amount stays 0. Over it: the share kept is found between 0 and 1 by halving.
    expect(SHADE_NEED_FRAG).toContain('float need = 0.0, most = 0.0;');
    expect(SHADE_NEED_FRAG).toContain('if(most > limit){');
    expect(SHADE_NEED_FRAG).toContain('need = 1.0 - low;');
    const own = SHADE_NEED_FRAG.slice(SHADE_NEED_FRAG.indexOf('uniform float uSoftShadeLimits'));
    expect(own.length).toBeGreaterThan(500);
    expect(own).not.toMatch(/\bpow\(|\bnormalize\(|\batan\(/);
    // No pixel of the frame is read: the pass reads no texture of its own, only the sky's formula and its noise.
    expect(own).not.toMatch(/texture\(|texture2D\(|texelFetch\(|gl_FragCoord\.y/);
    expect(SHADE_NEED_FRAG).not.toMatch(/uTex|uPano|uScene|uMirror/);
    expect(SHADE_NEED.across).toBeGreaterThanOrEqual(3);
    expect(SHADE_NEED.down).toBeGreaterThanOrEqual(3);
    expect(SHADE_NEED.steps).toBeGreaterThanOrEqual(10);
    expect(SHADE_NEED.under).toBeGreaterThan(0.9);
    expect(SHADE_NEED.under).toBeLessThanOrEqual(1);
  });
});
