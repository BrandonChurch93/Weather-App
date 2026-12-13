import { MOON_BALL } from '../family/settings';
import { WATER } from './settings';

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
// side: how much of the blaze follows the lit side (1: the lit part alone, as the first form; 0: the whole ball's
// round, under its middle). The lead, D643: the patch stood right of the ball's middle; approved 08 holds it under it.
// heart and wings (the lead, D643: the patch was too small and too cold; approved 08 holds a solid white heart with
// broken gold round it): the heart counts the wave's tilt heart.reach times and holds a tight round (heart.rim), so it
// stands whole; the wings count it reach times over the wide round (rim), so they break, at wings of the light.
// gold: the fall of each of the light's three parts with the blaze's own strength, as powers: blue falls first and
// red last, so the heart stands white and what is weaker round it turns gold, as on approved 08.
// near, by layout: iPhone's sea runs far down the frame under the ball and approved iPhone 08 holds one long column
// there (the lead, D643: iPhone's strip was too short), so its image is squashed less.
// back: how far behind its own place, in its radii and away from the eye, the ball stands as the sea reads it: the
// ball as drawn floats over the sea, so its true image begins well below its foot on the frame; approved 08 holds the
// blaze at the foot.
// light, after the exposure (the lead, D794: live at night the blaze was a blown gold patch on a near black sea; no
// place of it may be brighter than the crescent's lit face): the frame's exposure rises after dark (6 times by full
// night), and a fixed light rose with it (MEASURED Desktop at 10 PM: 54,938 px of the blaze over the lit face's
// brightest, the face 225, 222, 219). The light is handed over the frame's exposure, as the glass's ring is, so it is
// the same on the page at every hour; and nearer white, with a gentler gold fall.
// back 3 (the lead, D794: a dark gap stood between the ball's foot and the blaze): at 2 the blaze began 29 rows under
// the foot on Desktop (row 1393 of 1584, the foot 1364); at 3 it begins at row 1369 (MEASURED).
// fine (the lead, D794: a cream patch of level bars where approved 08 has finer ripples): the short waves' own slope
// along the eye's line, read levels finer than the sea's own read of it there, moves the read up and down the ball
// reach times; the sea's own read is the mean over the place's whole footprint, which is the long level bars alone.
// hide: where the front pass leaves the ball's own face free, as shares of the ball's radius from its middle.
// On a frame without the part, or with a dark moon, the radius handed is 0: nothing is read and the sea is as it
// was to the bit.
export type BlazeLayout = 'desktop' | 'ipad' | 'iphone';
export const BLAZE = { part: MOON_BALL.screen.row, light: [1.76, 1.68, 1.56], soft: 0.3, side: 0.25, rim: [0.3, 1], wings: 0.45, gold: [1, 1.1, 1.3], heart: { reach: { desktop: 4, ipad: 4, iphone: 1.5 }, rim: [0.35, 0.85] }, back: 3, fine: { levels: 1, reach: 2 }, reach: 10, near: { desktop: 3, ipad: 3, iphone: 1.5 }, far: { desktop: [0.4, 0.55], ipad: [0.4, 0.55], iphone: [0.45, 0.6] }, hide: [0.97, 1.03] } as const;

interface Stood { part: string; at: { position: readonly number[]; scale: readonly number[] }; box: readonly number[]; values: Readonly<Record<string, unknown>> }

/** `hide`: the ball as it is drawn, its middle and its radius, for the front pass (below). What the sea reads of the Moon screen's ball: its middle as the mirror's pass stands it and the lit part's radius (0: no blaze), the light, and the lit part's face (the terminator's half width, the lit side: 1 the eye's right, -1 its left). */
export function blazeRead(objects: readonly Stood[], exposure = 1): { ball: [number, number, number, number]; light: [number, number, number]; face: [number, number]; hide: [number, number, number, number] } {
  const ball = objects.find((object) => object.part === BLAZE.part), lit = ball && typeof ball.values.lit === 'number' ? ball.values.lit : 0;
  if (!ball || !(lit > 0)) return { ball: [0, 0, 0, 0], light: [0, 0, 0], face: [1, 1], hide: [0, 0, 0, 0] };
  const S = MOON_BALL.screen, tall = (ball.box[1] ?? 0) * (ball.at.scale[1] ?? 1), y = ball.at.position[1] ?? 0;
  const hollow = 1 - 2 * Math.min(1, lit / S.share ** 2);
  return { ball: [ball.at.position[0] ?? 0, y - S.imageNear * Math.max(0, y - tall / 2), ball.at.position[2] ?? 0, (tall / 2) * S.share], light: [BLAZE.light[0] / Math.max(exposure, 1e-6), BLAZE.light[1] / Math.max(exposure, 1e-6), BLAZE.light[2] / Math.max(exposure, 1e-6)], face: [hollow, ball.values.waxing === false ? -1 : 1], hide: [ball.at.position[0] ?? 0, y, ball.at.position[2] ?? 0, tall / 2] };
}

