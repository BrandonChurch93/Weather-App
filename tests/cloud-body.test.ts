// The vapour's own drawer of a body (src/world/vapour/body.ts, parts.ts): a body free of glass, or inside another
// seat's glass, marched by the cloud's own text on a plain hull. Pinned here: its light is the frame's own, the very
// uniforms the glass's dress holds (the lead's seam of 7:08 PM MT, Dec 6: read only, no copies); the body is built
// against the box and the masses it is handed, with no size of its own; the model sees the body the march sees.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { publishGlass } from '../src/world/glass/dress';
import type { PartPass } from '../src/world/index';
import { VAPOUR as VAPOUR_TEXT, VAPOUR_FRAG } from '../src/world/glass/vapour';
import { ENV_PANO } from '../src/world/light/env';
import { passSizePx, type PipelineConfig } from '../src/world/pipeline';
import { MOTION } from '../src/world/shared/motion';
import { SHADE_GLSL, shadeSceneLine } from '../src/world/shared/shade';
import { BODY_LOBES, BODY_PASSES, bodyHalfPx, bodyHalfShare, bodyInMirror, bodyLen, bodyOwnNames, bodyPassPx, bodyScale, bodyScene, bodySteps, bodyTravel, bodyUniforms, createVapourBody, type BodyShape } from '../src/world/vapour/body';
import { VAPOUR, glassVapourArrival, handedOf, handedOn, jarredOn, kindSet, updateVapourUniforms, vapourUniforms } from '../src/world/vapour';
import { makeVapourModel } from '../src/world/vapour/model';
import { bodyArrivalOf, bodyFormedOf, bodyToneOf, bodyModel, bodyRowsInOrder, bodyShapeOf, goneOf, keptShareOf, registerVapourParts, riseOf, travelOf } from '../src/world/vapour/parts';
import { JARRED } from '../src/world/vapour/settings';
import { WATER } from '../src/world/water/settings';

