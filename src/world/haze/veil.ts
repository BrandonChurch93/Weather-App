// THE VEIL BEFORE THE MOON (the lead's rulings D687, D790 and D819, Dec 12, 2026: by night the Moon ball stands in Haze's
// and Smoke's place and is seen through the kind's air). One card that faces the eye, before the stage's row `moon-ball`,
// drawn after the glass. It TAKES light, colour by colour, across the ball's own disc and nowhere else: the Moon comes
// through amber under Smoke and pale and dimmer under Haze, the glass stays crisp, and there is no halo about the ball but
// the frame's own glow of the crescent, which takes the same colour (D819: "the kind's tint sits in the body inside it, no
// halo about the ball"). Across the disc alone it gives back a share of the sky that stands behind the ball, as much as
// it took, so the unlit side is not a black hole in a sky the air has lit; that share is set so the unlit side stays just
// under the sky beside it BY MEASURE (D790: never brighter than the sky).
// By night under Haze a lid goes before it (row 509, Dec 14, 2026; `VEIL.back`): the unlit glass is held at or under its
// own share of the sky straight behind it, so the lit band the glass gathers is no streak across the unlit side.
// The stage says when the ball stands (src/scenes/kind-moon.ts).

import { AddEquation, Camera, CustomBlending, Matrix4, Mesh, MinEquation, OneFactor, PlaneGeometry, Quaternion, Scene, ShaderMaterial, SphereGeometry, SrcColorFactor, Vector3, ZeroFactor, type WebGLRenderer } from 'three';
import { hoverLift } from '../family/motion';
import type { PartPass } from '../index';
import { MOTION } from '../shared/motion';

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
 * THE LID (row 509, Dec 14, 2026; `lid` of the draw). By night the ball's glass gathers Haze's lit band into one level
 * streak across the unlit side, brighter than the sky (D790 asks for under). `back`: across the ball's unlit glass the
 * frame is held at or under this share of the sky straight behind it (the glass's own share by measure, Dec 12, 2026:
 * 0.75 under Haze), so nothing is lit and nothing stands under the glass's own level. `lidEdge`: the two distances from
 * the ball's middle (ball radii) between which the lid goes from whole to none, inside the rim's lit line (MEASURED
 * 4:29 AM MT on Desktop, iPad and iPhone at 10 PM: the line stands from 0.96 of the radius out; on iPhone the streak
 * runs to it). `lidNear`: how far before the ball's own glass the lid's ball stands, in ball radii: it is drawn with the
 * test of depth, before the ball and behind the lit part, which the family draws nearer the eye by 0.02 of a radius at
 * the least (`MOON_BALL.screen.nearerFlat`), so the crescent's lit body keeps every level it had (SEEN about 4:12 AM MT
 * with a card and no test: its dim inner side 11 levels down. MEASURED 4:35 AM MT with the test, at 10 PM on three
 * layouts: of main's pixels over 100 of 255 in the disc none changed; on Desktop 14 pixels of the thin line along its
 * inner edge fall 20 to 82, not told apart by eye at 8 to 1). `lidFine`: the ball's segments round and half as many down.
 * `lidLeast`: the least share of the lid the sky is divided by (none of it leaves the frame as it stood).
 */
export const VEIL = {
  row: 'moon-ball', pass: 'front', reach: 1.2, edge: [1, 1.03] as readonly [number, number], airBy: 0.3,
  back: 0.75, lidEdge: [0.92, 0.96] as readonly [number, number], lidNear: 0.01, lidFine: 48, lidLeast: 0.001,
  kinds: { haze: { through: [0.24, 0.29, 0.4], air: 0.94 }, smoke: { through: [0.2, 0.092, 0.012], air: 0.94 } } as Readonly<Record<'haze' | 'smoke', VeilLook>>,
} as const;

const f = (n: number): string => (Number.isInteger(n) ? `${n}.0` : `${n}`);

