// THE VEIL BEFORE THE MOON (the lead's ruling D687, Dec 12, 2026, 6:46 PM MT: by night the Moon ball stands in Haze's and
// Smoke's place, and "the softening is the air's: the veil in front of the ball so the glow comes from the veil, warm
// under Smoke, pale under Haze"). One card that faces the eye, before the stage's row `moon-ball`, drawn after the glass:
// it takes a share of the ball behind it and gives the air's own soft light about it, most at the ball's middle and none
// a little outside it. A LAB FORM (D687: lab only until ruled). The stage says when the ball stands (src/scenes/kind-moon.ts).

import { Camera, CustomBlending, Matrix4, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, Quaternion, Scene, ShaderMaterial, Vector3, type WebGLRenderer } from 'three';
import type { PartPass } from '../index';

/** A kind's veil: the light its air gives at its most (red, green, blue, linear) and the share of the ball it hides at the ball's middle. */
export interface VeilLook {
  tint: readonly [number, number, number];
  cover: number;
}

/**
 * `row`: the stage's row the veil stands before. `pass`: the pass it is drawn in (after the glass). `reach`: the card's
 * width, in ball widths. `wide`: how many times farther the glow reaches across than up (the air lies in layers).
 * `nearer`: how far before the ball's middle the card stands, in ball widths, so the ball's own depth does not hide it.
 * `fall`: the light's fall, two to the power of minus this times the distance in ball radii, squared, from the light's
 * middle. `toLit`: how far from the ball's middle toward its LIT side the light's middle stands, in ball radii: the air
 * glows about the lit crescent, which is the lamp, so the unlit side lies on the glow's slope, between the sky on its two
 * sides, and is never the brightest place (the lead's ruling D790, Dec 12, 2026, 8:37 PM MT: the veil may dim and tint the
 * Moon, it may not make the unlit side brighter than the sky; a light with its most at the ball's middle did).
 * `hold`: the share of the veil's light held back across the ball's own disc, and `holdEdge`: the two distances (ball
 * radii) between which that share goes from whole to none: the ball stands dark against the lit air about it, as a dark
 * moon does, so the unlit side is under the sky beside it by measure (D790).
 * `hide`: the fall of what the veil HIDES, round about the ball's middle: two to the power of minus this times the
 * distance in ball radii to the fourth power, so it is level across the ball and none a little outside it.
 * `edge`: the share of
 * the card's half width over which what is left goes to none at its rim. `byLit`: the share of the light a dark moon and
 * a full moon give. `kinds`: Haze's pale and Smoke's warm. All by eye, first tries.
 */
export const VEIL = {
  // OFF (the lead's D954, Dec 13, 2026, 1:41 AM MT; the family's line in the kinds' file): this form drew a wide halo about the Moon ball under Smoke at 10 PM, which D790 and D819 forbid on main, so
  // `draw` draws nothing and returns 0 while `on` is false. Nothing else of the veil is changed.
  on: false as boolean,
  row: 'moon-ball', pass: 'front', reach: 3.6, wide: 1.4, nearer: 0.6, fall: 1, toLit: 0.25, hold: 0.68, holdEdge: [0.88, 1.06] as readonly [number, number], hide: 0.25, edge: 0.45, byLit: [0.5, 1] as readonly [number, number],
  kinds: { haze: { tint: [0.016, 0.019, 0.026], cover: 0.6 }, smoke: { tint: [0.04, 0.015, 0.002], cover: 0.7 } } as Readonly<Record<'haze' | 'smoke', VeilLook>>,
} as const;

const f = (n: number): string => (Number.isInteger(n) ? `${n}.0` : `${n}`);

