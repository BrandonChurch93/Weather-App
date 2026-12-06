// The soft shade in the sky's drawer (kit/spec/SCREENS.md 8; kit/03-METHOD.md part 15; the lead's rulings of 6:37,
// 8:02 and 10:05 AM MT, Dec 6, 2026). The source form: the sharp sky reads the scene's one field (softShadeScene of
// src/world/shared/shade.ts), as every layer behind type does: under each block the need of its zone, the share of
// its light that brings the brightest part of the scene inside the zone's blocks to their limits, 0 for a zone with
// no block over its limit, worked once a frame from the sky's own light (SHADE_NEED, the panorama's small pass), the
// sea's from the sky mirrored at the horizon. Blocks whose falls meet are one zone and darken as one body. With no
// depth it is the sky as it was. The field's own arithmetic is held by tests/shade.test.ts and
// tests/shade-chunk.test.ts; the drawn form is the look beside the head.
import { describe, expect, it } from 'vitest';
import type { WorldShade } from '../src/core/frame';
import { SKY, exposureOf, setSky, setSkyShade, shadeRayOf, skyUniforms } from '../src/world/sky';
import { SHADE_NEED_FRAG } from '../src/world/sky/panorama';
import { SHADE_NEED } from '../src/world/sky/constants';
import { SHADE_BLOCKS_MOST, SHADE_GLSL, shadeLinks, shadeSceneAt, shadeSceneLine, shadeUniforms, shadeZoneNeeds } from '../src/world/shared/shade';
import { ENV, ENV_PANO } from '../src/world/light/env';
import { POST_FRAG } from '../src/world/light/post';
import { backgroundFrag } from '../src/world/water/shaders';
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

/** The zones' table the sky holds, as its bytes. */
const linksOf = (u: ReturnType<typeof skyUniforms>): Uint8Array => (u.uSoftShadeLinks.value as { image: { data: Uint8Array } }).image.data;