/** The names a text declares as uniforms. */
const declared = (glsl: string): string[] => {
  const names: string[] = [];
  for (const line of glsl.matchAll(/^\s*uniform\s+\w+\s+([^;]+);/gm)) for (const one of line[1].split(',')) names.push(one.trim().replace(/\[.*$/, ''));
  return [...new Set(names)];
};
const object = (box: [number, number, number], at: [number, number, number] = [0, 0, 0], scale: [number, number, number] = [1, 1, 1]): WorldObject =>
  ({ id: 'now.mist', part: 'clear-night-mist', unit: 'clear_night', at: { position: at, rotation: [0, 0, 0], scale }, box, values: {} }) as WorldObject;
const MIST = VAPOUR.bodies['clear-night-mist'];
const shape = (w: number, h: number, d: number): BodyShape => bodyShapeOf(object([w, h, d]), MIST.masses!);

describe("the vapour's body: its light is the frame's own", () => {
  it("the drawer itself, in a frame: what it hands the renderer holds the frame's uniforms, the very objects, in both passes; with no frame it draws nothing; it writes none of them", () => {
    // tests/cloud-frame-light.test.ts pins the reader; this pins the drawer that reads through it.
    const light = declared(ENV_PANO);
    const frame: Record<string, THREE.IUniform> = Object.fromEntries(light.map((name) => [name, { value: name }]));
    frame.uVapourNoise = { value: 'noise' }; frame.uVBlue = { value: 'blue' };
    const drawn: THREE.ShaderMaterial[] = [];
    // A card that keeps no float target: the body marches whole in its pass (the half-size march is pinned below).
    const renderer = { extensions: { has: () => false }, render: (scene: THREE.Scene) => { drawn.push((scene.children[0] as THREE.Mesh).material as THREE.ShaderMaterial); } } as unknown as THREE.WebGLRenderer;
    const body = createVapourBody({ renderer, seed: 7 }, 'clear-night-mist');
    const pass = (name: string) => ({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame: { format: { layout: 'desktop', tier: 'high', capture: false } }, objects: [], camera: new THREE.PerspectiveCamera() }) as unknown as PartPass;
    const model = new THREE.Matrix4(), of = shape(0.4, 0.1, 0.04);
    const given = { boxM: [of.widthM, of.heightM, 0.04] as const, masses: of.lobes };
    expect(body.draw(pass('behind'), model, given)).toBe(false); // no frame is being drawn: nothing
    expect(drawn.length).toBe(0);
    publishGlass(renderer, frame);
    expect(body.draw(pass('behind'), model, given)).toBe(true);
    expect(body.draw(pass('mirror'), model, given)).toBe(true);
    for (const name of ['glass', 'glass-back', 'front', 'over', 'stamp', 'copy']) expect(body.draw(pass(name), model, given), name).toBe(false);
    expect(drawn.length).toBe(2);
    expect(drawn[0]).toBe(drawn[1]); // ONE material for both passes, so the march's long text is one program (it was one a side: two); the mirror's own steps and winding are pinned with the half-size march below
    for (const material of drawn) {
      for (const name of light) expect(material.uniforms[name], name).toBe(frame[name]);
      expect(material.uniforms.uVapourNoise).toBe(frame.uVapourNoise); expect(material.uniforms.uVBlue).toBe(frame.uVBlue);
      expect(material.depthTest).toBe(false); expect(material.depthWrite).toBe(false);
    }
    // Read only: the frame's set holds the same names, the same objects and the same values after the draws.
    expect(Object.keys(frame).sort()).toEqual([...light, 'uVapourNoise', 'uVBlue'].sort());
    for (const name of light) expect(frame[name].value).toBe(name);
    expect(frame.uVapourNoise.value).toBe('noise'); expect(frame.uVBlue.value).toBe('blue');
    // A seat may hand a new object each frame: the same numbers make nothing anew; one number changed does.
    expect(body.draw(pass('behind'), model, { boxM: [...given.boxM], masses: given.masses.map((m) => [...m] as [number, number, number, number]) })).toBe(true);
    expect(drawn[2]).toBe(drawn[0]);
    expect(body.draw(pass('behind'), model, { boxM: [given.boxM[0] * 2, given.boxM[1], given.boxM[2]], masses: given.masses })).toBe(true);
    expect(drawn[3]).not.toBe(drawn[0]);
    for (const name of light) expect(drawn[3].uniforms[name], name).toBe(frame[name]);
    drawn.length = 2;
    // Another frame's set (a second pipeline's) is taken up, not the first one kept.
    const second: Record<string, THREE.IUniform> = Object.fromEntries(Object.keys(frame).map((name) => [name, { value: name }]));
    publishGlass(renderer, second);
    expect(body.draw(pass('behind'), model, given)).toBe(true);
    for (const name of light) expect(drawn[2].uniforms[name], name).toBe(second[name]);
    publishGlass(renderer, null);
    body.dispose();
  });
  it("every uniform of the light's text is, in the body's material, the very object the frame holds: no copy, and the body's own names are none of the light's", () => {
    const light = declared(ENV_PANO);
    expect(light.length).toBeGreaterThan(10);
    expect(light).toEqual(expect.arrayContaining(['uSunDir', 'uPano', 'uPanoSoft', 'uGlowAt', 'uGlowCol', 'uLoop', 'uNoise']));
    const frame: Record<string, THREE.IUniform> = Object.fromEntries(light.map((name) => [name, { value: name }]));
    frame.uBehind = { value: null }; // what else the set carries passes through untouched
    const own = vapourUniforms({ seed: 7, widthM: 0.6, lowM: -0.1, heightM: 0.2, kind: 'clear-night-mist' }, { noise: { value: null }, blue: { value: null } });
    const scene = bodyScene(shape(0.4, 0.1, 0.04), MIST);
    const u = bodyUniforms(frame, own, { lobes: scene.lobes, joinK: scene.lobeK, steps: 48 });
    for (const name of light) expect(u[name], name).toBe(frame[name]);
    expect(u.uBehind).toBe(frame.uBehind);
    const mine = bodyOwnNames(own);
    for (const name of mine) expect(light, name).not.toContain(name);
    // And the body's own names are every uniform the vapour's text and the hull's main declare for themselves: none is left to chance.
    const text = [...declared(VAPOUR_TEXT), ...declared(VAPOUR_FRAG.slice(VAPOUR_FRAG.lastIndexOf('varying vec3 vWp')))];
    for (const name of text) expect(mine, name).toContain(name);
    // The frame's set is not written: the same keys, the same objects, the same values after.
    expect(Object.keys(frame).sort()).toEqual([...light, 'uBehind'].sort());
    for (const name of light) expect(frame[name].value).toBe(name);
  });
  it('the noise is the frame\'s own where the frame carries one: no second one is built', () => {
    const noise = { value: 'noise' }, blue = { value: 'blue' };
    const own = vapourUniforms({ seed: 7, widthM: 0.6, lowM: 0, heightM: 0.3 }, { noise, blue });
    expect(own.uVapourNoise).toBe(noise); expect(own.uVBlue).toBe(blue);
  });
  it("one hull a renderer: every body of a renderer is drawn on the same box, so a body first drawn after another makes no buffer of its own (the frame's count of Dec 11, 2026: five buffers a body at its first draw); the box is freed with the last body alone, and another renderer has its own", () => {
    const frame: Record<string, THREE.IUniform> = Object.fromEntries(declared(ENV_PANO).map((name) => [name, { value: name }]));
    frame.uVapourNoise = { value: 'noise' }; frame.uVBlue = { value: 'blue' };
    const rendererOf = (hulls: THREE.BufferGeometry[]) => ({ extensions: { has: () => false }, render: (scene: THREE.Scene) => { hulls.push((scene.children[0] as THREE.Mesh).geometry); } }) as unknown as THREE.WebGLRenderer;
    const pass = { name: 'behind', mirrored: false, shared: { behind: null, mirror: null, light: null }, frame: { format: { layout: 'desktop', tier: 'high', capture: true } }, objects: [], camera: new THREE.PerspectiveCamera() } as unknown as Parameters<ReturnType<typeof createVapourBody>['draw']>[0];
    const of = shape(0.4, 0.1, 0.04), given = { boxM: [of.widthM, of.heightM, 0.04] as const, masses: of.lobes }, model = new THREE.Matrix4();
    const here: THREE.BufferGeometry[] = [], there: THREE.BufferGeometry[] = [];
    const renderer = rendererOf(here), other = rendererOf(there);
    publishGlass(renderer, frame); publishGlass(other, frame);
    const puff = createVapourBody({ renderer, seed: 7 }, 'jar-puff'), thunder = createVapourBody({ renderer, seed: 8 }, 'jar-thunder'), mist = createVapourBody({ renderer, seed: 9 }, 'clear-night-mist');
    const far = createVapourBody({ renderer: other, seed: 7 }, 'jar-puff');
    for (const body of [puff, thunder, mist]) expect(body.draw(pass, model, given)).toBe(true);
    expect(far.draw(pass, model, given)).toBe(true);
    expect(here.length).toBe(3);
    expect(new Set(here).size).toBe(1); // three bodies, two rows' kinds: one box
    expect(there[0]).not.toBe(here[0]); // a renderer's own
    expect(here[0].getAttribute('aRadius').count).toBe(here[0].getAttribute('position').count); // the glass's vertex text names it
    const freed = vi.fn(); here[0].addEventListener('dispose', freed);
    puff.dispose(); thunder.dispose();
    expect(freed).toHaveBeenCalledTimes(0); // the mist still stands on it
    expect(mist.draw(pass, model, given)).toBe(true); expect(here[3]).toBe(here[0]);
    mist.dispose();
    expect(freed).toHaveBeenCalledTimes(1);
    // A body made after the last was freed stands on a new box, drawn as before.
    const again = createVapourBody({ renderer, seed: 7 }, 'jar-puff');
    expect(again.draw(pass, model, given)).toBe(true); expect(here[4]).not.toBe(here[0]);
    again.dispose(); far.dispose();
  });
  it('draws behind the glass and in the mirror, and nowhere else', () => {
    expect([...BODY_PASSES].sort()).toEqual(['behind', 'mirror']);
  });
});

describe("the vapour's body: the half-size march (the lead's ruling of 8:27 PM MT, Dec 6: a free body within 3 % of a frame)", () => {
  it("the share is the cloud's own by layout; a capture marches whole, and so does a card that keeps no float target", () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      expect(bodyHalfShare(layout, false)).toBe(VAPOUR.halfSize[layout]);
      expect(bodyHalfShare(layout, false)).toBeLessThan(1);
      expect(bodyHalfShare(layout, true)).toBe(1);
      expect(bodyHalfShare(layout, false, false)).toBe(1);
    }
    expect(bodyHalfPx(2816, 1584, 0.5)).toEqual([1408, 792]);
    expect(bodyHalfPx(3, 1, 0.5)).toEqual([2, 2]);
  });
  it("a row's share of the steps counts in both passes, whole, and never under the least", () => {
    expect(bodySteps(48, 1, 1)).toBe(48); expect(bodySteps(48, 0.5, 1)).toBe(24); expect(bodySteps(48, 0.5, VAPOUR.body.mirrorSteps)).toBe(Math.round(24 * VAPOUR.body.mirrorSteps));
    expect(bodySteps(20, 0.5, 0.5)).toBe(VAPOUR.body.leastSteps); expect(bodySteps(1, 1, 1)).toBe(VAPOUR.body.leastSteps);
  });
  it("live, the march goes into a small target (the pass's own picture times the share, cleared to nothing) and the hull is drawn once more in the pass, reading it; the renderer is left as it stood; a capture draws once, in the pass", () => {
    const frame: Record<string, THREE.IUniform> = Object.fromEntries(declared(ENV_PANO).map((name) => [name, { value: name }]));
    const log: string[] = []; const mats: THREE.ShaderMaterial[] = []; const wound: number[] = [];
    let target: unknown = 'pass'; let clear = { colour: new THREE.Color(0x123456), alpha: 0.5 };
    const fake = {
      extensions: { has: (name: string) => name === 'EXT_color_buffer_float' }, autoClear: true,
      getRenderTarget: () => target, getActiveCubeFace: () => 0, getActiveMipmapLevel: () => 0,
      setRenderTarget: (to: unknown) => { target = to; log.push(to === 'pass' ? 'to the pass' : 'to the small ' + (to as THREE.WebGLRenderTarget).width + 'x' + (to as THREE.WebGLRenderTarget).height); },
      getCurrentViewport: (into: THREE.Vector4) => into.set(8, 4, 1000, 600),
      getClearAlpha: () => clear.alpha, getClearColor: (into: THREE.Color) => into.copy(clear.colour),
      setClearColor: (colour: THREE.ColorRepresentation, alpha: number) => { clear = { colour: new THREE.Color(colour), alpha }; },
      clear: (colour: boolean, depth: boolean, stencil: boolean) => { log.push('clear ' + [colour, depth, stencil].join(' ') + ' to ' + clear.colour.getHex() + ' ' + clear.alpha); },
      render: (scene: THREE.Scene) => { const hull = scene.children[0] as THREE.Mesh; const material = hull.material as THREE.ShaderMaterial; mats.push(material); wound.push(Math.sign(hull.matrixWorld.determinant())); log.push((material.fragmentShader === VAPOUR_FRAG ? 'march' : 'lay up') + (fake.autoClear ? ', clearing' : '')); },
    };
    const renderer = fake as unknown as THREE.WebGLRenderer;
    const body = createVapourBody({ renderer, seed: 7 }, 'clear-night-mist');
    const pass = (name: string, capture: boolean) => ({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame: { format: { layout: 'desktop', tier: capture ? 'final' : 'high', capture } }, objects: [], camera: new THREE.PerspectiveCamera() }) as unknown as PartPass;
    const of = shape(0.4, 0.1, 0.04); const given = { boxM: [of.widthM, of.heightM, 0.04] as const, masses: of.lobes };
    publishGlass(renderer, frame);
    expect(body.draw(pass('behind', false), new THREE.Matrix4(), given)).toBe(true);
    const [w, h] = bodyHalfPx(1000, 600, VAPOUR.halfSize.desktop);
    expect(log).toEqual(['to the small ' + w + 'x' + h, 'clear true false false to 0 0', 'march', 'to the pass', 'lay up']);
    // Left as it stood: the pass's target, the clear colour and its alpha, and the renderer's own clearing.
    expect(target).toBe('pass'); expect(clear.colour.getHex()).toBe(0x123456); expect(clear.alpha).toBe(0.5); expect(fake.autoClear).toBe(true);
    // The lay-up reads the small target at the pixel's own place of the pass's picture; it marches nothing and reads no light.
    const up = mats[1];
    expect((up.uniforms.uBodyHalf.value as THREE.Texture).isTexture).toBe(true);
    expect((up.uniforms.uBodyView.value as THREE.Vector4).toArray()).toEqual([8, 4, 1000, 600]);
    expect(Object.keys(up.uniforms).sort()).toEqual(['uBodyHalf', 'uBodyView']);
    expect(up.fragmentShader).not.toContain('march'); expect(up.fragmentShader).not.toContain('light(');
    expect(up.blendSrc).toBe(mats[0].blendSrc); expect(up.blendDst).toBe(mats[0].blendDst); expect(up.depthTest).toBe(false); expect(up.side).toBe(mats[0].side);
    expect(body.info()).toMatchObject({ triangles: 24, draws: 2 });
    expect(wound).toEqual([1, 1]); expect(mats[0].side).toBe(THREE.FrontSide);
    // The mirror the same way, on the faces its flipped camera sees: the SAME two materials (one program a text, not
    // one a side), the hull turned inside out, so three.js winds its front the other way.
    const [march, lay] = mats;
    log.length = 0; mats.length = 0; wound.length = 0;
    expect(body.draw(pass('mirror', false), new THREE.Matrix4(), given)).toBe(true);
    expect(log).toEqual(['to the small ' + w + 'x' + h, 'clear true false false to 0 0', 'march', 'to the pass', 'lay up']);
    expect(mats).toEqual([march, lay]); expect(mats[0]).toBe(march); expect(mats[1]).toBe(lay); expect(wound).toEqual([-1, -1]);
    expect(march.uniforms.uVSteps.value).toBe(bodySteps(48, VAPOUR.bodies['clear-night-mist'].steps ?? 1, VAPOUR.body.mirrorSteps));
    // A capture: one draw, in the pass, no small target (the pipeline holds the renderer's own clearing off through its passes).
    log.length = 0; mats.length = 0; fake.autoClear = false;
    expect(body.draw(pass('behind', true), new THREE.Matrix4(), given)).toBe(true);
    expect(log).toEqual(['march']);
    publishGlass(renderer, null);
    body.dispose();
  });

  it("a body free of glass is a layer behind type: the stage's chunk imported and its one line on the body's straight colour, behind the scene's depth, in the frame's own picture alone, with the numbers of the picture the march is drawn into; a body inside glass compiles none of it; the frame's holder is read and never written", () => {
    // The stage's terms of 8:52 AM MT, Dec 8, 2026 and the lead's rulings of 8:46 and 10:42 AM (SCREENS 8: every layer behind type gives up light under it).
    const blocks = [...VAPOUR_FRAG.matchAll(/#ifdef VAPOUR_FREE\n([\s\S]*?)#endif/g)].map((m) => m[1]);
    expect(blocks.length).toBe(2); // the chunk with the body's one word, and the lines in main
    expect(blocks[0]).toBe(SHADE_GLSL + '\nuniform float uVField;\n'); // imported whole, never copied
    expect(VAPOUR_FRAG.split(SHADE_GLSL).length - 1).toBe(1);
    expect(blocks[1]).toContain('if(uVField > 0.0 && uSoftShadeDepth > 0.0 && gl_FragColor.a > 0.0){');
    expect(blocks[1]).toContain('vec3 own = gl_FragColor.rgb / gl_FragColor.a;\n    ' + shadeSceneLine('own') + '\n'); // the line as the stage wrote it, on the straight colour, then the cover
    // Restated Dec 11, 2026 (order 278; old: `* (1.0 - min(need, 1.0))`): the need is times uVField, the share of it the body gives up, 1 where the row keeps none under type (VAPOUR.bodies, under).
    expect(blocks[1]).toContain('gl_FragColor = vec4(own, 1.0) * gl_FragColor.a * (1.0 - uVField * min(need, 1.0));');
    // THE LIFT UNDER TYPE: the field at the place over the field far out on the same line from the showcase's middle, taken upward, both with no ceiling.
    expect(blocks[1]).toContain('float need = softShadeScene(at, 1e9) / max(softShadeScene(uSoftShadePool.xy + vec2(away.x, -abs(away.y) - 1.0) * 1e6, 1e9), 1e-6);');
    // Outside the two blocks the text names nothing of the shade's; a free body reads the scene's field and neither of the two that are not a layer's.
    const plain = VAPOUR_FRAG.replace(/#ifdef VAPOUR_FREE\n[\s\S]*?#endif/g, '');
    expect(plain).not.toMatch(/SoftShade|softShade|uVField/);
    expect(blocks[1]).not.toMatch(/softShadeField|softShadeStands/);
    expect(blocks[1].replace(/\/\/.*$/gm, '')).not.toContain('`');
    // The drawer: the define by the body's own row, the word and the numbers by the pass.
    const frame: Record<string, THREE.IUniform> = Object.fromEntries(declared(ENV_PANO).map((name) => [name, { value: name }]));
    const holder = [1200, 2]; frame.uSoftShadeFrame = { value: holder };
    const seen: { field: number; frame: number[]; defines: Record<string, unknown>; holds: boolean }[] = [];
    let target: unknown = 'pass';
    const fake = {
      extensions: { has: (name: string) => name === 'EXT_color_buffer_float' }, autoClear: true,
      getRenderTarget: () => target, getActiveCubeFace: () => 0, getActiveMipmapLevel: () => 0, setRenderTarget: (to: unknown) => { target = to; },
      getCurrentViewport: (into: THREE.Vector4) => into.set(8, 4, 1000, 600), getClearAlpha: () => 0, getClearColor: (into: THREE.Color) => into.set(0), setClearColor: () => {}, clear: () => {},
      render: (scene: THREE.Scene) => { const m = (scene.children[0] as THREE.Mesh).material as THREE.ShaderMaterial; if (m.fragmentShader === VAPOUR_FRAG) seen.push({ field: m.uniforms.uVField?.value as number, frame: [...((m.uniforms.uSoftShadeFrame?.value as number[]) ?? [])], defines: { ...m.defines }, holds: m.uniforms.uSoftShadeFrame === frame.uSoftShadeFrame }); },
    };
    const renderer = fake as unknown as THREE.WebGLRenderer;
    const pass = (name: string, capture: boolean) => ({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame: { format: { layout: 'desktop', tier: capture ? 'final' : 'high', capture } }, objects: [], camera: new THREE.PerspectiveCamera() }) as unknown as PartPass;
    const of = shape(0.4, 0.1, 0.04); const given = { boxM: [of.widthM, of.heightM, 0.04] as const, masses: of.lobes };
    publishGlass(renderer, frame);
    const free = createVapourBody({ renderer, seed: 7 }, 'clear-night-mist'), walled = createVapourBody({ renderer, seed: 7 }, 'storm-tower');
    expect(VAPOUR.bodies['clear-night-mist'].free).toBeGreaterThan(0); expect(VAPOUR.bodies['storm-tower'].free).toBe(0);
    // A capture marches whole in the pass: the frame's own numbers. In the mirror's pass the word is 0 (the water's line shades its copy).
    expect(free.draw(pass('behind', true), new THREE.Matrix4(), given)).toBe(true);
    expect(free.draw(pass('mirror', true), new THREE.Matrix4(), given)).toBe(true);
    expect(seen.map((s) => [s.field, s.frame])).toEqual([[1, [1200, 2]], [0, [1200, 2]]]);
    for (const s of seen) { expect(s.defines.VAPOUR_FREE).toBe(1); expect(s.holds).toBe(false); }
    // Live, the march goes into the small target: its own height, and its own device px a CSS px (the frame's times the small height over the pass's).
    seen.length = 0;
    expect(free.draw(pass('behind', false), new THREE.Matrix4(), given)).toBe(true);
    expect(free.draw(pass('mirror', false), new THREE.Matrix4(), given)).toBe(true);
    const [, h] = bodyHalfPx(1000, 600, VAPOUR.halfSize.desktop);
    expect(h).toBeLessThan(600);
    expect(seen.map((s) => [s.field, s.frame])).toEqual([[1, [h, 2 * h / 600]], [0, [h, 2 * h / 600]]]);
    // Read, never written: the frame's holder keeps its array and its numbers.
    expect(frame.uSoftShadeFrame.value).toBe(holder); expect(holder).toEqual([1200, 2]);
    // A body inside glass: no define, so its program holds no line of the shade's.
    seen.length = 0;
    expect(walled.draw(pass('behind', true), new THREE.Matrix4(), given)).toBe(true);
    expect(seen.length).toBe(1); expect('VAPOUR_FREE' in seen[0].defines).toBe(false);
    // A frame that holds no shade (no such holder): the word stays 0 and nothing is read.
    const bare: Record<string, THREE.IUniform> = Object.fromEntries(declared(ENV_PANO).map((name) => [name, { value: name }]));
    publishGlass(renderer, bare); seen.length = 0;
    expect(free.draw(pass('behind', true), new THREE.Matrix4(), given)).toBe(true);
    expect(seen.map((s) => s.field)).toEqual([0]);
    publishGlass(renderer, null);
    free.dispose(); walled.dispose();
  });
  it("a small target a pass, each at its own pass's size (fault 158: the mirror's picture is the water's share of the frame, `behind` is whole): a second frame makes no target and re-sizes none; a change of the window re-sizes each once", () => {
    const frame: Record<string, THREE.IUniform> = Object.fromEntries(declared(ENV_PANO).map((name) => [name, { value: name }]));
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      // The passes' pictures as the pipeline sizes them (src/world/pipeline.ts): `behind` the frame's own, the mirror WATER.mirrorScale of it.
      let frameW = 2816, frameH = 1584;
      const viewOf = (name: string): [number, number] => (name === 'mirror' ? [Math.max(1, Math.round(frameW * WATER.mirrorScale[layout])), Math.max(1, Math.round(frameH * WATER.mirrorScale[layout]))] : [frameW, frameH]);
      let now = 'behind'; let target: unknown = 'pass'; const smalls: THREE.WebGLRenderTarget[] = []; const read: THREE.Texture[] = [];
      const fake = {
        extensions: { has: (name: string) => name === 'EXT_color_buffer_float' }, autoClear: false,
        getRenderTarget: () => target, getActiveCubeFace: () => 0, getActiveMipmapLevel: () => 0,
        setRenderTarget: (to: unknown) => { target = to; if (to !== 'pass') smalls.push(to as THREE.WebGLRenderTarget); },
        getCurrentViewport: (into: THREE.Vector4) => into.set(0, 0, ...viewOf(now)),
        getClearAlpha: () => 1, getClearColor: (into: THREE.Color) => into.set(0), setClearColor: () => {}, clear: () => {},
        render: (scene: THREE.Scene) => { const material = (scene.children[0] as THREE.Mesh).material as THREE.ShaderMaterial; if (material.fragmentShader !== VAPOUR_FRAG) read.push(material.uniforms.uBodyHalf.value as THREE.Texture); },
      };
      const renderer = fake as unknown as THREE.WebGLRenderer;
      const body = createVapourBody({ renderer, seed: 7 }, 'clear-night-mist');
      const resized = vi.spyOn(THREE.WebGLRenderTarget.prototype, 'setSize'); const freed = vi.spyOn(THREE.WebGLRenderTarget.prototype, 'dispose');
      const of = shape(0.4, 0.1, 0.04); const given = { boxM: [of.widthM, of.heightM, 0.04] as const, masses: of.lobes };
      const one = (n: number) => { const f = { format: { layout, tier: 'high', capture: false }, n }; for (const name of ['mirror', 'behind']) { now = name; expect(body.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame: f, objects: [], camera: new THREE.PerspectiveCamera() } as unknown as PartPass, new THREE.Matrix4(), given)).toBe(true); } };
      const sizes = () => smalls.map((small) => small.width + 'x' + small.height);
      const want = (): string[] => ['mirror', 'behind'].map((name) => bodyHalfPx(...viewOf(name), VAPOUR.halfSize[layout]).join('x'));
      publishGlass(renderer, frame);
      one(0);
      const [mirrorSmall, behindSmall] = smalls;
      expect(mirrorSmall).not.toBe(behindSmall); expect(sizes()).toEqual(want()); expect(want()[0]).not.toBe(want()[1]);
      // The lay-up of a pass reads that pass's own target.
      expect(read).toEqual([mirrorSmall.texture, behindSmall.texture]);
      // Settled frames: the same two targets, no re-size, nothing freed.
      for (const n of [1, 2, 3]) { smalls.length = 0; one(n); expect(smalls).toEqual([mirrorSmall, behindSmall]); expect(sizes()).toEqual(want()); }
      expect(resized).toHaveBeenCalledTimes(0); expect(freed).toHaveBeenCalledTimes(0);
      // The window changes: each pass's target is re-sized once, the same objects, and the frames after make nothing again.
      frameW = 1920; frameH = 1080;
      for (const n of [4, 5, 6]) { smalls.length = 0; one(n); expect(smalls).toEqual([mirrorSmall, behindSmall]); expect(sizes()).toEqual(want()); }
      expect(resized).toHaveBeenCalledTimes(2);
      // A second body of the same renderer marches into the same pair: nothing made, nothing re-sized.
      const other = createVapourBody({ renderer, seed: 9 }, 'clear-night-mist');
      smalls.length = 0;
      for (const name of ['mirror', 'behind']) { now = name; expect(other.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame: { format: { layout, tier: 'high', capture: false }, n: 7 }, objects: [], camera: new THREE.PerspectiveCamera() } as unknown as PartPass, new THREE.Matrix4(), given)).toBe(true); }
      expect(smalls).toEqual([mirrorSmall, behindSmall]); expect(smalls[0]).toBe(mirrorSmall); expect(smalls[1]).toBe(behindSmall); expect(resized).toHaveBeenCalledTimes(2);
      // Freed with the LAST body of the renderer: both (three.js frees a target's old storage at a re-size: those two are not counted here).
      freed.mockClear();
      publishGlass(renderer, null);
      body.dispose();
      expect(freed).toHaveBeenCalledTimes(0);
      other.dispose();
      expect(freed).toHaveBeenCalledTimes(2);
      resized.mockRestore(); freed.mockRestore();
    }
  });
  it("a row's small size of its own (the long bank's; the lead's order of 4:28 PM MT, Dec 7, the cost is by the pixel): a share of the half size, on a live page alone; its targets are its own, so a body of another row beside it re-sizes none", () => {
    const small = VAPOUR.bodies['fog-bank'].small!;
    expect(small).toBeGreaterThan(0); expect(small).toBeLessThan(1); expect(MIST.small).toBeUndefined();
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      expect(bodyHalfShare(layout, false, true, small)).toBe(VAPOUR.halfSize[layout] * small);
      // A capture marches whole, and so does a card that keeps no float target: the row's number makes neither smaller.
      expect(bodyHalfShare(layout, true, true, small)).toBe(1); expect(bodyHalfShare(layout, false, false, small)).toBe(1);
    }
    const frame: Record<string, THREE.IUniform> = Object.fromEntries(declared(ENV_PANO).map((name) => [name, { value: name }]));
    let target: unknown = 'pass'; const smalls: THREE.WebGLRenderTarget[] = []; let renders = 0;
    const fake = {
      extensions: { has: (name: string) => name === 'EXT_color_buffer_float' }, autoClear: false,
      getRenderTarget: () => target, getActiveCubeFace: () => 0, getActiveMipmapLevel: () => 0,
      setRenderTarget: (to: unknown) => { target = to; if (to !== 'pass') smalls.push(to as THREE.WebGLRenderTarget); },
      getCurrentViewport: (into: THREE.Vector4) => into.set(0, 0, 1408, 792),
      getClearAlpha: () => 1, getClearColor: (into: THREE.Color) => into.set(0), setClearColor: () => {}, clear: () => {},
      render: () => { renders += 1; },
    };
    const renderer = fake as unknown as THREE.WebGLRenderer;
    const bank = createVapourBody({ renderer, seed: 7 }, 'fog-bank'), mist = createVapourBody({ renderer, seed: 9 }, 'clear-night-mist');
    const resized = vi.spyOn(THREE.WebGLRenderTarget.prototype, 'setSize');
    const bankOf = bodyShapeOf(object([4.8, 0.59, 1.2]), VAPOUR.bodies['fog-bank'].masses!), mistOf = shape(0.4, 0.1, 0.04);
    const draw = (body: typeof bank, of: BodyShape, capture: boolean, n: number) => { smalls.length = 0; renders = 0; expect(body.draw({ name: 'behind', mirrored: false, shared: { behind: null, mirror: null, light: null }, frame: { format: { layout: 'desktop', tier: 'low', capture }, n }, objects: [], camera: new THREE.PerspectiveCamera() } as unknown as PartPass, new THREE.Matrix4(), { boxM: [of.widthM, of.heightM, 0.04] as const, masses: of.lobes })).toBe(true); return smalls.map((one) => one.width + 'x' + one.height); };
    publishGlass(renderer, frame);
    // The bank into its own target at its own share of the half size; the mist into the half-size one; neither is the other's.
    expect(draw(bank, bankOf, false, 0)).toEqual([bodyHalfPx(1408, 792, VAPOUR.halfSize.desktop * small).join('x')]); const bankSmall = smalls[0];
    expect(draw(mist, mistOf, false, 0)).toEqual([bodyHalfPx(1408, 792, VAPOUR.halfSize.desktop).join('x')]); const mistSmall = smalls[0];
    expect(bankSmall).not.toBe(mistSmall); expect(bankSmall.width).toBeLessThan(mistSmall.width);
    // Frame after frame, both drawn: the same two targets, none re-sized (a pair shared by name alone was re-sized twice a frame).
    for (const n of [1, 2, 3]) { draw(bank, bankOf, false, n); expect(smalls).toEqual([bankSmall]); draw(mist, mistOf, false, n); expect(smalls).toEqual([mistSmall]); }
    expect(resized).toHaveBeenCalledTimes(0);
    // A capture: the bank is marched whole, straight into the pass's picture (one draw, no small target).
    expect(draw(bank, bankOf, true, 4)).toEqual([]); expect(renders).toBe(1);
    resized.mockRestore();
    publishGlass(renderer, null);
    bank.dispose(); mist.dispose();
  });
});

