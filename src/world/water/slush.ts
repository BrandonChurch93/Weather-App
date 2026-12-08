// The pads of slush on the water (kit/spec/MOTION.md 3.9: "pads of slush on blue twilight water", which "ride the
// swell and nudge each other"; the part `snow-slush` of the unit `snow`; the lead's word of Dec 6, 2026, 4:52 PM MT:
// "drawn in the sea's pass like the plate, a row of their own, by the picture Snow").
// Each pad is a low mound of snow afloat, met by the eye's own ray in the sea's fragment (./shaders.ts,
// backgroundFrag): no pass, no target and no body of its own. The pipeline hands the field's place by one uniform,
// uSlush (the x and z of the fall's middle, the fall's width in metres, and how far the fall is here, 0 to 1); with
// 0 there nothing of this is read, so every other kind's sea is what it was, to the bit.
//
// THE TYPE (the lead's fault and ruling of Dec 8, 2026, 8:05 AM MT: "the pads keep off the type. No pad is cut by an
// edge and none pops in one frame"): a pad gives up its SIZE where type stands at its own middle on the frame
// (`slushSizes`, below), one number a pad, handed by a second uniform (uPadSize).
//
// THE PLAIN LEVEL. What it lacks: a flake that lands and sinks into a pad (the rain's landings are not read), the
// pads' push against each other (they pass through one another), their ride on the sea's own height (each rides a
// cycle of its own), the pads seen through the water at their edge, and their images broken by the waves.

import { Vector3, type Camera } from 'three';
import type { WorldShade } from '../../core/frame';
import { shadeStandsAt } from '../shared/shade';
import { f, placeHash } from './num';

