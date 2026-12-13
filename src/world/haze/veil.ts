// THE VEIL BEFORE THE MOON (the lead's rulings D687, D790 and D819, Dec 12, 2026: by night the Moon ball stands in Haze's
// and Smoke's place and is seen through the kind's air). One card that faces the eye, before the stage's row `moon-ball`,
// drawn after the glass. It TAKES light, colour by colour, across the ball's own disc and nowhere else: the Moon comes
// through amber under Smoke and pale and dimmer under Haze, the glass stays crisp, and there is no halo about the ball but
// the frame's own glow of the crescent, which takes the same colour (D819: "the kind's tint sits in the body inside it, no
// halo about the ball"). Across the disc alone it gives back a share of the sky that stands behind the ball, as much as
// it took, so the unlit side is not a black hole in a sky the air has lit; that share is set so the unlit side stays just
// under the sky beside it BY MEASURE (D790: never brighter than the sky).
// The stage says when the ball stands (src/scenes/kind-moon.ts).

import { AddEquation, Camera, CustomBlending, Matrix4, MaxEquation, Mesh, OneFactor, PlaneGeometry, Quaternion, ReverseSubtractEquation, Scene, ShaderMaterial, SrcColorFactor, Vector3, ZeroFactor, type WebGLRenderer } from 'three';
import type { PartPass } from '../index';

/**
 * A kind's veil: the share of the Moon's own light it lets THROUGH, colour by colour (red, green, blue). SEEN Dec 12,
 * 2026, 9:26 PM MT on the family's join at 1 to 1: one share for all three left the crescent white and crisp under both
 * kinds, since the crescent is far brighter than white, and a white Moon in an amber glow read as a fire behind the ball.
 * Smoke lets the red through and little of the blue; Haze takes some of every colour and most of the red.
 */
export interface VeilLook {
  through: readonly [number, number, number];
  /** Of the sky behind the ball that the air takes, the share it gives back, once the Moon is here by `VEIL.airBy`. By measure at the ball's rim (Dec 12, 2026, 11:42 PM MT): the glass under Haze stands at 0.75 of the sky beside it and under Smoke at 1.45 (it gathers the lit bank), so on main alone Haze gave back nearly all it took and Smoke 0.89. With the family's ball drawn at its kind's own share (`KIND_MOON_AIR`, 12:38 AM MT Dec 13) the glass shows less of the bank and both give back the same. With all of it Haze's unlit side stood 0.3 of a level (of 255) over the sky at 10 PM on Desktop. */
  air: number;
}

/**
 * `row`: the stage's row the veil stands before. `pass`: the pass it is drawn in (after the glass). `reach`: the card's
 * width, in ball widths. `edge`: the two distances from the ball's middle (ball radii) between which what the veil takes
 * goes from whole to none: whole across the ball, none in the sky beside it. `airBy`: the share of the Moon here at which
 * a kind's `air` is whole (before the Moon comes the air gives back all it takes, so no disc stands in a sky with no Moon).
 * `kinds`: Haze's and Smoke's. By eye, first tries.
 * `body`, `ring`, `taps`, `under` (lab, the lead's D959, SEEN Dec 13, 2026, 2:05 AM MT at 4 times the light: inside
 * Smoke's ball a red lumpy band stood over its middle, 18.4 where the sky beside is 8.7 at 10 PM. Cause, by knock-out:
 * with no billow drawn the ball is clean; the glass is a lens, it gathers the lit bank from round it, upside down and
 * small, and the veil let 0.2 of its red through. An unlit Moon is a dark body and hides what is behind it): before it
 * takes its share the veil takes away, inside `body[0]` of the ball's radius and eased to none by `body[1]` (so the
 * glass's rim stays crisp), all light up to `under` times the brightest of `taps` places of the picture behind, on a
 * ring `ring` ball radii round the ball's middle. What the bank can put in the glass is no brighter than the bank, so
 * the band goes and the crescent, far brighter, stays.
 */
export const VEIL = {
  row: 'moon-ball', pass: 'front', reach: 1.2, edge: [1, 1.03] as readonly [number, number], airBy: 0.3,
  body: [0.9, 0.98] as readonly [number, number], ring: 1.5, taps: 8, under: 1,
  kinds: { haze: { through: [0.24, 0.29, 0.4], air: 0.94 }, smoke: { through: [0.2, 0.092, 0.012], air: 0.94 } } as Readonly<Record<'haze' | 'smoke', VeilLook>>,
} as const;

const f = (n: number): string => (Number.isInteger(n) ? `${n}.0` : `${n}`);

