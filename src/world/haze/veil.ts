// THE VEIL BEFORE THE MOON (the lead's rulings D687, D790 and D819, Dec 12, 2026: by night the Moon ball stands in Haze's
// and Smoke's place and is seen through the kind's air). One card that faces the eye, before the stage's row `moon-ball`,
// drawn after the glass. It TAKES light, colour by colour, across the ball's own disc and nowhere else: the Moon comes
// through amber under Smoke and pale and dimmer under Haze, the glass stays crisp, and there is no halo about the ball but
// the frame's own glow of the crescent, which takes the same colour (D819: "the kind's tint sits in the body inside it, no
// halo about the ball"). Across the disc alone it gives back a small level of the same colour, the air's own before the
// ball, so the unlit side is not a black hole in a sky the air has lit; that level is set so the unlit side stays under
// the sky beside it BY MEASURE (D790: never brighter than the sky).
// The stage says when the ball stands (src/scenes/kind-moon.ts).

import { Camera, CustomBlending, Matrix4, Mesh, OneFactor, PlaneGeometry, Quaternion, Scene, ShaderMaterial, SrcAlphaFactor, SrcColorFactor, Vector3, ZeroFactor, type WebGLRenderer } from 'three';
import type { PartPass } from '../index';

/**
 * A kind's veil: the share of the Moon's own light it lets THROUGH, colour by colour (red, green, blue). SEEN Dec 12,
 * 2026, 9:26 PM MT on the family's join at 1 to 1: one share for all three left the crescent white and crisp under both
 * kinds, since the crescent is far brighter than white, and a white Moon in an amber glow read as a fire behind the ball.
 * Smoke lets the red through and little of the blue; Haze takes some of every colour and most of the red.
 */
export interface VeilLook {
  through: readonly [number, number, number];
  /** The air's own light before the ball, as a level of what it lets through (so it has the veil's colour): none where the sky beside the ball is as dark as the ball. */
  air: number;
}

/**
 * `row`: the stage's row the veil stands before. `pass`: the pass it is drawn in (after the glass). `reach`: the card's
 * width, in ball widths. `edge`: the two distances from the ball's middle (ball radii) between which what the veil takes
 * goes from whole to none: whole across the ball, none in the sky beside it. `kinds`: Haze's and Smoke's. By eye, first tries.
 */
export const VEIL = {
  row: 'moon-ball', pass: 'front', reach: 1.2, edge: [0.96, 1] as readonly [number, number],
  kinds: { haze: { through: [0.22, 0.26, 0.34], air: 0.0036 }, smoke: { through: [0.2, 0.055, 0.008], air: 0 } } as Readonly<Record<'haze' | 'smoke', VeilLook>>,
} as const;

const f = (n: number): string => (Number.isInteger(n) ? `${n}.0` : `${n}`);

export const VEIL_VERT = /* glsl */ `varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/** uVeil: the share of what is behind that each colour keeps on the ball, and the air's level, both already by how much of the Moon stands. The frame is multiplied by the colour written, and the colour times the alpha written is added. */
export const VEIL_FRAG = /* glsl */ `precision highp float;
varying vec2 vUv; uniform vec4 uVeil;
void main(){
  float past = smoothstep(${f(VEIL.edge[0])}, ${f(VEIL.edge[1])}, length(vUv - 0.5) * ${f(2 * VEIL.reach)});
  gl_FragColor = vec4(mix(uVeil.rgb, vec3(1.0), past), uVeil.a * (1.0 - past));
}`;

/**
 * The share of a colour the frame keeps at a distance from the ball's middle (ball radii), for a share `through` and a Moon
 * that stands by `show`: the share to the power of `show`, as air that thickens evenly takes light. SEEN Dec 12, 2026,
 * 9:48 PM MT at dusk (the sun 4.1 degrees down, 0.37 of the Moon here): with the share mixed evenly toward 1 the three
 * colours kept 0.70, 0.65 and 0.63 under Smoke and the crescent stood white; by the power they keep 0.55, 0.34 and 0.17.
 */
export function veilKeeps(through: number, r: number, show = 1): number {
  const t = Math.min(1, Math.max(0, (r - VEIL.edge[0]) / (VEIL.edge[1] - VEIL.edge[0]))), k = through ** show;
  return k + (1 - k) * t * t * (3 - 2 * t);
}

export interface Veil {
  /** Draws the veil before every `moon-ball` of the frame; returns how many it drew. */
  draw(pass: PartPass, look: VeilLook): number;
  dispose(): void;
}

export function createVeil(renderer: WebGLRenderer): Veil {
  // The frame keeps, colour by colour, what the air lets through, and takes that colour times the air's level; its alpha is left as it stood.
  const material = new ShaderMaterial({ vertexShader: VEIL_VERT, fragmentShader: VEIL_FRAG, transparent: true, depthWrite: false, depthTest: false,
    blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: SrcColorFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor, uniforms: { uVeil: { value: [1, 1, 1, 0] } } });
  const mesh = new Mesh(new PlaneGeometry(1, 1), material); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  const scene = new Scene(); scene.add(mesh);
  const at = new Vector3(), eye = new Vector3(), turn = new Quaternion(), size = new Vector3(), from = new Matrix4();
  return {
    draw(pass: PartPass, look: VeilLook): number {
      let drawn = 0;
      for (const object of pass.frame.objects) {
        if (object.part !== VEIL.row) continue;
        // Only the stage's kind Moon carries a numeric `show` (src/scenes/kind-moon.ts); the Moon screen's own ball has none and takes no veil.
        if (typeof object.values.show !== 'number') continue;
        const wide = object.box[0] * object.at.scale[0];
        const show = object.values.show * (object.arrival ? object.arrival.opacity : 1);
        if (!(wide > 0) || !(show > 0)) continue;
        const camera: Camera = pass.camera;
        // At the ball's own middle, facing the eye (it is drawn with no test of depth), so a place on the card is a place on the ball.
        from.copy(camera.matrixWorld).decompose(eye, turn, size);
        mesh.matrix.compose(at.set(...object.at.position), turn, size.set(VEIL.reach * wide, VEIL.reach * wide, 1));
        material.uniforms.uVeil!.value = [...look.through.map((share) => share ** show), look.air * show];
        renderer.render(scene, camera); drawn += 1;
      }
      return drawn;
    },
    dispose() { material.dispose(); mesh.geometry.dispose(); },
  };
}