export const SLUSH = {
  // How many pads lie in the field (READ on approved Snow: about 22 in the frame).
  pads: 24,
  // The field, in shares of the fall's width (the `snow` object's box, 0.36 m): the pads lie this far either side
  // of the fall's middle across the view, gathered to the middle by `gather` (1: even; more: most under the cloud),
  // and from `depth[0]` behind the middle to `depth[1]` before it, toward the eye. READ on approved Snow: most pads
  // within 450 px of the cloud's middle (0.2 m at the picture's 2300 px to the metre), a few out to 1300 px; rows
  // 213 to 313 under the horizon where the fall's own foot is about 230 under it.
  // THE SECOND LOOK (the lead's eye of Dec 6, 2026, 6:02 PM MT: ours "sit in ONE tight bunch right under the cloud,
  // about a dozen even ovals of two sizes; the picture's lie scattered across the whole width of the box, some large
  // ragged cakes, many small bits and crumbs between, and far ones thin"): `gather` 2.2 to 1.15 and the field
  // deeper behind (0.35 to 0.6 of the fall's width), so the far pads are seen thin.
  across: 1.55, gather: 1.15, depth: [0.6, 0.3] as [number, number],
  // A pad: half its width, m (most are small: the size's share is to the power `sizeFew`), its depth along the view
  // as a share of its width, and its height over the water, m: `tall[0]` and `tall[1]` of its half width more.
  // READ on approved Snow: pads 40 to 170 px wide, the one of 110 px 18 px tall.
  // The second look: a few cakes and many crumbs (0.004 to 0.048 m; 0.007 to 0.036 gave two sizes), and taller
  // (READ again on approved Snow: the cake of 110 px stands 18 px over the water, a third of its half width with
  // the lumps: `tall[1]` 0.13 to 0.2).
  halfM: [0.004, 0.048] as [number, number], sizeFew: 2.0, deep: 0.7, tall: [0.0025, 0.2] as [number, number],
  // The lumps: a pad's outline wanders by `lump` of its size, by the world's noise read at `lumpM` metres to a tile
  // on the pad itself (the lumps travel with it), and by `lumpFine` more at `lumpFineM` (the crust's grains: READ on
  // approved Snow, a pad's crest is broken every 5 to 8 px).
  // The second look ("each is an even low dome with a clean outline and a flat foot; the picture's are crumbling
  // heaps with a broken top line"): `lump` 0.42 to 0.8 and `lumpFine` 0.3 to 0.5, read coarser (0.013 and 0.0043 m to a
  // tile broke the line finer than a pixel, which reads as a clean line). Half their sum stays under 1: the
  // outline never closes to nothing.
  lump: 0.8, lumpM: 0.04, lumpFine: 0.5, lumpFineM: 0.012,
  // The snow's light: the frame's light as the plate of ice takes it (the sky's two fills times `fill`, the sun
  // times `key` by how far the face is turned to it) times `albedo`; `pale` of it is taken to its own luma (READ on
  // approved Snow: a pad's top 241, 231, 230 over a sea of 67, 87, 117: the snow is whiter than its light).
  fill: 16.0, key: 1.5, albedo: [0.92, 0.93, 0.95] as [number, number, number], pale: 0.7, luma: [0.2126, 0.7152, 0.0722] as [number, number, number],
  // The mound's shade: a face that looks to the side takes `shade` of the fills, one that looks up all, over the
  // normal's rise `shadeRise` (READ on approved Snow: a pad's top 205 to 224, its foot 86 to 120).
  shade: 0.38, shadeRise: [0.05, 0.75] as [number, number],
  // The grain: the colour is times `grain[0]` to `grain[1]` by the world's noise at `grainM` metres to a tile, and
  // where it is high the snow glints (`glint` times more, from `glintFrom`).
  grainM: 0.0057, grain: [0.8, 1.15] as [number, number], glintFrom: [0.62, 0.72] as [number, number], glint: 0.6,
  // The water line: the sea close round a pad is darker by this share at its edge, falling over this, m, and not
  // read farther than `lineReach` times that from the pad.
  lineDark: 0.5, lineM: 0.004, lineReach: 4,
  // Its image in the water: the pad again under the water, drawn out `imageTall` times, at `image` of its light at
  // its heart, soft to its edge (the pad is the sea's own drawing, so the mirror target holds nothing of it).
  // The second look ("the image under each is a soft pale smear; the picture's are short bright broken flecks"):
  // brighter (`image` 0.25 to 0.5) and broken: only where the world's noise, read on the water at `imageM` metres to
  // a tile across the view and `imageDeep` of that rate along it (the eye is low: the flecks come out about as tall
  // as wide), is from `imageBreak[0]` to `imageBreak[1]`. TRIED: breaking it by the sea's slope along the view;
  // the swell is too broad under a pad to break it, and the smear stood whole.
  imageTall: 5.0, image: 0.5, imageM: 0.014, imageDeep: 0.1, imageSlice: 0.43, imageBreak: [0.5, 0.75] as [number, number],
  // The ride: each pad goes round a circle of `nudgeM` metres and rises and sinks by `bobM`, `turns` whole turns in
  // the loop, from a phase of its own.
  nudgeM: 0.002, bobM: 0.0006, turns: 1,
  // The field's bound: no pad is read farther than this from the field's own box, m (across; behind; before, where
  // the images lie toward the eye).
  boundM: [0.06, 0.2, 0.45] as [number, number, number],
  // The type. A pad is whole where its middle stands its own reach on the frame (half its width with its lumps) and
  // `clearPx` more, CSS px, from the nearest block of type, and gone where its middle stands on a block's edge or
  // inside it; between, its size follows the stage's own curve, level at both ends, times the block's share (a
  // label that arrives takes the pad down as it comes). `clearPx` is never under an eighth of a pad's reach, so a
  // pad that shrinks never lies over the block it shrinks for (the curve's steepest is 9 / 8 of a straight fall).
  // FITTED by the judge (tests/type-ground.mjs, Now under snow at frames 0, 240, 480 and 600 on the three sizes).
  // `sizeLeast`: a pad smaller than this share of itself is passed over (far under a pixel on every size).
  clearPx: 6, sizeLeast: 0.02,
  // The pads' own numbers come from this whole number (a hash, the same on every machine: no clock, no random number).
  seed: 9173,
} as const;

/** A place's own number, 0 to 1: the water's one hash (./num.ts). */
export { placeHash as slushHash } from './num';

/** The pads: for each, its place across and toward the eye (shares of the fall's width), half its width, m, and its phase (0 to 1). */
export function slushPads(): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  for (let i = 0; i < SLUSH.pads; i++) {
    const h = (k: number) => placeHash(SLUSH.seed + i * 7 + k);
    const side = 2 * h(1) - 1;
    const x = SLUSH.across * Math.sign(side) * Math.pow(Math.abs(side), SLUSH.gather);
    const z = -SLUSH.depth[0] + (SLUSH.depth[0] + SLUSH.depth[1]) * h(2);
    const half = SLUSH.halfM[0] + (SLUSH.halfM[1] - SLUSH.halfM[0]) * Math.pow(h(3), SLUSH.sizeFew);
    out.push([x, z, half, h(4)]);
  }
  return out;
}

/** Every pad whole: the list the sea's material is made with. */
export const slushWhole = (): number[] => Array(SLUSH.pads).fill(1);

/** A pad's outline reaches this many times its half width at most, with its lumps (the sea's own bound, below). */
const REACH = 1 + (SLUSH.lump + SLUSH.lumpFine) / 2;
const PADS = slushPads(), middle = new Vector3(), side = new Vector3();