export const VEIL_VERT = /* glsl */ `varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/** uVeil: the share each colour keeps on the ball, and the share of what it took that the air gives back (`veilAir`). uGive: one over the picture's width and height, and which of the draws this is: 0 writes what the frame is multiplied by, 1 what is added (the sky behind the ball times what was taken), 2 what is taken away inside the body (the brightest of the picture behind on the ring), 3 nothing (the floor). uBall: the ball's middle and radius in the picture behind (shares of its width; the radius up is that times `uBall.w`). */
export const VEIL_FRAG = /* glsl */ `precision highp float;
varying vec2 vUv; uniform vec4 uVeil, uBall; uniform vec3 uGive; uniform sampler2D uBehind;
void main(){
  float r = length(vUv - 0.5) * ${f(2 * VEIL.reach)};
  if (uGive.z > 2.5) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
  if (uGive.z > 1.5) {
    vec3 most = vec3(0.0);
    for (int i = 0; i < ${VEIL.taps}; i++) {
      float a = ${f(6.283185307179586 / VEIL.taps)} * float(i);
      most = max(most, texture2D(uBehind, uBall.xy + ${f(VEIL.ring)} * uBall.z * vec2(cos(a), sin(a) * uBall.w)).rgb);
    }
    gl_FragColor = vec4(${f(VEIL.under)} * most * (1.0 - smoothstep(${f(VEIL.body[0])}, ${f(VEIL.body[1])}, r)), 1.0);
    return;
  }
  float past = smoothstep(${f(VEIL.edge[0])}, ${f(VEIL.edge[1])}, r);
  vec3 keep = mix(uVeil.rgb, vec3(1.0), past);
  // Inside the body nothing of the sky comes through, so there the air gives back its share of all of it, and the unlit side stands at that share of the sky beside it.
  vec3 took = mix(1.0 - keep, vec3(1.0), 1.0 - smoothstep(${f(VEIL.body[0])}, ${f(VEIL.body[1])}, r));
  gl_FragColor = vec4(mix(keep, texture2D(uBehind, gl_FragCoord.xy * uGive.xy).rgb * took * uVeil.a, uGive.z), 1.0);
}`;

/**
 * The share of a colour the frame keeps at a distance from the ball's middle (ball radii), for a share `through`: the
 * share across the ball, all of it past the edge. The share does not go by how much of the Moon is here: the ball comes in
 * by its own measure under air that is as thick as it will be. SEEN Dec 12, 2026, 10:27 PM MT (the lead's D848): with the
 * share eased by the Moon's coming the crescent stood cream at dusk and orange by night.
 */
export function veilKeeps(through: number, r: number): number {
  const t = Math.min(1, Math.max(0, (r - VEIL.edge[0]) / (VEIL.edge[1] - VEIL.edge[0])));
  return through + (1 - through) * t * t * (3 - 2 * t);
}

/** The share of what it takes that a kind's air gives back, with `show` of the Moon here: all of it with no Moon, the kind's `air` from `VEIL.airBy` on. */
export function veilAir(air: number, show: number): number {
  return 1 + (air - 1) * Math.min(1, Math.max(0, show) / VEIL.airBy);
}

export interface Veil {
  /** Draws the veil before every `moon-ball` of the frame; returns how many it drew. */
  draw(pass: PartPass, look: VeilLook): number;
  dispose(): void;
}

export function createVeil(renderer: WebGLRenderer): Veil {
  // Four draws (the blend's factors and equation are set at each; the first two are the body's, see `VEIL.body`): the frame keeps, colour by colour, what the air lets through; then it takes the sky behind the ball times what the air took; its alpha is left as it stood.
  const material = new ShaderMaterial({ vertexShader: VEIL_VERT, fragmentShader: VEIL_FRAG, transparent: true, depthWrite: false, depthTest: false,
    blending: CustomBlending, blendSrc: ZeroFactor, blendDst: SrcColorFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor, blendEquationAlpha: AddEquation, uniforms: { uVeil: { value: [1, 1, 1, 0] }, uGive: { value: [1, 1, 0] }, uBall: { value: [0.5, 0.5, 0, 1] }, uBehind: { value: null } } });
  const mesh = new Mesh(new PlaneGeometry(1, 1), material); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  const scene = new Scene(); scene.add(mesh);
  const at = new Vector3(), eye = new Vector3(), turn = new Quaternion(), size = new Vector3(), from = new Matrix4(), mid = new Vector3(), side = new Vector3();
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
        const behind = pass.shared.behind;
        if (behind === null) continue;
        const image = behind.image as { width: number; height: number };
        material.uniforms.uVeil!.value = [...look.through, veilAir(look.air, show)];
        material.uniforms.uBehind!.value = behind;
        // The ball's middle and radius in the picture behind: the card's own middle and a place one radius to the eye's right, through the camera.
        mid.set(...object.at.position).project(camera);
        side.set(1, 0, 0).applyQuaternion(turn).multiplyScalar(wide / 2).add(at).project(camera);
        material.uniforms.uBall!.value = [0.5 + 0.5 * mid.x, 0.5 + 0.5 * mid.y, 0.5 * Math.abs(side.x - mid.x), image.width / image.height];
        // Four draws: the body hides what the glass gathered (the frame less the brightest behind, then never under nothing); then the frame keeps what the air lets through, then takes the air's own light.
        for (const give of [2, 3, 0, 1]) {
          material.uniforms.uGive!.value = [1 / image.width, 1 / image.height, give];
          material.blendEquation = give === 2 ? ReverseSubtractEquation : give === 3 ? MaxEquation : AddEquation;
          material.blendSrc = give ? OneFactor : ZeroFactor; material.blendDst = give ? OneFactor : SrcColorFactor;
          renderer.render(scene, camera);
        }
        drawn += 1;
      }
      return drawn;
    },
    dispose() { material.dispose(); mesh.geometry.dispose(); },
  };
}
