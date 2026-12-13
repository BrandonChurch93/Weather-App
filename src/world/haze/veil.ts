// THE VEIL BEFORE THE MOON (the lead's ruling D687, Dec 12, 2026, 6:46 PM MT: by night the Moon ball stands in Haze's and
// Smoke's place, and "the softening is the air's: the veil in front of the ball so the glow comes from the veil, warm
// under Smoke, pale under Haze"). One card that faces the eye, before the stage's row `moon-ball`, drawn after the glass:
// it takes a share of the ball behind it and gives the air's own soft light about it, most at the ball's middle and none
// a little outside it. A LAB FORM (D687: lab only until ruled). The stage says when the ball stands (src/scenes/kind-moon.ts).

import { Camera, CustomBlending, Matrix4, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, Quaternion, Scene, ShaderMaterial, Vector3, type WebGLRenderer } from 'three';
import type { PartPass } from '../index';

/** A kind's veil: the light its air gives at the ball's middle (red, green, blue, linear) and the share of the ball it hides there. */
export interface VeilLook {
  tint: readonly [number, number, number];
  cover: number;
}

/**
 * `row`: the stage's row the veil stands before. `pass`: the pass it is drawn in (after the glass). `reach`: the card's
 * width, in ball widths. `wide`: how many times farther the glow reaches across than up (the air lies in layers).
 * `nearer`: how far before the ball's middle the card stands, in ball widths, so the ball's own depth does not hide it.
 * `fall`: the glow's fall, two to the power of minus this times the distance in ball radii, squared. `edge`: the share of
 * the card's half width over which what is left goes to none at its rim. `byLit`: the share of the light a dark moon and
 * a full moon give. `kinds`: Haze's pale and Smoke's warm. All by eye, first tries.
 */
export const VEIL = {
  row: 'moon-ball', pass: 'front', reach: 3.6, wide: 1.4, nearer: 0.6, fall: 1.5, edge: 0.3, byLit: [0.5, 1] as readonly [number, number],
  kinds: { haze: { tint: [0.019, 0.022, 0.03], cover: 0.4 }, smoke: { tint: [0.055, 0.017, 0.004], cover: 0.55 } } as Readonly<Record<'haze' | 'smoke', VeilLook>>,
} as const;

const f = (n: number): string => (Number.isInteger(n) ? `${n}.0` : `${n}`);

export const VEIL_VERT = /* glsl */ `varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/** uVeil: the light at the ball's middle (red, green, blue) and the share of what is behind that is hidden there, both already times how much of the Moon stands. */
export const VEIL_FRAG = /* glsl */ `precision highp float;
varying vec2 vUv; uniform vec4 uVeil;
void main(){
  vec2 rim = (vUv - 0.5) * 2.0, p = rim * ${f(VEIL.reach)};
  p.x /= ${f(VEIL.wide)};
  float g = exp2(-${f(VEIL.fall)} * dot(p, p)) * smoothstep(0.0, ${f(VEIL.edge)}, 1.0 - length(rim));
  gl_FragColor = vec4(uVeil.rgb * g, uVeil.a * g);
}`;

/** The share of the veil's light at a lit share of the moon (0 dark to 1 full; untold: whole). */
export function veilByLit(lit: unknown): number {
  const t = typeof lit === 'number' && Number.isFinite(lit) ? Math.min(1, Math.max(0, Math.abs(lit))) : 1;
  return VEIL.byLit[0] + (VEIL.byLit[1] - VEIL.byLit[0]) * t;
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
    uniforms: { uVeil: { value: [0, 0, 0, 0] } } });
  const mesh = new Mesh(new PlaneGeometry(1, 1), material); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  const scene = new Scene(); scene.add(mesh);
  const at = new Vector3(), eye = new Vector3(), turn = new Quaternion(), size = new Vector3(), from = new Matrix4();
  return {
    draw(pass: PartPass, look: VeilLook): number {
      let drawn = 0;
      for (const object of pass.frame.objects) {
        if (object.part !== VEIL.row) continue;
        const wide = object.box[0] * object.at.scale[0];
        const show = (typeof object.values.show === 'number' ? object.values.show : 1) * (object.arrival ? object.arrival.opacity : 1);
        if (!(wide > 0) || !(show > 0)) continue;
        const camera: Camera = pass.camera;
        from.copy(camera.matrixWorld).decompose(eye, turn, size);
        at.set(...object.at.position);
        // Toward the eye by `nearer` ball widths.
        at.add(eye.clone().sub(at).normalize().multiplyScalar(VEIL.nearer * wide));
        mesh.matrix.compose(at, turn, size.set(VEIL.reach * wide, VEIL.reach * wide, 1));
        const light = show * veilByLit(object.values.lit);
        material.uniforms.uVeil!.value = [look.tint[0] * light, look.tint[1] * light, look.tint[2] * light, look.cover * show];
        renderer.render(scene, camera); drawn += 1;
      }
      return drawn;
    },
    dispose() { material.dispose(); mesh.geometry.dispose(); },
  };
}
