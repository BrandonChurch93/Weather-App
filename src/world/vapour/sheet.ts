// THE PILLARS' WISP (kit/spec/MOTION.md 7.4: "In each a white wisp climbs from foot to top; the pillar for TODAY leads, at
// full brightness, the others at 70%"; approved 03). Its first making (the lead's ruling of 7:10 AM MT, Dec 8, 2026, on the
// sixth sitting's form): not the cloud's march. One upright card inside each of the frame's pillars with a small text of its
// own: ONE veil of smoke about a centre line that wanders and stands off the pillar's middle, two curling strands each spread
// into a feather and thinned where the frame's own noise tile is high. Everything travels as one function of the height less
// the loop's share, by whole tiles a loop, so the loop closes by construction and nothing is blended between two states.
// It has no object of its own: it reads the frame's pillars (box, place, scale, arrival, day; the stage's, read and never
// written) and the frame's own light and noise (the very uniforms the glass's dress holds, `glassOfFrame`) and writes none.
// It is drawn after the glass (the pass `front`) WITH the depth test: each point of the card is tested at a depth nearer the
// eye by more than the pillar's half depth along its own ray, so it stands on the eye's side of the pillar's near wall, keeps
// its place on the screen, and whatever stands before that wall hides it. No lamp and no tint of its own: the sun's colour
// and the sky's fill at the horizon, each as the frame holds it.
import { Camera, DoubleSide, Matrix4, Mesh, PlaneGeometry, Scene, ShaderMaterial, Vector3, Vector4, type WebGLRenderer } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import type { PartContext, PartDrawer, PartPass } from '../index';
import { glassOfFrame } from '../glass/dress';
import { bodyModel } from './parts';

/** The sheet's numbers. */
export const SHEET = {
  /** The part whose objects it stands in (the stage's pillars). */
  of: 'pillars',
  /** The card: its width, a share of the pillar's; its top, the pillar's height less this many widths, and never under this share of the height. */
  wide: 0.8, underDomeW: 0.5, leastTall: 0.55,
  /** How far nearer the eye the card is tested than where it stands, in the pillar's half depths: more than one, so past the near wall. */
  before: 1.25,
  /** The warp of the place, in tiles; the tile's width across the card (tiles a card's width); the body's tiles a card's width of height (to a whole number a card). */
  warp: 0.27, across: 1.15, along: 0.3,
  /** The centre line: two waves (their reach, shares of the card's half width), their turns a card's width of height (to a whole number a card); how far it stands off the pillar's middle at most (to a side and by a share that the day's seed gives). */
  a1: 0.2, a2: 0.08, turns: 0.3, off: 0.15,
  /** The veil: its half width (of the card's half; thinner on a card shorter than `thin` widths, never under `least` of it). */
  half: 0.4, thin: 3, least: 0.55,
  /** The share of the card over which the foot comes in and the top goes out (the pattern's period is the card less this share). */
  fade: 0.25,
  /** THE SEA'S FADE: the height over the sea, in the card's own widths, over which the wisp's light comes in; none at the sea's level and under it. */
  seaFade: 0.05,
  /** The foot: under this share of the card the centre line stills by `still`. */
  pool: 0.35, still: 0.7,
  /** The cover at its densest: the sky reads through all of it. */
  cover: 0.33,
  /** MOTION 7.4: the others' share of TODAY's brightness; its Reduced motion line: "Wisps at half brightness, same speed". */
  others: 0.7, reduced: 0.5,
  /** The light: the sun's colour and the sky's fill at the horizon (the frame's own, each to a greatest of one), mixed by this share of the sky's, times the sheet's own level. */
  skyShare: 0.3, level: 16,
  /** The cover is two to the power of minus a sum of falls, so every edge falls evenly on the screen after the tone curve: across the veil; from the nearer of two curling strands (their width, how far the tile's body spreads it into a feather and thins it there; their reach and sway about the centre line; the tile's curl); at the top and the foot; at the card's sides. */
  fallAcross: 1.2, fallField: 6, strand: 0.22, spread: 3, thinning: 1, reach: 0.8, sway: 0.7, curl: 1.4, fallEnds: 8, fallSide: 10,
  /** The passes it is drawn in. */
  passes: ['mirror', 'front'],
} as const;

