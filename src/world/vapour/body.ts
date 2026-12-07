// A body of vapour that stands free of glass, or inside another seat's glass, drawn by the vapour's own drawer: the
// same march and the same text as the cloud's inside the Now sculpture (../glass/vapour.ts, VAPOUR_FRAG), on a plain
// hull round the body, in the picture behind the glass and in the mirror. No new shader text, no lamp, no tint: its
// light is the frame's own (light(), the panorama, the small lights), read from the very uniforms the glass's dress
// reads (../glass/dress.ts, glassOfFrame: the lead's seam of 7:08 PM MT, Dec 6), never written.
// A body is handed whole by the one who stands it: its box, its soft masses and the place it stands. No number of a
// place or a size is held here.
import * as THREE from 'three';
import { glassOfFrame } from '../glass/dress';
import { GLASS_VERT } from '../glass/shaders';
import { VAPOUR_FRAG } from '../glass/vapour';
import type { PartPass } from '../index';
import { VAPOUR, kindSet } from './settings';
import { vapourSteps, vapourUniforms, updateVapourUniforms, type VapourArrival, type VapourUniforms } from './index';

/** One soft mass: its middle and its radius. */
export type BodyLobe = readonly [x: number, y: number, z: number, r: number];

/** A body as handed: its own box about its own middle (metres), and its soft masses in that frame (metres), at most the text's NL. */
export interface BodyShape {
  widthM: number; heightM: number;
  lobes: readonly BodyLobe[];
}

/** The most masses a body holds: the text's own NL (../glass/vapour.ts), which every kind pays for and no body raises. */
export const BODY_LOBES = 8;

/**
 * The frame the march runs in. The text's lengths (the wall's fade, the eddies, the curls, a tile of the read) are
 * metres of a body as wide as the Now cloud (twice VAPOUR.massRefM); a body of another width is marched in a frame
 * scaled by its own width over that, so it is the same cloud made smaller or larger, not the same threads in a
 * smaller box. `grain` (a body's own word, 1 where it says none) makes the read that many times finer still.
 */
export function bodyScale(shape: BodyShape, grain = 1): number {
  return shape.widthM / (2 * VAPOUR.massRefM) / grain;
}

/** The body's masses in the march's frame, filled to the text's count with masses of no size at the first one's place (they bound nothing and join nothing). */
export function bodyLobes(shape: BodyShape, scale: number): THREE.Vector4[] {
  if (shape.lobes.length === 0 || shape.lobes.length > BODY_LOBES) throw new Error(`vapour body: ${shape.lobes.length} masses, the text holds 1 to ${BODY_LOBES}`);
  const far = shape.lobes[0];
  return Array.from({ length: BODY_LOBES }, (_, i) => {
    const [x, y, z, r] = shape.lobes[i] ?? [far[0], far[1], far[2], 0];
    return new THREE.Vector4(x / scale, y / scale, z / scale, r / scale);
  });
}

/**
 * The body as the march and the model (./model.ts) take it, from the shape as handed and the row's words: its masses
 * in the march's frame, how round they join, and the mass's own box (where its level, its form and its rolls are
 * laid), which is the masses' own bounds: the body's top is then its masses' and no level cuts it short of them. The
 * march's frame stands on the bounds' middle across and in depth (`at`, the body's own frame, metres), so the mass's
 * box is the one `vapourUniforms` and the model make from a width, a low point and a height, with nothing set after.
 * `hull`: the box the body is drawn on, the same bounds, in the march's frame.
 */
export interface BodyScene {
  scale: number; at: readonly [number, number, number];
  lobes: THREE.Vector4[]; lobeK: number;
  widthM: number; lowM: number; heightM: number;
  hull: { middle: THREE.Vector3; size: THREE.Vector3 };
}
export function bodyScene(shape: BodyShape, row: { join?: number; grain?: number } = {}): BodyScene {
  const scale = bodyScale(shape, row.grain ?? 1);
  const raw = bodyLobes(shape, scale);
  const lobeK = (row.join ?? 1) * Math.max(...raw.map((l) => l.w));
  // Every mass's own bound of the march: its ball, shrunk and padded as the text does it.
  const lo = new THREE.Vector3(Infinity, Infinity, Infinity), hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
  for (const l of raw) {
    if (!(l.w > 0)) continue;
    const r = l.w * VAPOUR.shrink + VAPOUR.boundPad * lobeK;
    lo.min(new THREE.Vector3(l.x - r, l.y - r, l.z - r)); hi.max(new THREE.Vector3(l.x + r, l.y + r, l.z + r));
  }
  const mid = lo.clone().add(hi).multiplyScalar(0.5), size = hi.clone().sub(lo);
  const lobes = raw.map((l) => new THREE.Vector4(l.x - mid.x, l.y, l.z - mid.z, l.w));
  return { scale, at: [mid.x * scale, 0, mid.z * scale], lobes, lobeK, widthM: size.x, lowM: lo.y, heightM: size.y, hull: { middle: new THREE.Vector3(0, mid.y, 0), size } };
}

