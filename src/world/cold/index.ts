// COLD'S RING OF LIGHT (`cold-halo`; kit/spec/MOTION.md 3.18: "inside a ring of light with a bright spot at its left
// and right (the sculpture's own ring, in the shape of a halo with two sundogs)"; "the ring and its two bright spots
// shimmer ±6%"; the event `pulse`: "the ring and its two bright spots brighten 20% over 1 beat and ease back over 2
// beats"; under reduced motion "the ring steady"; approved Showcase Cold). A FIRST FORM, well under the picture: one
// upright card in the square box the scene hands, a little behind the crystal, that adds light and hides nothing. On
// it a thin ring, sharp and faintly red on its inner edge and soft outward, brighter over the top and fading toward
// the sea; at its left and right a bright spot, red on the side nearest the middle, with a pale tail outward along the
// level. The ring is grained by the frame's own noise tile (read and never written), so it looks made of dust and not
// drawn with a pen. No lamp of its own: the hue of the frame's sun on one level set here.
import { AdditiveBlending, Camera, DoubleSide, Euler, Matrix4, Mesh, PlaneGeometry, Quaternion, Scene, ShaderMaterial, Vector3, Vector4, type WebGLRenderer } from 'three';
import type { WorldEvent, WorldFrame, WorldObject } from '../../core/frame';
import type { PartContext, PartDrawer, PartFactory, PartPass, PassName } from '../index';
import { glassOfFrame } from '../glass/dress';
import { MOTION } from '../shared/motion';

/** The ring's numbers. Starting numbers, read by eye on stills beside the approved picture; none is exact. */
export const HALO = {
  part: 'cold-halo',
  /** The ring's radius as a share of half the box, and its two widths (the same share): the sharp inner side, the soft outer side. */
  radius: 0.7, inner: 0.016, outer: 0.075,
  /** How much of the ring stands at its foot against its top (the picture's ring is lost in the sea's haze), and where on the card's height the change lies. */
  foot: 0.12, footV: [0.2, 0.62],
  /** The two bright spots: their size (share of half the box), the tail's length outward and its thinness, and the tail's share of the spot. */
  spot: 0.035, tail: 0.11, tailThin: 0.012, tailShare: 0.5,
  /** The light's levels: the ring's and a spot's (the frame's white is about 16). */
  ringLevel: 1.3, spotLevel: 6,
  /** The colours: the ring's cold white, and the red of its inner edge and of a spot's near side (STATED in MOTION 3.18: "reddish on its inner edge", "red on the side nearest it"). */
  white: [0.9, 0.95, 1], red: [1, 0.62, 0.42], redShare: 0.55,
  /** The grain: the tile's lengths across the card, and the share of the ring it takes away where it is low. */
  grain: 9, grainShare: 0.5,
  /** MOTION 3.18: "shimmer ±6%", this many times a loop; the ring's and the spots' shimmers stand apart by a quarter turn. */
  shimmer: 0.06, shimmers: 3,
  /** The event `pulse`: "brighten 20% over 1 beat and ease back over 2 beats; 3 beats in all". */
  pulse: 'pulse', pulseGain: 0.2, pulseRise: 1 / 3,
  /** The card's own edge: the share of half the box over which the light is gone before the box ends. */
  edge: 0.1,
  /** The passes: in the sea's image and behind the glass, so the crystal stands before its ring. */
  passes: ['mirror', 'behind'] as readonly PassName[],
} as const;

const H = HALO;
const RAD = Math.PI / 180;
const f = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const v3 = (c: readonly number[]): string => `vec3(${c.map(f).join(', ')})`;

