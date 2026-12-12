// THE HEAT SHIMMER OF HOT (kit/spec/MOTION.md 3.17, the leading move: "Rings of bent light leave the orb's edge, widen
// to 1.6 times the orb's radius over 4 beats, rise a little and fade; two are alive at once. Everything seen through
// them wobbles, the horizon most"; kit/03-METHOD.md part 7: "the picture behind is read at a place shifted by the slope
// of a rising noise"). A first form, Dec 12, 2026 (order 278: on main it was drawn nowhere and held no row).
// It has no object of its own: it stands round every `hot-orb` the frame holds, on one upright card a little behind the
// sculpture's plane, drawn after the glass (the pass `front`) WITH the depth test, so the ball, the rays and the
// thermometer hide it and it shows between and round them. What it draws is a DIFFERENCE added to the scene: the
// picture behind read at the bent place less the same picture read straight, so where no ring stands it adds nothing,
// and what the glass pass drew over the sky (the haze) keeps its place. Along a thin wandering line inside each ring
// (picture Hot: wavy lines of light round the orb) the picture behind is given back a share brighter, as bent light
// gathers into a caustic: the light is the picture's own there (no lamp and no tint of its own). Nothing here reads a clock: a ring's age is the loop's share,
// two slots, each born twice a loop (4 beats of the loop's 8), so the loop closes by construction.
import { Camera, CustomBlending, Mesh, OneFactor, PlaneGeometry, Scene, ShaderMaterial, Vector2, type WebGLRenderer } from 'three';
import type { WorldFrame } from '../../core/frame';
import type { PartContext, PartDrawer, PartPass } from '../index';
import { glassOfFrame } from '../glass/dress';

/** The shimmer's numbers. */
export const SHIMMER = {
  /** The part whose objects it stands round (the family's orb of Hot; read, never written). */
  of: 'hot-orb',
  /** The orb's radius, a share of that object's width: the glass ball's share of the sculpture's width (the family's SUN_SHAPE.ballShare, 0.295) over the orb's box's share of it (the scene's ORB.w, 0.5); tests/cloud-shimmer.test.ts holds the two together. */
  orbShare: 0.59,
  /** A ring leaves at the orb's edge and widens to this many radii (MOTION 3.17). */
  reach: 1.6,
  /** Lives a loop of each slot (4 beats of a loop of 8), and the slots a level draws (MOTION 3.17: two alive at once; medium keeps one). */
  lives: 2, slots: { final: 2, high: 2, medium: 1, low: 0 },
  /** A ring rises this many radii over its life. */
  rise: 0.12,
  /** The band's half width, in radii, at birth and at its end (it widens as it thins). */
  wide: [0.05, 0.13],
  /** The shares of its life a ring comes up over and falls over. */
  comeUp: 0.12, fall: 0.55,
  /** The most the picture behind is shifted, in px of a frame 1920 px wide (MOTION 3.17: "no more than 2 px at large size"). */
  bendPx: 2, atWidth: 1920,
  /** The rising noise: tiles across one radius, whole tiles it rises a loop, the step its slope is read over (tiles). */
  tiles: 0.55, rises: 1, step: 0.02,
  /** The slope that gives the whole shift (the tile's red differs by about this over one step). */
  slopeFull: 0.05,
  /** The line of light inside each band: its half width in radii at birth and at its end, and how far the noise lets it wander off the ring's round (radii, edge to edge). */
  line: [0.012, 0.03], wander: 0.18,
  /** The line's light: this share MORE of the picture behind's own light where the line stands (bent light gathered, as a caustic is; no light of its own). Under reduced motion the rings are this light alone. */
  light: 0.9,
  /** The card stands this share of the orb's width behind the sculpture's plane, and is this many reaches wide (room for the rise and the band). */
  behind: 0.3, room: 1.3,
  /** The pass it is drawn in. */
  passes: ['front'],
} as const;

const H = SHIMMER;
const f = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));

/** A ring's age for a share of the loop: slot `slot` of `SHIMMER.slots`, 0 at birth to 1 at its end. */
export function ringAge(loop: number, slot: number): number {
  const a = H.lives * loop + slot / 2;
  return a - Math.floor(a);
}
/** A ring at an age: its radius in orb radii, its rise in radii, its band's half width, its strength (0 at birth and at its end). */
export function ringAt(age: number): { radius: number; rise: number; wide: number; strength: number } {
  const up = Math.min(Math.max(age / H.comeUp, 0), 1), down = Math.min(Math.max((1 - age) / H.fall, 0), 1);
  return { radius: 1 + (H.reach - 1) * age, rise: H.rise * age, wide: H.wide[0] + (H.wide[1] - H.wide[0]) * age, strength: up * up * (3 - 2 * up) * down * down * (3 - 2 * down) };
}
/** The most the picture behind is shifted on a frame `width` px wide, in px. */
export function bendOf(width: number, reducedMotion: boolean): number {
  return reducedMotion ? 0 : (H.bendPx * width) / H.atWidth;
}