export const VEIL_VERT = /* glsl */ `varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/** uVeil: the light at its most (red, green, blue) and the share of what is behind that is hidden at the ball's middle, both already times how much of the Moon stands. uVeilAt: where the light's middle stands, in ball radii to the frame's right of the ball's middle. */
export const VEIL_FRAG = /* glsl */ `precision highp float;
varying vec2 vUv; uniform vec4 uVeil; uniform float uVeilAt;
void main(){
  vec2 rim = (vUv - 0.5) * 2.0, p = rim * ${f(VEIL.reach)};
  float rimK = smoothstep(0.0, ${f(VEIL.edge)}, 1.0 - length(rim));
  float held = 1.0 - ${f(VEIL.hold)} * (1.0 - smoothstep(${f(VEIL.holdEdge[0])}, ${f(VEIL.holdEdge[1])}, length(p)));
  float far = dot(p, p), hide = exp2(-${f(VEIL.hide)} * far * far) * rimK;
  p.x = (p.x - uVeilAt) / ${f(VEIL.wide)};
  gl_FragColor = vec4(uVeil.rgb * exp2(-${f(VEIL.fall)} * dot(p, p)) * rimK * held, uVeil.a * hide);
}`;

/** The share of the veil's light at a lit share of the moon (0 dark to 1 full; untold: whole). */
export function veilByLit(lit: unknown): number {
  const t = typeof lit === 'number' && Number.isFinite(lit) ? Math.min(1, Math.max(0, Math.abs(lit))) : 1;
  return VEIL.byLit[0] + (VEIL.byLit[1] - VEIL.byLit[0]) * t;
}

/** Where the light's middle stands, in ball radii to the frame's right of the ball's middle: toward the lit side, which is the right of a moon that grows (as the family's ball draws it) and the left of one that wanes; untold: growing. */
export function veilToLit(waxing: unknown): number {
  return waxing === false ? -VEIL.toLit : VEIL.toLit;
}

export interface Veil {
  /** Draws the veil before every `moon-ball` of the frame; returns how many it drew. */
  draw(pass: PartPass, look: VeilLook): number;
  dispose(): void;
}

export function createVeil(renderer: WebGLRenderer): Veil {
  // What is drawn lies over the frame: the frame keeps one less the hidden share, and the veil's light is added.
  const material = new ShaderMaterial({ vertexShader: VEIL_VERT, fragmentShader: VEIL_FRAG, transparent: true, depthWrite: false, depthTest: false,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor,
    uniforms: { uVeil: { value: [0, 0, 0, 0] }, uVeilAt: { value: 0 } } });
  const mesh = new Mesh(new PlaneGeometry(1, 1), material); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  const scene = new Scene(); scene.add(mesh);
  const at = new Vector3(), eye = new Vector3(), turn = new Quaternion(), size = new Vector3(), from = new Matrix4();
  return {
    draw(pass: PartPass, look: VeilLook): number {
      let drawn = 0;
      if (!VEIL.on) return drawn;
      for (const object of pass.frame.objects) {
        if (object.part !== VEIL.row) continue;
        // Only the stage's kind Moon carries a numeric `show` (src/scenes/kind-moon.ts); the Moon screen's own ball has none and takes no veil.
        if (typeof object.values.show !== 'number') continue;
        const wide = object.box[0] * object.at.scale[0];
        const show = object.values.show * (object.arrival ? object.arrival.opacity : 1);
        if (!(wide > 0) || !(show > 0)) continue;
        const camera: Camera = pass.camera;
        from.copy(camera.matrixWorld).decompose(eye, turn, size);
        at.set(...object.at.position);
        // Toward the eye by `nearer` ball widths.
        at.add(eye.clone().sub(at).normalize().multiplyScalar(VEIL.nearer * wide));
        mesh.matrix.compose(at, turn, size.set(VEIL.reach * wide, VEIL.reach * wide, 1));
        const light = show * veilByLit(object.values.lit);
        material.uniforms.uVeil!.value = [look.tint[0] * light, look.tint[1] * light, look.tint[2] * light, look.cover * show];
        material.uniforms.uVeilAt!.value = veilToLit(object.values.waxing);
        renderer.render(scene, camera); drawn += 1;
      }
      return drawn;
    },
    dispose() { material.dispose(); mesh.geometry.dispose(); },
  };
}