describe("the vapour's body: built against what it is handed", () => {
  it('the masses follow the box: a box twice as large in every way is the same body twice as large, and the march sees the same scene', () => {
    const a = shape(0.4, 0.1, 0.04), b = shape(0.8, 0.2, 0.08);
    a.lobes.forEach((l, i) => l.forEach((v, k) => expect(b.lobes[i][k]).toBeCloseTo(2 * v, 12)));
    const sa = bodyScene(a, MIST), sb = bodyScene(b, MIST);
    expect(sb.scale).toBeCloseTo(2 * sa.scale, 12);
    sa.lobes.forEach((l, i) => l.toArray().forEach((v, k) => expect(sb.lobes[i].toArray()[k]).toBeCloseTo(v, 9)));
    for (const key of ['lobeK', 'widthM', 'lowM', 'heightM'] as const) expect(sb[key]).toBeCloseTo(sa[key], 9);
    expect(sb.at[0]).toBeCloseTo(2 * sa.at[0], 12);
  });
  it('the scale is the body\'s own width over the cloud\'s reference width, and a finer grain divides it', () => {
    expect(bodyScale({ widthM: 2 * VAPOUR.massRefM, heightM: 1, lobes: [] })).toBeCloseTo(1, 12);
    expect(bodyScale({ widthM: VAPOUR.massRefM, heightM: 1, lobes: [] })).toBeCloseTo(0.5, 12);
    expect(bodyScale({ widthM: VAPOUR.massRefM, heightM: 1, lobes: [] }, 2)).toBeCloseTo(0.25, 12);
  });
  it('the object\'s scale is in the shape and its place in the model: nothing of either is held by the drawer', () => {
    const plain = bodyShapeOf(object([0.4, 0.1, 0.04]), MIST.masses!), scaled = bodyShapeOf(object([0.2, 0.05, 0.02], [0, 0, 0], [2, 2, 2]), MIST.masses!);
    expect(scaled.widthM).toBeCloseTo(plain.widthM, 12); expect(scaled.heightM).toBeCloseTo(plain.heightM, 12);
    plain.lobes.forEach((l, i) => l.forEach((v, k) => expect(scaled.lobes[i][k]).toBeCloseTo(v, 12)));
    expect(new THREE.Vector3().setFromMatrixPosition(bodyModel(object([1, 1, 1], [0.3, 0.2, -0.1]))).toArray()).toEqual([0.3, 0.2, -0.1]);
  });
  it('the text\'s count of masses is never raised: a shape of fewer is filled with masses of no size, one of more is refused', () => {
    expect(VAPOUR_TEXT).toContain(`#define NL ${BODY_LOBES}`);
    const three: BodyShape = { widthM: 0.6, heightM: 0.2, lobes: [[0, 0, 0, 0.05], [0.1, 0, 0, 0.05], [0.2, 0, 0, 0.05]] };
    const scene = bodyScene(three);
    expect(scene.lobes.length).toBe(BODY_LOBES);
    expect(scene.lobes.filter((l) => l.w > 0).length).toBe(3);
    expect(() => bodyScene({ ...three, lobes: Array.from({ length: BODY_LOBES + 1 }, () => [0, 0, 0, 0.05] as const) })).toThrow(/masses/);
    expect(() => bodyScene({ ...three, lobes: [] })).toThrow(/masses/);
  });
  it('the hull holds every mass\'s own bound of the march, and the mass\'s box is that hull', () => {
    const scene = bodyScene(shape(0.4, 0.1, 0.04), MIST);
    const lo = scene.hull.middle.clone().addScaledVector(scene.hull.size, -0.5), hi = scene.hull.middle.clone().addScaledVector(scene.hull.size, 0.5);
    for (const l of scene.lobes) {
      if (!(l.w > 0)) continue;
      const r = l.w * VAPOUR.shrink + VAPOUR.boundPad * scene.lobeK;
      for (const [k, v] of [l.x, l.y, l.z].entries()) { expect(v - r).toBeGreaterThanOrEqual(lo.getComponent(k) - 1e-9); expect(v + r).toBeLessThanOrEqual(hi.getComponent(k) + 1e-9); }
    }
    expect(scene.widthM).toBeCloseTo(scene.hull.size.x, 12); expect(scene.heightM).toBeCloseTo(scene.hull.size.y, 12);
    expect(scene.lowM).toBeCloseTo(lo.y, 12); expect(scene.hull.middle.x).toBe(0); expect(scene.hull.middle.z).toBe(0);
  });
});

describe("the vapour's body: the model sees the body the march sees", () => {
  // The model (src/world/vapour/model.ts) is handed the scene the drawer hands the text: the same masses, the same join, the same mass's box, the same kind.
  const scene = bodyScene(shape(0.4, 0.1, 0.04), MIST);
  const model = makeVapourModel({ seed: 20261206, lobes: scene.lobes.map((l) => l.toArray()), lobeK: scene.lobeK, widthM: scene.widthM, lowM: scene.lowM, heightM: scene.heightM, kind: 'clear-night-mist' });
  it('vapour stands inside the masses and none outside the hull', () => {
    let inside = 0;
    for (const l of scene.lobes) { if (l.w > 0 && model.density([l.x, l.y, l.z], 0) > 0) inside += 1; }
    expect(inside).toBeGreaterThanOrEqual(4);
    const out = scene.hull.size.clone().multiplyScalar(0.51);
    for (const way of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) expect(model.density([scene.hull.middle.x + way[0] * out.x, scene.hull.middle.y + way[1] * out.y, scene.hull.middle.z + way[2] * out.z], 0)).toBe(0);
  });
});

describe("the vapour's bodies: the rows", () => {
  it('every body has a kind\'s row by its own name, at most the text\'s count of masses, and a share for each of its words', () => {
    for (const [name, row] of Object.entries(VAPOUR.bodies)) {
      expect(VAPOUR.kinds[name], name).toBeDefined();
      expect(kindSet(name).dense, name).toBeGreaterThan(0);
      if (row.masses) { expect(row.masses.length, name).toBeGreaterThan(0); expect(row.masses.length, name).toBeLessThanOrEqual(BODY_LOBES); for (const m of row.masses) { expect(m[3], name).toBeGreaterThan(0); for (const share of m.slice(0, 3)) expect(Math.abs(share), name).toBeLessThanOrEqual(1); /* each mass's middle stands inside the box handed */ } }
      if (row.free !== undefined) { expect(row.free).toBeGreaterThanOrEqual(0); expect(row.free).toBeLessThanOrEqual(1); }
    }
    expect(VAPOUR.body.mirrorSteps).toBeGreaterThan(0); expect(VAPOUR.body.mirrorSteps).toBeLessThanOrEqual(1);
  });
  it('no body is a lamp: none takes the small lights but by a share of its kind, and the mist takes none', () => {
    expect(kindSet('clear-night-mist').near).toBe(0);
    // The tower's body takes the strike's light by its kind's share alone, the thunderstorm's own number (the lead's order of 12:20 AM MT, Dec 7: the tower's strike is among the small lights).
    // Restated Dec 12, 2026: the thunderstorm's body stands brighter with a smaller share (bright 1.5, near 0.08), so the two share the PRODUCT, the strike's own light in the body, and not the one number.
    expect(kindSet('storm-tower').near * kindSet('storm-tower').bright).toBeCloseTo(kindSet('thunderstorm').near * kindSet('thunderstorm').bright, 12); expect(kindSet('storm-tower').near).toBeGreaterThan(0);
  });
  it('each body with masses of its own is registered as a part by its own name, once', () => {
    const names: string[] = [];
    registerVapourParts((name) => { names.push(name); });
    // The bodies' rows in their order, then the two parts of the vapour's that are no body, drawn by the sheet's text: the pillars' wisp (./cloud-wisp.test.ts) and the blizzard's plume (./cloud-plume.test.ts).
    // The jars' rows come after every other body's: a body is drawn with no test of depth, so the later of two is before the earlier, and a jar stands before the world's bodies (../src/world/vapour/parts.ts, bodyRowsInOrder).
    expect(bodyRowsInOrder().slice().sort()).toEqual(Object.keys(VAPOUR.bodies).filter((name) => VAPOUR.bodies[name].masses).sort());
    for (const jar of JARRED) for (const other of bodyRowsInOrder().filter((name) => !JARRED.includes(name))) expect(names.indexOf(jar)).toBeGreaterThan(names.indexOf(other));
    expect(names).toEqual([...bodyRowsInOrder(), 'pillar-wisp', 'blizzard-plume', 'windy-vapour', 'hurricane-bands', 'fog-veil', 'hot-shimmer', 'tornado-wisps', 'drop-spill', 'fog-layers', 'hurricane-spray']);
    expect(names).toContain('clear-night-mist');
  });
});

// THE DOOR BEHIND THE PRELOADER (the lead's word of 9:58 PM and 10:48 PM MT, Dec 6; the world's seam `warmBuffers`).
/** A renderer as the door and a draw meet it: what is made, prepared and drawn is written down, nothing is drawn. */
const doorRenderer = (of: { width: number; height: number; pixelRatio: number; ready?: () => boolean; float?: boolean }) => {
  const log: string[] = []; const made: THREE.WebGLRenderTarget[] = []; const prepared: THREE.ShaderMaterial[] = [];
  const drawn: { material: THREE.ShaderMaterial; mesh: THREE.Mesh; into: unknown; viewport: number[]; scissor: boolean; matrix: number[]; samplers: Record<string, unknown> }[] = [];
  const kept = new WeakMap<object, { currentProgram?: unknown }>();
  let target: unknown = 'pass'; let view: [number, number] = [of.width, of.height];
  const what = (material: THREE.ShaderMaterial) => (material.fragmentShader === VAPOUR_FRAG ? 'march' : 'lay');
  const fake = {
    extensions: { has: (name: string) => of.float !== false && name === 'EXT_color_buffer_float' }, autoClear: true,
    getSize: (into: THREE.Vector2) => into.set(of.width, of.height), getPixelRatio: () => of.pixelRatio,
    getRenderTarget: () => target, getActiveCubeFace: () => 0, getActiveMipmapLevel: () => 0, setRenderTarget: (to: unknown) => { target = to; },
    getCurrentViewport: (into: THREE.Vector4) => into.set(0, 0, ...view), getClearAlpha: () => 1, getClearColor: (into: THREE.Color) => into.set(0), setClearColor: () => {}, clear: () => {},
    initRenderTarget: (one: THREE.WebGLRenderTarget) => { made.push(one); log.push('target ' + one.width + 'x' + one.height); },
    properties: { get: (key: object) => { if (!kept.has(key)) kept.set(key, {}); return kept.get(key)!; } },
    compile: (scene: THREE.Scene) => {
      const material = (scene.children[0] as THREE.Mesh).material as THREE.ShaderMaterial; prepared.push(material); log.push('program ' + what(material));
      fake.properties.get(material).currentProgram = { isReady: () => (of.ready ? of.ready() : true), getUniforms: () => ({ seq: [{ id: 'uVapourNoise', type: 0x8b5f }, { id: 'uVBlue', type: 0x8b5e }, { id: 'uVSteps', type: 0x1406 }] }) };
    },
    render: (scene: THREE.Scene) => {
      const mesh = scene.children[0] as THREE.Mesh; const material = mesh.material as THREE.ShaderMaterial; const into = target as THREE.WebGLRenderTarget;
      drawn.push({ material, mesh, into: target, viewport: target === 'pass' ? [] : into.viewport.toArray(), scissor: target !== 'pass' && into.scissorTest, matrix: mesh.matrixWorld.toArray(), samplers: Object.fromEntries(Object.entries(material.uniforms).map(([name, u]) => [name, u.value])) });
      log.push('draw ' + what(material));
    },
  };
  return { renderer: fake as unknown as THREE.WebGLRenderer, fake, log, made, prepared, drawn, target: () => target, see: (w: number, h: number) => { view = [w, h]; } };
};
const doorFrame = (): Record<string, THREE.IUniform> => { const frame: Record<string, THREE.IUniform> = Object.fromEntries(declared(ENV_PANO).map((name) => [name, { value: name }])); frame.uVapourNoise = { value: 'noise' }; frame.uVBlue = { value: 'blue' }; return frame; };
const doorPass = (name: string, layout: string, tier: string, n: number, objects: WorldObject[] = [], capture = false): PartPass =>
  ({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame: { format: { layout, tier, capture }, n }, objects, camera: new THREE.PerspectiveCamera() }) as unknown as PartPass;
/** The passes' pictures as the pipeline sizes them: the pipeline's own export, `passSizePx`, asked for a capture so the ratio handed is the ratio in force. */
const pipelinePx = (name: string, layout: 'desktop' | 'ipad' | 'iphone', width: number, height: number, pr: number): [number, number] =>
  passSizePx(name === 'mirror' ? 'mirror' : 'behind', { layout, level: 'high', capture: true, width, height, pixelRatio: pr }, undefined as unknown as PipelineConfig);