/** The card's text: a point's place in orb radii from the orb's middle goes to the fragment. */
export const SHIMMER_VERT = /* glsl */ `varying vec2 vRing;
void main(){
  vRing = position.xy * ${f(2 * H.reach * H.room)};
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
export const SHIMMER_FRAG = /* glsl */ `precision highp float;
varying vec2 vRing; uniform sampler2D uBehind; uniform highp sampler3D uVapourNoise; uniform vec2 uRT; uniform float uLoop, uBend, uSlots, uShow;
void main(){
  // THE RISING NOISE: one read gives the line its wander, two more its slope.
  vec3 q = vec3(vRing * ${f(H.tiles)}, 0.37); q.y -= ${f(H.rises)} * uLoop * step(1e-6, uBend);
  float n = texture(uVapourNoise, q).r, band = 0.0, line = 0.0;
  for (int k = 0; k < 2; k++) {
    float slot = float(k), age = fract(${f(H.lives)} * uLoop + 0.5 * slot);
    float live = smoothstep(0.0, ${f(H.comeUp)}, age) * smoothstep(0.0, ${f(H.fall)}, 1.0 - age) * step(slot + 0.5, uSlots);
    vec2 off = (length(vRing - vec2(0.0, ${f(H.rise)} * age)) - 1.0 - ${f(H.reach - 1)} * age + ${f(H.wander)} * (n - 0.5)) / mix(vec2(${f(H.wide[0])}, ${f(H.line[0])}), vec2(${f(H.wide[1])}, ${f(H.line[1])}), age);
    off *= off;
    band += exp2(-off.x) * live; line += exp2(-off.y) * live;
  }
  band = min(band, 1.0) * uShow; line = min(line, 1.0) * uShow;
  vec2 at = gl_FragCoord.xy / uRT, bent = at;
  if (band < 0.002) discard;
  if (uBend > 0.0) {
    vec2 slope = (vec2(texture(uVapourNoise, q + vec3(${f(H.step)}, 0.0, 0.0)).r, texture(uVapourNoise, q + vec3(0.0, ${f(H.step)}, 0.0)).r) - n) / ${f(H.slopeFull)};
    bent += uBend * band * slope / (max(1.0, length(slope)) * uRT);
  }
  // THE DIFFERENCE: the picture behind at the bent place less the same picture straight, and along the line a share more of that picture's own light.
  vec3 seen = texture(uBehind, bent).rgb;
  gl_FragColor = vec4(seen * (1.0 + ${f(H.light)} * line) - texture(uBehind, at).rgb, 0.0);
}`;

/** The shimmer's drawer: the rings round every orb of Hot the frame holds. */
export function createShimmerDrawer({ renderer }: PartContext): PartDrawer {
  const material = new ShaderMaterial({ vertexShader: SHIMMER_VERT, fragmentShader: SHIMMER_FRAG, transparent: true, depthWrite: false, depthTest: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneFactor,
    uniforms: { uBehind: { value: null }, uRT: { value: new Vector2(1, 1) }, uBend: { value: 0 }, uSlots: { value: 0 }, uShow: { value: 0 } } });
  const mesh = new Mesh(new PlaneGeometry(1, 1), material); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  const scene = new Scene(); scene.add(mesh);
  const door = new Camera();
  let made = false;
  // The frame's own light, loop and noise: the glass's very uniforms, read and never written (glassOfFrame). The loop is
  // the vapour's own (half rate under the reduced-motion word, closing over two loops): a ring's two lives a loop stay whole.
  const lit = (): boolean => {
    const frame = glassOfFrame(renderer), u = material.uniforms;
    if (frame) { u.uLoop = frame.uVLoop ?? frame.uLoop!; u.uVapourNoise = frame.uVapourNoise!; if (frame.uRT) u.uRT = frame.uRT; }
    return !!frame;
  };
  return {
    passes: H.passes,
    draw(pass: PartPass) {
      const slots = H.slots[pass.frame.format.tier], u = material.uniforms;
      if (slots === 0 || !pass.shared.behind || !lit()) return;
      u.uBehind!.value = pass.shared.behind; u.uSlots!.value = slots;
      u.uBend!.value = bendOf((u.uRT!.value as Vector2).x, pass.frame.reducedMotion);
      for (const o of pass.frame.objects) {
        if (o.part !== H.of) continue;
        const w = o.box[0] * o.at.scale[0], side = 2 * H.reach * H.room * H.orbShare * w;
        u.uShow!.value = o.arrival ? o.arrival.glass * o.arrival.opacity : 1;
        mesh.matrix.makeScale(side, side, 1).setPosition(o.at.position[0], o.at.position[1], o.at.position[2] - H.behind * w);
        renderer.render(scene, pass.camera); made = true;
      }
    },
    // THE DOOR BEHIND THE PRELOADER (../index.ts, warmBuffers): one ask with the card at no size, so the program is made there and no pixel is drawn.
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

/** The shimmer's word: yes where the frame holds an orb of Hot. */
export const shimmerStands = (frame: WorldFrame): boolean => frame.objects.some((one) => one.part === H.of);