describe('sky-shade', () => {
  it('the sky carries the shared chunk once, whole, and with it the scene\'s field: its blocks, its keep-outs, its fall and the need picture', () => {
    expect(count(SKY, SHADE_GLSL)).toBe(1);
    expect(count(SKY, 'float softShadeField(vec2 p){')).toBe(1);
    expect(count(SKY, 'float softShadeScene(vec2 p){')).toBe(1);
    expect(count(SKY, 'uniform vec2 uSoftShadeFrame;')).toBe(1);
    expect(count(SKY, 'uniform sampler2D uSoftShadeNeed;')).toBe(1);
    // The sky has no field of its own any more: the one in the shared chunk is the scene's.
    expect(count(SKY, 'skyShadeField')).toBe(0);
    expect(count(SKY, 'uSkyFrame')).toBe(0);
    const field = SHADE_GLSL.slice(SHADE_GLSL.indexOf('float softShadeScene(vec2 p){'));
    // The shared field's own helpers and holders, block by block at the need of the block's zone; no number of its own.
    expect(field).toContain('texelFetch(uSoftShadeNeed, ivec2(i, 0), 0).r * uSoftShadeBlockShares[i] * softShadeNear(softShadeOff(p, uSoftShadeBlocks[i]), uSoftShadeFallPx)');
    expect(field).toContain('softShadeNear(softShadeOff(p, uSoftShadeKeeps[i]), uSoftShadeKeepFalls[i])');
    expect(field).toContain('return block * (1.0 - keep);');
    expect(field).not.toMatch(/[0-9]\.[0-9]*[1-9]/); // 0.0 and 1.0 alone
  });

  it('the sharp sky reads the scene\'s field by the shared line: one call, behind a depth over 0, by the pixel in CSS px from the top left', () => {
    const line = shadeSceneLine('col');
    expect(line).toBe('if(uSoftShadeDepth > 0.0) col *= 1.0 - softShadeScene(vec2(gl_FragCoord.x, uSoftShadeFrame.x - gl_FragCoord.y) / max(uSoftShadeFrame.y, 1e-4));');
    expect(count(SKY, 'softShadeScene(')).toBe(2); // the chunk's own line and the sharp sky's
    expect(count(SKY, 'softShadeField(')).toBe(1); // the chunk's own; the field of one depth has no reader in the sky
    const sharp = SKY.slice(SKY.indexOf('vec3 skySharp(vec3 d){'));
    expect(sharp).toContain('vec3 col = skyBlendWith(d, 0.0, 1.0);');
    expect(count(sharp, line)).toBe(1);
    // No mirror, no blurred copy and no light reads it: every other door of the sky stands before the sharp one.
    const before = SKY.slice(0, SKY.indexOf('vec3 skySharp(vec3 d){'));
    expect(count(before, 'gl_FragCoord')).toBe(0);
    expect(count(before, 'uSoftShadeFrame')).toBe(1); // its declaration
    expect(count(before, 'softShadeScene(')).toBe(1); // its own line
    expect(count(before, 'uSoftShadeNeed')).toBe(2); // its declaration and the field's read
  });

  it('the sea reads the same field by the same line, once, at the end of its own branch: sky and sea give up the same share at a pixel', () => {
    const sea = backgroundFrag(4);
    const line = shadeSceneLine('col');
    expect(count(sea, line)).toBe(2); // the sharp sky's, carried with SKY, and the sea's own
    const own = sea.slice(sea.indexOf('void main(){', sea.indexOf('vec3 skySharp(vec3 d){')));
    expect(count(own, line)).toBe(1);
    // After the join with the sky's lowest row, so the join is shaded with the sea; before the colour is written.
    expect(own.indexOf(line)).toBeGreaterThan(own.indexOf('if(joinAt < 1.0) col = mix('));
    expect(own.indexOf(line)).toBeLessThan(own.indexOf('gl_FragColor = vec4(col, 1.0);'));
    // The sky's branch is not shaded a second time: it is skySharp alone.
    expect(own).toContain('if(d.y >= 0.0){ col = skySharp(d); }');
    expect(count(sea, 'float softShadeScene(vec2 p){')).toBe(1);
  });

  it('the light that reads the sky from the panorama carries no shade', () => {
    expect(count(ENV_PANO, 'softShade')).toBe(0);
    expect(count(ENV_PANO, 'SoftShade')).toBe(0);
    expect(count(ENV, 'softShadeScene(')).toBe(2);
  });

  it('the holders ride with the light\'s own, and stand at no shade until a frame gives one', () => {
    const u = skyUniforms();
    const none = shadeUniforms(null);
    for (const name of Object.keys(none)) expect(u[name].value).toEqual(none[name as keyof typeof none]);
    expect(u.uSoftShadeDepth.value).toBe(0);
    expect(u.uSoftShadeBlockCount.value).toBe(0);
    expect(u.uSoftShadeFrame.value).toEqual([0, 1]);
    expect(u.uSoftShadeNeed.value).toBe(null);
    expect(Array.from(linksOf(u))).toEqual(new Array(SHADE_BLOCKS_MOST * SHADE_BLOCKS_MOST).fill(0));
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
    expect(u.uSoftShadeFrame.value).toEqual([1584, 2]);
    // Which blocks are of one zone, as bytes, one row a block: the two blocks' falls meet (a gap of 220 under a fall of 250),
    // so each counts under the other by the other's share; a block counts wholly under itself.
    expect([linksOf(u)[0], linksOf(u)[1], linksOf(u)[SHADE_BLOCKS_MOST], linksOf(u)[SHADE_BLOCKS_MOST + 1], linksOf(u)[2]]).toEqual([255, 128, 255, 255, 0]);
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
    expect(Array.from(linksOf(u))).toEqual(new Array(SHADE_BLOCKS_MOST * SHADE_BLOCKS_MOST).fill(0));
    // No camera, or a view with no horizon (the Map looking down): no sky stands behind the type, and no shade.
    setSkyShade(u, shade, 1584, 2);
    expect(u.uSoftShadeDepth.value).toBe(0);
    setSkyShade(u, shade, 1584, 2, { ...camera, horizonY: null });
    expect(u.uSoftShadeBlockCount.value).toBe(0);
    // A px a CSS px of 0 is held off 0: nothing is divided by 0.
    setSkyShade(u, shade, 1584, 0, camera);
    expect((u.uSoftShadeFrame.value as number[])[1]).toBeGreaterThan(0);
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

  it('the need\'s pass works the same ray and the last pass\'s own curve, needs nothing under the limit, and reads the sea as the sky mirrored', () => {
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
    // A place under the horizon: the sky the sea mirrors there, the sea's share taken as 1 (never too little).
    expect(SHADE_NEED_FRAG).toContain('vec3 lit = skyBlendWith(vec3(d.x, abs(d.y), d.z), 0.0, 0.0) * uSoftShadeCam.w;');
    expect(count(SHADE_NEED_FRAG, 'skyBlendWith(vec3(d.x, abs(d.y), d.z)')).toBe(1);
    expect(SHADE_NEED_FRAG).toContain('#include <tonemapping_pars_fragment>');
    // A block with no limit is not touched.
    expect(SHADE_NEED_FRAG).toContain('if(j < uSoftShadeBlockCount && uSoftShadeLimits[j] > 0.0){');
    // Under the limit: the amount stays 0. Over it: the share kept is found between 0 and 1 by halving.
    expect(SHADE_NEED_FRAG).toContain('float need = 0.0, most = 0.0;');
    expect(SHADE_NEED_FRAG).toContain('if(most > limit){');
    expect(SHADE_NEED_FRAG).toContain('need = 1.0 - low;');
    // The texel is the deepest need in the block's zone, each block's by how wholly it counts there, and no deeper.
    expect(SHADE_NEED_FRAG).toContain('float link = texelFetch(uSoftShadeLinks, ivec2(j, i), 0).r;');
    expect(SHADE_NEED_FRAG).toContain('need = max(need, link * own.x);');
    expect(SHADE_NEED_FRAG).toContain('gl_FragColor = vec4(need, most, 0.0, 1.0);');
    const own = SHADE_NEED_FRAG.slice(SHADE_NEED_FRAG.indexOf('uniform float uSoftShadeLimits'));
    expect(own.length).toBeGreaterThan(500);
    expect(own).not.toMatch(/\bpow\(|\bnormalize\(|\batan\(/);
    // No pixel of the frame is read: the pass reads the zones' table alone, the sky's formula and its noise.
    expect(own).not.toMatch(/texture\(|texture2D\(|gl_FragCoord\.y/);
    expect(count(own, 'texelFetch(')).toBe(1);
    expect(SHADE_NEED_FRAG).not.toMatch(/uTex|uPano|uScene|uMirror/);
    expect(SHADE_NEED.across).toBeGreaterThanOrEqual(3);
    expect(SHADE_NEED.down).toBeGreaterThanOrEqual(3);
    expect(SHADE_NEED.steps).toBeGreaterThanOrEqual(10);
    expect(SHADE_NEED.under).toBeGreaterThan(0.9);
    expect(SHADE_NEED.under).toBeLessThanOrEqual(1);
  });

  describe('one body (the lead\'s ruling of 10:05 AM MT, Dec 6, 2026)', () => {
    const rect = (x: number, y: number, width = 200, height = 40) => ({ x, y, width, height });
    // Three lines of type one under the other 20 px apart, and a fourth far below: a fall of 100 px.
    const stack: WorldShade = { blocks: [{ rect: rect(40, 100), limit: 0.183 }, { rect: rect(40, 160), limit: 0.141 }, { rect: rect(40, 220), limit: 0.115 }, { rect: rect(40, 600), limit: 0.183 }], keep: [], fallPx: 100, depth: 1 };

    it('blocks whose falls meet are one zone and take its deepest need; a block that stands alone keeps its own', () => {
      const links = shadeLinks(stack);
      expect(links).toEqual([[1, 1, 1, 0], [1, 1, 1, 0], [1, 1, 1, 0], [0, 0, 0, 1]]);
      expect(shadeZoneNeeds(stack, [0.2, 0.5, 0.1, 0.3])).toEqual([0.5, 0.5, 0.5, 0.3]);
      // No deeper than the deepest need in the zone, and the lone block is not drawn into it.
      expect(shadeZoneNeeds(stack, [0.2, 0.5, 0.1, 0])).toEqual([0.5, 0.5, 0.5, 0]);
    });

    it('a zone is one body: inside every block of it the field is the zone\'s one need, and no block\'s own form is drawn', () => {
      const needs = shadeZoneNeeds(stack, [0.2, 0.5, 0.1, 0.3]);
      for (const y of [100, 120, 140, 160, 180, 200, 220, 240, 260]) expect(shadeSceneAt(stack, needs, 140, y)).toBeCloseTo(0.5, 12);
      // Between two lines 20 px apart the field gives way by under a tenth of itself (the fall's own curve at a tenth of its way).
      for (const y of [150, 210]) { expect(shadeSceneAt(stack, needs, 140, y)).toBeGreaterThan(0.48); expect(shadeSceneAt(stack, needs, 140, y)).toBeLessThanOrEqual(0.5); }
      // By each block's own need the same places would step down from the middle line's 0.5 to under 0.35 in the lines beside it: the bars the eye found.
      expect(shadeSceneAt(stack, [0.2, 0.5, 0.1, 0.3], 140, 180)).toBeCloseTo(0.5, 12);
      expect(shadeSceneAt(stack, [0.2, 0.5, 0.1, 0.3], 140, 120)).toBeLessThan(0.35);
      expect(shadeSceneAt(stack, [0.2, 0.5, 0.1, 0.3], 140, 240)).toBeLessThan(0.35);
      // The lone block: its own need, and nothing between it and the zone.
      expect(shadeSceneAt(stack, needs, 140, 620)).toBeCloseTo(0.3, 12);
      expect(shadeSceneAt(stack, needs, 140, 430)).toBe(0);
    });

    it('where no block is over its limit nothing moves: every need 0 is a field of 0 at every pixel', () => {
      const needs = shadeZoneNeeds(stack, [0, 0, 0, 0]);
      expect(needs).toEqual([0, 0, 0, 0]);
      for (let y = 0; y <= 800; y += 20) for (let x = 0; x <= 400; x += 20) expect(shadeSceneAt(stack, needs, x, y)).toBe(0);
    });

    it('two blocks join with no step as they draw near: not at all where their falls only touch, wholly where one\'s fall reaches the other', () => {
      const pair = (gap: number): WorldShade => ({ blocks: [{ rect: rect(40, 100), limit: 0.183 }, { rect: rect(40, 140 + gap), limit: 0.183 }], keep: [], fallPx: 100, depth: 1 });
      expect(shadeLinks(pair(260))[0]![1]).toBe(0);
      expect(shadeLinks(pair(200))[0]![1]).toBe(0);
      expect(shadeLinks(pair(150))[0]![1]).toBeCloseTo(0.5, 12);
      expect(shadeLinks(pair(100))[0]![1]).toBe(1);
      expect(shadeLinks(pair(0))[0]![1]).toBe(1);
      let last = 0, most = 0;
      for (let gap = 260; gap >= 0; gap--) { const now = shadeZoneNeeds(pair(gap), [0, 0.6])[0]!; expect(now).toBeGreaterThanOrEqual(last); most = Math.max(most, now - last); last = now; }
      expect(last).toBeCloseTo(0.6, 12);
      expect(most).toBeLessThanOrEqual(0.6 / 100 + 1e-12); // a px of the gap moves the need by its one part in the fall
    });

    it('a block that is arriving joins by as much as it stands: at share 0 it counts for nothing and joins no two groups', () => {
      const bridge = (share: number): WorldShade => ({ blocks: [{ rect: rect(40, 100), limit: 0.183 }, { rect: rect(40, 240), limit: 0.183, share }, { rect: rect(40, 380), limit: 0.183 }], keep: [], fallPx: 100, depth: 1 });
      // The outer two are 240 px apart, more than two falls: only the middle one, a fall from each, joins them.
      expect(shadeLinks(bridge(1))).toEqual([[1, 1, 1], [1, 1, 1], [1, 1, 1]]);
      expect(shadeLinks(bridge(0))).toEqual([[1, 0, 0], [1, 1, 1], [0, 0, 1]]);
      expect(shadeLinks(bridge(0.25))[0]).toEqual([1, 0.25, 0.25]);
      expect(shadeZoneNeeds(bridge(0.25), [0, 0, 0.8])[0]).toBeCloseTo(0.2, 12);
      // At share 0 the block's own field is 0 whatever its zone's need.
      expect(shadeSceneAt(bridge(0), shadeZoneNeeds(bridge(0), [0, 0.5, 0.8]), 140, 260)).toBe(0);
    });

    it('the script\'s field is the chunk\'s, line for line', () => {
      const glsl = SHADE_GLSL.replace(/\s+/g, ' ');
      expect(glsl).toContain('block = max(block, texelFetch(uSoftShadeNeed, ivec2(i, 0), 0).r * uSoftShadeBlockShares[i] * softShadeNear(softShadeOff(p, uSoftShadeBlocks[i]), uSoftShadeFallPx));');
      expect(glsl).toContain('keep = max(keep, softShadeNear(softShadeOff(p, uSoftShadeKeeps[i]), uSoftShadeKeepFalls[i]));');
      expect(glsl).toContain('return block * (1.0 - keep); }');
      // A keep-out wins over the zone as over a block: 0 inside it.
      const kept: WorldShade = { ...stack, keep: [rect(100, 150, 60, 30)] };
      expect(shadeSceneAt(kept, [0.5, 0.5, 0.5, 0.3], 130, 165)).toBe(0);
      expect(shadeSceneAt(null, [0.5], 130, 165)).toBe(0);
      expect(shadeSceneAt({ ...stack, depth: 0 }, [0.5, 0.5, 0.5, 0.3], 140, 120)).toBe(0);
    });
  });
});