/** GLSL, after the sea's colour is made; d the eye's ray, r the ray the wave mirrors, p the place on the sea. */
export const blazeGlsl = (layout: BlazeLayout = 'desktop'): string => /* glsl */ `
    if(uBlazeBall.w > 0.0){
      vec3 seat = uBlazeBall.xyz + safeNormalize(vec3(uBlazeBall.x - uCamPos.x, 0.0, uBlazeBall.z - uCamPos.z)) * (uBlazeBall.w * ${BLAZE.back.toFixed(3)});
      vec3 r0 = vec3(d.x, -d.y, d.z), toC = seat - p;
      vec3 fine = vec3(0.0, 2.0 * dot((textureLod(uSea, p.xz * uTile.y, max(tapB - ${BLAZE.fine.levels.toFixed(3)}, 0.0)).ba - 0.5) * (chop.y / ${WATER.tileGain.toFixed(3)}), along) * ${BLAZE.fine.reach.toFixed(3)}, 0.0);
      vec3 rb = r0 + (r - r0) * ${BLAZE.reach.toFixed(3)} + fine; rb = safeNormalize(vec3(rb.x, rb.y * ${BLAZE.near[layout].toFixed(3)}, rb.z));
      vec3 rh = r0 + (r - r0) * ${BLAZE.heart.reach[layout].toFixed(3)} + fine; rh = safeNormalize(vec3(rh.x, rh.y * ${BLAZE.near[layout].toFixed(3)}, rh.z));
      float along = dot(toC, rb), alongHeart = dot(toC, rh); vec3 q = (rb * along - toC) / uBlazeBall.w;
      float v = clamp(q.y, -1.0, 1.0), u = dot(q, uCamWorld[0].xyz) * uBlazeFace.y;
      float heart = step(0.0, alongHeart) * (1.0 - smoothstep(${BLAZE.heart.rim[0].toFixed(3)}, ${BLAZE.heart.rim[1].toFixed(3)}, length(rh * alongHeart - toC) / uBlazeBall.w));
      float wings = step(0.0, along) * (1.0 - smoothstep(${BLAZE.rim[0].toFixed(3)}, ${BLAZE.rim[1].toFixed(3)}, length(q))) * mix(1.0, smoothstep(-${BLAZE.soft.toFixed(3)}, ${BLAZE.soft.toFixed(3)}, u - uBlazeFace.x * sqrt(1.0 - v * v)), ${BLAZE.side.toFixed(3)});
      float way = length(p.xz - seat.xz) / max(length(uCamPos.xz - seat.xz), 1e-4);
      float fall = max(heart, wings * ${BLAZE.wings.toFixed(3)});
      col += uBlazeLight * ((1.0 - smoothstep(${BLAZE.far[layout][0].toFixed(3)}, ${BLAZE.far[layout][1].toFixed(3)}, way)) * vec3(${BLAZE.gold.map((one) => 'safePow(fall, ' + one.toFixed(3) + ')').join(', ')}));
    }
`;
export const BLAZE_GLSL = blazeGlsl();

// THE FRONT PASS (WORLD, Dec 12, 2026, 6:10 PM MT, on the lead's D643: "the pale streak in the ball's top goes"). Added
// in the sea's own shader the blaze stood in the picture the ball's glass reads, and the glass turned it over into a
// pale streak in the ball's top (3,543 px over 12 steps there). The picture the glass reads is closed before the glass
// is drawn; the front pass is drawn into the scene after every glass, as the glitter is. So the blaze is a second
// build of the sea's shader that draws the blaze alone, added over the scene in that pass: the same ray, the same
// place and the same wave's tilt as the sea's, to the letter, and nothing of it in what the ball reads. It has no
// depth of its own (a sheet over the whole frame), so it leaves out the places the ball stands before: where the
// eye's ray passes through the ball as it is drawn, nearer than the sea. Three pieces, in the shader's own order:
// the sky's rays and a frame with no ball draw nothing; a place past the fade draws nothing, before any wave is read;
// then the blaze, and the shader ends there.
export const BLAZE_FRONT_SKY_GLSL = /* glsl */ `
  if(d.y >= 0.0 || uBlazeBall.w <= 0.0){ gl_FragColor = vec4(0.0); return; }
`;
export const blazeFrontFarGlsl = (layout: BlazeLayout = 'desktop'): string => /* glsl */ `
    if(length(p.xz - uBlazeBall.xz) > ${BLAZE.far[layout][1].toFixed(3)} * length(uCamPos.xz - uBlazeBall.xz)){ gl_FragColor = vec4(0.0); return; }
`;
export const BLAZE_FRONT_FAR_GLSL = blazeFrontFarGlsl();
export const blazeFrontGlsl = (layout: BlazeLayout = 'desktop'): string => /* glsl */ `
    col = vec3(0.0);${blazeGlsl(layout)}    { vec3 toH = uBlazeHide.xyz - uCamPos; float alongH = dot(toH, d);
      if(alongH > 0.0 && alongH < t) col *= smoothstep(${BLAZE.hide[0].toFixed(3)}, ${BLAZE.hide[1].toFixed(3)}, length(toH - d * alongH) / max(uBlazeHide.w, 1e-4)); }
    gl_FragColor = vec4(col, 0.0); return;
`;
export const BLAZE_FRONT_GLSL = blazeFrontGlsl();