describe("the vapour's body: the door behind the preloader", () => {
  it('one thing a call, in order: the mirror\'s small target, the one behind, the march\'s program begun, the march drawn into one pixel, the lay-up\'s begun, the lay-up drawn; then nothing, and the renderer as it stood', () => {
    const r = doorRenderer({ width: 1408, height: 792, pixelRatio: 2 });
    const body = createVapourBody({ renderer: r.renderer, seed: 7 }, 'clear-night-mist');
    const answers: boolean[] = []; const sizes: number[] = [];
    for (let call = 0; call < 8; call++) { answers.push(body.warm('desktop')); sizes.push(r.log.length); expect(r.target()).toBe('pass'); expect(r.fake.autoClear).toBe(true); }
    expect(r.log).toEqual(['target 704x396', 'target 1408x792', 'program march', 'draw march', 'program lay', 'draw lay']);
    expect(sizes).toEqual([1, 2, 3, 4, 5, 6, 6, 6]); // never two in a call
    expect(answers).toEqual([true, true, true, true, true, false, false, false]); // "more" while one is left
    // Each program is drawn once into ONE pixel of the body's own small target, the hull across the whole of it, and the target is left whole after.
    for (const one of r.drawn) { expect(one.into).toBe(r.made[0]); expect(one.viewport).toEqual([0, 0, 1, 1]); expect(one.scissor).toBe(true); expect(one.matrix[0]).toBeGreaterThan(0); }
    expect(r.made[0].viewport.toArray()).toEqual([0, 0, 704, 396]); expect(r.made[0].scissorTest).toBe(false);
    // The march's samplers, as the card lists them, each read a texel of its own kind (two kinds on one unit are an error to the card); nothing else is handed.
    expect(r.drawn[0].samplers.uVapourNoise).toBeInstanceOf(THREE.Data3DTexture); expect(r.drawn[0].samplers.uVBlue).toBeInstanceOf(THREE.DataTexture); expect(Object.keys(r.drawn[0].samplers).sort()).toEqual(['uVBlue', 'uVapourNoise']);
    body.dispose();
  });
  it('while the card builds a program off the main thread the door answers "more" and makes nothing, VAPOUR.body.doorWaits calls at most; then it draws it anyway', () => {
    let ready = false;
    const r = doorRenderer({ width: 1408, height: 792, pixelRatio: 2, ready: () => ready });
    const body = createVapourBody({ renderer: r.renderer, seed: 7 }, 'clear-night-mist');
    for (let call = 0; call < 3; call++) expect(body.warm('desktop')).toBe(true);
    expect(r.log.slice(2)).toEqual(['program march']);
    for (let call = 0; call < 5; call++) { expect(body.warm('desktop')).toBe(true); expect(r.log.length).toBe(3); expect(r.target()).toBe('pass'); }
    ready = true;
    expect(body.warm('desktop')).toBe(true); expect(r.log.slice(3)).toEqual(['draw march']);
    // A card that never says it is ready: the count of calls, then the draw (which waits for it, as a browser with no such way does).
    ready = false;
    expect(body.warm('desktop')).toBe(true); expect(r.log.slice(4)).toEqual(['program lay']);
    for (let call = 0; call < VAPOUR.body.doorWaits; call++) { expect(body.warm('desktop')).toBe(true); expect(r.log.length).toBe(5); }
    expect(body.warm('desktop')).toBe(false); expect(r.log.slice(5)).toEqual(['draw lay']);
    body.dispose();
  });
  it("the door of a row with a small size of its own makes that row's two targets at the row's share, so the long bank's first draw re-sizes none", () => {
    const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { sizes: Record<string, { width: number; height: number; pixelRatio: number }> };
    const small = VAPOUR.bodies['fog-bank'].small!;
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const window = config.sizes[layout];
      const r = doorRenderer({ width: window.width, height: window.height, pixelRatio: 1 });
      const body = createVapourBody({ renderer: r.renderer, seed: 7 }, 'fog-bank');
      let calls = 0; while (body.warm(layout)) calls += 1;
      expect(calls, layout).toBe(5);
      expect(r.made.map((one) => [one.width, one.height]), layout).toEqual(BODY_PASSES.map((name) => bodyHalfPx(...pipelinePx(name, layout, window.width, window.height, 1), VAPOUR.halfSize[layout] * small)));
      body.dispose();
    }
  });
  it("on three layouts and three levels the door's two sizes are the first draw's: after the door a frame makes no target, re-sizes none (`setSize` 0 times) and hands three.js the door's own programs", () => {
    const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { sizes: Record<string, { width: number; height: number; pixelRatio: number }>; tiers: { budgets: Record<string, Record<string, { pixelRatioCap: number }>> } };
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) for (const level of ['high', 'medium', 'low'] as const) for (const window of [config.sizes[layout], { ...config.sizes[layout], width: config.sizes[layout].width - 41, height: config.sizes[layout].height - 13 }]) {
      // The ratio in force as the page sets its renderer (src/capture/drawn.ts, `pixelRatio`): the device's, capped by the level.
      const pr = Math.min(window.pixelRatio, config.tiers.budgets[layout][level].pixelRatioCap);
      const r = doorRenderer({ width: window.width, height: window.height, pixelRatio: pr });
      const body = createVapourBody({ renderer: r.renderer, seed: 7 }, 'clear-night-mist');
      const resized = vi.spyOn(THREE.WebGLRenderTarget.prototype, 'setSize');
      let calls = 0; while (body.warm(layout)) calls += 1;
      expect(calls, layout + ' ' + level).toBe(5);
      const want = BODY_PASSES.map((name) => bodyHalfPx(...pipelinePx(name, layout, window.width, window.height, pr), VAPOUR.halfSize[layout]));
      expect(r.made.map((small) => [small.width, small.height]), layout + ' ' + level).toEqual(want);
      // The pipeline's own sizes for this layout at this level, live, by its rule with the device's ratio and the config's cap: what the first draw is handed.
      expect(BODY_PASSES.map((name) => bodyPassPx(name, layout, window.width, window.height, pr))).toEqual(BODY_PASSES.map((name) => passSizePx(name === 'mirror' ? 'mirror' : 'behind', { layout, level, capture: false, width: window.width, height: window.height, pixelRatio: window.pixelRatio }, config as unknown as PipelineConfig)));
      // The first frame, each pass at the pipeline's own size.
      const [mirrorSmall, behindSmall] = r.made; const doorMarch = r.prepared[0], doorLay = r.prepared[1]; const doorMesh = r.drawn[0].mesh;
      r.log.length = 0; r.drawn.length = 0;
      publishGlass(r.renderer, doorFrame());
      const of = shape(0.4, 0.1, 0.04); const given = { boxM: [of.widthM, of.heightM, 0.04] as const, masses: of.lobes };
      for (const n of [0, 1]) for (const name of BODY_PASSES) { r.see(...pipelinePx(name, layout, window.width, window.height, pr)); expect(body.draw(doorPass(name, layout, level, n), new THREE.Matrix4(), given)).toBe(name !== 'mirror' || bodyInMirror(layout, level, false)); }
      publishGlass(r.renderer, null);
      expect(resized, layout + ' ' + level).toHaveBeenCalledTimes(0);
      expect(r.log.filter((line) => !line.startsWith('draw'))).toEqual([]); // no target given its storage, no program prepared
      expect(r.made).toEqual([mirrorSmall, behindSmall]);
      for (const one of r.drawn) {
        expect(one.mesh).toBe(doorMesh); // the door's own hull: its buffers were made at the door
        if (one.material.fragmentShader !== VAPOUR_FRAG) { expect(one.material).toBe(doorLay); expect(one.into).toBe('pass'); continue; }
        // The march of a draw is the door's program to three.js: the same texts, the same defines, the same words of the material.
        expect([mirrorSmall, behindSmall]).toContain(one.into);
        for (const word of ['vertexShader', 'fragmentShader', 'side', 'blending', 'blendSrc', 'blendDst', 'blendEquation', 'premultipliedAlpha', 'transparent', 'depthTest', 'depthWrite', 'toneMapped', 'glslVersion'] as const) expect(one.material[word], word).toEqual(doorMarch[word]);
        expect(one.material.defines).toEqual(doorMarch.defines);
      }
      resized.mockRestore(); body.dispose();
    }
  });
  it('a card that keeps no float target has no small target to make: the door is the march\'s program alone, drawn into one pixel of a target of its own that it frees', () => {
    const r = doorRenderer({ width: 1408, height: 792, pixelRatio: 2, float: false });
    const freed = vi.spyOn(THREE.WebGLRenderTarget.prototype, 'dispose');
    const body = createVapourBody({ renderer: r.renderer, seed: 7 }, 'clear-night-mist');
    expect([body.warm('desktop'), body.warm('desktop'), body.warm('desktop')]).toEqual([true, false, false]);
    expect(r.log).toEqual(['program march', 'draw march']);
    expect(r.drawn[0].into).not.toBe('pass'); expect((r.drawn[0].into as THREE.WebGLRenderTarget).width).toBe(1); expect(freed).toHaveBeenCalledTimes(2); expect(r.target()).toBe('pass');
    freed.mockRestore(); body.dispose();
  });
  it("the drawer's door (the world's `warmBuffers(renderer, layout)`): its body is the one the first object is drawn with; after a change of layout the pair is sized again and no program is built twice", () => {
    let make: ((context: never) => { warmBuffers?: (renderer: THREE.WebGLRenderer, layout: 'desktop' | 'ipad' | 'iphone') => boolean | void; draw(pass: PartPass): void; dispose(): void }) | null = null;
    registerVapourParts((name, factory) => { if (name === 'clear-night-mist') make = factory as never; });
    const r = doorRenderer({ width: 1408, height: 792, pixelRatio: 2 });
    const drawer = make!({ renderer: r.renderer, config: {}, seed: 7 } as never);
    let calls = 0; while (drawer.warmBuffers!(r.renderer, 'desktop') === true) calls += 1;
    expect(calls).toBe(5); expect(r.log.filter((line) => !line.startsWith('draw')).length).toBe(4);
    const doorMesh = r.drawn[0].mesh; r.log.length = 0; r.drawn.length = 0;
    publishGlass(r.renderer, doorFrame());
    for (const name of BODY_PASSES) { r.see(...pipelinePx(name, 'desktop', 1408, 792, 2)); drawer.draw(doorPass(name, 'desktop', 'high', 0, [object([0.4, 0.1, 0.04])])); }
    publishGlass(r.renderer, null);
    expect(r.log).toEqual(['draw march', 'draw lay', 'draw march', 'draw lay']);
    for (const one of r.drawn) expect(one.mesh).toBe(doorMesh);
    // The layout changes (the world meets every part again): the pair at the new layout's sizes, the same two targets, and nothing else.
    r.log.length = 0; calls = 0; while (drawer.warmBuffers!(r.renderer, 'iphone') === true) calls += 1;
    expect(r.log).toEqual(BODY_PASSES.map((name) => 'target ' + bodyHalfPx(...pipelinePx(name, 'iphone', 1408, 792, 2), VAPOUR.halfSize.iphone).join('x')).filter((line) => line !== 'target 1408x792'));
    expect(new Set(r.made).size).toBe(2);
    drawer.dispose();
  });
});

describe("the vapour's body: a step of level builds no text again", () => {
  it("a new frame (the pipeline of another level) or a new shape makes the march's material anew, and the one before is freed only after the new one was drawn: three.js frees a program with its last material", () => {
    const r = doorRenderer({ width: 1408, height: 792, pixelRatio: 2 });
    const body = createVapourBody({ renderer: r.renderer, seed: 7 }, 'clear-night-mist');
    const of = shape(0.4, 0.1, 0.04); const given = { boxM: [of.widthM, of.heightM, 0.04] as const, masses: of.lobes };
    const march = () => r.drawn.filter((one) => one.material.fragmentShader === VAPOUR_FRAG).pop()!.material;
    const turns: [string, () => void][] = [
      ['a new frame', () => { publishGlass(r.renderer, doorFrame()); }],
      ['a new shape', () => { const other = shape(0.5, 0.1, 0.04); (given as { boxM: readonly number[]; masses: unknown }).boxM = [other.widthM, other.heightM, 0.04]; given.masses = other.lobes; }],
    ];
    publishGlass(r.renderer, doorFrame());
    r.see(...pipelinePx('behind', 'desktop', 1408, 792, 2)); expect(body.draw(doorPass('behind', 'desktop', 'high', 0), new THREE.Matrix4(), given)).toBe(true);
    for (const [what, turn] of turns) {
      const before = march(); before.addEventListener('dispose', () => r.log.push('freed'));
      r.log.length = 0; turn();
      expect(body.draw(doorPass('behind', 'desktop', 'medium', 1), new THREE.Matrix4(), given), what).toBe(true);
      expect(march(), what).not.toBe(before);
      expect(r.log, what).toEqual(['draw march', 'draw lay', 'freed']);
      // Settled after it: nothing more is freed.
      r.log.length = 0; expect(body.draw(doorPass('behind', 'desktop', 'medium', 2), new THREE.Matrix4(), given)).toBe(true); expect(r.log).toEqual(['draw march', 'draw lay']);
    }
    publishGlass(r.renderer, null); body.dispose();
  });
});

describe("the vapour's body: out of the mirror where the level wants the card's time back", () => {
  it('the row (the lead\'s ruling of 10:48 PM MT, Dec 6): in the mirror at `high` on every layout and at `medium` on Desktop and iPad, out at `low` everywhere and at `medium` on iPhone; a capture always has it', () => {
    const rows = (['desktop', 'ipad', 'iphone'] as const).map((layout) => (['high', 'medium', 'low'] as const).map((level) => bodyInMirror(layout, level, false)));
    expect(rows).toEqual([[true, true, false], [true, true, false], [true, false, false]]);
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) for (const level of ['high', 'medium', 'low'] as const) expect(bodyInMirror(layout, level, true)).toBe(true);
  });
  it('a body out of the mirror draws nothing there, makes nothing there and answers false; behind it stands as at `high`, text for text and number for number', () => {
    const of = shape(0.4, 0.1, 0.04); const given = { boxM: [of.widthM, of.heightM, 0.04] as const, masses: of.lobes };
    const seen: Record<string, { log: string[]; behind: Record<string, unknown>; text: string; info: unknown }> = {};
    for (const level of ['high', 'low'] as const) {
      const r = doorRenderer({ width: 1408, height: 792, pixelRatio: 2 });
      const body = createVapourBody({ renderer: r.renderer, seed: 7 }, 'clear-night-mist');
      publishGlass(r.renderer, doorFrame());
      // One frame, its two passes (the body counts by the frame it is handed).
      const mirror = doorPass('mirror', 'desktop', level, 0), behind = { ...doorPass('behind', 'desktop', level, 0), frame: mirror.frame } as PartPass;
      r.see(...pipelinePx('mirror', 'desktop', 1408, 792, 2)); expect(body.draw(mirror, new THREE.Matrix4(), given)).toBe(level === 'high');
      if (level === 'low') { expect(r.log).toEqual([]); expect(r.target()).toBe('pass'); }
      r.see(...pipelinePx('behind', 'desktop', 1408, 792, 2)); expect(body.draw(behind, new THREE.Matrix4(), given)).toBe(true);
      const march = r.drawn.filter((one) => one.material.fragmentShader === VAPOUR_FRAG).pop()!;
      seen[level] = { log: [...r.log], behind: Object.fromEntries(Object.entries(march.samplers).filter(([name]) => name !== 'uVSteps' && name !== 'uInvModel')), text: march.material.fragmentShader, info: body.info() };
      publishGlass(r.renderer, null); body.dispose();
    }
    expect(seen.high.log).toEqual(['draw march', 'draw lay', 'draw march', 'draw lay']); expect(seen.low.log).toEqual(['draw march', 'draw lay']);
    expect(seen.low.text).toBe(seen.high.text);
    expect(Object.keys(seen.low.behind)).toEqual(Object.keys(seen.high.behind));
    expect(seen.high.info).toMatchObject({ triangles: 48, draws: 4 }); expect(seen.low.info).toMatchObject({ triangles: 24, draws: 2 });
    // In a capture the body is in the mirror at every level's name.
    const r = doorRenderer({ width: 1408, height: 792, pixelRatio: 2 });
    const body = createVapourBody({ renderer: r.renderer, seed: 7 }, 'clear-night-mist');
    publishGlass(r.renderer, doorFrame());
    expect(body.draw(doorPass('mirror', 'iphone', 'low', 0, [], true), new THREE.Matrix4(), given)).toBe(true); expect(r.log).toEqual(['draw march']);
    publishGlass(r.renderer, null); body.dispose();
  });
});