/**
 * Each pad's size under the frame's type, 0 to 1, into `out` (see SLUSH.clearPx). `field`: the fall's middle (x and
 * z as its x and y) and its width, m, as uSlush carries them; `cam`: the frame's own camera; `width`, `height`: the
 * frame, CSS px. A pad's middle is its mean place, without its ride, so its size does not breathe with the loop.
 * The type is read through the stage's one reader with the pad's own reach as the fall: where the type stands, by
 * each block's own share. No state and no clock: the same frame gives the same sizes.
 */
export function slushSizes(shade: WorldShade | null | undefined, field: { x: number; y: number; z: number }, cam: Camera, width: number, height: number, out: number[]): number[] {
  cam.updateMatrixWorld();
  PADS.forEach((pad, i) => {
    middle.set(field.x + pad[0] * field.z, 0, field.y + pad[1] * field.z);
    side.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(pad[2] * REACH).add(middle).project(cam);
    middle.project(cam);
    const reach = Math.hypot((side.x - middle.x) * width, (side.y - middle.y) * height) / 2;
    out[i] = shade ? 1 - shadeStandsAt({ ...shade, fallPx: reach + SLUSH.clearPx }, (middle.x + 1) / 2 * width, (1 - middle.y) / 2 * height) : 1;
  });
  return out;
}

/** The pads' list and the meeting of a ray with one pad (functions of the sea's fragment). */
export const SLUSH_PADS_GLSL = /* glsl */ `
uniform float uPadSize[${SLUSH.pads}]; // each pad's size under the frame's type, 0 to 1 (see settings, clearPx)
const vec4 SLUSH_PADS[${SLUSH.pads}] = vec4[${SLUSH.pads}](${slushPads().map((p) => `vec4(${f(p[0], 5)}, ${f(p[1], 5)}, ${f(p[2], 5)}, ${f(p[3], 5)})`).join(', ')});
// A pad's middle now (it rides a cycle of its own) and its three half sizes, m.
void slushPad(int i, out vec3 c, out vec3 rad){
  vec4 pad = SLUSH_PADS[i]; float ph = 6.2831853 * (pad.w + ${f(SLUSH.turns, 1)} * uLoop);
  c = vec3(uSlush.x + pad.x * uSlush.z + ${f(SLUSH.nudgeM, 5)} * cos(ph), ${f(SLUSH.bobM, 5)} * sin(ph), uSlush.y + pad.y * uSlush.z + ${f(SLUSH.nudgeM, 5)} * sin(ph));
  rad = vec3(pad.z, ${f(SLUSH.tall[0], 5)} + ${f(SLUSH.tall[1])} * pad.z, pad.z * ${f(SLUSH.deep)}) * uPadSize[i];
}
// The ray from 'ro' along 'rd' against the pad at 'c' of half sizes 'rad': how far inside the pad's outline the ray
// passes (0: clear of it; 1: through its heart), the way to the meeting, and the pad's lump there.
float slushMeet(vec3 ro, vec3 rd, vec3 c, vec3 rad, float own, out float way, out float size){
  vec3 oc = (ro - c) / rad; vec3 rn = rd / rad;
  float A = max(dot(rn, rn), 1e-9); float B = dot(oc, rn);
  vec3 near = oc - rn * (B / A); float nearR = length(near);
  way = -B / A; size = 1.0;
  if(nearR >= ${f(1 + (SLUSH.lump + SLUSH.lumpFine) / 2)}) return 0.0;
  size = 1.0 + ${f(SLUSH.lump)} * (textureLod(uNoise, near * rad / ${f(SLUSH.lumpM, 5)} + own * 7.0, 0.0).r - 0.5);
  size += ${f(SLUSH.lumpFine)} * (textureLod(uNoise, near * rad / ${f(SLUSH.lumpFineM, 5)} + own * 3.0, 0.0).r - 0.5);
  float inside = size - nearR;
  if(inside <= 0.0) return 0.0;
  way = (-B - sqrt(max(B * B - A * (dot(oc, oc) - size * size), 0.0))) / A;
  return inside / size;
}
`;

