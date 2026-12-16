// The soft shade in the sky's drawer (kit/spec/SCREENS.md 8; kit/03-METHOD.md part 15; the lead's rulings of 6:37,
// 8:02, 10:05, 11:40 AM, 12:08, 12:46, 1:09 and 1:27 PM MT, Dec 6, 2026). The source form: the sharp sky reads the
// scene's one field (softShadeScene of src/world/shared/shade.ts), as every layer behind type does. A frame taller
// than wide has the POOL: one smooth field by the way out of a pool of light round the showcase, by height, and dying
// away under the horizon. A frame wider than tall has the OVAL: no field inside an oval round the showcase's middle,
// the weight rising one way along every line out from it, each side as deep as its own type asks, and no place
// brought under its side's level (the ceiling by place). No term knows a block's sides: the blocks only fit the
// field's numbers a frame, worked once from the sky's own light (SHADE_NEED and SHADE_FORM, the panorama's small
// pass; src/world/sky/shade.ts). With no depth, or with the field's switch off, it is the sky as it was. The older
// field of one depth is held by tests/shade.test.ts and tests/shade-chunk.test.ts; the drawn field by
// tests/sky-shade-field.test.ts.
import { describe, expect, it } from 'vitest';
import type { FrameRect, WorldShade } from '../src/core/frame';
import { SKY, exposureOf, setSky, setSkyShade, shadeKindShare, shadeRayOf, skyUniforms } from '../src/world/sky';
import { SHADE_LIGHTS_FRAG, SHADE_NEED_FRAG } from '../src/world/sky/panorama';
import { SHADE_FIELD_ON, SHADE_FORM, SHADE_KIND_SHARE, SHADE_NEED } from '../src/world/sky/constants';
import { SHADE_FIT_GLSL, shadeBlockAway, shadeFit, shadeFitSides, shadePoolOver } from '../src/world/sky/shade';
import showcase from '../config/showcase.json';
import { SHADE_BLOCKS_MOST, SHADE_GLSL, SIDE_STOPS, shadeCurve, shadeFormOf, shadeOut, shadeOvalAt, shadeFieldAt, shadeSceneAt, shadeSceneLine, shadeStandsAt, shadeStops, shadeUnder, shadeUniforms, shadeUp, type ShadeForm } from '../src/world/shared/shade';
import { ENV, ENV_PANO } from '../src/world/light/env';
import { POST_FRAG } from '../src/world/light/post';
import { backgroundFrag } from '../src/world/water/shaders';
import { GRADE } from '../src/world/light/settings';

const count = (text: string, part: string) => text.split(part).length - 1;
/** The shade's depth by day (config look.shade.depthMost): the oval is whole at it. */
const DAY_DEPTH = showcase.look.shade.depthMost;
const shade: WorldShade = {
  blocks: [{ rect: { x: 40, y: 60, width: 300, height: 120 }, limit: 0.183 }, { rect: { x: 40, y: 400, width: 200, height: 40 }, limit: 0.115, share: 0.5 }],
  keep: [{ x: 500, y: 200, width: 400, height: 400 }],
  fallPx: 250,
  depth: 0.5,
};
// Desktop at rest: 1408 by 792 CSS px, the horizon on row 492, the axis on column 672, the focal length 1046 px.
const camera = { yawDeg: 0, pitchDeg: 0, focalPx: 1046, axisX: 672, horizonY: 492 };