// THE FOG'S BANK (kit/spec/MOTION.md 3.12; the lead's orders of 10:13, 10:25 and 10:40 AM MT, Dec 7): a long body of
// the same drawer, drawn flat, crossed and not run along, whose read travels through it by whole lengths a loop.
describe("the vapour's bank: it stands in its box, is crossed through its section, and its read travels and returns", () => {
  const FOG = VAPOUR.bodies['fog-bank'];
  // The box as the fog's stage hands it (src/scenes/fog/settings.ts as the stage stated it at 12:12 PM MT, Dec 7:
  // 4.800 m wide, 0.590 m high, 1.200 m deep).
  const BOX: [number, number, number] = [4.8, 0.59, 1.2];
  const bankShape = bodyShapeOf(object(BOX), FOG.masses!);
  const scene = bodyScene(bankShape, FOG);
  const tileM = VAPOUR.tileM * FOG.tile!;
  it('every mass stands whole inside the box handed, as it is drawn (the lead\'s ruling of 10:40 AM MT: no mass above the box)', () => {
    expect(FOG.masses!.length).toBe(BODY_LOBES);
    for (const [x, y, z, r] of bankShape.lobes) {
      expect(Math.abs(y) + r * FOG.flat!).toBeLessThanOrEqual(BOX[1] / 2 + 1e-12);
      expect(Math.abs(x) + r * FOG.long!).toBeLessThanOrEqual(BOX[0] / 2); expect(Math.abs(z) + r).toBeLessThanOrEqual(BOX[2] / 2);
    }
  });
  it('flat and long: the masses are round in the march\'s frame and the frame is drawn at that share of its height and that many times its length, so each stands where it was handed', () => {
    expect(scene.flat).toBe(FOG.flat); expect(bodyScene(shape(0.4, 0.1, 0.04), MIST).flat).toBe(1);
    expect(scene.long).toBe(FOG.long); expect(FOG.long).toBeGreaterThan(1); expect(bodyScene(shape(0.4, 0.1, 0.04), MIST).long).toBe(1);
    bankShape.lobes.forEach((l, i) => {
      expect(scene.lobes[i].y * scene.scale * scene.flat).toBeCloseTo(l[1], 12);
      expect(scene.lobes[i].w * scene.scale).toBeCloseTo(l[3], 12);
      expect(scene.lobes[i].x * scene.scale * scene.long + scene.at[0]).toBeCloseTo(l[0], 12);
    });
  });
  it('the march\'s length: a bank is crossed through its section; a body no longer than its section is deep marches its hull\'s diagonal, as before', () => {
    const s = scene.hull.size;
    expect(s.x * scene.long).toBeGreaterThan(3 * Math.hypot(s.y * scene.flat, s.z)); // as drawn: 6.4 sections long in the stage's true box (the first making's, not drawn long, 3.5)
    expect(bodyLen(scene, FOG.section)).toBeCloseTo(FOG.section! * Math.hypot(s.y * scene.flat, s.z) * scene.scale, 12);
    expect(bodyLen(scene, FOG.section)).toBeLessThan(0.5 * s.length() * scene.scale); expect(bodyLen(scene, FOG.section)).toBeLessThan(0.25 * Math.hypot(s.x * scene.long, s.y * scene.flat, s.z) * scene.scale); // and of its diagonal as drawn, under a quarter
    expect(FOG.section).toBeGreaterThanOrEqual(1); // never shorter than the way straight through
    expect(bodyLen(scene)).toBe(s.length() * scene.scale); expect(bodyLen(scene, 1e9)).toBe(s.length() * scene.scale);
    // No other row has a section: the mist and the tower march their hull's diagonal, as they did.
    for (const [name, row] of Object.entries(VAPOUR.bodies)) if (!row.long && !row.across) expect(row.section, name).toBeUndefined(); // a row drawn long is a bank and is crossed as the fog's is (the hot haze and the cold sea smoke, Dec 8: long by their box's form, `across`)
    const mist = bodyScene(shape(0.4, 0.1, 0.04), MIST);
    expect(bodyLen(mist, MIST.section)).toBe(mist.hull.size.length() * mist.scale);
  });
  it('the travel is whole lengths of the still read\'s tile a loop, by the wind: 1 at 3 mph and under, never none, at most 3; a row with no travel has none', () => {
    // Restated Dec 11, 2026 (order 278; old: FOG.travel a whole number, 1): the bank's reads stand square, 5 times finer along it, so a fifth of a tile closes the loop and the drawer holds the travel to whole fifths.
    // Restated again Dec 11, 2026, 10:02 PM MT (order 278; old: 5 times finer, a fifth of a tile, 0.2): the bank is drawn at 0.6 of its height (was 0.428), so its reads stand 4 to a tile and the travel is held to a quarter; its tile is 3.2 (was 4), so the speed is the same (0.25 of 3.2 is 0.2 of 4).
    // Restated Dec 12, 2026, 12:28 AM MT (order 278; old: 0.25 of the tile is 0.8, the tile 3.2 at grain 6): the bank's grain is 4.5 and its tile 2.4, so a tile is as long in metres as it was and the speed is the same: the line now holds the tile over the grain (0.25 * 2.4 / 4.5 is 0.2 * 4 / 6).
    expect(FOG.square).toBe(1); expect(Math.round(scene.long / scene.flat)).toBe(4); expect(Math.max(1, Math.round(FOG.travel! * 4)) / 4).toBe(0.25); expect(0.25 * FOG.tile! / FOG.grain!).toBeCloseTo(0.2 * 4 / 6, 12); expect(FOG.travel).toBeGreaterThan(0);
    expect([0, 1, 3, 4.4, 4.6, 6, 9, 30].map((mph) => travelOf(FOG.travel, mph))).toEqual([1, 1, 1, 1, 2, 2, 3, 3].map((n) => n * FOG.travel!));
    for (const none of [null, undefined, 'calm', Number.NaN]) expect(travelOf(FOG.travel, none)).toBe(FOG.travel);
    expect(travelOf(MIST.travel, 30)).toBe(0);
    expect(bodyTravel(1, 1, tileM)).toBeCloseTo(tileM / VAPOUR.baseScale, 15);
    expect(bodyTravel(2, 0.25, tileM)).toBeCloseTo(0.5 * tileM / VAPOUR.baseScale, 15);
    expect(bodyTravel(0, 0.7, tileM)).toBe(0);
    // Every read's tile divides the still read's: a whole length of it is a whole number of each.
    for (const scale of [VAPOUR.carryScale, VAPOUR.fineScale]) expect(scale / VAPOUR.baseScale).toBe(Math.round(scale / VAPOUR.baseScale));
  });
  it("the bank leaves with the tilt (the lead's ruling D1515, Dec 13): whole on a level view, less in a line as the camera tilts down, not drawn at the Map's own tilt; no other row leaves", () => {
    const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { camera: { map: { pitchDeg: number } } };
    expect(FOG.gone).toBe(config.camera.map.pitchDeg);
    expect(Object.entries(VAPOUR.bodies).filter(([, row]) => row.gone !== undefined).map(([name]) => name)).toEqual(['fog-bank']);
    // The share: none on a level view (Now's camera stands at 0), all at the Map's tilt and over, a line between.
    expect([0, 15, 30, 60, 75, -5].map((deg) => goneOf(FOG.gone, deg))).toEqual([0, 0.25, 0.5, 1, 1, 0]);
    expect(goneOf(undefined, 60)).toBe(0); expect(goneOf(FOG.gone, undefined)).toBe(0);
    // No step: a quarter of a degree of tilt never takes more than its own share of the bank.
    for (let deg = 0; deg < 60; deg += 0.25) expect(goneOf(FOG.gone, deg + 0.25) - goneOf(FOG.gone, deg)).toBeCloseTo(0.25 / 60, 12);
    // The body: what is left is its vapour's share; at none it draws nothing and counts nothing, and it comes back whole.
    const frame = doorFrame(); frame.uVLoop = { value: 0 };
    const drawn: THREE.ShaderMaterial[] = [];
    const renderer = { extensions: { has: () => false }, render: (sc: THREE.Scene) => { drawn.push((sc.children[0] as THREE.Mesh).material as THREE.ShaderMaterial); } } as unknown as THREE.WebGLRenderer;
    const body = createVapourBody({ renderer, seed: 7 }, 'fog-bank');
    publishGlass(renderer, frame);
    const left = (gone: number | undefined, arrival: { glass: number; vapour: number; opacity: number } | null = null) => {
      const before = drawn.length, drew = body.draw(doorPass('behind', 'desktop', 'high', 0), new THREE.Matrix4(), { boxM: BOX, masses: bankShape.lobes, gone, arrival });
      return { drew, draws: drawn.length - before, vapour: drew ? (drawn[drawn.length - 1].uniforms.uVArrival.value as THREE.Vector3).y : null };
    };
    expect(left(undefined)).toEqual({ drew: true, draws: 1, vapour: 1 }); expect(left(0)).toEqual({ drew: true, draws: 1, vapour: 1 });
    expect(left(0.5).vapour).toBe(0.5); expect(left(0.25, { glass: 1, vapour: 0.8, opacity: 0.5 }).vapour).toBeCloseTo(0.3, 12);
    expect(left(0.999).vapour).toBeCloseTo(0.001, 12); expect(body.info().draws).toBe(1);
    expect(left(1)).toEqual({ drew: false, draws: 0, vapour: null }); expect(body.info().draws).toBe(0); expect(body.info().triangles).toBe(0);
    expect(left(1.5)).toEqual({ drew: false, draws: 0, vapour: null });
    expect(left(0)).toEqual({ drew: true, draws: 1, vapour: 1 });
    publishGlass(renderer, null);
    // The drawer hands the body the tilt of the pass's own camera: at the Map's tilt the bank's drawer draws nothing.
    let make: ((context: never) => { draw(pass: PartPass): void; info(): { draws: number }; dispose(): void }) | null = null;
    registerVapourParts((name, factory) => { if (name === 'fog-bank') make = factory as never; });
    const r = doorRenderer({ width: 1408, height: 792, pixelRatio: 2 });
    const drawer = make!({ renderer: r.renderer, config: {}, seed: 7 } as never);
    publishGlass(r.renderer, doorFrame());
    const tilted = (pitchDeg: number | null) => {
      const pass = doorPass('behind', 'desktop', 'high', 0, [object(BOX)]);
      if (pitchDeg !== null) (pass.frame as unknown as { camera: { pitchDeg: number } }).camera = { pitchDeg };
      r.see(...pipelinePx('behind', 'desktop', 1408, 792, 2)); r.log.length = 0; drawer.draw(pass);
      return { draws: r.log.filter((line) => line.startsWith('draw')).length, counted: drawer.info().draws };
    };
    const level = tilted(0);
    expect(level.draws).toBeGreaterThan(0); expect(level.counted).toBeGreaterThan(0); expect(tilted(null)).toEqual(level); expect(tilted(30)).toEqual(level);
    expect(tilted(config.camera.map.pitchDeg)).toEqual({ draws: 0, counted: 0 }); expect(tilted(0)).toEqual(level);
    publishGlass(r.renderer, null); drawer.dispose();
  });
  it('the drawer: the frame moves against the body, right to left so the read travels left to right, and the masses step from place to place with it, so the outline travels and the loop closes', () => {
    const frame = doorFrame(); frame.uVLoop = { value: 0 }; frame.uLoop = { value: 0.77 }; // the vapour's own share of the loop is what the drawer reads; the world's own is not asked
    const drawn: THREE.ShaderMaterial[] = [];
    const renderer = { extensions: { has: () => false }, render: (sc: THREE.Scene) => { drawn.push((sc.children[0] as THREE.Mesh).material as THREE.ShaderMaterial); } } as unknown as THREE.WebGLRenderer;
    const body = createVapourBody({ renderer, seed: 7 }, 'fog-bank');
    const given = { boxM: BOX, masses: bankShape.lobes, travel: 2 };
    const place = new THREE.Matrix4().makeTranslation(0.3, 0.15, -0.6);
    publishGlass(renderer, frame);
    const read = (loop: number) => {
      frame.uVLoop.value = loop;
      expect(body.draw(doorPass('behind', 'desktop', 'high', 0), place, given)).toBe(true);
      const u = drawn[drawn.length - 1].uniforms;
      const toStage = (u.uInvModel.value as THREE.Matrix4).clone().invert();
      return {
        // How far the read has travelled to the right: the frame stands that far to the left.
        t: -(u.uVMassC.value as THREE.Vector3).x, tile: u.uVTile.value as number, len: u.uVLen.value as number,
        lobes: (u.uLobe.value as THREE.Vector4[]).map((l) => l.clone()),
        // Where each mass stands in the stage, and how large: the frame's own way back.
        staged: (u.uLobe.value as THREE.Vector4[]).map((l) => new THREE.Vector3(l.x, l.y, l.z).applyMatrix4(toStage).toArray()),
      };
    };
    const rest = read(0), half = read(0.5), almost = read(0.999);
    expect(rest.tile).toBeCloseTo(tileM, 15); expect(rest.len).toBeCloseTo(bodyLen(scene, FOG.section), 12);
    expect(rest.t).toBe(0); expect(half.t).toBeGreaterThan(0); expect(half.t).toBeCloseTo(tileM / VAPOUR.baseScale, 12); expect(almost.t).toBeCloseTo(2 * 0.999 * tileM / VAPOUR.baseScale, 12);
    // UNDER THE REDUCED WORD (the lead's ruling of 2:24 PM MT, Dec 7) the share handed goes at half rate (tests/cloud-loop.test.ts): over one beat the read travels half as far as at full motion, and not nowhere.
    const beat = 1 / (MOTION.loopBars * MOTION.beatsPerBar);
    expect(read(beat / 2).t).toBeCloseTo(read(beat).t / 2, 12); expect(read(beat / 2).t).toBeGreaterThan(0);
    // At rest the body stands where it was handed, each mass of the size handed.
    rest.staged.forEach((at, i) => {
      expect(at[0]).toBeCloseTo(bankShape.lobes[i][0] + 0.3, 9); expect(at[1]).toBeCloseTo(bankShape.lobes[i][1] + 0.15, 9); expect(at[2]).toBeCloseTo(bankShape.lobes[i][2] - 0.6, 9);
      expect(rest.lobes[i].w * scene.scale).toBeCloseTo(bankShape.lobes[i][3], 12);
    });
    // THE STEPPING MASSES (the lead's order of 11:51 AM MT): the outline travels. Each mass goes toward the next one's
    // place and size, whole places a loop (the nearest to the read's own travel, never none), left to right in the stage.
    const spaceM = bankShape.lobes[1][0] - bankShape.lobes[0][0];
    const places = Math.round(2 * tileM / VAPOUR.baseScale * scene.scale * scene.long / spaceM); expect(places).toBe(23); // Restated Dec 11, 2026, 10:02 PM MT (order 278; old: 29 at tile 4): the bank's tile is 3.2. Before: restated Dec 11, 2026 (order 278; old: 2, a length of the read a place of the row): the bank's tile is 4 for 0.275 (coarser, so a low level draws wisps and not speckle), so two whole tiles handed here are 29 places; the row's own travel (0.14, held to a fifth of a tile) is 3 places a loop
    for (const [now, loop] of [[half, 0.5], [almost, 0.999], [read(0.3), 0.3]] as const) {
      const f = places * loop % 1;
      now.staged.forEach((at, i) => {
        const on = i < BODY_LOBES - 1 ? f : 0; // the last, of next to no size, stands as it is
        expect(at[0] - rest.staged[i][0]).toBeCloseTo(on * spaceM, 9); expect(at[1]).toBeCloseTo(rest.staged[i][1] + on * ((rest.staged[i + 1] ?? rest.staged[i])[1] - rest.staged[i][1]), 9); expect(at[2]).toBeCloseTo(rest.staged[i][2], 9);
        expect(now.lobes[i].w).toBeCloseTo(rest.lobes[i].w + f * ((rest.lobes[i + 1] ?? rest.lobes[i]).w - rest.lobes[i].w), 12);
        expect(now.lobes[i].x - rest.lobes[i].x).toBeCloseTo(on * spaceM / scene.scale / scene.long - now.t, 12);
      });
    }
    // THE LOOP CLOSES: a step's end is the row at rest, each mass in the next one's place at its size (two of next to
    // no size stand in the last place then); the first and the last as handed are of next to no size, so none is seen
    // to be born or to die.
    const end = read(1 / places - 1e-9);
    end.staged.slice(0, -1).forEach((at, i) => { expect(at[0]).toBeCloseTo(rest.staged[i + 1][0], 6); expect(end.lobes[i].w).toBeCloseTo(rest.lobes[i + 1].w, 6); });
    expect(end.lobes[BODY_LOBES - 1].w).toBe(rest.lobes[BODY_LOBES - 1].w);
    const sizes = bankShape.lobes.map((l) => l[3]), most = Math.max(...sizes);
    expect(sizes[0]).toBeLessThan(2e-3 * most); expect(sizes[BODY_LOBES - 1]).toBeLessThan(2e-3 * most);
    sizes.slice(1, -1).forEach((r) => expect(r).toBeGreaterThan(0.5 * most));
    // Every mass, at every instant of a step, stands inside the hull the body is drawn on (the bounds of the row at rest).
    const hullHalf = scene.hull.size.x / 2;
    for (const now of [half, almost, read(0.3), end]) now.lobes.forEach((l) => { expect(Math.abs(l.x + now.t) + l.w * VAPOUR.shrink).toBeLessThanOrEqual(hullHalf + 1e-9); });
    expect(drawn[drawn.length - 1]).toBe(drawn[0]); // the travel makes nothing anew: one material, the same handed masses
    // A body whose read travels has no round of its heads' own (the sway, laid by the mass's half width, went forward and back faster than a long bank goes): the text takes the word.
    expect(drawn[0].uniforms.uVTravel.value).toBe(1); expect(VAPOUR_TEXT).toContain('* uVMassR.x * (1.0 - uVTravel) * vec3(cos(th), sin(th), 0.0)');
    // A body handed no travel stands: nothing of it moves with the loop.
    const still = createVapourBody({ renderer, seed: 7 }, 'fog-bank');
    frame.uVLoop.value = 0.5; still.draw(doorPass('behind', 'desktop', 'high', 0), place, { boxM: BOX, masses: bankShape.lobes });
    expect(Math.abs((drawn[drawn.length - 1].uniforms.uVMassC.value as THREE.Vector3).x)).toBe(0); expect(drawn[drawn.length - 1].uniforms.uVTravel.value).toBe(0);
    (drawn[drawn.length - 1].uniforms.uLobe.value as THREE.Vector4[]).forEach((l, i) => { expect(l.x).toBe(scene.lobes[i].x); expect(l.w).toBe(scene.lobes[i].w); });
    publishGlass(renderer, null); body.dispose(); still.dispose();
  });
  it('the model sees the travel the march sees: at a place of the body the density one whole length on is the density at rest, and half a length on it is another', () => {
    const lobes = scene.lobes.map((l) => l.toArray());
    const at = (travelM: number) => makeVapourModel({ seed: 20261207, lobes: lobes.map(([x, y, z, r]) => [x + travelM, y, z, r]), lobeK: scene.lobeK, widthM: scene.widthM, lowM: scene.lowM, heightM: scene.heightM, kind: 'fog-bank', tileM, travelM });
    const length = bodyTravel(1, 1, tileM);
    const rest = at(0), whole = at(length), half = at(length / 2);
    let stood = 0, moved = 0;
    for (const l of scene.lobes) for (const [dx, dy] of [[0, 0], [0.3, 0.2], [-0.4, -0.3], [0.1, -0.5]]) {
      const p = [l.x + dx * l.w, l.y + dy * l.w, l.z];
      const d0 = rest.density([p[0], p[1], p[2]], 0.25);
      if (d0 > 0) stood += 1;
      expect(whole.density([p[0] + length, p[1], p[2]], 0.25)).toBeCloseTo(d0, 6);
      if (Math.abs(half.density([p[0] + length / 2, p[1], p[2]], 0.25) - d0) > 1e-3) moved += 1;
    }
    expect(stood).toBeGreaterThanOrEqual(8); expect(moved).toBeGreaterThanOrEqual(4);
    // The model sees that a travelling body's heads have no round: the same body handed no travel reads another place of the still read at a quarter loop.
    const stands = makeVapourModel({ seed: 20261207, lobes, lobeK: scene.lobeK, widthM: scene.widthM, lowM: scene.lowM, heightM: scene.heightM, kind: 'fog-bank', tileM });
    expect(scene.lobes.some((l) => Math.abs(stands.density([l.x, l.y, l.z], 0.25) - rest.density([l.x, l.y, l.z], 0.25)) > 1e-3)).toBe(true);
    // The same body with the cloud's own tile is another read: the model reads the row's tile, it does not pass by it.
    const coarse = makeVapourModel({ seed: 20261207, lobes, lobeK: scene.lobeK, widthM: scene.widthM, lowM: scene.lowM, heightM: scene.heightM, kind: 'fog-bank' });
    expect(scene.lobes.some((l) => Math.abs(coarse.density([l.x, l.y, l.z], 0.25) - rest.density([l.x, l.y, l.z], 0.25)) > 1e-3)).toBe(true);
  });
  it('the bank\'s left chain is whole at every quarter of the loop: a travelling body\'s form stands, it does not go round and open a dip (the lead\'s ruling of 9:58 PM MT, Dec 7)', () => {
    // The dip: along the left chain, how far the thinnest place lies under the lesser of the fullest place to its left and
    // the fullest to its right, as a share of that lesser one. The masses and the read are placed as the drawer places them.
    const ls = scene.lobes.map((l) => l.clone());
    const y0 = scene.hull.middle.y - scene.hull.size.y / 2, hy = scene.hull.size.y, hz = scene.hull.size.z, NX = 41, NY = 8, NZ = 6;
    const dipAt = (loop: number): number => {
      const t = bodyTravel(FOG.travel!, loop, tileM), f = t && (Math.round(t / loop / (ls[1].x - ls[0].x)) || 1) * loop % 1;
      const lobes = ls.map((l, i) => { const v = new THREE.Vector4().lerpVectors(l, ls[i + 1] || l, f); v.x -= t; return v.toArray(); });
      const model = makeVapourModel({ seed: 20261207, lobes, lobeK: scene.lobeK, widthM: scene.widthM, lowM: scene.lowM, heightM: scene.heightM, kind: 'fog-bank', tileM, travelM: -t });
      const thick: number[] = [];
      for (let k = 0; k < NX; k += 1) {
        const x = (-1.9 + 1.9 * k / (NX - 1) - scene.at[0]) / (scene.scale * scene.long) - t;
        let sum = 0;
        for (let j = 0; j < NY; j += 1) for (let i = 0; i < NZ; i += 1) sum += model.density([x, y0 + hy * (j + 0.5) / NY, -hz / 2 + hz * (i + 0.5) / NZ], loop);
        thick.push(sum);
      }
      const even = thick.map((_, k) => (thick[Math.max(0, k - 1)] + thick[k] + thick[Math.min(NX - 1, k + 1)]) / 3), floor = 0.2 * even[NX - 1];
      let dip = 0;
      for (let k = 1; k < NX - 1; k += 1) { const peak = Math.min(Math.max(...even.slice(0, k)), Math.max(...even.slice(k + 1))); if (peak >= floor) dip = Math.max(dip, (peak - even[k]) / peak); }
      return dip;
    };
    const dips = [0, 0.25, 0.5, 0.75].map(dipAt);
    // Restated Dec 11 (the lead's order of 1:13 PM MT: a line that pins an old number is restated): the dips were held
    // under 0.3; with the thinner haze of the body's head they are 0.37 0.36 0.43 0.17, so the line holds them under 0.45.
    // Restated Dec 11, 2026 (order 278; old: every dip under 0.45): the bank's row is `even`, so the march draws none of this
    // form on it (its outline is its masses'); the model's dips at the row's new tile (4) and travel are 0.59 0.73 0.35 0.45 and are held under 0.75.
    // Restated Dec 11, 2026, 10:02 PM MT (order 278; old: under 0.75): the row's places stand up and down and large and small by turns (BANK_FOG), and
    // the model's dips are 0.04 0.11 0.86 0.75; held under 0.9. SEEN on Desktop Now at half the loop (frame 240): the drawn bank is whole.
    expect(FOG.even).toBeGreaterThan(0);
    expect(dips.map((d) => +d.toFixed(2)).join(' ')).toBe(dips.map((d) => +Math.min(d, 0.9).toFixed(2)).join(' '));
    // The march holds the same word as the model: the form's ring is read at the half loop where the body's read travels.
    expect(VAPOUR_TEXT).toContain('* mix(uVLoop * 1.0, 0.5, uVTravel)) / ');
  });
});