const f = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const S = SHEET;
/** The card's point is moved toward the eye along its own ray by `uNear` metres: the same place on the screen, a nearer depth. */
export const SHEET_VERT = /* glsl */ `varying vec3 vUv; uniform float uNear;
void main(){
  // THE SEA'S FADE: beside the card's two places goes the point's height over the sea (the world's level 0) in the
  // card's own widths (its model's first column), so the fade is the same share of the pillar on every layout.
  vUv = vec3(uv.x * 2.0 - 1.0, uv.y, (modelMatrix * vec4(position, 1.0)).y / length(modelMatrix[0].xyz));
  vec4 m = modelViewMatrix * vec4(position, 1.0);
  m.xyz *= 1.0 - uNear / length(m.xyz);
  gl_Position = projectionMatrix * m;
}`;
export const SHEET_FRAG = /* glsl */ `precision highp float;
varying vec3 vUv; uniform highp sampler3D uVapourNoise; uniform float uLoop, uSeed, uBright; uniform vec4 uCard; uniform vec3 uSunCol, uHorizonLight;
vec3 topOne(vec3 c){ return c / max(max(c.r, c.g), max(c.b, 1e-6)); }
void main(){
  float u = vUv.x, v = vUv.y, q = v / ${f(1 - S.fade)} - uLoop, foot = 1.0 - smoothstep(0.0, ${f(S.pool)}, v), x = u * 0.5 / uCard.x;
  vec4 w = texture(uVapourNoise, vec3(x + uSeed * 3.1, q, uSeed + 0.5));
  vec2 p = vec2(x, q) + ${f(S.warp)} * (w.rg - 0.5);
  vec4 n = texture(uVapourNoise, vec3(p.x * uCard.x * ${f(S.across)} + uSeed * 1.7, p.y * uCard.y, uSeed));
  float t = 6.2832 * uCard.z * q;
  float d = (u - ${f(S.off)} * sin(uSeed * 9.0) + ${f(2 * S.warp)} * uCard.x * (w.r - 0.5) - (1.0 - ${f(S.still)} * foot) * (${f(S.a1)} * sin(t + uSeed * 5.0) + ${f(S.a2)} * sin(2.0 * t + uSeed * 9.0))) / uCard.w;
  float g = smoothstep(0.3, 0.8, n.r);
  vec2 s = (d - ${f(S.reach)} * (${f(S.sway)} * sin(2.0 * t + vec2(0.0, 2.1) + uSeed * 7.0) + ${f(S.curl)} * (n.ga - 0.5))) / (${f(S.strand)} * (1.0 + ${f(S.spread)} * g));
  s *= s;
  float a = exp2(-(${f(S.fallAcross)} * d * d + ${f(S.fallField)} * (1.0 - exp(-min(s.x, s.y))) + ${f(S.thinning)} * g + ${f(S.fallEnds)} * (smoothstep(${f(1 - S.fade - 0.1)}, 1.0, v) + 1.0 - smoothstep(0.0, ${f(S.fade)}, v)) + ${f(S.fallSide)} * smoothstep(0.5, 1.0, abs(u))));
  gl_FragColor = vec4(${f(S.level)} * topOne(mix(topOne(uSunCol), topOne(uHorizonLight), ${f(S.skyShare)})), a * uBright * smoothstep(0.0, ${f(S.seaFade)}, vUv.z));
}`;

/**
 * THE SEA'S FADE in plain numbers, line for line with the two texts, for the tests and the proofs: the share of its light
 * a point of the unit card (`x`, `y` from -0.5 to 0.5) keeps under the card's model, by its height over the sea (the
 * world's level 0) in the card's own widths. None at the sea and under it, all of it from `seaFade` widths up, by a soft
 * step: a straight share left the last row of the screen 90 levels over the sea, a line still (MEASURED, Desktop, beat 2.14).
 */