/** The steps of a body's march in one pass: the layout's, times the row's share and the pass's, whole, never under the least. */
export function bodySteps(steps: number, rowShare: number, passShare: number): number {
  return Math.max(VAPOUR.body.leastSteps, Math.round(steps * rowShare * passShare));
}

/** The names of the uniforms that are the body's own. Every other one a body's material holds is the frame's, the very object. */
export function bodyOwnNames(own: VapourUniforms): string[] { return [...Object.keys(own), 'uLobe', 'uInvModel', 'uLobeK', 'uVSteps']; }

/**
 * A body's uniforms: the frame's, each the very object the glass's dress holds (so the body is lit by the frame's
 * light and by nothing else), with the body's own beside them. The noise is the frame's too where it carries one
 * (the same seed made it), so no second one is built.
 */
export function bodyUniforms(frame: Readonly<Record<string, THREE.IUniform>>, own: VapourUniforms, shape: { lobes: THREE.Vector4[]; joinK: number; steps: number }): Record<string, THREE.IUniform> {
  return { ...frame, ...own, uLobe: { value: shape.lobes }, uInvModel: { value: new THREE.Matrix4() }, uLobeK: { value: shape.joinK }, uVSteps: { value: shape.steps } };
}

/**
 * A body as the seat that stands it hands it (the form agreed with the stage, Dec 6, 7:50 PM MT): its box, and its
 * soft masses in the frame `model` carries to the stage's (metres; at most the text's NL). `lowM` is the handing
 * seat's own word for where its box stands; the march takes the masses' own bounds and reads none of it.
 */
export interface BodyGiven {
  /** Width, height, depth, metres. */
  boxM: readonly [number, number, number];
  lowM?: number;
  masses: readonly BodyLobe[];
  /** The object's arrival, or none: the body stands whole. */
  arrival?: VapourArrival | null;
}

export interface VapourBody {
  /** Draws in `behind` and `mirror`; any other pass, or no frame being drawn: nothing, and false. `model`: the body's frame to the stage's. */
  draw(pass: PartPass, model: THREE.Matrix4, given: BodyGiven): boolean;
  info(): { triangles: number; draws: number; steps: number; scale: number };
  dispose(): void;
}

/** True where the body made (its masses' numbers, then its width and height) is the body handed, number for number. */
const same = (of: readonly number[], given: BodyGiven): boolean => {
  const masses = given.masses;
  if (of.length !== masses.length * 4 + 2 || of[of.length - 2] !== given.boxM[0] || of[of.length - 1] !== given.boxM[1]) return false;
  for (let i = 0; i < masses.length; i++) { const m = masses[i], at = i * 4; if (of[at] !== m[0] || of[at + 1] !== m[1] || of[at + 2] !== m[2] || of[at + 3] !== m[3]) return false; }
  return true;
};

export const BODY_PASSES = ['mirror', 'behind'] as const;

/**
 * The share of its pass a body is marched at: the cloud's own (VAPOUR.halfSize by layout, a capture's own), so a live
 * page marches a body at half size and a capture whole. 1 where the card keeps no float target.
 */
export function bodyHalfShare(layout: 'desktop' | 'ipad' | 'iphone', capture: boolean, floatOk = true): number {
  const share = capture ? ((VAPOUR.halfSize as { capture?: number }).capture ?? 1) : VAPOUR.halfSize[layout];
  return floatOk && share < 1 ? share : 1;
}
/** The small target's size for a pass's own picture of `width` by `height` px. */
export function bodyHalfPx(width: number, height: number, share: number): [number, number] {
  return [Math.max(2, Math.round(width * share)), Math.max(2, Math.round(height * share))];
}
// The lay-up of the small target on the hull: each pixel of the hull reads its own place of the pass's picture in the
// small one, smoothly. No march, no light: the march's own answer (colour times cover, and cover) made larger.
const LIFT_VERT = 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const LIFT_FRAG = 'uniform sampler2D uBodyHalf; uniform vec4 uBodyView; void main(){ gl_FragColor = texture2D(uBodyHalf, (gl_FragCoord.xy - uBodyView.xy) / uBodyView.zw); }';
/** The unit hull turned inside out: the same box (it is its own image in x), every face wound the other way. */
const HULL_FLIP = new THREE.Matrix4().makeScale(-1, 1, 1);
const PREMUL = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, transparent: true } as const;