export const VEIL_VERT = /* glsl */ `varying vec2 vUv;
void main(){ vUv = position.xy + 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/** uVeil: the share each colour keeps on the ball, and the share of what it took that the air gives back (`veilAir`). uGive: one over the picture's width and height, and which of the draws this is: 0 writes what the frame is multiplied by, 1 what is added, the sky behind the ball times what was taken; 2 is the lid's (row 509): what the frame is held under, `back` of the sky behind over the lid's share here (uLid, whole inside `lidEdge`). */
export const VEIL_FRAG = /* glsl */ `precision highp float;
varying vec2 vUv; uniform vec4 uVeil; uniform vec3 uGive; uniform float uLid; uniform sampler2D uBehind;
void main(){
  float r = length(vUv - 0.5) * ${f(2 * VEIL.reach)}, past = smoothstep(${f(VEIL.edge[0])}, ${f(VEIL.edge[1])}, r);
  vec3 keep = mix(uVeil.rgb, vec3(1.0), past);
  vec3 sky = texture2D(uBehind, gl_FragCoord.xy * uGive.xy).rgb;
  gl_FragColor = uGive.z > 1.5 ? vec4(sky * ${f(VEIL.back)} / max(uLid * (1.0 - smoothstep(${f(VEIL.lidEdge[0])}, ${f(VEIL.lidEdge[1])}, r)), ${f(VEIL.lidLeast)}), 1.0) : vec4(mix(keep, sky * (1.0 - keep) * uVeil.a, uGive.z), 1.0);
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
  /**
   * Draws the veil before every `moon-ball` of the frame; returns how many it drew. `lid` (row 509, Dec 14, 2026): how
   * far the kind's own light behind the glass is on, 0 to 1 (Haze's lit band by night, which the ball's glass gathered
   * into one level streak across the unlit side: 14.8 on 8.0 of 255 at 10 PM on Desktop). By that share, and by the
   * Moon's being here, the ball's unlit glass is first held at or under `VEIL.back` of the sky straight behind it.
   */
  draw(pass: PartPass, look: VeilLook, lid?: number): number;
  dispose(): void;
}

export function createVeil(renderer: WebGLRenderer): Veil {
  // Two draws (the blend's factors are set at each): the frame keeps, colour by colour, what the air lets through; then it takes the sky behind the ball times what the air took; its alpha is left as it stood.
  // With a `lid`, one draw of a ball before them, with the test of depth: the frame keeps the lesser of itself and the lid.
  const material = new ShaderMaterial({ vertexShader: VEIL_VERT, fragmentShader: VEIL_FRAG, transparent: true, depthWrite: false, depthTest: false,
    blending: CustomBlending, blendSrc: ZeroFactor, blendDst: SrcColorFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor, uniforms: { uVeil: { value: [1, 1, 1, 0] }, uGive: { value: [1, 1, 0] }, uLid: { value: 0 }, uBehind: { value: null } } });
  const mesh = new Mesh(new PlaneGeometry(1, 1), material); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  const scene = new Scene(); scene.add(mesh);
  // The lid's ball: the veil's own measure across (a ball radius is 0.5 / reach of it), so a place on it is a place on the card.
  const ball = new Mesh(new SphereGeometry(0.5 / VEIL.reach, VEIL.lidFine, VEIL.lidFine / 2), material); ball.frustumCulled = false; ball.matrixAutoUpdate = false;
  const lidded = new Scene(); lidded.add(ball);
  const at = new Vector3(), eye = new Vector3(), turn = new Quaternion(), size = new Vector3(), from = new Matrix4();
  return {
    draw(pass: PartPass, look: VeilLook, lid = 0): number {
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
        // The lid comes with the Moon, as the air's share does (`airBy`): with no Moon nothing is held.
        const held = Math.min(1, Math.max(0, lid)) * Math.min(1, show / VEIL.airBy);
        material.uniforms.uLid!.value = held;
        // The lid's ball, `lidNear` of a ball radius nearer the eye than the ball itself, which rides the family's hover (as the stage's stars read it, ../stage/index.ts).
        at.y += hoverLift(0, pass.frame.motionBars / MOTION.loopBars, wide, false, pass.frame.reducedMotion);
        // It faces the eye itself, not the camera's way: off the picture's middle the two differ. MEASURED on Desktop at 10 PM, Dec 14, 2026 (rim at y 369 to 655): with the camera's turn it ran from y 372 to 627 and cut the top rim's lit line (4:19 AM MT); facing the eye, y 381 to 642 with its edge at 0.92 (4:21 AM MT).
        ball.matrix.compose(at.lerp(eye, (VEIL.lidNear * wide) / 2 / at.distanceTo(eye)), turn.setFromRotationMatrix(from.lookAt(eye, at, camera.up)), size.set(VEIL.reach * wide, VEIL.reach * wide, VEIL.reach * wide));
        // Twice: the frame keeps what the air lets through, then takes the air's own light. Before them, with a `lid`, the lid's one (2).
        for (const give of held > 0 ? [2, 0, 1] : [0, 1]) {
          material.uniforms.uGive!.value = [1 / image.width, 1 / image.height, give];
          material.blendEquation = give > 1 ? MinEquation : AddEquation;
          material.blendSrc = give ? OneFactor : ZeroFactor; material.blendDst = give ? OneFactor : SrcColorFactor;
          material.depthTest = give > 1;
          renderer.render(give > 1 ? lidded : scene, camera);
        }
        drawn += 1;
      }
      return drawn;
    },
    dispose() { material.dispose(); mesh.geometry.dispose(); ball.geometry.dispose(); },
  };
}