export function wispOverSea(card: Matrix4, x: number, y: number): number {
  const over = new Vector3(x, y, 0).applyMatrix4(card).y / new Vector3().setFromMatrixColumn(card, 0).length();
  const t = Math.min(Math.max(over / S.seaFade, 0), 1);
  return t * t * (3 - 2 * t);
}

/** The frame's pillars: the objects the wisps stand in. */
export const wispPillars = (frame: WorldFrame): WorldObject[] => frame.objects.filter((object) => object.part === S.of);

/** The drawer: one card a pillar of the frame. */
export function createWispSheetDrawer(context: PartContext): PartDrawer {
  const { renderer } = context;
  const material = new ShaderMaterial({ vertexShader: SHEET_VERT, fragmentShader: SHEET_FRAG, transparent: true, depthWrite: false, depthTest: true, side: DoubleSide,
    uniforms: { uSeed: { value: 0 }, uBright: { value: 0 }, uNear: { value: 0 }, uCard: { value: new Vector4() } } });
  const mesh = new Mesh(new PlaneGeometry(1, 1), material); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  const scene = new Scene(); scene.add(mesh);
  const model = new Matrix4(), card = new Matrix4(), size = new Vector3(), door = new Camera();
  let made = false;
  // The frame's own light, loop and noise: the glass's very uniforms, read and never written (glassOfFrame).
  const lit = (): boolean => {
    const frame = glassOfFrame(renderer), u = material.uniforms;
    if (frame) { u.uSunCol = frame.uSunCol!; u.uHorizonLight = frame.uHorizonLight!; u.uLoop = frame.uLoop!; u.uVapourNoise = frame.uVapourNoise!; }
    return !!frame;
  };
  return {
    passes: S.passes,
    draw(pass: PartPass) {
      if (!lit()) return;
      const u = material.uniforms, k = S.cover * (pass.frame.reducedMotion === true ? S.reduced : 1);
      for (const o of wispPillars(pass.frame)) {
        const w = o.box[0] * o.at.scale[0], h = o.box[1] * o.at.scale[1], tallM = Math.max(h - S.underDomeW * w, S.leastTall * h), day = +(o.values.day as number) || 0, tall = tallM / (S.wide * w);
        u.uSeed!.value = day * 0.37 + 0.11;
        u.uNear!.value = S.before * 0.5 * o.box[2] * o.at.scale[2];
        (u.uCard!.value as Vector4).set(tall, Math.max(1, Math.round(tall * S.along)), Math.max(1, Math.round(tall * S.turns)), S.half * Math.min(1, Math.max(S.least, tall / S.thin)));
        u.uBright!.value = k * (day === 0 ? 1 : S.others) * (o.arrival ? o.arrival.glass * o.arrival.opacity : 1);
        mesh.matrix.multiplyMatrices(bodyModel(o, model), card.makeTranslation(0, (tallM - h) / 2, 0).scale(size.set(S.wide * w, tallM, 1)));
        renderer.render(scene, pass.camera); made = true;
      }
    },
    // THE DOOR BEHIND THE PRELOADER (../index.ts, `warmBuffers`): one ask with the card at no size, so no pixel is
    // drawn: the program and the card's buffers are made here, and none on the frame where the pillars arrive.
    warmBuffers(_renderer: WebGLRenderer, _layout, _frame, step) {
      if (step === 'fill' || made) return false;
      if (!lit()) return true;
      const auto = renderer.autoClear;
      renderer.autoClear = false; mesh.matrix.makeScale(0, 0, 0);
      try { renderer.render(scene, door); made = true; } finally { renderer.autoClear = auto; }
      return false;
    },
    dispose() { material.dispose(); mesh.geometry.dispose(); },
  };
}