/** The small targets of a renderer, by the pass's name, and the bodies that march into them. Freed with the last body. */
const SMALLS = new WeakMap<object, { targets: Map<string, THREE.WebGLRenderTarget>; users: Set<object> }>();
function smallsOf(renderer: object, user: object): Map<string, THREE.WebGLRenderTarget> {
  let held = SMALLS.get(renderer);
  if (!held) { held = { targets: new Map(), users: new Set() }; SMALLS.set(renderer, held); }
  held.users.add(user);
  return held.targets;
}
function smallsFreed(renderer: object, user: object): void {
  const held = SMALLS.get(renderer);
  if (!held || !held.users.delete(user) || held.users.size > 0) return;
  for (const small of held.targets.values()) small.dispose();
  SMALLS.delete(renderer);
}

/** A body's own words (settings.ts, VAPOUR.bodies): its kind's row by the same name. */
export function createVapourBody(context: { renderer: THREE.WebGLRenderer; seed: number }, name: string): VapourBody {
  const { renderer, seed } = context;
  const row = VAPOUR.bodies[name];
  if (!row) throw new Error(`vapour body: no row '${name}' in VAPOUR.bodies`);
  const box = new THREE.BoxGeometry(1, 1, 1);
  box.setAttribute('aRadius', new THREE.BufferAttribute(new Float32Array(box.getAttribute('position').count), 1)); // the glass's vertex text names it; a hull has none
  const mesh = new THREE.Mesh(box); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.matrixWorldAutoUpdate = false;
  const scene = new THREE.Scene(); scene.matrixWorldAutoUpdate = false; scene.add(mesh);
  let made: { frame: unknown; own: VapourUniforms; march: THREE.ShaderMaterial; of: number[]; hull: THREE.Matrix4; frameOf: THREE.Matrix4; scale: number } | null = null;
  let last = { triangles: 0, draws: 0, steps: 0, scale: 0 };
  let countedFor: unknown = null;
  const inv = new THREE.Matrix4(), whole = new THREE.Matrix4();
  const floatOk = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
  // The half-size march's small targets, ONE A PASS (fault 158: the mirror's picture is the water's own share of the
  // frame and `behind` is whole, so one target for both was re-sized twice in every live frame, its storage thrown
  // away and made again). A pass's target is made at that pass's first draw and re-sized only when that pass's own
  // picture changes its size (the layout or the window): a settled frame makes nothing. The pair is the renderer's,
  // not the body's (SMALLS): every body marches and lays up at once, so all the bodies of a renderer share it.
  const self = {};
  let half: { targets: Map<string, THREE.WebGLRenderTarget>; up: THREE.ShaderMaterial } | null = null;
  const view = new THREE.Vector4();
  const clearWas = new THREE.Color();
  const lift = () => { const m = new THREE.ShaderMaterial({ vertexShader: LIFT_VERT, fragmentShader: LIFT_FRAG, uniforms: { uBodyHalf: { value: null }, uBodyView: { value: new THREE.Vector4() } }, side: THREE.FrontSide, depthTest: false, depthWrite: false, ...PREMUL }); m.toneMapped = false; return m; };
  // The steps a pass takes: the layout's own, by the row's share (a thin body needs fewer) and the pass's, never under VAPOUR.body.leastSteps.
  const stepsOf = (steps: number, share: number): number => bodySteps(steps, row.steps ?? 1, share);

  const make = (frame: Readonly<Record<string, THREE.IUniform>>, shape: BodyShape, steps: number) => {
    const scene = bodyScene(shape, row);
    const own = vapourUniforms({ seed, widthM: scene.widthM, lowM: scene.lowM, heightM: scene.heightM, kind: name }, frame.uVapourNoise && frame.uVBlue ? { noise: frame.uVapourNoise, blue: frame.uVBlue } : undefined);
    // The march's frame in the body's own: moved to the bounds' middle and scaled; and the hull in the march's frame.
    const frameOf = new THREE.Matrix4().compose(new THREE.Vector3(...scene.at), new THREE.Quaternion(), new THREE.Vector3(scene.scale, scene.scale, scene.scale));
    const hull = new THREE.Matrix4().compose(scene.hull.middle, new THREE.Quaternion(), scene.hull.size);
    // The march's length is the hull's own diagonal, in the stage's metres, and a metre of it takes the light a body
    // of the cloud's own width would take over the same share of itself: the same picture at any size.
    own.uVLen.value = scene.hull.size.length() * scene.scale; own.uVSigma.value = VAPOUR.sigmaPerM / scene.scale;
    const near = kindSet(name).near > 0;
    // ONE material for both passes, so the march's long text is ONE program a body's kind (a material a side was two).
    // The pass's own words (its steps, its model) are set at each draw.
    const march = new THREE.ShaderMaterial({ vertexShader: GLASS_VERT, fragmentShader: VAPOUR_FRAG, uniforms: bodyUniforms(frame, own, { lobes: scene.lobes, joinK: scene.lobeK, steps: stepsOf(steps, 1) }), side: THREE.FrontSide, depthTest: false, depthWrite: false, ...PREMUL, defines: near ? { VAPOUR_NEAR: 1 } : {} });
    march.toneMapped = false;
    return { frame, own, march, of: shape.lobes.flatMap((l) => [...l]).concat(shape.widthM, shape.heightM), hull, frameOf, scale: scene.scale };
  };

  return {
    draw(pass, model, given) {
      if (!(BODY_PASSES as readonly string[]).includes(pass.name)) return false;
      const frame = glassOfFrame(renderer);
      if (!frame) return false;
      const format = pass.frame.format;
      const steps = vapourSteps(format.layout, format.tier === 'final' ? 'high' : format.tier, format.capture);
      // Made anew only where the body handed differs by a number from the one made (a seat may hand a new object each frame).
      if (!made || made.frame !== frame || !same(made.of, given)) { if (made) made.march.dispose(); made = make(frame, { widthM: given.boxM[0], heightM: given.boxM[1], lobes: given.masses }, steps); }
      const a = given.arrival ?? null;
      // A body with no glass of its own has nothing to cloud over: its forming is the vapour's share alone, and the
      // object's opacity thins it whole (the text's own thinning: its depth goes at once, it does not shrink).
      updateVapourUniforms(made.own, { kind: name, loopSeconds: typeof frame.uVLoopSec?.value === 'number' ? frame.uVLoopSec.value : undefined, arrival: { glass: 1 - (row.free ?? 0), vapour: a ? a.vapour * a.opacity : 1, opacity: 1 } });
      whole.multiplyMatrices(model, made.frameOf);
      inv.copy(whole).invert();
      const m = made.march;
      (m.uniforms.uInvModel.value as THREE.Matrix4).copy(inv);
      m.uniforms.uVSteps.value = stepsOf(steps, pass.name === 'mirror' ? VAPOUR.body.mirrorSteps : 1); // half the steps in the mirror, as the cloud's own
      m.uniformsNeedUpdate = true;
      // In the mirror the camera is the flipped one, so the hull's near faces are wound the other way. The hull is
      // turned inside out there (HULL_FLIP: the unit box is its own image in x, so the same box with every face wound
      // the other way round); three.js then winds the front the other way for it, and the text and the program stay one.
      mesh.material = m; mesh.matrix.multiplyMatrices(whole, made.hull); if (pass.name === 'mirror') mesh.matrix.multiply(HULL_FLIP); mesh.matrixWorld.copy(mesh.matrix);
      const share = bodyHalfShare(format.layout, format.capture, floatOk);
      if (share < 1) {
        // The half-size march: the same hull, camera and text into the small target (cleared to nothing, so the
        // march's own answer stands in it), then the hull once more in the pass's picture, reading it. The pass's
        // target and the renderer's words are put back as they stood.
        const into = renderer.getRenderTarget(), face = renderer.getActiveCubeFace(), level = renderer.getActiveMipmapLevel(), auto = renderer.autoClear;
        renderer.getCurrentViewport(view);
        const [w, h] = bodyHalfPx(view.z, view.w, share);
        if (!half) half = { targets: smallsOf(renderer, self), up: lift() };
        let small = half.targets.get(pass.name);
        if (!small) { small = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, colorSpace: THREE.NoColorSpace }); half.targets.set(pass.name, small); }
        else if (small.width !== w || small.height !== h) small.setSize(w, h);
        const clearAlpha = renderer.getClearAlpha(); renderer.getClearColor(clearWas);
        renderer.autoClear = false;
        renderer.setRenderTarget(small); renderer.setClearColor(0x000000, 0); renderer.clear(true, false, false);
        renderer.render(scene, pass.camera);
        renderer.setRenderTarget(into, face, level); renderer.setClearColor(clearWas, clearAlpha);
        const up = half.up; up.uniformsNeedUpdate = true;
        up.uniforms.uBodyHalf.value = small.texture; (up.uniforms.uBodyView.value as THREE.Vector4).copy(view);
        mesh.material = up; renderer.render(scene, pass.camera);
        renderer.autoClear = auto;
      } else renderer.render(scene, pass.camera);
      if (countedFor !== pass.frame) { countedFor = pass.frame; last = { triangles: 0, draws: 0, steps, scale: made.scale }; }
      last.triangles += share < 1 ? 24 : 12; last.draws += share < 1 ? 2 : 1;
      return true;
    },
    info: () => ({ ...last }),
    dispose() { box.dispose(); if (made) { made.march.dispose(); made = null; } if (half) { smallsFreed(renderer, self); half.up.dispose(); half = null; } },
  };
}