/** The pads' colour over the sea's. Laid after the sea's colour is whole, before the plate of ice and the far join. */
export const SLUSH_COLOUR_GLSL = /* glsl */ `
    if(uSlush.w > 0.0){ // a plain if: a loop of one turn was tried here and bought nothing (see out/looks/water/RECIPE.md)
      vec2 sRel = p.xz - uSlush.xy;
      if(abs(sRel.x) < ${f(SLUSH.across)} * uSlush.z + ${f(SLUSH.boundM[0])} && sRel.y > -(${f(SLUSH.depth[0])} * uSlush.z + ${f(SLUSH.boundM[1])}) && sRel.y < ${f(SLUSH.depth[1])} * uSlush.z + ${f(SLUSH.boundM[2])}){
        vec2 sAcross = vec2(-along.y, along.x);
        float sBest = 1e9; float sIn = 0.0; vec3 sC = vec3(0.0); vec3 sRad = vec3(1.0); float sSize = 1.0; float sOwn = 0.0;
        float sImage = 0.0; float sLine = 0.0;
        vec3 sUp = vec3(d.x, -d.y, d.z);
        for(int i = 0; i < ${SLUSH.pads}; i++){
          if(uPadSize[i] < ${f(SLUSH.sizeLeast)}) continue; // under type (see settings, clearPx)
          vec3 c; vec3 rad; slushPad(i, c, rad);
          // The ray's track over the sea passes this far from the pad's middle: clear of it, nothing of it is read.
          if(abs(dot(c.xz - uCamPos.xz, sAcross)) > rad.x * ${f(1 + (SLUSH.lump + SLUSH.lumpFine) / 2)} + ${f(SLUSH.lineM * SLUSH.lineReach, 5)}) continue;
          float way; float size; float own = SLUSH_PADS[i].w;
          float inside = slushMeet(uCamPos, d, c, rad, own, way, size);
          if(inside > 0.0 && way < sBest && uCamPos.y + d.y * way > 0.0){ sBest = way; sIn = inside; sC = c; sRad = rad; sSize = size; sOwn = own; }
          // Its image: the pad again under the water, drawn out along the fall, read from where the eye's ray meets the sea.
          float wayI; float sizeI;
          float insideI = slushMeet(p, sUp, c, vec3(rad.x, rad.y * ${f(SLUSH.imageTall, 2)}, rad.z), own, wayI, sizeI);
          if(wayI > 0.0) sImage = max(sImage, insideI);
          vec2 e = (p.xz - c.xz) / rad.xz;
          sLine = max(sLine, uPadSize[i] * exp(-max(length(e) - 1.0, 0.0) * rad.x / ${f(SLUSH.lineM, 5)}));
        }
        Light sL = light(p, vec3(0.0, 1.0, 0.0));
        vec3 sFill = 0.5 * (sL.zenith + sL.horizon) * ${f(SLUSH.fill, 3)};
        vec3 sTint = vec3(${SLUSH.albedo.map((v) => f(v, 3)).join(', ')});
        vec3 sLuma = vec3(${SLUSH.luma.map((v) => f(v)).join(', ')});
        vec3 sFlat = sFill + sL.sun * max(sL.sunDir.y, 0.0);
        sFlat = mix(sFlat, vec3(dot(sFlat, sLuma)), ${f(SLUSH.pale)}) * sTint;
        col *= 1.0 - ${f(SLUSH.lineDark)} * sLine * uSlush.w;
        if(sImage > 0.0){
          float sBreak = textureLod(uNoise, vec3(dot(p.xz, sAcross) / ${f(SLUSH.imageM, 5)}, dot(p.xz, along) * ${f(SLUSH.imageDeep / SLUSH.imageM, 4)}, ${f(SLUSH.imageSlice)}), 0.0).r;
          col += sFlat * (${f(SLUSH.image)} * smoothstep(0.0, 1.0, sImage) * smoothstep(${f(SLUSH.imageBreak[0])}, ${f(SLUSH.imageBreak[1])}, sBreak) * uSlush.w);
        }
        if(sIn > 0.0){
          vec3 at = uCamPos + d * sBest - sC;
          vec3 sN = safeNormalize(at / (sRad * sRad));
          float sGrain = textureLod(uNoise, at / ${f(SLUSH.grainM, 5)} + sOwn * 5.0, 0.0).r;
          vec3 sLit = sFill * mix(${f(SLUSH.shade)}, 1.0, smoothstep(${f(SLUSH.shadeRise[0])}, ${f(SLUSH.shadeRise[1])}, sN.y)) + sL.sun * (${f(SLUSH.key, 3)} * max(dot(sN, sL.sunDir), 0.0));
          sLit = mix(sLit, vec3(dot(sLit, sLuma)), ${f(SLUSH.pale)}) * sTint * (mix(${f(SLUSH.grain[0])}, ${f(SLUSH.grain[1])}, sGrain) + ${f(SLUSH.glint)} * smoothstep(${f(SLUSH.glintFrom[0])}, ${f(SLUSH.glintFrom[1])}, sGrain));
          // The pad's edge is soft over a pixel: how far inside the outline the ray passes, in pixels of the pad's height there.
          float sCover = clamp(sIn * sSize * sRad.y / max(sBest * uPix, 1e-7), 0.0, 1.0) * clamp((uCamPos.y + d.y * sBest) / max(sBest * uPix, 1e-7) + 0.5, 0.0, 1.0);
          col = mix(col, sLit, sCover * uSlush.w);
        }
      }
    }
`;
