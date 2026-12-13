import { MOON_BALL } from '../family/settings';

// THE BLAZE under the Moon screen's ball. A FIRST FORM, Dec 12, 2026 (the lead, 3:50 PM MT: approved Desktop 08 Moon
// has a bright broken blaze on the water under the ball; ours has none). Found on FAMILY's 3bf2976b beside the
// picture: the ball's image in the water is a thin pale line of its rim. Trial 1 kept what was bright in the mirror
// the sea reads and showed nothing (1,901 px of 4,460,544 changed): the image begins a little under the ball's foot
// and runs down past the frame's foot, so the frame holds the image of the ball's lowest tenth, where the lit part
// is one thin horn; the mirror is a picture of the frame and holds nothing of what lies under its foot.
// So the sea reads the lit part itself. Each place of the sea sends the eye's ray up by its own wave's tilt; where
// that ray meets the lit part of the ball (the part of its face past the terminator, on the lit side) the place
// holds the lit part's light. On a level sea that is the true image; each wave's tilt carries the read up and down
// the ball, which breaks the image into bands, as the picture's is.
// The ball is read where the mirror's pass stands it (the family's imageNear: lower by that share of its foot's
// height), so the blaze begins where the rim's line does. The lit part is the family's own: the lit share and the
// side from the ball's values, the terminator's half width (hollow) by the family's rule, its radius the family's
// share of the ball's.
// light: the lit part's light as the sea holds it, by channel (a cream, by eye on the picture; over 1, for the soft
// edges and the wide reach leave few places that read the lit part's full face: at 1 the patch was grey).
// soft: the terminator's soft edge, in ball radii. rim: where the lit part's outer edge fades, in its own radii.
// reach: how many times the wave's own tilt the read is carried (1: the true read, one small horn at the frame's
// foot; 10: a broken patch as wide as the lit part).
// near: how many times nearer the ball's foot the image is drawn than a level sea draws it (the read's rise is taken
// that many times; 1: the true image, which on iPhone ran down under the page's bottom row of words and stood a white
// patch behind the word Sun; 6: on Desktop more of the lit part's image is in the frame, a wider and brighter patch).
// far: where the blaze fades out on the way from the place under the ball to the eye, as shares of that way (MEASURED
// with a debug paint of that way's tenths, not kept: on iPhone the bottom row of words lies from 0.58 of it and the
// tab pill from 0.65; on Desktop and iPad the frame's foot lies under 0.3 of it). Without the fade TYPE's judge read
// the word Moon of that row on a ground of 0.290 over its ink's 0.183.
// On a frame without the part, or with a dark moon, the radius handed is 0: nothing is read and the sea is as it
// was to the bit.
export const BLAZE = { part: MOON_BALL.screen.row, light: [2, 1.8, 1.45], soft: 0.3, rim: [0.6, 1], reach: 10, near: 6, far: [0.4, 0.55] } as const;

interface Stood { part: string; at: { position: readonly number[]; scale: readonly number[] }; box: readonly number[]; values: Readonly<Record<string, unknown>> }

/** What the sea reads of the Moon screen's ball: its middle as the mirror's pass stands it and the lit part's radius (0: no blaze), the light, and the lit part's face (the terminator's half width, the lit side: 1 the eye's right, -1 its left). */
export function blazeRead(objects: readonly Stood[]): { ball: [number, number, number, number]; light: [number, number, number]; face: [number, number] } {
  const ball = objects.find((object) => object.part === BLAZE.part), lit = ball && typeof ball.values.lit === 'number' ? ball.values.lit : 0;
  if (!ball || !(lit > 0)) return { ball: [0, 0, 0, 0], light: [0, 0, 0], face: [1, 1] };
  const S = MOON_BALL.screen, tall = (ball.box[1] ?? 0) * (ball.at.scale[1] ?? 1), y = ball.at.position[1] ?? 0;
  const hollow = 1 - 2 * Math.min(1, lit / S.share ** 2);
  return { ball: [ball.at.position[0] ?? 0, y - S.imageNear * Math.max(0, y - tall / 2), ball.at.position[2] ?? 0, (tall / 2) * S.share], light: [BLAZE.light[0], BLAZE.light[1], BLAZE.light[2]], face: [hollow, ball.values.waxing === false ? -1 : 1] };
}

/** GLSL, after the sea's colour is made; d the eye's ray, r the ray the wave mirrors, p the place on the sea. */
export const BLAZE_GLSL = /* glsl */ `
    if(uBlazeBall.w > 0.0){
      vec3 r0 = vec3(d.x, -d.y, d.z), rb = r0 + (r - r0) * ${BLAZE.reach.toFixed(3)}; rb = safeNormalize(vec3(rb.x, rb.y * ${BLAZE.near.toFixed(3)}, rb.z));
      vec3 toC = uBlazeBall.xyz - p; float along = dot(toC, rb); vec3 q = (rb * along - toC) / uBlazeBall.w;
      float v = clamp(q.y, -1.0, 1.0), u = dot(q, uCamWorld[0].xyz) * uBlazeFace.y;
      float way = length(p.xz - uBlazeBall.xz) / max(length(uCamPos.xz - uBlazeBall.xz), 1e-4);
      col += uBlazeLight * (step(0.0, along) * (1.0 - smoothstep(${BLAZE.far[0].toFixed(3)}, ${BLAZE.far[1].toFixed(3)}, way)) * (1.0 - smoothstep(${BLAZE.rim[0].toFixed(3)}, ${BLAZE.rim[1].toFixed(3)}, length(q))) * smoothstep(-${BLAZE.soft.toFixed(3)}, ${BLAZE.soft.toFixed(3)}, u - uBlazeFace.x * sqrt(1.0 - v * v)));
    }
`;