describe('sky-shade', () => {
  it('the sky carries the shared chunk once, whole, and with it the scene\'s field: its blocks, its keep-outs, its fall and the need picture', () => {
    expect(count(SKY, SHADE_GLSL)).toBe(1);
    expect(count(SKY, 'float softShadeField(vec2 p){')).toBe(1);
    expect(count(SKY, 'float softShadeScene(vec2 p, float light){')).toBe(1);
    expect(count(SKY, 'uniform vec2 uSoftShadeFrame;')).toBe(1);
    expect(count(SKY, 'uniform sampler2D uSoftShadeNeed;')).toBe(1);
    // The sky has no field of its own any more: the one in the shared chunk is the scene's.
    expect(count(SKY, 'skyShadeField')).toBe(0);
    expect(count(SKY, 'uSkyFrame')).toBe(0);
    const field = SHADE_GLSL.slice(SHADE_GLSL.indexOf('float softShadeOut(vec2 p, float pool){'));
    // The scene's field: the frame's numbers from the need picture's two texels. No block and no keep-out's side is read.
    // Two rows of them since the cross (rows 538 and 539): the fit with the showcase's box in row 0, the fit with none in row 1.
    expect(field).toContain('int row = softShadeBoxed > 0.0 ? 0 : 1;');
    expect(field).toContain('vec4 form = texelFetch(uSoftShadeNeed, ivec2(0, row), 0), more = texelFetch(uSoftShadeNeed, ivec2(1, row), 0);');
    // The oval where the frame hands a side fall (wider than tall), the pool's form where it hands none.
    expect(field).toContain('if(uSoftShadeRise.y * softShadeBoxed > 0.0) return softShadeOval(p, form, more, light);');
    expect(field).toContain('float pool = softShadeForm(p, form.r, form.g * uSoftShadeRise.z, form.b);');
    expect(field).toContain('return amount * away * mix(low, 1.0, softShadeUp(p.y)) * softShadeUnder(p.y);');
    // The older side form of two upright fields is gone from the chunk (the lead's word of 1:09 PM MT: no upright edge).
    expect(count(SHADE_GLSL, 'softShadeSides')).toBe(0);
    expect(field).not.toMatch(/uSoftShadeBlocks|uSoftShadeKeeps|uSoftShadeBlockShares|softShadeOff|softShadeNear/);
    expect(count(field, 'for(')).toBe(0);
  });

  it('the sharp sky reads the scene\'s field by the shared line: one call, behind a depth over 0, by the pixel in CSS px from the top left', () => {
    const line = shadeSceneLine('col');
    // The place, and the layer's own light there (the luminance of its own colour): the ceiling is held by it.
    expect(line).toBe('if(uSoftShadeDepth > 0.0) col *= 1.0 - softShadeScene(vec2(gl_FragCoord.x, uSoftShadeFrame.x - gl_FragCoord.y) / max(uSoftShadeFrame.y, 1e-4), dot(col, vec3(0.2126, 0.7152, 0.0722)));');
    expect(count(SKY, 'softShadeScene(')).toBe(2); // the chunk's own line and the sharp sky's
    expect(count(SKY, 'softShadeField(')).toBe(1); // the chunk's own; the sky reads the older field nowhere
    expect(count(SKY, 'softShadeStands(')).toBe(4); // the chunk's own, the older field's, the sharp sky's one reading of where the blocks stand (a day sheet's lit masses, tests/sky-deck-relief.test.ts) and the windy day's high cloud's (tests/sky-cirrus.test.ts)
    const sharp = SKY.slice(SKY.indexOf('vec3 skySharp(vec3 d){'));
    expect(sharp).toContain('vec3 col = skyBlendWith(d, 0.0, 1.0);');
    expect(count(sharp, line)).toBe(1);
    // No mirror, no blurred copy and no light reads it: every other door of the sky stands before the sharp one.
    const before = SKY.slice(0, SKY.indexOf('vec3 skySharp(vec3 d){'));
    expect(count(before, 'gl_FragCoord')).toBe(0);
    expect(count(before, 'uSoftShadeFrame')).toBe(1); // its declaration
    expect(count(before, 'softShadeScene(')).toBe(1); // its own line
    expect(count(before, 'uSoftShadeNeed')).toBe(3); // its declaration and the field's two reads
  });

  it('where the type stands is a function of its own in the chunk, and the older field is made of it, the same to the bit (fault 174\'s seam)', () => {
    expect(count(SHADE_GLSL, 'float softShadeStands(vec2 p){')).toBe(1);
    const field = SHADE_GLSL.slice(SHADE_GLSL.indexOf('float softShadeField(vec2 p){'), SHADE_GLSL.indexOf('float softShadeCurve('));
    expect(field).toContain('float block = softShadeStands(p);');
    expect(field).toContain('return uSoftShadeDepth * block * (1.0 - keep * (1.0 - uSoftShadeGone));');
    // The blocks are walked once in the chunk, in the function of their own.
    expect(count(field, 'uSoftShadeBlocks')).toBe(0);
    expect(count(SHADE_GLSL, 'uSoftShadeBlocks[i]')).toBe(1);
    // In script the same: with no keep-out the field is the depth times where the type stands, to the bit; on a
    // keep-out that a block lies on the field is 0 and the type still stands.
    const open: WorldShade = { ...shade, keep: [] };
    for (let x = 0; x < 1000; x += 37) for (let y = 0; y < 700; y += 29) expect(shadeFieldAt(open, x, y)).toBe(open.depth * shadeStandsAt(open, x, y));
    const on: WorldShade = { ...shade, keep: [{ x: 0, y: 0, width: 400, height: 300 }] };
    expect(shadeFieldAt(on, 100, 100)).toBe(0);
    expect(shadeStandsAt(on, 100, 100)).toBe(1);
    expect(shadeStandsAt(null, 100, 100)).toBe(0);
  });

  it('the sea is the water\'s to shade (the ruling of 11:40): the sky hands it the field with its own text and shades no part of the sea itself', () => {
    const sea = backgroundFrag(4);
    expect(count(sea, 'float softShadeScene(vec2 p, float light){')).toBe(1);
    // The sky's branch of the sea's drawer is skySharp alone, shaded once, inside the sky's own text.
    const own = sea.slice(sea.indexOf('void main(){', sea.indexOf('vec3 skySharp(vec3 d){')));
    expect(own).toContain('if(d.y >= 0.0){ col = skySharp(d); }');
    const sharp = SKY.slice(SKY.indexOf('vec3 skySharp(vec3 d){'));
    expect(count(sharp, shadeSceneLine('col'))).toBe(1);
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
    expect(u.uSoftShadeLinks).toBeUndefined();
    expect(u.uSoftShadePool.value).toEqual([0, 0, 0, 0]);
    expect(u.uSoftShadeRise.value).toEqual([1, 0, 1, 0]);
    expect(u.uSoftShadeLimits.value).toEqual(new Array(SHADE_BLOCKS_MOST).fill(0));
  });

  it('setSkyShade writes the frame\'s shade by the field\'s own names, the blocks\' limits and the frame\'s camera', () => {
    const u = skyUniforms();
    // The field's switch is the call's own word (`on`); the app's own is SHADE_FIELD_ON. Here the field is on.
    const set = (s: WorldShade | null, heightPx: number, pxPerCss: number, cam?: Parameters<typeof setSkyShade>[4], widthCss: number = 0) => setSkyShade(u, s, heightPx, pxPerCss, cam, widthCss, true);
    set(shade, 1584, 2, camera);
    const want = shadeUniforms(shade);
    for (const name of Object.keys(want)) expect(u[name].value).toEqual(want[name as keyof typeof want]);
    expect(u.uSoftShadeBlockCount.value).toBe(2);
    expect(u.uSoftShadeKeepCount.value).toBe(1);
    expect(u.uSoftShadeDepth.value).toBe(0.5);
    expect(u.uSoftShadeFrame.value).toEqual([1584, 2]);
    // The pool stands on the showcase's seen box (the first keep-out): its centre and its half sides; the horizon's row and
    // the pool's most size ride beside it.
    expect(u.uSoftShadePool.value).toEqual([700, 400, 200, 200]);
    expect(u.uSoftShadeRise.value).toEqual([492, 0, SHADE_FORM.poolMost, 0]);
    expect((u.uSoftShadeLimits.value as number[]).slice(0, 3)).toEqual([0.183, 0.115, 0]);
    expect((u.uSoftShadeCam.value as number[]).slice(0, 3)).toEqual([1046, 672, 492]);
    expect(u.uSoftShadeTurn.value).toEqual([1, 0, 1, 0]);
    // The frame's exposure is the last pass's own for the sun's height, written with the light.
    setSky(u, { sunDirection: [0, 0.96, -0.28], sunAltitudeDeg: 73.68, loop01: 0 });
    expect((u.uSoftShadeCam.value as number[])[3]).toBe(exposureOf(73.68));
    expect((u.uSoftShadeCam.value as number[]).slice(0, 3)).toEqual([1046, 672, 492]);
    // No shade again: the field is 0 everywhere, as before the first frame.
    set(null, 1584, 2, camera);
    expect(u.uSoftShadeDepth.value).toBe(0);
    expect(u.uSoftShadeBlockCount.value).toBe(0);
    expect(u.uSoftShadeLimits.value).toEqual(new Array(SHADE_BLOCKS_MOST).fill(0));
    // No camera, or a view with no horizon (the Map looking down): no sky stands behind the type, and no shade.
    set(shade, 1584, 2);
    expect(u.uSoftShadeDepth.value).toBe(0);
    set(shade, 1584, 2, { ...camera, horizonY: null });
    expect(u.uSoftShadeBlockCount.value).toBe(0);
    // A px a CSS px of 0 is held off 0: nothing is divided by 0.
    set(shade, 1584, 0, camera);
    expect((u.uSoftShadeFrame.value as number[])[1]).toBeGreaterThan(0);
    // A frame wider than tall, its width given: the oval, by the side fall and half the open middle (shares of the width).
    set(shade, 1584, 2, camera, 1408);
    expect(u.uSoftShadeRise.value).toEqual([492, 1408 * SHADE_FORM.sideFallShare, SHADE_FORM.poolMost, 1408 * SHADE_FORM.sideOpenShare * 0.5]);
    expect(u.uSoftShadePool.value).toEqual([700, 400, 200, 200]);
    // A frame taller than wide keeps the pool's form, whatever its width.
    set(shade, 2556, 3, camera, 393);
    expect(u.uSoftShadeRise.value).toEqual([492, 0, SHADE_FORM.poolMost, 0]);
  });

  it('the field\'s switch: off, a frame\'s shade is the call with no shade and the scene is drawn as it was; the app\'s own word is SHADE_FIELD_ON', () => {
    const u = skyUniforms(), bare = skyUniforms();
    setSkyShade(bare, null, 1584, 2, camera, 1408, true);
    setSkyShade(u, shade, 1584, 2, camera, 1408, false);
    for (const name of ['uSoftShadeDepth', 'uSoftShadeBlockCount', 'uSoftShadeKeepCount', 'uSoftShadeBlocks', 'uSoftShadeLimits', 'uSoftShadePool', 'uSoftShadeRise', 'uSoftShadeFallPx']) expect(u[name].value, name).toEqual(bare[name].value);
    expect(u.uSoftShadeDepth.value).toBe(0);
    // The call with no last word takes the app's: the lead turns the field on by that one setting (the word of 12:46 PM MT, Dec 6, 2026).
    setSkyShade(u, shade, 1584, 2, camera, 1408);
    expect(u.uSoftShadeDepth.value).toBe(SHADE_FIELD_ON ? 0.5 : 0);
    expect(typeof SHADE_FIELD_ON).toBe('boolean');
  });

  it('the field\'s share by kind (the lead\'s ruling of 2:55 PM MT, Dec 6, 2026): fog at 0 is the call with no shade, a kind at 1 the shade as given, and a move goes from the one to the other', () => {
    expect(SHADE_KIND_SHARE.byKind).toEqual({ sunny: 1, hot: 1, haze: 1, dust: 1, snow: 1, fog: 0, cloudy: 1, rain: 1 });
    expect(SHADE_KIND_SHARE.other).toBe(1);
    for (const kind of ['sunny', 'hot', 'haze', 'dust', 'snow', 'blizzard']) expect(shadeKindShare({ kind }), kind).toBe(1);
    for (const kind of ['cloudy', 'rain']) expect(shadeKindShare({ kind }), kind).toBe(SHADE_KIND_SHARE.byKind[kind]);
    expect(shadeKindShare({ kind: 'fog' })).toBe(0);
    expect(shadeKindShare(null)).toBe(1); expect(shadeKindShare(undefined)).toBe(1); expect(shadeKindShare({})).toBe(1);
    // A move: from the one kind's share to the other's by the move's own share, held from 0 to 1, with no step.
    expect(shadeKindShare({ kind: 'fog', kindFrom: 'fog', kindTo: 'sunny', kindShare: 0 })).toBe(0);
    expect(shadeKindShare({ kind: 'fog', kindFrom: 'fog', kindTo: 'sunny', kindShare: 0.25 })).toBe(0.25);
    expect(shadeKindShare({ kind: 'sunny', kindFrom: 'fog', kindTo: 'sunny', kindShare: 1 })).toBe(1);
    expect(shadeKindShare({ kind: 'sunny', kindFrom: 'sunny', kindTo: 'fog', kindShare: 0.75 })).toBe(0.25);
    expect(shadeKindShare({ kind: 'sunny', kindFrom: 'sunny', kindTo: 'fog', kindShare: 7 })).toBe(0);
    expect(shadeKindShare({ kind: 'sunny', kindFrom: 'sunny', kindTo: 'hot', kindShare: 0.4 })).toBe(1);
    const names = ['uSoftShadeDepth', 'uSoftShadeBlockCount', 'uSoftShadeKeepCount', 'uSoftShadeBlocks', 'uSoftShadeBlockShares', 'uSoftShadeLimits', 'uSoftShadePool', 'uSoftShadeRise', 'uSoftShadeFallPx'];
    const u = skyUniforms(), bare = skyUniforms(), whole = skyUniforms();
    setSkyShade(bare, null, 1584, 2, camera, 1408, true);
    setSkyShade(whole, shade, 1584, 2, camera, 1408, true);
    // Fog: every holder as with no shade.
    setSkyShade(u, shade, 1584, 2, camera, 1408, true, { kind: 'fog' });
    for (const name of names) expect(u[name].value, name).toEqual(bare[name].value);
    // A kind at 1, and a frame with no air: every holder as the shade gives it.
    setSkyShade(u, shade, 1584, 2, camera, 1408, true, { kind: 'snow' });
    for (const name of names) expect(u[name].value, name).toEqual(whole[name].value);
    // Half way out of fog: the same blocks, limits and form, each block at half its own share.
    setSkyShade(u, shade, 1584, 2, camera, 1408, true, { kind: 'fog', kindFrom: 'fog', kindTo: 'sunny', kindShare: 0.5 });
    for (const name of names.filter((name) => name !== 'uSoftShadeBlockShares')) expect(u[name].value, name).toEqual(whole[name].value);
    const shares = Array.from(u.uSoftShadeBlockShares.value as ArrayLike<number>), given = Array.from(whole.uSoftShadeBlockShares.value as ArrayLike<number>);
    shade.blocks.forEach((_, j) => expect(shares[j], `block ${j}`).toBeCloseTo(given[j]! * 0.5, 6));
    // The switch still has the last word: off, a kind at 1 is the call with no shade.
    // (The form's two holders keep what they had: with no depth and no block nothing reads them.)
    setSkyShade(u, shade, 1584, 2, camera, 1408, false, { kind: 'snow' });
    for (const name of names.filter((name) => name !== 'uSoftShadePool' && name !== 'uSoftShadeRise')) expect(u[name].value, name).toEqual(bare[name].value);
  });

  it('the pool has its ceiling by place (the lead\'s ruling of 2:55 PM MT, Dec 6, 2026): no place is brought under the lowest level an asking block is left at, and a place under it is not touched', () => {
    // One over the level: a block's brightest place's light times what its need leaves; the lowest level of the asking blocks.
    expect(shadePoolOver([0, 0, 0], [3, 2, 1])).toBe(0);
    expect(shadePoolOver([0.5, 0, 0], [2, 9, 9])).toBeCloseTo(1, 12);
    expect(shadePoolOver([0.5, 0.75, 0], [2, 2, 9])).toBeCloseTo(2, 12);
    expect(shadePoolOver([0.5, 0.2], [2, 1])).toBeCloseTo(1.25, 12);
    const form = shadeFormOf({ ...shade, keep: [] }, 492)!;
    // No level: the field as it was. A level of 0.5 (over 2) under a field of 0.6 at the frame's top:
    expect(shadeSceneAt(form, 0.6, 1, 1, 20, 0)).toBeCloseTo(0.6, 12);
    expect(shadeSceneAt(form, 0.6, 1, 1, 20, 0, 0, 5)).toBeCloseTo(0.6, 12);
    // a place at or under the level keeps all its light;
    expect(shadeSceneAt(form, 0.6, 1, 1, 20, 0, 2, 0.5)).toBe(0);
    expect(shadeSceneAt(form, 0.6, 1, 1, 20, 0, 2, 0.1)).toBe(0);
    expect(shadeSceneAt(form, 0.6, 1, 1, 20, 0, 2, 0)).toBe(0);
    // a place a little over it gives up only what brings it to the level;
    expect(shadeSceneAt(form, 0.6, 1, 1, 20, 0, 2, 0.625)).toBeCloseTo(0.2, 12);
    expect(0.625 * (1 - shadeSceneAt(form, 0.6, 1, 1, 20, 0, 2, 0.625))).toBeCloseTo(0.5, 12);
    // a bright place gives up the field's own share and no more.
    expect(shadeSceneAt(form, 0.6, 1, 1, 20, 0, 2, 5)).toBeCloseTo(0.6, 12);
    for (const light of [0.2, 0.5, 0.7, 1, 1.25, 3, 40]) {
      const kept = light * (1 - shadeSceneAt(form, 0.6, 1, 1, 20, 0, 2, light));
      expect(kept, `light ${light}`).toBeGreaterThanOrEqual(Math.min(light, 0.5) - 1e-12);
      expect(kept, `light ${light}`).toBeLessThanOrEqual(light);
    }
    // The chunk carries the same line: the pool's field, and under it the ceiling by the second texel's first number.
    expect(SHADE_GLSL).toContain('float pool = softShadeForm(p, form.r, form.g * uSoftShadeRise.z, form.b);');
    expect(SHADE_GLSL).toContain('return more.r > 0.0 ? min(pool, 1.0 - min(1.0, (1.0 - more.r) / max(more.r * light,');
    expect(SHADE_FIT_GLSL).toContain('float shadePoolOver(float needs[SHADE_BLOCKS_MOST], float lights[SHADE_BLOCKS_MOST])');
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
    // (They stand in the lights' small pass, which the need's pass reads by texel: ../tests/sky-door.test.ts.)
    expect(SHADE_LIGHTS_FRAG).toContain('vec3 c = vec3(p.x - uSoftShadeCam.y, uSoftShadeCam.z - p.y, -uSoftShadeCam.x);');
    expect(SHADE_LIGHTS_FRAG).toContain('c = vec3(c.x, c.y * uSoftShadeTurn.z + c.z * uSoftShadeTurn.w, c.z * uSoftShadeTurn.z - c.y * uSoftShadeTurn.w);');
    expect(SHADE_LIGHTS_FRAG).toContain('return safeNormalize(vec3(c.x * uSoftShadeTurn.x + c.z * uSoftShadeTurn.y, c.y, c.z * uSoftShadeTurn.x - c.x * uSoftShadeTurn.y));');
    // The curve: the last pass's own steps in its own order (exposure, tone curve, saturation, contrast), by its own
    // numbers (the need's pass holds its light at 0 or more, where the last pass's curve and its own are one); the
    // luminance is read before the display's transfer, which is what a contrast ratio is worked from.
    expect(POST_FRAG).toContain('c = AgXToneMapping(c);'); expect(SHADE_NEED_FRAG).toContain('c = AgXToneMapping(max(c, vec3(0.0)));');
    for (const step of ['float l = dot(c, vec3(0.2126, 0.7152, 0.0722));']) { expect(POST_FRAG).toContain(step); expect(SHADE_NEED_FRAG).toContain(step); }
    expect(POST_FRAG).toContain('c = mix(vec3(l), c, uSat);');
    expect(SHADE_NEED_FRAG).toContain(`c = mix(vec3(l), c, ${GRADE.saturation.toFixed(4)});`);
    expect(POST_FRAG).toContain('c = vec3(safePow(c.r, uContrast), safePow(c.g, uContrast), safePow(c.b, uContrast));');
    expect(count(SHADE_NEED_FRAG, `safePow(c.r, ${GRADE.contrast.toFixed(4)})`)).toBe(1);
    // A place under the horizon: the sky the sea mirrors there, the sea's share taken as 1 (never too little).
    expect(SHADE_LIGHTS_FRAG).toContain('lit = skyBlendWith(vec3(d.x, abs(d.y), d.z), 0.0, 0.0) * uSoftShadeCam.w;');
    expect(count(SHADE_LIGHTS_FRAG, 'skyBlendWith(vec3(d.x, abs(d.y), d.z)')).toBe(1);
    // LAB ONLY (Dec 16, 2026): the sun's disc is not in the light a need is read from; every other draw keeps it.
    expect(SHADE_LIGHTS_FRAG).toContain('skyDiscOut = 1.0;\n  // Under the horizon');
    expect(count(SHADE_LIGHTS_FRAG, 'skyDiscOut = ')).toBe(2);
    expect(SHADE_LIGHTS_FRAG).toContain('float skyDiscOut = 0.0;');
    expect(SHADE_LIGHTS_FRAG).toContain('mu) * (1.0 - soft) * (1.0 - skyDiscOut);');
    expect(SHADE_NEED_FRAG).not.toContain('skyBlendWith');
    expect(SHADE_NEED_FRAG).toContain('#include <tonemapping_pars_fragment>');
    // A block with no limit is not touched.
    expect(SHADE_NEED_FRAG).toContain('if(j < uSoftShadeBlockCount && uSoftShadeLimits[j] > 0.0){');
    // Under the limit: the amount stays 0. Over it: the share kept is found between 0 and 1 by halving.
    expect(SHADE_NEED_FRAG).toContain('float need = 0.0, most = 0.0, light = 0.0;');
    expect(SHADE_NEED_FRAG).toContain('if(most > limit){');
    expect(SHADE_NEED_FRAG).toContain('need = 1.0 - low;');
    // The brightest place's own light is handed on beside the need: the scene's luminance before the frame's exposure,
    // which is what a layer's own colour is measured in (the ceiling by place, the lead's word of 1:09 PM MT, Dec 6, 2026).
    expect(SHADE_NEED_FRAG).toContain('if(seen > most){ most = seen; worst = lit; }');
    expect(SHADE_NEED_FRAG).toContain('light = dot(worst, vec3(0.2126, 0.7152, 0.0722)) / max(uSoftShadeCam.w, 1e-6);');
    expect(SHADE_NEED_FRAG).toContain('return vec3(need, most, light);');
    // The two texels: the fit of the field's numbers from every block's own need by its share, then the oval's own.
    expect(count(SHADE_NEED_FRAG, SHADE_FIT_GLSL)).toBe(1);
    expect(SHADE_NEED_FRAG).toContain('needs[j] = j < uSoftShadeBlockCount ? own.x * uSoftShadeBlockShares[j] : 0.0;');
    expect(SHADE_NEED_FRAG).toContain('lights[j] = own.z;');
    expect(SHADE_NEED_FRAG).toContain('softShadeBoxed = gl_FragCoord.y < 1.0 ? 1.0 : 0.0;');
    expect(SHADE_NEED_FRAG).toContain('bool sides = uSoftShadeRise.y * softShadeBoxed > 0.0;');
    expect(SHADE_NEED_FRAG).toContain('vec4 first = sides ? shadeFitSides(needs, lights, more) : vec4(fit.x, fit.y / max(uSoftShadeRise.z, 1e-6), fit.z, 1.0);');
    expect(SHADE_NEED_FRAG).toContain('gl_FragColor = gl_FragCoord.x < 1.0 ? first : more;');
    expect(SHADE_NEED_FRAG).not.toContain('uSoftShadeLinks');
    const own = SHADE_NEED_FRAG.slice(SHADE_NEED_FRAG.indexOf('uniform float uSoftShadeLimits'));
    expect(own.length).toBeGreaterThan(500);
    expect(own).not.toMatch(/\bpow\(|\bnormalize\(|\batan\(/);
    // No pixel of the frame is read: the pass reads the lights' texels alone, once, and they the sky's formula and its noise.
    // Its own place it reads twice: the row, which says whether the kept box counts (rows 538 and 539), and the texel in the row.
    expect(own).not.toMatch(/texture\(|texture2D\(/);
    expect(count(own, 'gl_FragCoord.y')).toBe(1);
    expect(count(own, 'gl_FragCoord.x')).toBe(1);
    expect(own).toContain('vec4 texel = texelFetch(uSoftShadeLights, ivec2(i, j), 0);');
    expect(SHADE_LIGHTS_FRAG.slice(SHADE_LIGHTS_FRAG.indexOf('vec3 shadeRay'))).not.toMatch(/texture\(|texture2D\(|\bpow\(|\bnormalize\(|\batan\(/);
    expect(count(own, 'texelFetch(')).toBe(1);
    expect(SHADE_NEED_FRAG).not.toMatch(/uTex|uPano|uScene|uMirror/);
    expect(SHADE_NEED.across).toBeGreaterThanOrEqual(3);
    expect(SHADE_NEED.down).toBeGreaterThanOrEqual(3);
    expect(SHADE_NEED.steps).toBeGreaterThanOrEqual(10);
    expect(SHADE_NEED.under).toBeGreaterThan(0.9);
    expect(SHADE_NEED.under).toBeLessThanOrEqual(1);
  });

  describe('one smooth field (the lead\'s ruling of 11:40 AM MT, Dec 6, 2026)', () => {
    const rect = (x: number, y: number, width: number, height: number) => ({ x, y, width, height });
    // Fog as the frame hands it (MEASURED from the app at 11:50 AM MT, frame 240, rounded to the px): the blocks, the showcase's
    // seen box, the fall (config shade.fallShare of the short side), the horizon's row (config camera.now) and the frame's size.
    const layouts: Record<string, { shade: WorldShade; horizonY: number; width: number; height: number }> = {
      desktop: { width: 1408, height: 792, horizonY: 492, shade: { fallPx: 198, depth: 0.5, keep: [rect(423, 84, 498, 320)], blocks: [{ rect: rect(37, 44, 301, 338), limit: 0.115 }, { rect: rect(1058, 150, 300, 366), limit: 0.109 }, { rect: rect(152, 696, 1103, 48), limit: 0.109 }] } },
      ipad: { width: 1194, height: 834, horizonY: 471, shade: { fallPx: 208.5, depth: 0.5, keep: [rect(445, 243, 302, 186)], blocks: [{ rect: rect(33, 40, 266, 308), limit: 0.115 }, { rect: rect(797, 226, 33, 41), limit: 0.141 }, { rect: rect(824, 350, 33, 41), limit: 0.141 }, { rect: rect(796, 475, 33, 41), limit: 0.141 }, { rect: rect(707, 569, 33, 41), limit: 0.141 }, { rect: rect(581, 589, 33, 41), limit: 0.141 }, { rect: rect(460, 560, 33, 41), limit: 0.141 }, { rect: rect(363, 467, 33, 41), limit: 0.141 }, { rect: rect(337, 350, 33, 41), limit: 0.141 }, { rect: rect(362, 227, 41, 41), limit: 0.141 }, { rect: rect(450, 132, 41, 41), limit: 0.141 }, { rect: rect(576, 103, 42, 41), limit: 0.141 }, { rect: rect(707, 131, 34, 41), limit: 0.141 }, { rect: rect(641, 234, 33, 16), limit: 0.183 }, { rect: rect(914, 139, 236, 99), limit: 0.109 }, { rect: rect(137, 752, 930, 48), limit: 0.109 }] } },
      iphone: { width: 393, height: 852, horizonY: 498, shade: { fallPx: 98.25, depth: 0.5, keep: [rect(94, 375, 203, 122)], blocks: [{ rect: rect(12, 58, 245, 216), limit: 0.115 }, { rect: rect(233, 120, 140, 94), limit: 0.109 }, { rect: rect(326, 360, 30, 41), limit: 0.141 }, { rect: rect(325, 526, 30, 41), limit: 0.141 }, { rect: rect(182, 602, 30, 41), limit: 0.141 }, { rect: rect(34, 520, 30, 41), limit: 0.141 }, { rect: rect(30, 358, 38, 41), limit: 0.141 }, { rect: rect(177, 284, 38, 41), limit: 0.141 }, { rect: rect(215, 369, 30, 16), limit: 0.183 }, { rect: rect(18, 717, 367, 52), limit: 0.109 }] } },
    };
    const even = (shade: WorldShade, need: number) => shade.blocks.map(() => need);
    // The fit's own shape is proved on a frame whose depth holds no need back; the frame's depth has its own case below.
    const whole = (shade: WorldShade): WorldShade => ({ ...shade, depth: 1 });

    it('no need counts for more than the frame\'s own depth (config look.shade.depthMost by day, the stage\'s): the pool takes no more of a place than that, and its level stands where the held need leaves the block', () => {
      for (const [name, { shade, horizonY }] of Object.entries(layouts)) {
        const form = shadeFormOf(shade, horizonY)!;
        expect(shade.depth, name).toBe(0.5);
        // A need under the depth is its own; a need over it counts as the depth.
        expect(shadeFit(shade, form, even(shade, 0.3)).amount, name).toBeCloseTo(shadeFit(whole(shade), form, even(shade, 0.3)).amount, 12);
        expect(shadeFit(shade, form, even(shade, 0.7)).amount, name).toBeCloseTo(0.5, 12);
        expect(shadeFit(shade, form, even(shade, 0.7)), name).toEqual(shadeFit(whole(shade), form, even(shade, 0.5)));
        expect(shadeFit({ ...shade, depth: 0.2 }, form, even(shade, 0.7)).amount, name).toBeCloseTo(0.2, 12);
      }
      // The level: a block that asks 0.8 of a light of 2 under a depth of 0.5 is left at 1, not at 0.4.
      expect(shadePoolOver([0.8], [2])).toBeCloseTo(1 / 0.4, 12);
      expect(shadePoolOver([0.8], [2], 0.5)).toBeCloseTo(1, 12);
      expect(shadePoolOver([0.3], [2], 0.5)).toBeCloseTo(1 / 1.4, 12);
      expect(SHADE_FIT_GLSL).toContain('min(needs[j], uSoftShadeDepth) * clamp(');
      expect(SHADE_FIT_GLSL).toContain('(1.0 - min(needs[j], uSoftShadeDepth))');
    });


    it('the pool\'s form: the way out of the pool along the line from its centre, the height, and the die-away under the horizon; a place has no other say', () => {
      const { shade, horizonY } = layouts.desktop!;
      const form = shadeFormOf(shade, horizonY)!;
      expect(form).toEqual({ x: 672, y: 244, halfX: 249, halfY: 160, fallPx: 198, horizonY: 492, sideFallPx: 0, sideOpenPx: 0 });
      // Inside the pool: no shade at all, whatever stands there. On every line from the centre the fall is fallPx long.
      expect(shadeSceneAt(form, 0.7, 1, 1, 672, 244)).toBe(0);
      expect(shadeSceneAt(form, 0.7, 1, 1, 672 + 248, 244)).toBe(0);
      for (const turn of [0, 0.3, 0.9, 1.5708, 2.4, 3.1416, 4, 5.2]) {
        const ux = Math.cos(turn), uy = Math.sin(turn), edge = 1 / Math.hypot(ux / 249, uy / 160);
        expect(shadeOut(form, 1, 672 + ux * edge, 244 + uy * edge)).toBeCloseTo(0, 9);
        expect(shadeOut(form, 1, 672 + ux * (edge + 99), 244 + uy * (edge + 99))).toBeCloseTo(99, 9);
        // (Under the horizon's row the field dies away over one fall: the third term below.)
        for (const [out, share] of [[99, 0.5], [198, 1], [400, 1]] as const) {
          const x = 672 + ux * (edge + out), y = 244 + uy * (edge + out);
          expect(shadeSceneAt(form, 0.7, 1, 1, x, y)).toBeCloseTo(0.7 * share * shadeUnder(form, y), 9);
        }
      }
      // By height: the top's depth at the frame's top, the horizon's share of it at the horizon's row and under it.
      expect(shadeUp(form, 0)).toBe(1); expect(shadeUp(form, 492)).toBe(0); expect(shadeUp(form, 700)).toBe(0); expect(shadeUp(form, 246)).toBeCloseTo(0.5, 12);
      expect(shadeSceneAt(form, 0.8, 1, 0.25, 20, 0)).toBeCloseTo(0.8, 12);
      expect(shadeSceneAt(form, 0.8, 1, 0.25, 20, 492)).toBeCloseTo(0.2, 12);
      // Under the horizon's row the field dies away over the frame's fall (the far sea joins the sky with no step and the
      // near sea keeps its own light): whole on the row, half way at half a fall, none from one fall under.
      expect(shadeUnder(form, 0)).toBe(1); expect(shadeUnder(form, 492)).toBe(1); expect(shadeUnder(form, 492 + 99)).toBeCloseTo(0.5, 12); expect(shadeUnder(form, 492 + 198)).toBe(0); expect(shadeUnder(form, 790)).toBe(0);
      expect(shadeSceneAt(form, 0.8, 1, 0.25, 20, 492 + 99)).toBeCloseTo(0.1, 12);
      expect(shadeSceneAt(form, 0.8, 1, 0.25, 20, 790)).toBe(0);
      // The blocks are no part of it: the same form with other blocks, or none, is the same field.
      const bare = shadeFormOf({ ...shade, blocks: [] }, horizonY)!;
      expect(bare).toEqual(form);
      // No showcase: no pool, the field by height alone. No shade: no form, and 0.
      const open = shadeFormOf({ ...shade, keep: [] }, horizonY)!;
      expect(shadeSceneAt(open, 0.6, 1, 1, 672, 244)).toBeCloseTo(0.6, 12);
      expect(shadeFormOf(null, horizonY)).toBe(null);
      expect(shadeFormOf({ ...shade, depth: 0 }, horizonY)).toBe(null);
      expect(shadeSceneAt(null, 0.6, 1, 1, 10, 10)).toBe(0);
      expect(shadeCurve(0)).toBe(0); expect(shadeCurve(1)).toBe(1); expect(shadeCurve(0.5)).toBe(0.5); expect(shadeCurve(-3)).toBe(0); expect(shadeCurve(7)).toBe(1);
    });

    it('the blocks only set how deep the field is: the top is the deepest need and no deeper, and where no block is over its limit nothing moves', () => {
      for (const [name, { shade, horizonY }] of Object.entries(layouts)) {
        const form = shadeFormOf(shade, horizonY)!;
        const none = shadeFit(whole(shade), form, even(shade, 0));
        expect(none, name).toEqual({ amount: 0, pool: SHADE_FORM.poolMost, low: 1 });
        const fit = shadeFit(whole(shade), form, even(shade, 0.7));
        expect(fit.amount, name).toBeLessThanOrEqual(0.7);
        expect(fit.amount, name).toBeCloseTo(0.7, 12);
        expect(fit.pool, name).toBeGreaterThanOrEqual(SHADE_FORM.poolLeast);
        expect(fit.pool, name).toBeLessThanOrEqual(SHADE_FORM.poolMost);
        expect(fit.low, name).toBeGreaterThanOrEqual(0); expect(fit.low, name).toBeLessThanOrEqual(1);
        // Every block that stands out of the fall has its whole need at its lower edge, where the field over it is least.
        shade.blocks.forEach((block, j) => {
          const away = shadeBlockAway(form, block.rect, fit.pool);
          if (away < 1) return;
          const low = block.rect.y + block.rect.height;
          // (A lower edge under the horizon's row has the field's die-away over it.)
          for (const x of [block.rect.x, block.rect.x + block.rect.width / 2, block.rect.x + block.rect.width]) expect(shadeSceneAt(form, fit.amount, fit.pool, fit.low, x, low), `${name} block ${j}`).toBeGreaterThanOrEqual(0.7 * shadeUnder(form, low) - 1e-9);
        });
      }
      // One deep need high in the sky and a small one at the horizon: the top takes the deep one, the horizon the small one.
      const { shade, horizonY } = layouts.desktop!;
      const form = shadeFormOf(shade, horizonY)!;
      const high = shadeFit({ ...shade, depth: 1, blocks: [{ rect: rect(37, 44, 301, 100), limit: 0.115 }, { rect: rect(152, 696, 1103, 48), limit: 0.109 }] }, form, [0.8, 0.2]);
      expect(high.amount).toBeCloseTo(0.8, 12);
      expect(high.amount * high.low).toBeLessThan(0.8);
      expect(high.amount * high.low).toBeGreaterThanOrEqual(0.2 - 1e-12);
    });

    it('the pool is as large as leaves every needing block one whole fall away, between its least and its most, and moves with no jump as a need begins', () => {
      const { shade, horizonY } = layouts.desktop!;
      const form = shadeFormOf(shade, horizonY)!;
      // Fog on Desktop: the title ends 85 px from the showcase's box, nearer than any fall, so the pool stands at its least.
      expect(shadeFit(whole(shade), form, even(shade, 0.7)).pool).toBe(SHADE_FORM.poolLeast);
      // A lone block far off leaves the pool larger; none needing leaves it at its most.
      const far: WorldShade = { ...shade, blocks: [{ rect: rect(1300, 700, 100, 40), limit: 0.109 }] };
      const pool = shadeFit(whole(far), form, [0.7]).pool;
      expect(pool).toBeGreaterThan(SHADE_FORM.poolLeast);
      expect(pool).toBeLessThan(SHADE_FORM.poolMost);
      expect(shadeBlockAway(form, far.blocks[0]!.rect, pool)).toBeCloseTo(1, 6);
      expect(shadeBlockAway(form, far.blocks[0]!.rect, pool * 1.05)).toBeLessThan(1);
      let last: number = SHADE_FORM.poolMost, most = 0;
      for (let n = 0; n <= 200; n++) { const now = shadeFit(whole(shade), form, even(shade, (n / 200) * 0.1)).pool; expect(now).toBeLessThanOrEqual(last); most = Math.max(most, last - now); last = now; }
      expect(last).toBe(SHADE_FORM.poolLeast);
      expect(most).toBeLessThan((SHADE_FORM.poolMost - SHADE_FORM.poolLeast) * 0.05);
    });

    it('a block in the pool or in its fall gets no more shade than the field gives there: it counts by how far out it stands (rule c: the third means)', () => {
      const { shade, horizonY } = layouts.iphone!;
      const form = shadeFormOf(shade, horizonY)!;
      const now = shade.blocks[8]!.rect; // the NOW label, on the ring over the showcase
      expect(shadeBlockAway(form, now, SHADE_FORM.poolLeast)).toBeLessThan(0.2);
      // Alone it cannot deepen the field to its need: the field over it would stay near 0 whatever the depth.
      const alone = shadeFit({ ...shade, depth: 1, blocks: [shade.blocks[8]!] }, form, [0.9]);
      expect(alone.amount).toBeLessThan(0.9 * 0.4);
      // With the others the depth is theirs, and no deeper for it.
      const needs = even(shade, 0.5); needs[8] = 0.95;
      expect(shadeFit(whole(shade), form, needs).amount).toBeLessThan(0.6);
    });

    it('the fit\'s chunk is the script\'s, line for line, and carries no number but SHADE_FORM\'s', () => {
      const glsl = SHADE_FIT_GLSL.replace(/\s+/g, ' ');
      expect(glsl).toContain('return e * (1.0 - uSoftShadeFallPx / max(length(d), 1e-6));');
      expect(glsl).toContain(`pool = clamp(pool, ${SHADE_FORM.poolLeast.toFixed(6)}, ${SHADE_FORM.poolMost.toFixed(6)});`);
      expect(glsl).toContain(`counted[j] = j < uSoftShadeBlockCount ? min(needs[j], uSoftShadeDepth) * clamp(shadeBlockAway(uSoftShadeBlocks[j], pool) / ${SHADE_FORM.countFrom.toFixed(6)}, 0.0, 1.0) : 0.0;`);
      expect(glsl).toContain('low = max(low, (counted[j] - top * up) / max(1.0 - up, 1e-4));');
      expect(glsl).toContain('return vec3(top, pool, top > 0.0 ? clamp(low / top, 0.0, 1.0) : 1.0);');
      expect(SHADE_FIT_GLSL).not.toMatch(/\bpow\(|\bnormalize\(|\batan\(|\basin\(|\bacos\(/);
      expect(SHADE_FORM.poolLeast).toBeGreaterThan(0); expect(SHADE_FORM.poolMost).toBeGreaterThan(SHADE_FORM.poolLeast);
      expect(SHADE_FORM.countFrom).toBeGreaterThan(0); expect(SHADE_FORM.countFrom).toBeLessThanOrEqual(1);
      expect(SHADE_FORM.needSoft).toBeGreaterThan(0);
    });

    it('rule c: from full light to full shade is never shorter than a fifth of the frame\'s short side, in any direction, on the three sizes', () => {
      for (const [name, { shade, horizonY, width, height }] of Object.entries(layouts)) {
        const form = shadeFormOf(shade, horizonY)!;
        const least = Math.min(width, height) / 5;
        expect(shade.fallPx, name).toBeGreaterThanOrEqual(least);
        for (const pool of [SHADE_FORM.poolLeast, 1, SHADE_FORM.poolMost]) {
          // The pool's edge and the line where the fall ends, each by 720 places; the shortest way from one to the other.
          const inner: [number, number][] = [], outer: [number, number][] = [];
          for (let n = 0; n < 720; n++) {
            const turn = (n / 720) * 2 * Math.PI, ux = Math.cos(turn), uy = Math.sin(turn), edge = 1 / Math.hypot(ux / (form.halfX * pool), uy / (form.halfY * pool));
            inner.push([ux * edge, uy * edge]); outer.push([ux * (edge + form.fallPx), uy * (edge + form.fallPx)]);
          }
          let shortest = Infinity;
          for (const [ox, oy] of outer) for (const [ix, iy] of inner) shortest = Math.min(shortest, Math.hypot(ox - ix, oy - iy));
          expect(shortest, `${name} pool ${pool}`).toBeGreaterThanOrEqual(least);
        }
      }
    });

    describe('the oval (the lead\'s words of 12:08 PM, 12:46 PM and 1:09 PM MT, Dec 6, 2026): light gathered round the showcase, each side its own depth, a ceiling by place', () => {
      const sidesOf = (name: string) => {
        const { shade, horizonY, width } = layouts[name]!;
        return { shade, width, form: shadeFormOf(shade, horizonY, width * SHADE_FORM.sideFallShare, width * SHADE_FORM.sideOpenShare * 0.5)! };
      };
      const whole = (fall: number) => 1 - Math.pow(1 - fall, SIDE_STOPS);

      it('the form carries the side fall and half the open middle, and none of either with no showcase to stand beside', () => {
        const { form, shade } = sidesOf('desktop');
        expect(form.sideFallPx).toBeCloseTo(1408 / 3, 9);
        expect(form.sideOpenPx).toBeCloseTo(1408 * SHADE_FORM.sideOpenShare * 0.5, 9);
        const open = shadeFormOf({ ...shade, keep: [] }, 492, 469, 176)!;
        expect(open.sideFallPx).toBe(0); expect(open.sideOpenPx).toBe(0);
        // The ruling's least: a fall of a third of the width. The two falls and the open middle are no wider than the frame.
        expect(SHADE_FORM.sideFallShare).toBeGreaterThanOrEqual(1 / 3);
        expect(SHADE_FORM.sideOpenShare).toBeGreaterThan(0);
        expect(SHADE_FORM.sideOpenShare + 2 * SHADE_FORM.sideFallShare).toBeLessThanOrEqual(1);
      });

      it('the stops: the kept light is the power of a straight fall, all of it at no fall and none at a whole one', () => {
        expect(shadeStops(0)).toBe(1); expect(shadeStops(1)).toBe(0);
        for (const fall of [0.05, 0.2, 0.5, 0.9]) expect(shadeStops(fall)).toBeCloseTo(Math.pow(1 - fall, SIDE_STOPS), 12);
        expect(SIDE_STOPS).toBe(8);
      });

      /** The oval's field alone: a level so far under the light that the ceiling has no say. */
      const bare = (form: ShadeForm, left: number, right: number, x: number, y: number, fallLeft = form.sideFallPx, fallRight = form.sideFallPx) => shadeOvalAt(form, left, right, fallLeft, fallRight, 1e9, 1e9, SHADE_FORM.ovalUp * form.y, 1, x, y);
      /** The field of a fit at a place whose own light is `light`. */
      const fitted = (form: ShadeForm, fit: ReturnType<typeof shadeFitSides>, light: number, x: number, y: number) => shadeOvalAt(form, fit.left, fit.right, fit.leftFallPx, fit.rightFallPx, fit.overLeft, fit.overRight, fit.ovalPx, light, x, y);
      /** A place by its turn round the showcase's middle (degrees from the row's right, down the frame) and its way out, the oval's rim at 1. */
      const placeAt = (form: ShadeForm, deg: number, out: number): [number, number] => [form.x + Math.cos((deg * Math.PI) / 180) * form.sideOpenPx * out, form.y + Math.sin((deg * Math.PI) / 180) * SHADE_FORM.ovalUp * form.y * out];

      it('the open oval is untouched to the bit, whatever the light and the levels; its half width is half the open quarter, its half height a share of the showcase\'s height in the frame', () => {
        for (const name of ['desktop', 'ipad']) {
          const { form, shade } = sidesOf(name);
          const fit = shadeFitSides(shade, form, even(shade, 0.72), even(shade, 2));
          expect(fit.ovalPx).toBe(SHADE_FORM.ovalUp * form.y);
          expect(fit.left, name).toBeGreaterThan(0); expect(fit.right, name).toBeGreaterThan(0);
          for (let deg = 0; deg < 360; deg += 0.5) {
            for (const out of [0, 0.3, 0.9, 0.999999]) {
              const [x, y] = placeAt(form, deg, out);
              for (const light of [1e-4, 0.3, 2, 60]) expect(fitted(form, fit, light, x, y)).toBe(0);
              expect(bare(form, 0.3, 0.3, x, y)).toBe(0);
            }
            // Just outside the rim the field has begun.
            const [x, y] = placeAt(form, deg, 1.05);
            expect(bare(form, 0.3, 0.3, x, y)).toBeGreaterThan(0);
          }
        }
        expect(SHADE_FORM.ovalUp).toBeGreaterThan(0); expect(SHADE_FORM.ovalUp).toBeLessThanOrEqual(1);
        expect(shadeOvalAt(null, 0.2, 0.2, 300, 300, 1e9, 1e9, 200, 1, 10, 10)).toBe(0);
      });

      it('inside the showcase\'s box the field stays small: none at its middle, most at a corner, under a third of a place\'s light on Desktop at fog\'s own need and under a hundredth on iPad', () => {
        // The lead's pin of 1:27 PM MT is in levels of the drawn frame: inside the showcase's box nothing moves by more than
        // 20 of 255. MEASURED in capture with the field on (Dec 6, 2026, fog at noon, the ground with the letters hidden,
        // field on against off): 20 on Desktop, at the box's upper left corner, and 1 on iPad; snow 11, hot 1. A level is
        // the drawn frame's, past the grade, so this file cannot hold it; it holds the field's share of a place's light,
        // by which the levels came, at fog's need: a sky of 0.38 seen (166 162 158 of 255) under limits of 0.115 and 0.109.
        const SKY = 0.38;
        const most: Record<string, number> = { desktop: 0.31, ipad: 0.01 };
        for (const name of ['desktop', 'ipad']) {
          const { form, shade } = sidesOf(name);
          const needs = shade.blocks.map((block) => Math.max(0, 1 - (block.limit * SHADE_NEED.ovalUnder) / SKY));
          const fit = shadeFitSides(shade, form, needs, even(shade, SKY));
          const box = shade.keep[0]!;
          let top = 0, at: [number, number] = [0, 0];
          for (let y = box.y; y <= box.y + box.height; y += 1) for (let x = box.x; x <= box.x + box.width; x += 1) {
            const field = fitted(form, fit, SKY, x, y);
            if (field > top) { top = field; at = [x, y]; }
          }
          expect(top, name).toBeGreaterThan(0);
          expect(top, name).toBeLessThanOrEqual(most[name]!);
          // The most is at a corner of the box, and the box's middle column and row's middle have none.
          expect([box.x, box.x + box.width], name).toContain(at[0]); expect([box.y, box.y + box.height], name).toContain(at[1]);
          expect(fitted(form, fit, SKY, box.x + box.width / 2, box.y + box.height / 2)).toBe(0);
          for (let y = box.y; y <= box.y + box.height; y += 1) expect(fitted(form, fit, SKY, form.x, y)).toBe(0);
        }
      });

      it('one way along every line out from the middle: never lighter on the way out, whole from the fall\'s end to the frame\'s edges; on the showcase\'s row each side whole one fall from the rim', () => {
        for (const name of ['desktop', 'ipad']) {
          const { form, width } = sidesOf(name);
          const { height } = layouts[name]!;
          const left = 0.22, right = 0.09, fallLeft = 300, fallRight = 350;
          const far = Math.hypot(width, height);
          for (let deg = 0; deg < 360; deg += 0.5) {
            const ux = Math.cos((deg * Math.PI) / 180), uy = Math.sin((deg * Math.PI) / 180);
            let last = 0, back = 0, most = 0;
            for (let out = 0; out <= far; out += 1) {
              const v = bare(form, left, right, form.x + ux * out, form.y + uy * out, fallLeft, fallRight);
              back = Math.max(back, last - v); most = Math.max(most, v); last = v;
            }
            expect(back, `${name} line ${deg}: the most the field lightens on the way out`).toBeLessThanOrEqual(1e-12);
            // Whole at the frame's far corner's distance: one of the two sides' whole depths, or between them over the top and under the foot.
            expect(most - last, `${name} line ${deg}`).toBeLessThanOrEqual(1e-12);
            expect(last).toBeGreaterThanOrEqual(whole(right) - 1e-12); expect(last).toBeLessThanOrEqual(whole(left) + 1e-12);
          }
          // The showcase's own row: the rim at half the open quarter, each side whole one fall of its own from there and beyond.
          const inL = form.x - form.sideOpenPx, inR = form.x + form.sideOpenPx;
          const on = (x: number) => bare(form, left, right, x, form.y, fallLeft, fallRight);
          expect(on(inL)).toBe(0); expect(on(inR)).toBe(0); expect(on(form.x)).toBe(0);
          expect(on(inL - 1)).toBeGreaterThan(0); expect(on(inR + 1)).toBeGreaterThan(0);
          expect(on(inL - fallLeft)).toBeCloseTo(whole(left), 12); expect(on(inL - fallLeft - 200)).toBeCloseTo(whole(left), 12);
          expect(on(inR + fallRight)).toBeCloseTo(whole(right), 12); expect(on(inR + fallRight + 200)).toBeCloseTo(whole(right), 12);
          expect(on(inL - fallLeft + 1)).toBeLessThan(whole(left)); expect(on(inR + fallRight - 1)).toBeLessThan(whole(right));
          // A line within sixty degrees of the row is wholly its side's: the other side's depth and fall have no say there.
          for (const deg of [120, 150, 180, 210, 240]) for (const out of [1.2, 2, 3.5]) {
            const [x, y] = placeAt(form, deg, out);
            expect(bare(form, left, 0.7, x, y, fallLeft, 90)).toBe(bare(form, left, right, x, y, fallLeft, fallRight));
          }
          for (const deg of [-60, -30, 0, 30, 60]) for (const out of [1.2, 2, 3.5]) {
            const [x, y] = placeAt(form, deg, out);
            expect(bare(form, 0.7, right, x, y, 90, fallRight)).toBe(bare(form, left, right, x, y, fallLeft, fallRight));
          }
          // Over the top and under the foot the two meet half way: no seam on the showcase's column.
          for (const deg of [90, 270]) {
            const [x, y] = placeAt(form, deg, 9);
            expect(bare(form, left, right, x, y, fallLeft, fallRight)).toBeCloseTo(whole((left + right) / 2), 12);
          }
        }
      });

      it('never deeper than the need by place (the lead\'s word of 1:09 PM MT): a place at or under its side\'s level is left as it is, a brighter place is brought toward the level and never under it', () => {
        for (const name of ['desktop', 'ipad']) {
          const { shade, form, width } = sidesOf(name);
          const { height } = layouts[name]!;
          // Each block's need, and the light of its brightest place: the two sides stand at unlike levels.
          const needs = shade.blocks.map((_, j) => (j === 0 ? 0.7 : 0.6)), lights = shade.blocks.map((_, j) => (j === 0 ? 2 : 1.5));
          const fit = shadeFitSides(shade, form, needs, lights);
          const levelLeft = 1 / fit.overLeft, levelRight = 1 / fit.overRight;
          expect(levelLeft).toBeCloseTo(2 * (1 - 0.7), 12); expect(levelRight).toBeCloseTo(1.5 * (1 - 0.6), 12);
          const low = Math.min(levelLeft, levelRight), high = Math.max(levelLeft, levelRight);
          let touched = 0, held = 0;
          for (let y = 4; y < height; y += 12) for (let x = 4; x < width; x += 12) {
            for (const light of [1e-3, 0.2, low * 0.999, low, high, high * 1.001, 1, 2, 9]) {
              const field = fitted(form, fit, light, x, y), kept = light * (1 - field);
              expect(field).toBeGreaterThanOrEqual(0); expect(field).toBeLessThan(1);
              // At or under the lower of the two levels: left as it is, to the bit, wherever it stands.
              if (light <= low) expect(field).toBe(0);
              // Brighter: never brought under the lower level, and never under its own side's where the line is wholly a side's.
              else expect(kept).toBeGreaterThanOrEqual(low * (1 - 1e-12));
              const dx = (x - form.x) / form.sideOpenPx, dy = (y - form.y) / fit.ovalPx, turn = dx / Math.hypot(dx, dy);
              const own = turn <= -0.5 ? levelLeft : turn >= 0.5 ? levelRight : null;
              if (own !== null) { if (light <= own) expect(field).toBe(0); else { expect(kept).toBeGreaterThanOrEqual(own * (1 - 1e-12)); if (field > 0) touched += 1; if (Math.abs(kept - own) < 1e-9) held += 1; } }
            }
          }
          // Not an empty proof: places were shaded, and places stand at their level.
          expect(touched, name).toBeGreaterThan(1000); expect(held, name).toBeGreaterThan(100);
          // In the whole depth of a side: the block's brightest place gives up its need and stands at the level; a place
          // brighter still gives up the same share and no more (the depth is the need's); a dimmer place over the level
          // is held AT the level, where the depth alone would have taken it under; a place under the level is not touched.
          const title = shade.blocks[0]!.rect, x = title.x + 2, y = title.y + title.height / 2;
          expect(fitted(form, fit, 2, x, y)).toBeCloseTo(0.7, 9);
          expect(fitted(form, fit, 9, x, y)).toBeCloseTo(0.7, 9);
          expect(0.8 * (1 - fitted(form, fit, 0.8, x, y))).toBeCloseTo(levelLeft, 12);
          expect(0.8 * (1 - 0.7)).toBeLessThan(levelLeft);
          expect(fitted(form, fit, 0.5, x, y)).toBe(0);
        }
      });

      it('none where no block asks: the whole frame is the same to the bit with the field on and off; a side with no asking block is left alone', () => {
        for (const name of ['desktop', 'ipad']) {
          const { shade, form, width } = sidesOf(name);
          const { height } = layouts[name]!;
          const none = shadeFitSides(shade, form, even(shade, 0), even(shade, 2));
          expect(none).toEqual({ left: 0, right: 0, leftFallPx: form.sideFallPx, rightFallPx: form.sideFallPx, overLeft: 0, overRight: 0, ovalPx: SHADE_FORM.ovalUp * form.y });
          // The title alone asks: the right side has no depth and no level.
          const one = shadeFitSides(shade, form, shade.blocks.map((_, j) => (j === 0 ? 0.6 : 0)), even(shade, 2));
          expect(one.left).toBeGreaterThan(0); expect(one.right).toBe(0); expect(one.overRight).toBe(0);
          for (let y = 2; y < height; y += 10) for (let x = 2; x < width; x += 10) {
            // What a layer's line does with it: its colour times one less the field. A field of 0 is a times 1.
            for (const light of [1e-4, 0.4, 3, 80]) expect(light * (1 - fitted(form, none, light, x, y))).toBe(light);
            const dx = (x - form.x) / form.sideOpenPx, dy = (y - form.y) / one.ovalPx;
            if (dx / Math.hypot(dx, dy) >= 0.5) expect(fitted(form, one, 3, x, y)).toBe(0);
          }
          // The ring's labels beside the showcase and a block across the showcase's column (the week's row) ask the field
          // for nothing, whatever their need: they are the third means'.
          const inner = shadeFitSides(shade, form, shade.blocks.map((block) => (block.rect.width < 60 || block.rect.width > width / 2 ? 0.9 : 0)), even(shade, 2));
          expect(inner).toEqual(none);
        }
      });

      it('the oval goes with the frame\'s depth: whole at the day\'s own depth and over it, less with every step of the depth down, next to nothing at a depth next to none (a move into a night ends by no step)', () => {
        for (const name of ['desktop', 'ipad']) {
          const { shade, form } = sidesOf(name);
          const needs = even(shade, 0.72), lights = even(shade, 2);
          const day = shadeFitSides(shade, form, needs, lights);
          expect(shade.depth, name).toBe(DAY_DEPTH);
          expect(shadeFitSides({ ...shade, depth: 1 }, form, needs, lights), name).toEqual(day);
          expect(shadeFitSides({ ...shade, depth: DAY_DEPTH / 2 }, form, needs, lights), name).toEqual(shadeFitSides(shade, form, even(shade, 0.36), lights));
          let last = day, step = 0;
          for (let n = 239; n >= 1; n--) {
            const now = shadeFitSides({ ...shade, depth: (DAY_DEPTH * n) / 240 }, form, needs, lights);
            expect(now.left, name).toBeLessThan(last.left); expect(now.right, name).toBeLessThan(last.right);
            expect(now.overLeft, name).toBeLessThan(last.overLeft); expect(now.overRight, name).toBeLessThan(last.overRight);
            step = Math.max(step, last.left - now.left, last.right - now.right);
            last = now;
          }
          // The last frame before a night's own (the stage's depth there, MEASURED on cloudy to northern lights: 0.000026).
          const least = shadeFitSides({ ...shade, depth: 0.000026 }, form, needs, lights);
          expect(least.left, name).toBeLessThan(1e-4); expect(least.right, name).toBeLessThan(1e-4);
          // Its level is the light itself: nothing is taken from a place.
          expect(least.overLeft * 2, name).toBeCloseTo(1, 3); expect(least.overRight * 2, name).toBeCloseTo(1, 3);
          expect(step, name).toBeLessThan(0.002);
        }
        expect(SHADE_FIT_GLSL).toContain(`needs[j] *= min(uSoftShadeDepth / ${DAY_DEPTH.toFixed(6)}, 1.0);`);
      });

      it('each side is as deep as its own blocks need at their counted column, and level from there outward; a block over its limit asks', () => {
        const { shade, form } = sidesOf('desktop');
        // The title (0), the hours and readings (1), the week across the column (2); their brightest places' lights.
        const needs = [0.5, 0.2, 0.6], lights = [1.5, 1.2, 1];
        const fit = shadeFitSides(shade, form, needs, lights);
        expect(whole(fit.left)).toBeCloseTo(0.5, 12); expect(whole(fit.right)).toBeCloseTo(0.2, 12);
        expect(fit.left).toBeGreaterThan(fit.right);
        const title = shade.blocks[0]!.rect, hours = shade.blocks[1]!.rect;
        const titleAt = title.x + title.width * (1 - SHADE_FORM.sideCountAt), hoursAt = hours.x + hours.width * SHADE_FORM.sideCountAt;
        // Each side's fall ends on its block's counted column, on the showcase's row.
        expect(form.x - form.sideOpenPx - fit.leftFallPx).toBeCloseTo(titleAt, 9);
        expect(form.x + form.sideOpenPx + fit.rightFallPx).toBeCloseTo(hoursAt, 9);
        // The block's brightest place has its need there and outward to the block's edge (the middle column outward is
        // level: the lead's word of 12:46 PM MT), and less at its inner edge (the third means).
        for (const y of [form.y, title.y, title.y + title.height]) {
          expect(fitted(form, fit, 1.5, titleAt, y)).toBeCloseTo(0.5, 9);
          expect(fitted(form, fit, 1.5, title.x, y)).toBeCloseTo(0.5, 9);
          expect(fitted(form, fit, 1.5, 0, y)).toBeCloseTo(0.5, 9);
        }
        expect(fitted(form, fit, 1.2, hoursAt, form.y)).toBeCloseTo(0.2, 9);
        expect(fitted(form, fit, 1.2, 1407, form.y)).toBeCloseTo(0.2, 9);
        expect(fitted(form, fit, 1.5, title.x + title.width, form.y)).toBeLessThan(0.5);
        expect(fitted(form, fit, 1.5, title.x + title.width, form.y)).toBeGreaterThan(0);
        // One side's need moves the other side by nothing.
        expect(shadeFitSides(shade, form, [0.5, 0, 0], lights).right).toBe(0);
        expect(shadeFitSides(shade, form, [0.5, 0.2, 0], lights).left).toBe(shadeFitSides(shade, form, [0.5, 0, 0], lights).left);
        expect(shadeFitSides(shade, form, [0.5, 0.2, 0], lights).overLeft).toBe(shadeFitSides(shade, form, [0.5, 0, 0], lights).overLeft);
        // Never over the whole: a need no field can meet is met as far as a whole fall goes, and no level is 0.
        const most = shadeFitSides(shade, form, [1, 1, 1], lights);
        expect(most.left).toBeLessThanOrEqual(1); expect(most.right).toBeLessThanOrEqual(1);
        expect(Number.isFinite(most.overLeft)).toBe(true); expect(Number.isFinite(most.overRight)).toBe(true);

        // A block over its limit asks (the lead's word of 1:09 PM MT). Every block of type that stands to a side of the
        // showcase on the measured layouts (MEASURED from the app, frame 240, 1:20 PM MT, Dec 6, 2026: fog, snow and
        // hot on Desktop and iPad; hot's title is two blocks, and its digits reach nearest the showcase): with a need,
        // its side has a depth and a level. Wholly, but for hot's digits on Desktop, whose counted column stands 0.54 of
        // the longest fall out: 0.92 of their need.
        const asked: Record<string, { keep: FrameRect; width: number; horizonY: number; blocks: FrameRect[]; least: number }> = {
          'fog desktop': { width: 1408, horizonY: 492, keep: rect(423, 84, 498, 320), blocks: [rect(37, 44, 301, 338), rect(1058, 150, 300, 366)], least: 1 },
          'snow desktop': { width: 1408, horizonY: 492, keep: rect(423, 93.5, 498, 310), blocks: [rect(37, 44, 301, 338), rect(1058, 150, 300, 366)], least: 1 },
          'hot desktop': { width: 1408, horizonY: 492, keep: rect(527.6, 118.7, 288.8, 276.5), blocks: [rect(50, 44, 226.4, 55), rect(37, 112.3, 413.4, 269.7), rect(1058, 150, 300, 366)], least: 0.9 },
          'fog ipad': { width: 1194, horizonY: 471, keep: rect(444.7, 242.7, 301.7, 185.5), blocks: [rect(32.5, 40, 265.8, 307.5), rect(914, 139, 236, 99)], least: 1 },
          'hot ipad': { width: 1194, horizonY: 471, keep: rect(503.1, 250.3, 184.9, 176.1), blocks: [rect(32.5, 40, 360.6, 307.5), rect(914, 139, 236, 99)], least: 1 },
        };
        for (const [name, { keep, width, horizonY, blocks, least }] of Object.entries(asked)) {
          blocks.forEach((block, j) => {
            const alone: WorldShade = { fallPx: 198, depth: 0.5, keep: [keep], blocks: [{ rect: block, limit: 0.115 }] };
            const own = shadeFormOf(alone, horizonY, width * SHADE_FORM.sideFallShare, width * SHADE_FORM.sideOpenShare * 0.5)!;
            const got = shadeFitSides(alone, own, [0.4], [2]);
            const isLeft = block.x + block.width < own.x;
            const depth = isLeft ? got.left : got.right, over = isLeft ? got.overLeft : got.overRight;
            expect(whole(depth), `${name} block ${j}`).toBeGreaterThanOrEqual(0.4 * least - 1e-12);
            expect(whole(depth), `${name} block ${j}`).toBeLessThanOrEqual(0.4 + 1e-12);
            expect(over, `${name} block ${j}`).toBeGreaterThan(0);
            expect(1 / over, `${name} block ${j}: its level`).toBeLessThanOrEqual(2 * (1 - 0.4 * least) + 1e-12);
            expect(isLeft ? got.right : got.left, `${name} block ${j}: the other side`).toBe(0);
          });
        }
      });

      it('a block the field hardly reaches asks it for nothing (the ring\'s labels beside the showcase on iPad), and the asking comes with no jump as a block moves out', () => {
        const { shade, form } = sidesOf('ipad');
        const ring = shade.blocks.map((block) => (block.rect.width < 60 ? 0.6 : 0));
        expect(ring.filter((need) => need > 0).length).toBeGreaterThanOrEqual(12);
        const none = shadeFitSides(shade, form, ring, even(shade, 2));
        expect(none.left).toBe(0); expect(none.right).toBe(0); expect(none.overLeft).toBe(0); expect(none.overRight).toBe(0);
        // One block of the title's size walked from the middle to the frame's left edge, a px a step: its side's depth
        // and what its brightest place is left with at the frame's left edge.
        let last = 0, jump = 0, asked = 0, lastKept = 1, keptJump = 0;
        for (let x = form.x - 300; x >= 0; x -= 1) {
          const one: WorldShade = { ...shade, blocks: [{ rect: rect(x, 40, 266, 308), limit: 0.115 }] };
          const fit = shadeFitSides(one, form, [0.6], [2]);
          const depth = whole(fit.left), kept = 1 - fitted(form, fit, 2, 1, form.y);
          jump = Math.max(jump, Math.abs(depth - last)); last = depth; asked = Math.max(asked, depth);
          keptJump = Math.max(keptJump, Math.abs(kept - lastKept)); lastKept = kept;
        }
        expect(asked).toBeCloseTo(0.6, 12);
        expect(jump).toBeLessThan(0.02);
        expect(keptJump).toBeLessThan(0.02);
        // And as a need begins: the depth and the fall come in with the need, a thousandth of a need a step.
        const { shade: desk, form: deskForm } = sidesOf('desktop');
        let before = 0, step = 0;
        for (let n = 0; n <= 400; n++) {
          const fit = shadeFitSides(desk, deskForm, even(desk, n / 1000), even(desk, 2));
          const field = fitted(deskForm, fit, 2, 100, 100);
          step = Math.max(step, Math.abs(field - before)); before = field;
        }
        expect(before).toBeCloseTo(0.4, 9);
        expect(step).toBeLessThan(0.02);
      });

      it('the oval\'s chunk is the script\'s, line for line, and carries no number but its named settings', () => {
        const field = SHADE_GLSL.replace(/\s+/g, ' ');
        expect(field).toContain('float softShadeStops(float fall){ float kept = 1.0 - fall; kept *= kept; kept *= kept; return kept * kept; }');
        expect(field).toContain('float softShadeOval(vec2 p, vec4 form, vec4 more, float light){');
        expect(field).toContain('vec2 d = (p - uSoftShadePool.xy) / max(vec2(uSoftShadeRise.w, more.b * uSoftShadeRise.x), vec2(1e-6));');
        expect(field).toContain('float side = softShadeCurve(0.5 + d.x / max(e, 1e-6) * 1.0000);');
        expect(field).toContain('float fall = mix(form.b, form.a, side) * uSoftShadeRise.y / max(uSoftShadeRise.w, 1e-6);');
        expect(field).toContain('float kept = softShadeStops(mix(form.r, form.g, side) * softShadeCurve((e - 1.0) / max(fall, 1e-6)));');
        expect(field).toContain('float over = mix(more.r / max(1.0 - more.r, 1e-6), more.g / max(1.0 - more.g, 1e-6), side);');
        expect(field).toContain('return 1.0 - max(kept, min(1.0, 1.0 / max(over * light, 1e-6)));');
        const fit = SHADE_FIT_GLSL.replace(/\s+/g, ' ');
        expect(fit).toContain('vec4 shadeFitSides(float needs[SHADE_BLOCKS_MOST], float lights[SHADE_BLOCKS_MOST], out vec4 more){');
        expect(fit).toContain('float off = clamp(uSoftShadePool.x, r.x, r.x + r.z) - uSoftShadePool.x;');
        expect(fit).toContain(`float stands = (abs(off) + r.z * ${SHADE_FORM.sideCountAt.toFixed(6)} - uSoftShadeRise.w) / max(uSoftShadeRise.y, 1e-6);`);
        expect(fit).toContain(`float asks = clamp((stands - ${SHADE_FORM.sideFrom.toFixed(6)}) / ${(SHADE_FORM.sideWhole - SHADE_FORM.sideFrom).toFixed(6)}, 0.0, 1.0);`);
        expect(fit).toContain(`float ends = max(stands, ${SHADE_FORM.sideFrom.toFixed(6)}) / max(asks * clamp(needs[j] / ${SHADE_FORM.needSoft.toFixed(6)}, 0.0, 1.0), 1e-4);`);
        expect(fit).toContain('float over = asks > 0.0 ? 1.0 / max(lights[j] * (1.0 - needs[j] * asks), 1e-6) : 0.0;');
        expect(fit).toContain(`more = vec4(overLeft / (1.0 + overLeft), overRight / (1.0 + overRight), ${SHADE_FORM.ovalUp.toFixed(6)} * uSoftShadePool.y / max(uSoftShadeRise.x, 1e-6), 1.0);`);
        expect(fit).toContain(`return vec4(1.0 - safePow(max(1.0 - left, 1e-4), ${(1 / SIDE_STOPS).toFixed(6)}), 1.0 - safePow(max(1.0 - right, 1e-4), ${(1 / SIDE_STOPS).toFixed(6)}), fallLeft, fallRight);`);
        expect(SHADE_FIT_GLSL).not.toMatch(/\bpow\(|\bnormalize\(|\batan\(|\basin\(|\bacos\(/);
        expect(SHADE_FORM.sideFrom).toBeGreaterThan(0); expect(SHADE_FORM.sideWhole).toBeGreaterThan(SHADE_FORM.sideFrom); expect(SHADE_FORM.sideWhole).toBeLessThanOrEqual(1);
        expect(SHADE_FORM.sideCountAt).toBeGreaterThanOrEqual(0); expect(SHADE_FORM.sideCountAt).toBeLessThanOrEqual(1);
        // The oval holds its sides a little further under the limit than the pool does (the lead's word of 1:27 PM MT).
        expect(SHADE_NEED.ovalUnder).toBe(0.9); expect(SHADE_NEED.ovalUnder).toBeLessThan(SHADE_NEED.under);
        expect(SHADE_NEED_FRAG).toContain(`float limit = uSoftShadeLimits[j] * (uSoftShadeRise.y * softShadeBoxed > 0.0 ? ${SHADE_NEED.ovalUnder.toFixed(4)} : ${SHADE_NEED.under.toFixed(4)});`);
      });
    });
  });
});