// THE HAZE OFF THE HOT SEA AND THE SMOKE OFF THE COLD ONE (MOTION 3.17, 3.18; the lead's order of Dec 8, 2026: one head): two rows of
// the same drawer and the same text, made as the fog's bank is: heaps on the floor of the box handed, joined, crossed, travelling.
describe("the vapour's haze off the hot sea and smoke off the cold one: rows of heaps on the floor of the box handed", () => {
  // The boxes as the stage hands them on Desktop Now (src/scenes/hot/settings.ts HAZE through inAir: 4 sculpture widths wide, a tenth of the
  // sculpture's top high, 1 width deep; src/scenes/cold/settings.ts SEA_SMOKE through farAway: 100 degrees wide and 2 degrees high at 60 m,
  // 0.02 of that deep), then the boxes the lead ruled on Dec 8, 2026, 5:22 AM MT (hot 100 degrees by 2.48 at 20 m, cold 100 by 3.8 at 60 m),
  // then a box of ANOTHER FORM altogether (15 and 12 times as wide as high, against 26 to 68): a row follows any box, because its fineness
  // and its length are reckoned from the box's own form (`high`, `across`; the lead's order of 5:27 AM), and no number here is a box's own.
  const BOXES: Record<string, [number, number, number][]> = { 'hot-haze': [[1.54, 0.06, 0.385], [47.67, 0.866, 1.2], [3, 0.2, 1]], 'cold-sea-smoke': [[143.01, 2.095, 1.2], [143.01, 3.985, 3.6], [60, 5, 4]] };
  const names = Object.keys(BOXES);
  it('each is a row with a kind of its own and is registered as a part by its own name', () => {
    const made: string[] = [];
    registerVapourParts((name) => { made.push(name); });
    for (const name of names) { expect(VAPOUR.bodies[name]?.masses, name).toBeDefined(); expect(VAPOUR.kinds[name], name).toBeDefined(); expect(made, name).toContain(name); }
  });
  it('every heap stands on the floor of the box handed and whole inside it across and in height, as it is drawn; the row begins and ends with a heap of next to no size and its places are evenly apart, so its masses step', () => {
    for (const name of names) for (const box of BOXES[name]) {
      const row = VAPOUR.bodies[name], made = bodyShapeOf(object(box), row.masses!), lobes = made.lobes, drawn = bodyScene(made, row);
      expect(lobes.length, name).toBe(BODY_LOBES);
      lobes.forEach(([x, y, , r], i) => {
        if (i % (BODY_LOBES - 1)) expect(y - r * (row.flat ?? 1), name).toBeCloseTo(-box[1] / 2, 9); // the six that are the body; the two of no size stand at the box's middle height, as the bank's
        expect(y + r * (row.flat ?? 1), name).toBeLessThanOrEqual(box[1] / 2 + 1e-9);
        expect(Math.abs(x) + r * drawn.long, name).toBeLessThanOrEqual(box[0] / 2);
        if (i > 0) expect(x - lobes[i - 1][0], name).toBeCloseTo(lobes[1][0] - lobes[0][0], 9);
      });
      const radii = lobes.map((l) => l[3]), full = radii.slice(1, -1);
      expect(radii[0], name).toBeLessThan(0.01 * Math.max(...full)); expect(radii[BODY_LOBES - 1], name).toBeLessThan(0.01 * Math.max(...full));
      // The row's top is uneven: the heaps are not of one height, and the least is no stub.
      expect(Math.min(...full), name).toBeLessThan(0.85 * Math.max(...full)); expect(Math.min(...full), name).toBeGreaterThan(0.5 * Math.max(...full));
      // As drawn, each heap reaches past the middle of the next: the row is one body, not a row of lenses apart.
      for (let i = 1; i < BODY_LOBES - 2; i += 1) expect((radii[i] + radii[i + 1]) * drawn.long, name).toBeGreaterThan(lobes[i + 1][0] - lobes[i][0]);
    }
  });
  it('a row follows any box: its read is as fine against the body\'s height and its heaps reach the same share of the width in a box of every form, and on the boxes first handed it is the row fitted by hand (3752aad1) within a hundredth', () => {
    const FITTED: Record<string, [number, number]> = { 'hot-haze': [12, 5.39], 'cold-sea-smoke': [25, 16.38] }; // `grain` and `long` as fitted by eye to the first boxes; restated Dec 11, 2026 (order 278; old: hot [12, 7], then [12, 8]): Hot's heaps reach 0.21 of the width each way (was 0.27, then 0.31), so its steam stands in patches with thin air between; and again (old: cold [40, 16]): Cold's box is 0.22 m of the march high (was 0.35) and its heaps reach 0.3 of the width (was 0.235), so its top is soft and its tufts join; and again (old: cold [25, 20.4]): Cold's heaps reach 0.24 of the width (was 0.3), so its tufts stand with thin air between
    for (const name of names) {
      const row = VAPOUR.bodies[name], scenes = BOXES[name].map((box) => bodyScene(bodyShapeOf(object(box), row.masses!), row));
      expect(row.high, name).toBeGreaterThan(0); expect(row.across, name).toBeGreaterThan(0); expect(row.grain, name).toBeUndefined(); expect(row.long, name).toBeUndefined();
      scenes.forEach((scene, i) => {
        const [w, h] = BOXES[name][i];
        expect(h / scene.scale, name).toBeCloseTo(row.high!, 12); // the box's height is `high` metres of the march, whatever its width
        expect(scene.long * h / w, name).toBeCloseTo(row.across!, 12); // a heap as high as the box reaches `across` of its width each way
        expect(scene.widthM, name).toBeCloseTo(scenes[0].widthM, 9); expect(scene.heightM, name).toBeCloseTo(scenes[0].heightM, 9); // so the march sees one body, the same across and in height, in a box of every form
        expect(scene.long, name).toBeGreaterThan(1);
      });
      const [w, h] = BOXES[name][0], [grain, long] = FITTED[name], old = bodyScene(bodyShapeOf(object(BOXES[name][0]), row.masses!), { ...row, high: undefined, across: undefined, grain, long });
      expect(Math.abs(scenes[0].scale / old.scale - 1), name).toBeLessThan(0.01); expect(Math.abs(scenes[0].long / old.long - 1), name).toBeLessThan(0.01);
      expect(old.scale, name).toBeCloseTo(w / 0.6 / grain, 12); expect(h, name).toBeGreaterThan(0);
      // The two forms the lead has ruled and a third: the read's tile is the same share of the row's spacing in each (a length of the read, a place of the row).
      const tiles = scenes.map((scene, i) => VAPOUR.tileM * row.tile! * scene.scale * scene.long / BOXES[name][i][0]);
      for (const t of tiles) expect(t / tiles[0], name).toBeCloseTo(1, 9);
    }
  });
  it('each is crossed through its section, travels by whole lengths a loop and marches small on a live page; neither is a lamp and neither has a dark foot', () => {
    for (const name of names) {
      const row = VAPOUR.bodies[name], scene = bodyScene(bodyShapeOf(object(BOXES[name][0]), row.masses!), row);
      expect(bodyLen(scene, row.section), name).toBeLessThan(bodyLen(scene));
      // Restated Dec 11, 2026 (order 278; old: row.travel a whole number): the rows' reads stand square, so the drawer holds the travel to whole shares of a tile, one for each time the reads are finer along the row.
      const wide = Math.max(1, Math.round(scene.long / scene.flat)); expect(row.square, name).toBe(1); expect(wide, name).toBeGreaterThan(1);
      expect(Number.isInteger(Math.max(1, Math.round(row.travel! * wide))), name).toBe(true); expect(travelOf(row.travel, undefined), name).toBe(row.travel); expect(row.travel, name).toBeGreaterThan(0);
      // Restated Dec 11, 2026 (order 278; old: row.small under 1): at 0.6 of the half size the rows' threads were finer than a pixel of the small target at a low level and drew as speckle; they march at the cloud's own half size on a live page.
      expect(row.small, name).toBe(1); expect(bodyHalfShare('ipad', false, true, row.small), name).toBeLessThan(1); expect(row.free, name).toBe(1);
      expect(kindSet(name).near, name).toBe(0); expect(kindSet(name).darkBase, name).toBe(0);
    }
  });
  it('the model sees each row: inside a heap there is vapour, one whole length of travel on it is the same, and a ray through a heap\'s upper part is covered no more than by the fog\'s bank in its place and less in three heaps or more, by the kind\'s own density', () => {
    const L = { sun: [1, 1, 1], sunDir: [0.57, 0.6, 0.56], zenith: [0.3, 0.3, 0.3], horizon: [0.3, 0.3, 0.3], seaUp: [0.1, 0.1, 0.1] } as Parameters<ReturnType<typeof makeVapourModel>['march']>[5];
    for (const name of names) {
      const row = VAPOUR.bodies[name], scene = bodyScene(bodyShapeOf(object(BOXES[name][0]), row.masses!), row), tileM = VAPOUR.tileM * row.tile!;
      const lobes = scene.lobes.map((l) => l.toArray());
      const at = (kind: string, travelM = 0) => makeVapourModel({ seed: 20261208, lobes: lobes.map(([x, y, z, r]) => [x + travelM, y, z, r]), lobeK: scene.lobeK, widthM: scene.widthM, lowM: scene.lowM, heightM: scene.heightM, kind, tileM, travelM });
      const own = at(name), bank = at('fog-bank'), length = bodyTravel(1, 1, tileM), whole = at(name, length);
      let stood = 0, thinner = 0;
      for (const l of scene.lobes.slice(1, -1)) {
        for (const [dx, dy] of [[0, 0], [0.3, 0.2], [-0.4, -0.3]]) {
          const p: [number, number, number] = [l.x + dx * l.w, l.y + dy * l.w, l.z], d = own.density(p, 0.25);
          if (d > 0) stood += 1;
          expect(whole.density([p[0] + length, p[1], p[2]], 0.25), name).toBeCloseTo(d, 6);
        }
      }
      // The marches after the readings: a march sets the face's depth by its steps (./model.ts, the rings' mend), and a reading after it is that march's.
      // Each ray crosses its heap's upper part (0.8 of its radius up), where neither kind is full: through a heap's middle both cover wholly and say nothing.
      for (const l of scene.lobes.slice(1, -1)) {
        const from: [number, number, number] = [l.x, l.y + 0.8 * l.w, l.z + l.w];
        const mine = own.march(from, [0, 0, -1], 24, 0.5, 0.25, L)[3], banks = bank.march(from, [0, 0, -1], 24, 0.5, 0.25, L)[3];
        expect(mine, name).toBeLessThanOrEqual(banks);
        if (mine > 0 && mine < 0.85 * banks) thinner += 1;
      }
      expect(stood, name).toBeGreaterThanOrEqual(6); expect(thinner, name).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("a free body's kept share (lab, the lead's D1664 item 1, Dec 14, 2026; D1525: never two bodies whole at once)", () => {
  const arrival = { glass: 0.4, vapour: 0.8, opacity: 0.5 };
  it('with no word, or 0, the body is handed what it was handed before: none with no arrival, the arrival\'s own three with one', () => {
    for (const values of [{}, { kept: 0 }, { kept: -1 }, { kept: 'yes' }, { kept: null }, { kept: Number.NaN }] as WorldObject['values'][]) {
      expect(keptShareOf({ values })).toBe(0);
      expect(bodyArrivalOf({ values })).toBeNull();
      expect(bodyArrivalOf({ values, arrival })).toEqual(arrival);
    }
  });
  it('the body is drawn at 1 less the kept share, on its vapour alone: whole kept, none of it; the two shares never sum past 1', () => {
    expect(bodyArrivalOf({ values: { kept: 0.25 } })).toEqual({ glass: 1, vapour: 0.75, opacity: 1 });
    expect(bodyArrivalOf({ values: { kept: 0.25 }, arrival })).toEqual({ glass: 0.4, vapour: 0.8 * 0.75, opacity: 0.5 });
    expect(bodyArrivalOf({ values: { kept: 1 } })!.vapour).toBe(0);
    expect(keptShareOf({ values: { kept: 7 } })).toBe(1);
    for (let kept = 0; kept <= 1; kept += 0.125) expect(bodyArrivalOf({ values: { kept } })?.vapour ?? 1).toBeCloseTo(1 - kept, 12);
  });
  it("a body that forms in a kept body's place starts at that body's tone and reaches its own as the kept share falls to none (the lead's D1697 item 2); with no share it has no tone, and the text's tone is 1", () => {
    const slate = VAPOUR.bodies['jar-puff']!.keptTone!;
    for (const values of [{}, { kept: 0 }, { kept: -1 }, { kept: 'x' }] as Record<string, number | string>[]) expect(bodyToneOf({ values }, slate)).toBeNull();
    // A row with no kept tone has none whatever is kept (the thunderstorm's jar; D1757: the tone is the Fog jar's own).
    expect(VAPOUR.bodies['jar-thunder']!.keptTone).toBeUndefined();
    expect(bodyToneOf({ values: { kept: 1 } }, undefined)).toBeNull();
    // Held whole at the kept tone while the kept body is whole; let go slowly at first, wholly by the last kept frame, and never back.
    expect(bodyToneOf({ values: { kept: 1 } }, slate)).toEqual([...slate, 1]);
    let before = 1;
    for (let i = 29; i >= 1; i--) { const tone = bodyToneOf({ values: { kept: i / 30 } }, slate)!; expect(tone.slice(0, 3)).toEqual([...slate]); expect(tone[3]).toBeLessThan(before); expect(before - tone[3]).toBeLessThan(VAPOUR.kept.lift / 30 + 1e-9); before = tone[3]; }
    expect(1 - bodyToneOf({ values: { kept: 29 / 30 } }, slate)![3]).toBeLessThan(1 / 30);
    const own = vapourUniforms({ seed: 7, widthM: 0.6, lowM: -0.1, heightM: 0.2, kind: 'jar-puff' }, { noise: { value: null }, blue: { value: null } });
    expect((own.uVTone!.value as THREE.Vector4).toArray()).toEqual([1, 1, 1, 0]);
    updateVapourUniforms(own, { kind: 'jar-puff', tone: [0.2, 0.3, 0.4, 0.5] }); expect((own.uVTone!.value as THREE.Vector4).toArray()).toEqual([0.2, 0.3, 0.4, 0.5]);
    updateVapourUniforms(own, { kind: 'jar-puff' }); expect((own.uVTone!.value as THREE.Vector4).toArray()).toEqual([1, 1, 1, 0]);
    // Held at none the text's answer is its own: a straight mix by the held share, the answer held under 1 over that share of its cover.
    expect(VAPOUR_FRAG).toContain('vec4(col * mix(vec3(1.0), uVTone.rgb, uVTone.a), cover)');
  });
  it("where the stage hands a rise the body is formed by the rise, whatever is kept, and marched whole, so the kept body's fall and the body's forming overlap (the lead's D1757 and D1834, Dec 14, 2026)", () => {
    for (const values of [{}, { rise: 'x' }, { rise: null }, { rise: Number.NaN }] as WorldObject['values'][]) expect(riseOf({ values })).toBeNull();
    expect(riseOf({ values: { rise: 0 } })).toBe(0); expect(riseOf({ values: { rise: -2 } })).toBe(0); expect(riseOf({ values: { rise: 3 } })).toBe(1);
    // With the kept body whole the body still forms, by the rise alone; with no rise it goes by the kept share as before.
    // Restated Dec 14, 2026, 2:50 PM MT (lab, D1834): the body was thinned by the rise (its vapour's share); thinned over pale air it was a flat shape, so
    // it is marched whole and formed by its size and its answer's share (bodyFormedOf). The number that goes by the rise is the same one.
    for (let rise = 0; rise <= 1; rise += 0.125) for (const kept of [0, 0.5, 1]) { expect(bodyArrivalOf({ values: { rise, kept } })!.vapour).toBe(1); expect(bodyFormedOf({ values: { rise, kept } })).toBeCloseTo(Math.min(1, rise / VAPOUR.kept.full) ** VAPOUR.kept.rise, 12); }
    expect(bodyArrivalOf({ values: { rise: 0.5, kept: 1 }, arrival })).toEqual({ glass: 0.4, vapour: 0.8, opacity: 0.5 });
    expect(bodyArrivalOf({ values: { rise: 0 } })).toEqual({ glass: 1, vapour: 1, opacity: 1 });
    expect(bodyFormedOf({ values: { rise: 0 } })).toBe(0); expect(bodyFormedOf({ values: {} })).toBe(1); expect(bodyFormedOf({ values: { kept: 1 } })).toBe(1);
    expect(bodyArrivalOf({ values: { kept: 1 } })!.vapour).toBe(0);
  });
});

describe("the vapour in a glass that is handed on (lab, the lead's D1767 item 3, Dec 14, 2026)", () => {
  const arrival = { glass: 0.4, vapour: 0.8, opacity: 0.5 };
  it('with no word, or 0, the glass\'s vapour is handed what it was handed before: none with no arrival, the arrival\'s own three with one', () => {
    for (const values of [{}, { handed: 0 }, { handed: -1 }, { handed: 'yes' }, { handed: null }, { handed: Number.NaN }] as Record<string, unknown>[]) {
      expect(handedOf({ values })).toBe(0);
      expect(glassVapourArrival(null, { values })).toBeNull();
      expect(glassVapourArrival(arrival, { values })).toEqual(arrival);
    }
    expect(handedOf(undefined)).toBe(0); expect(glassVapourArrival(arrival, undefined)).toEqual(arrival); expect(glassVapourArrival(undefined, null)).toBeNull();
  });
  it('handed on, the vapour is drawn at 1 less the share and is gone at the frame the name changes; the glass and the opacity are left as they came', () => {
    expect(glassVapourArrival(null, { values: { handed: 0.25 } })).toEqual({ glass: 1, vapour: 0.75, opacity: 1 });
    expect(glassVapourArrival(arrival, { values: { handed: 0.25 } })).toEqual({ glass: 0.4, vapour: 0.8 * 0.75, opacity: 0.5 });
    expect(glassVapourArrival(arrival, { values: { handed: 1 } })!.vapour).toBe(0);
    expect(handedOf({ values: { handed: 7 } })).toBe(1);
    for (let handed = 0.125; handed <= 1; handed += 0.125) expect(glassVapourArrival(null, { values: { handed } })!.vapour).toBeCloseTo(1 - handed, 12);
  });
  it("Fog's bank, layers and veil leave by the most any object of the frame is handed on by: none where none carries the word", () => {
    expect(handedOn([])).toBe(0);
    expect(handedOn(undefined)).toBe(0);
    expect(handedOn([{ values: {} }, { values: { handed: 'x' } }])).toBe(0);
    expect(handedOn([{ values: {} }, { values: { handed: 0.25 } }, { values: { handed: 0.75 } }])).toBe(0.75);
    expect(handedOn([{ values: { handed: 4 } }])).toBe(1);
    // Fog's bank is the one row of bodies that leaves; the jars' bodies never do.
    expect(VAPOUR.bodies['fog-bank']!.gone).toBeGreaterThan(0); expect(VAPOUR.bodies['jar-puff']!.gone).toBeUndefined();
  });
  it("Fog's bank and layers leave with the sculpture where a jar stands in the frame: none of it on Now, what the glass has lost on the way, all of it on Places", () => {
    const jar = { id: 'places.dome.0', part: VAPOUR.jarred.jar }, bank = { id: 'world.fog', part: 'fog-bank' };
    const seat = (glass: number, opacity = 1) => ({ id: VAPOUR.jarred.seat, part: 'glass', arrival: { glass, opacity } });
    expect(jarredOn(undefined)).toBe(0);
    expect(jarredOn([bank, { id: VAPOUR.jarred.seat, part: 'glass' }])).toBe(0);
    // No jar: a sculpture that forms or goes kind to kind on Now takes no bank with it.
    expect(jarredOn([bank, seat(0)])).toBe(0);
    expect(jarredOn([bank, jar, { id: VAPOUR.jarred.seat, part: 'glass', arrival: null }])).toBe(0);
    expect(jarredOn([bank, jar, seat(0.6875)])).toBeCloseTo(0.3125, 12);
    expect(jarredOn([bank, jar, seat(1, 0.25)])).toBeCloseTo(0.75, 12);
    expect(jarredOn([bank, jar, seat(0)])).toBe(1);
    expect(jarredOn([bank, jar])).toBe(1);
    // No step: a glass that goes by a share a frame takes the bank by that share a frame.
    for (let glass = 1, last = 0; glass >= 0; glass -= 1 / 64) { const now = jarredOn([jar, seat(glass)]); expect(now - last).toBeLessThanOrEqual(1 / 64 + 1e-12); last = now; }
    // The layers and the veil leave by the same share as the bank: neither stands alone where the bank is gone (the veil did, a pale level band in an iPhone's jar).
    const sheet = readFileSync(new URL('../src/world/vapour/sheet.ts', import.meta.url), 'utf8');
    expect(sheet.split('(1 - jarredOn(pass.frame.objects))').length - 1).toBe(2);
    expect(sheet).toMatch(/const arrival = V\.cover [^\n]*\(1 - jarredOn\(pass\.frame\.objects\)\)/);
  });
  it("a body that rises lets the kept tone go along its rise, by the lesser of what is kept and what has yet to rise, and its light comes up by the rise", () => {
    const slate = [0.06, 0.062, 0.068] as const;
    // A rise handed: the tone goes by the rise alone, whatever is kept (the lead's D1834, Dec 14, 2026: the kept body's cover may end
    // long before the rise). No rise handed: the kept share alone, as it stood.
    expect(bodyToneOf({ values: { rise: 0.5 } }, slate)).toEqual(bodyToneOf({ values: { rise: 0.5, kept: 1 } }, slate));
    expect(bodyToneOf({ values: { rise: 0.5, kept: 0 } }, slate)![3]).toBeCloseTo(1 - 0.5 ** VAPOUR.kept.pale, 12);
    expect(bodyToneOf({ values: { kept: 0.5 } }, slate)![3]).toBeCloseTo(1 - 0.5 ** VAPOUR.kept.lift, 12);
    // Whole at the kept tone where the rise begins, none of it where the rise ends, and no step between: a frame of 38 takes under 1/38 * pale.
    expect(bodyToneOf({ values: { kept: 1, rise: 0 } }, slate)).toEqual([...slate, 1]);
    expect(bodyToneOf({ values: { kept: 1, rise: 1 } }, slate)![3]).toBe(0);
    let before = 1;
    for (let i = 1; i <= 38; i++) { const held = bodyToneOf({ values: { kept: 1, rise: i / 38 } }, slate)![3]; expect(held).toBeLessThan(before); expect(before - held).toBeLessThanOrEqual(Math.max(VAPOUR.kept.pale, 1) / 38 + 1e-9); before = held; }
    // By the rise alone: the same at any kept share, none kept among them.
    for (let rise = 0; rise <= 1; rise += 0.125) for (const kept of [0, 0.25, 0.5, 1]) expect(bodyToneOf({ values: { kept, rise } }, slate)![3]).toBeCloseTo(1 - rise ** VAPOUR.kept.pale, 12);
    // The body has its whole share by `full` of the rise and keeps it (the lead's order of 12:36 PM MT, Dec 14, 2026, item 1: the heap stands
    // round the kept body's lumps within 7 frames); none at the rise's start, and it never falls as the rise goes on.
    expect(VAPOUR.kept.full).toBeGreaterThan(0); expect(VAPOUR.kept.full).toBeLessThan(1); expect(VAPOUR.kept.rise).toBeGreaterThan(0);
    let share = 0;
    for (let i = 0; i <= 80; i++) { const now = bodyFormedOf({ values: { rise: i / 80, kept: 1 } }); expect(now).toBeGreaterThanOrEqual(share); if (i / 80 >= VAPOUR.kept.full) expect(now).toBe(1); else expect(now).toBeLessThan(1); share = now; }
  });
  it("the body that forms comes in whole and swells: smaller about its masses' middle, its answer's share read by a free body alone (the lead's D1834, Dec 14, 2026)", () => {
    expect(VAPOUR.kept.small).toBeGreaterThan(0); expect(VAPOUR.kept.small).toBeLessThan(1);
    expect(VAPOUR.kept.cover).toBeGreaterThan(0); expect(VAPOUR.kept.cover).toBeLessThanOrEqual(1);
    // The share is read once, inside the free body's own block: the glass's vapour does not read it (its object's opacity is the pipeline's).
    expect(VAPOUR_FRAG.split('clamp(uVArrival.z').length - 1).toBe(1);
    const at = VAPOUR_FRAG.indexOf('gl_FragColor *= clamp(uVArrival.z, 0.0, 1.0);'), open = VAPOUR_FRAG.lastIndexOf('#ifdef VAPOUR_FREE', at);
    expect(at).toBeGreaterThan(0); expect(open).toBeGreaterThan(0); expect(VAPOUR_FRAG.slice(open, at)).not.toContain('#endif');
  });
  it("the kept Fog body takes more of its own light by night as its glass goes, by the sun's height, and none by day or in its glass (lab, the lead's order of 12:36 PM item 2, Dec 14, 2026)", () => {
    expect(VAPOUR.kept.night).toBeGreaterThan(0);
    expect(VAPOUR.kept.nightDeg[0]).toBeLessThan(VAPOUR.kept.nightDeg[1]);
    expect(VAPOUR.kept.nightDeg[1]).toBeLessThanOrEqual(0); // none of it with the sun over the horizon: the day to the bit
    const hand = readFileSync(new URL('../src/world/vapour/index.ts', import.meta.url), 'utf8');
    expect(hand).toContain('VAPOUR.kept.night * (1 - clamp01(a.glass)) ** VAPOUR.kept.looseBy : 0');
    expect(hand).toContain('uVNight: { value: 0 }');
    const text = readFileSync(new URL('../src/world/glass/vapour.ts', import.meta.url), 'utf8');
    expect(text).toContain('kind.w *= 1.0 + uVNight * (1.0 - smoothstep(');
    expect(text).toContain('Lt.sunDir.y)');
    // No line of it in WORLD's pipeline: the sun's height is read from the light the frame already hands.
    expect(readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8')).not.toContain('uVNight');
  });

  it("the Fog jar's puff takes no long shade, and the kept Fog body loses its folds' shade and creases as its glass goes; neither a line in the pipeline (lab, the lead's word of 6:46 PM, Dec 14, 2026)", () => {
    expect(VAPOUR.bodies['jar-puff']!.noFar).toBe(1);
    for (const [name, row] of Object.entries(VAPOUR.bodies)) if (name !== 'jar-puff') expect(row.noFar, name).toBeUndefined();
    expect(VAPOUR.kept.smooth).toBeGreaterThan(0); expect(VAPOUR.kept.smooth).toBeLessThanOrEqual(1);
    const text = readFileSync(new URL('../src/world/glass/vapour.ts', import.meta.url), 'utf8');
    expect(text).toContain('far *= 1.0 - uVNoFar;');
    expect(text).toContain('fold *= 1.0 - uVSmooth; crease *= 1.0 - uVSmooth;');
    const hand = readFileSync(new URL('../src/world/vapour/index.ts', import.meta.url), 'utf8');
    expect(hand).toContain('uVNoFar: { value: 0 }'); expect(hand).toContain('uVSmooth: { value: 0 }');
    expect(hand).toContain('VAPOUR.kept.smooth * (1 - clamp01(a.glass)) ** VAPOUR.kept.looseBy : 0');
    expect(readFileSync(new URL('../src/world/vapour/body.ts', import.meta.url), 'utf8')).toContain('made.own.uVNoFar.value = row.noFar ?? 0;');
    const pipe = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
    expect(pipe).not.toContain('uVNoFar'); expect(pipe).not.toContain('uVSmooth');
  });
  it("the Fog jar's puff has a cool white light of its own with the sun low, and no other body has one (lab, the lead's D1896, Dec 14, 2026)", () => {
    const row = VAPOUR.bodies['jar-puff']!;
    expect(row.white![0]).toBeGreaterThan(1); expect(row.white![1]).toBeGreaterThan(0); expect(row.white![1]).toBeLessThan(0.5); // lighter, and a share of the zenith's tint: at 0.5 the box read 116, 132, 168
    expect(row.whiteDeg![0]).toBeLessThan(row.whiteDeg![1]); expect(row.whiteDeg![1]).toBeLessThan(45); // none at a high sun: 1 PM stands to the px
    for (const [name, other] of Object.entries(VAPOUR.bodies)) if (name !== 'jar-puff') expect(other.white, name).toBeUndefined();
    const text = readFileSync(new URL('../src/world/glass/vapour.ts', import.meta.url), 'utf8');
    expect(text).toContain('L = mix(L, dot(L, wk) * uVWhite.x * mix(vec3(1.0), wz, uVWhite.y), uVWhite.a * (1.0 - smoothstep(uVWhiteAt.x, uVWhiteAt.y, Lt.sunDir.y)));');
    expect(text).toContain('vec3 wz = Lt.zenith / max(dot(Lt.zenith, wk), 1e-5);'); // the frame's zenith, read and not written
    expect(readFileSync(new URL('../src/world/vapour/index.ts', import.meta.url), 'utf8')).toContain('uVWhite: { value: new THREE.Vector4(1, 1, 1, 0) }'); // the glass's own cloud: share 0
    expect(readFileSync(new URL('../src/world/vapour/body.ts', import.meta.url), 'utf8')).toContain('else (made.own.uVWhite.value as THREE.Vector4).w = 0;');
    expect(readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8')).not.toContain('uVWhite');
  });
  it("the kept Fog body out of its glass stands low and takes the white light of the row it goes over to, so no knob stands over the puff and the swap is one tint (lab, Dec 14, 2026, after the lead's D1896)", () => {
    expect(VAPOUR.kept.squat).toBeGreaterThan(0.4); expect(VAPOUR.kept.squat).toBeLessThanOrEqual(1); // at 0.4 a hump stood over the puff on an iPhone at frame 202
    expect(VAPOUR.kept.soft).toBeGreaterThan(5); expect(VAPOUR.kept.soft).toBeLessThan(14); // at 5 the knob stood to frame 206
    expect(VAPOUR.kept.white[0]).toBeGreaterThanOrEqual(1); expect(VAPOUR.kept.white[0]).toBeLessThanOrEqual(VAPOUR.bodies['jar-puff'].white![0]); expect(VAPOUR.kept.white[1]).toBe(1);
    const text = readFileSync(new URL('../src/world/glass/vapour.ts', import.meta.url), 'utf8');
    expect(text).toContain('vec3 m = u * uVMassR; m.y *= 1.0 + ${f(V.kept.squat)} * uVSmooth;'); // in its glass uVSmooth is 0: times one
    const index = readFileSync(new URL('../src/world/vapour/index.ts', import.meta.url), 'utf8');
    expect(index).toContain('w.set(VAPOUR.kept.white[0], to.white[1], 0, VAPOUR.kept.white[1] * (1 - clamp01(a.glass)) ** VAPOUR.kept.looseBy);');
    expect(index).toContain('} else w.w = 0; }'); // every other kind, a body in its glass and a move between two kinds: none
  });
  it("the kept Fog body out of its glass stands as one round mound: by the same share its curls, heads, haze, carried edge and slope shade go and its bodies join wider; in its glass every line multiplies by one (lab, the lead's word of 6:46 PM, Dec 14, 2026: a ragged tuft)", () => {
    expect(VAPOUR.kept.join).toBeGreaterThan(0); expect(VAPOUR.kept.join).toBeLessThan(3); // at 3 a ball on a foot (the sitting)
    expect(VAPOUR.kept.noSix).toBeGreaterThan(0.3); expect(VAPOUR.kept.noSix).toBeLessThan(1); // at 0.3 the spots stand; at 1 no shade at all
    expect(VAPOUR.kept.small).toBeGreaterThan(0.4); expect(VAPOUR.kept.small).toBeLessThan(0.8); // the puff starts about as wide as the mound
    const text = readFileSync(new URL('../src/world/glass/vapour.ts', import.meta.url), 'utf8');
    for (const line of ['th *= 1.0 - uVSmooth;', '* (1.0 + ${f(V.kept.join)} * uVSmooth);', 'float dd = d + (1.0 - uVSmooth) * (', 'u.x) * (1.0 - uVSmooth);', '${f(V.bodyCarry)} * (1.0 - uVSmooth))', 'slope = vSlope * (1.0 - uVSmooth);', 'tau6 *= 1.0 - ${f(V.kept.noSix)} * uVSmooth;']) expect(text, line).toContain(line);
    // One share, the kept Fog body's alone: the hand that sets it is the one line above (0 in its glass, for every other kind and body).
    expect(readFileSync(new URL('../src/world/vapour/index.ts', import.meta.url), 'utf8').split('u.uVSmooth.value =').length).toBe(2);
  });

  it("the Fog jar's puff takes more of its own light by night, by the glass's night share, and none by day (lab, the lead's order of 12:36 PM item 2, Dec 14, 2026)", () => {
    expect(VAPOUR.bodies['jar-puff']!.nightLit).toBeGreaterThan(0);
    expect(VAPOUR.bodies['jar-thunder']!.nightLit).toBeUndefined();
    const text = readFileSync(new URL('../src/world/vapour/body.ts', import.meta.url), 'utf8');
    // Read from the frame's own uniforms and never written; a share of 1 (day, or none handed) leaves the row to the bit.
    expect(text).toContain('row.nightLit * (1 - day)');
    expect(text).toContain("typeof frame.uNight?.value === 'number'");
    expect(text).not.toMatch(/frame\.uNight(\?)?\.value\s*=[^=]/);
  });
  it("the kept tone is a dimming of the body's own answer: a share under 1 on every channel, the answer's light and shade kept, no light handed (the lead's D1834, Dec 14, 2026)", () => {
    const row = VAPOUR.bodies['jar-puff']!.keptTone!;
    // Restated Dec 14, 2026, 3:30 PM MT (lab, D1854): under 0.2 pinned the old number; at 0.08 the heap was dense and unlit, a husk. The term is a share under a half.
    row.forEach((v) => { expect(v).toBeGreaterThan(0); expect(v).toBeLessThan(0.5); });
    // The answer times the share, by how far it is held: no flat tone over the cover, and the answer is not held under 1 first.
    expect(VAPOUR_FRAG).not.toContain('uVTone.rgb * cover');
    // The drawer hands the tone as it is given: the answer carries the frame's light.
    expect(readFileSync(new URL('../src/world/vapour/body.ts', import.meta.url), 'utf8')).toContain('tone: given.tone });');
    // The puff's own light stands under 1 on its top, so the top has form and is no plain white at rest.
    // Restated Dec 14, 2026, 5:25 PM MT (lab, the lead's order of 12:36 PM item 4; settings.ts, THE PUFF'S UNDERSIDE AND REST): under 0.6 pinned the old
    // number (0.45), with which the puff was a dark heap on Desktop. At 0.6 its lightest px at rest is 232 of 255 (MEASURED, Desktop Fog 1 PM, frame 240):
    // the top is still under the frame's white. The term is a light under 1.
    expect(VAPOUR.kinds['jar-puff']!.bright).toBeLessThan(1);
  });
  it("the storm's body goes to its jar's row as its glass goes: in its glass its own row to the bit, with no glass the jar's row, between them by the glass's share with no step (lab, the lead's order of 12:36 PM item 3, Dec 14, 2026)", () => {
    const ctx = { seed: 7, widthM: 1.2, lowM: 0.2, heightM: 0.9, kind: 'thunderstorm' };
    const made = { noise: { value: null }, blue: { value: null } };
    const own = vapourUniforms(ctx, made), storm = vapourUniforms(ctx, made), jar = vapourUniforms({ ...ctx, kind: 'jar-thunder' }, made);
    const rowOf = (u: typeof own): number[] => [...(u.uVKind!.value as THREE.Vector4).toArray(), ...(u.uVGain!.value as THREE.Vector3).toArray(), u.uVShade!.value as number, ...(u.uVFill!.value as THREE.Vector4).toArray(), ...(u.uVLit!.value as THREE.Vector3).toArray(), u.uVHaze!.value as number, u.uVMilk!.value as number, u.uVAir!.value as number, u.uVGrain!.value as number];
    expect(VAPOUR.kept.goes).toEqual({ thunderstorm: 'jar-thunder' });
    updateVapourUniforms(storm, { kind: 'thunderstorm' }); updateVapourUniforms(jar, { kind: 'jar-thunder' });
    expect(rowOf(storm)).not.toEqual(rowOf(jar));
    updateVapourUniforms(own, { kind: 'thunderstorm', arrival: { glass: 1, vapour: 1, opacity: 1 } }); expect(rowOf(own)).toEqual(rowOf(storm));
    updateVapourUniforms(own, { kind: 'thunderstorm', arrival: { glass: 0, vapour: 1, opacity: 1, kept: true } }); rowOf(own).forEach((x, k) => expect(x).toBeCloseTo(rowOf(jar)[k]!, 6));
    updateVapourUniforms(own, { kind: 'thunderstorm', arrival: { glass: 0, vapour: 1, opacity: 0.3 } }); rowOf(own).forEach((x, k) => expect(x).toBeCloseTo(rowOf(jar)[k]!, 6));
    for (let i = 40; i >= 0; i--) {
      updateVapourUniforms(own, { kind: 'thunderstorm', arrival: { glass: i / 40, vapour: 1, opacity: 1 } });
      const share = (1 - i / 40) ** VAPOUR.kept.looseBy, a = rowOf(storm), b = rowOf(jar);
      rowOf(own).forEach((x, k) => expect(x).toBeCloseTo(a[k]! + (b[k]! - a[k]!) * share, 6));
    }
    // A kind with no word keeps its own row with no glass; a move between two kinds is the move's alone.
    const rain = vapourUniforms({ ...ctx, kind: 'rain' }, made), still = vapourUniforms({ ...ctx, kind: 'rain' }, made);
    updateVapourUniforms(still, { kind: 'rain' }); updateVapourUniforms(rain, { kind: 'rain', arrival: { glass: 0, vapour: 1, opacity: 1 } }); expect(rowOf(rain)).toEqual(rowOf(still));
  });
  it("a body kept in a jar goes to the row of the body that forms in its place as it falls: whole, its own row to the bit; gone, that row; a kind with no word keeps its own", () => {
    const ctx = { seed: 7, widthM: 1.2, lowM: 0.2, heightM: 0.9, kind: 'fog' };
    const made = { noise: { value: null }, blue: { value: null } };
    const own = vapourUniforms(ctx, made), fog = vapourUniforms(ctx, made), puff = vapourUniforms({ ...ctx, kind: 'jar-puff' }, made);
    const rowOf = (u: typeof own): number[] => [...(u.uVKind!.value as THREE.Vector4).toArray(), ...(u.uVGain!.value as THREE.Vector3).toArray(), u.uVShade!.value as number, ...(u.uVFill!.value as THREE.Vector4).toArray(), ...(u.uVLit!.value as THREE.Vector3).toArray(), u.uVHaze!.value as number, u.uVMilk!.value as number, u.uVAir!.value as number, u.uVGrain!.value as number, u.uVClear!.value as number];
    expect(VAPOUR.kept.as.fog).toBe('jar-puff');
    // The word comes through the glass's arrival, and only where it is said.
    // A kept body thins as its cover falls, by the power `soft` of that cover; whole, its vapour to the bit; its cover is not touched.
    expect(glassVapourArrival({ glass: 0, vapour: 1, opacity: 0.5, kept: true }, { values: {} })).toEqual({ glass: 0, vapour: 0.5 ** VAPOUR.kept.soft, opacity: 0.5, kept: true });
    expect(glassVapourArrival({ glass: 0, vapour: 1, opacity: 0.5, kept: true }, { values: { handed: 0.5 } })).toEqual({ glass: 0, vapour: 0.5 * 0.5 ** VAPOUR.kept.soft, opacity: 0.5, kept: true });
    expect(glassVapourArrival({ glass: 0, vapour: 1, opacity: 1, kept: true }, { values: {} })).toEqual({ glass: 0, vapour: 1, opacity: 1, kept: true });
    let thin = 1;
    for (let i = 39; i >= 0; i--) { const now = glassVapourArrival({ glass: 0, vapour: 1, opacity: i / 40, kept: true }, { values: {} })!; expect(now.vapour).toBeLessThan(thin); expect(thin - now.vapour).toBeLessThanOrEqual(Math.max(VAPOUR.kept.soft, 1) / 40 + 1e-9); expect(now.opacity).toBe(i / 40); thin = now.vapour; }
    expect(glassVapourArrival({ glass: 0, vapour: 1, opacity: 0.5 }, { values: {} })).toEqual({ glass: 0, vapour: 1, opacity: 0.5 });
    // Whole: the kind's own row to the bit. Not kept: its own row at any cover.
    // Restated Dec 14, 2026, 2:50 PM MT (lab, D1834; settings.ts, THE KEPT BODY LOOSENS): with its glass gone the row's density (the first number) is less
    // `loose` of itself, kept or not; every other number as before. In its glass the row is the kind's own to the bit.
    // Restated Dec 14, 2026, 3:47 PM MT (lab, D1854): and its light (the fourth number, `bright`) is more `lit` of itself by the same share, so the loosened
    // body is a lit vapour and no dark husk; every other number as before.
    const loosened = (row: number[], glass = 0): number[] => row.map((x, k) => { const gone = (1 - glass) ** VAPOUR.kept.looseBy; return k === 0 ? x * (1 - VAPOUR.kept.loose * gone) : k === 3 ? x * (1 + VAPOUR.kept.lit * gone) : x; });
    expect(VAPOUR.kept.lit).toBeGreaterThan(0);
    expect(VAPOUR.kept.loose).toBeGreaterThan(0); expect(VAPOUR.kept.loose).toBeLessThan(1);
    updateVapourUniforms(own, { kind: 'fog', arrival: { glass: 1, vapour: 1, opacity: 1 } }); expect(rowOf(own)).toEqual(rowOf(fog));
    updateVapourUniforms(own, { kind: 'fog', arrival: { glass: 0, vapour: 1, opacity: 1, kept: true } }); expect(rowOf(own)).toEqual(loosened(rowOf(fog)));
    updateVapourUniforms(own, { kind: 'fog', arrival: { glass: 0, vapour: 1, opacity: 0.3 } }); expect(rowOf(own)).toEqual(loosened(rowOf(fog)));
    // By the glass alone and with no step: a frame of 40 of the glass's going takes the density down by no more than `loose` over 40 of itself (at looseBy 1).
    let dense = rowOf(fog)[0]!;
    for (let i = 39; i >= 0; i--) { updateVapourUniforms(own, { kind: 'fog', arrival: { glass: i / 40, vapour: 1, opacity: 1 } }); const now = rowOf(own)[0]!; expect(now).toBeLessThan(dense); expect(dense - now).toBeLessThanOrEqual(rowOf(fog)[0]! * VAPOUR.kept.loose * Math.max(VAPOUR.kept.looseBy, 1) / 40 + 1e-9); dense = now; }
    // Falling: between the two rows by what it has lost to the power asBy, never past either, and with no step (a frame of 40 moves under asBy / 40 of the way).
    let before = 0;
    for (let i = 39; i >= 0; i--) {
      updateVapourUniforms(own, { kind: 'fog', arrival: { glass: 0, vapour: 1, opacity: i / 40, kept: true } });
      const share = (1 - i / 40) ** VAPOUR.kept.asBy, row = rowOf(own), a = rowOf(fog), b = rowOf(puff);
      loosened(a.map((x, k) => x + (b[k]! - x) * share)).forEach((x, k) => expect(row[k]).toBeCloseTo(x, 6));
      expect(share).toBeGreaterThan(before); expect(share - before).toBeLessThanOrEqual(Math.max(VAPOUR.kept.asBy, 1) / 40 + 1e-9); before = share;
    }
    updateVapourUniforms(own, { kind: 'fog', arrival: { glass: 0, vapour: 1, opacity: 0, kept: true } }); rowOf(own).forEach((x, k) => expect(x).toBeCloseTo(loosened(rowOf(puff))[k]!, 6));
    // A kind with no word: its own row, kept or not. A move between two kinds goes by the move's own share.
    const storm = vapourUniforms({ ...ctx, kind: 'thunderstorm' }, made);
    // Restated Dec 14, 2026, 4:38 PM MT (lab, the lead's order of 12:36 PM item 3; settings.ts, THE STORM'S BODY OUT OF ITS GLASS): the Thunderstorm now has a
    // word of its own (`goes`), held in the test above this one, so the kind with no word here is Rain. The storm's row is still the end of the move below.
    const rain = vapourUniforms({ ...ctx, kind: 'rain' }, made); updateVapourUniforms(rain, { kind: 'rain' });
    updateVapourUniforms(own, { kind: 'rain', arrival: { glass: 0, vapour: 1, opacity: 0.3, kept: true } }); expect(rowOf(own)).toEqual(rowOf(rain));
    updateVapourUniforms(own, { kind: 'fog', between: { from: 'fog', to: 'thunderstorm', share: 1 }, arrival: { glass: 0, vapour: 1, opacity: 0.3, kept: true } }); rowOf(own).forEach((x, k) => expect(x).toBeCloseTo(rowOf(storm)[k]!, 6));
  });
  it("the jar's puff is a heap of its own masses: a row along the floor, heads over the gaps between them, its base in shade and its heads under the frame's white", () => {
    const row = VAPOUR.bodies['jar-puff']!, floor = row.masses!.filter((m) => m[1] < -0.2), heads = row.masses!.filter((m) => m[1] >= -0.2);
    expect(row.free).toBe(1); expect(row.even).toBeGreaterThan(0);
    expect(floor.length).toBeGreaterThanOrEqual(4); expect(heads.length).toBeGreaterThanOrEqual(2);
    // No head straight over a floor mass: one drew a teat under the base (SEEN, Desktop Fog 1 PM, frame 240).
    for (const head of heads) for (const foot of floor) expect(Math.abs(head[0] - foot[0])).toBeGreaterThan(0.09);
    // Wider than high, as the approved jar's: the row's reach against the heads' top, in the box's own shares.
    expect(Math.max(...floor.map((m) => m[0])) - Math.min(...floor.map((m) => m[0]))).toBeGreaterThan(1.4);
    // Restated Dec 14, 2026, 5:27 PM MT (lab, the lead's order of 12:36 PM item 4; settings.ts, THE PUFF'S UNDERSIDE AND REST): over 0.7 pinned the old number
    // (1), with which the base was near black on Desktop (darkest tenth 0.46 of the sky at rest). At 0.6 the base is still in shade (darkest tenth 0.77
    // against a lightest tenth of 1.38, MEASURED, Desktop Fog 1 PM, frame 240). The term is a base darker than the plain white body's 0.25.
    const kind = kindSet('jar-puff'); expect(kind.bright).toBeLessThan(1); expect(kind.darkBase).toBeGreaterThan(0.25);
    // No ball at the right end: the last mass of the row is its least but the first, and stands under a head (lab, D1757 item 4).
    const right = floor.reduce((a, b) => (b[0] > a[0] ? b : a)), over = heads.reduce((a, b) => (b[0] > a[0] ? b : a));
    expect(right[3]).toBeLessThan(0.25); expect(over[3]).toBeGreaterThan(right[3]); expect(right[0] - over[0]).toBeLessThan(over[3]);
    // The read is fine against a head: at tile 1.5 its swirls stood on the heads as pale slanting strokes (SEEN, iPad Fog 1 PM, D1757 item 6).
    expect(row.tile).toBeGreaterThanOrEqual(3);
  });
});