export const HALO_VERT = /* glsl */ `varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

// uGain: the ring's gain, the spots' gain, the loop's share, how much of it shows (the arrival).
export const HALO_FRAG = /* glsl */ `precision highp float;
varying vec2 vUv; uniform highp sampler3D uVapourNoise; uniform vec3 uSunCol; uniform vec4 uGain;
vec3 topOne(vec3 c){ return c / max(max(c.r, c.g), max(c.b, 1e-6)); }
float bell(float x, float w){ float t = x / w; return exp(-t * t); }
void main(){
  vec2 p = (vUv - 0.5) * 2.0;
  float r = length(p), d = r - ${f(H.radius)};
  // The ring: sharp inside, soft outside; the red stands on the inner side.
  float ring = d < 0.0 ? bell(d, ${f(H.inner)}) : bell(d, ${f(H.outer)});
  float warm = ${f(H.redShare)} * (d < 0.0 ? 1.0 : bell(d, ${f(H.inner)} * 2.0));
  float stands = mix(${f(H.foot)}, 1.0, smoothstep(${f(H.footV[0])}, ${f(H.footV[1])}, vUv.y));
  float grain = texture(uVapourNoise, vec3(vUv * ${f(H.grain)}, 0.37 + 0.25 * uGain.z)).a;
  float dust = 1.0 - ${f(H.grainShare)} * (1.0 - smoothstep(0.35, 0.65, grain));
  // The two bright spots, on the ring at the level of its middle.
  float ax = abs(p.x) - ${f(H.radius)};
  float spot = bell(length(vec2(ax, p.y)), ${f(H.spot)});
  float tail = ax > 0.0 ? ${f(H.tailShare)} * bell(ax, ${f(H.tail)}) * bell(p.y, ${f(H.tailThin)} * (1.0 + 3.0 * ax / ${f(H.tail)})) : 0.0;
  float near = ${f(H.redShare)} * (1.0 - smoothstep(-${f(H.spot)} * 1.5, 0.0, ax));
  vec3 sun = topOne(uSunCol);
  vec3 col = ${f(H.ringLevel)} * uGain.x * ring * stands * dust * mix(${v3(H.white)}, ${v3(H.red)}, warm)
           + ${f(H.spotLevel)} * uGain.y * (spot * mix(${v3(H.white)}, ${v3(H.red)}, near) + tail * ${v3(H.white)});
  float edge = 1.0 - smoothstep(1.0 - ${f(H.edge)}, 1.0, max(abs(p.x), abs(p.y)));
  gl_FragColor = vec4(col * sun * edge * uGain.w, 1.0);
}`;

/** The loop's share of a frame, 0 to 1. */
export const loopOf = (frame: WorldFrame): number => (((frame.motionBars / MOTION.loopBars) % 1) + 1) % 1;

/** The shimmer's gain at a share of the loop: a whole number of turns a loop, so the loop closes; `turn` sets the ring and the spots apart. Steady under reduced motion. */
export function shimmerAt(loop: number, turn: number, reducedMotion: boolean): number {
  return reducedMotion ? 1 : 1 + H.shimmer * Math.sin(2 * Math.PI * (H.shimmers * loop + turn));
}

/** The event `pulse` as a gain: up by `pulseGain` over the event's first third, eased back over the rest; 1 with no event. */
export function pulseAt(events: readonly WorldEvent[] | undefined): number {
  const event = (events ?? []).find((one) => one.name === H.pulse && !one.waiting);
  if (!event) return 1;
  const ease = (t: number): number => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };
  const up = event.share < H.pulseRise ? ease(event.share / H.pulseRise) : 1 - ease((event.share - H.pulseRise) / (1 - H.pulseRise));
  return 1 + H.pulseGain * up * event.strength;
}

/** The card's model: the object's own box, upright in the object's frame. */
export function haloModel(object: WorldObject, into = new Matrix4()): Matrix4 {
  const [rx, ry, rz] = object.at.rotation, [px, py, pz] = object.at.position;
  return into.compose(new Vector3(px, py, pz), new Quaternion().setFromEuler(new Euler(rx * RAD, ry * RAD, rz * RAD, 'XYZ')),
    new Vector3(object.box[0] * object.at.scale[0], object.box[1] * object.at.scale[1], 1));
}

/** The drawer: one card an object. */
export function createHaloDrawer(context: PartContext): PartDrawer {
  const { renderer } = context;
  const material = new ShaderMaterial({ vertexShader: HALO_VERT, fragmentShader: HALO_FRAG, transparent: true, blending: AdditiveBlending, depthWrite: false, depthTest: true, side: DoubleSide,
    uniforms: { uGain: { value: new Vector4(1, 1, 0, 1) } } });
  const mesh = new Mesh(new PlaneGeometry(1, 1), material); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  const scene = new Scene(); scene.add(mesh);
  const door = new Camera();
  let made = false, cards = 0;
  // The frame's own light and noise: the glass's very uniforms, read and never written (glassOfFrame).
  const lit = (): boolean => {
    const frame = glassOfFrame(renderer), u = material.uniforms;
    if (!frame?.uSunCol || !frame.uVapourNoise) return false;
    u.uSunCol = frame.uSunCol; u.uVapourNoise = frame.uVapourNoise;
    return true;
  };
  return {
    passes: H.passes,
    draw(pass: PartPass) {
      if (pass.name === 'mirror') cards = 0;
      if (pass.objects.length === 0 || !lit()) return;
      const frame = pass.frame, loop = loopOf(frame), still = frame.reducedMotion === true, pulse = pulseAt(frame.events);
      for (const object of pass.objects) {
        if (!(object.box[0] * object.at.scale[0] > 0) || !(object.box[1] * object.at.scale[1] > 0)) continue;
        const show = object.arrival ? object.arrival.glass * object.arrival.opacity : 1;
        if (!(show > 0)) continue;
        (material.uniforms.uGain!.value as Vector4).set(shimmerAt(loop, 0, still) * pulse, shimmerAt(loop, 0.25, still) * pulse, loop, show);
        haloModel(object, mesh.matrix);
        renderer.render(scene, pass.camera); made = true; cards += 1;
      }
    },
    info: () => ({ part: H.part, cards }),
    // THE DOOR BEHIND THE PRELOADER (../index.ts, `warmBuffers`): one ask with the card at no size, so no pixel is
    // drawn: the program and the card's buffers are made here, and none on the frame where the ring arrives.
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

/** Gives Cold's built parts their drawers. */
export function registerColdParts(register: (name: string, factory: PartFactory, without?: (frame: WorldFrame) => boolean) => void): void {
  register(H.part, createHaloDrawer);
}
