// The soft shade's one field (kit/spec/SCREENS.md 8, the second of the three means; the lead's ruling of 4:20 AM MT, Dec 6, 2026).
// Where a bright kind stands behind type, the scene itself darkens that zone in its own colour, with a fall-off so wide that no
// edge is seen. The frame carries the word (`WorldShade` of src/core/frame.ts); this file is the one function every drawer reads it
// through, twice over: `SHADE_GLSL`, the chunk a shader includes, and `shadeFieldAt`, the same arithmetic in script, line for line,
// for the tests and the proofs. A change to one is a change to the other.
//
// The field at a pixel is the share of its own brightness a drawer gives up there: `depth` inside a text block, 0 inside a
// keep-out (the sculpture's seen box), and between them it falls over `fallPx` on a curve that is level at both ends, so there is
// no step and no crease at a block's edge. A drawer multiplies its own colour by one less the field. Type wins over the ring and
// the plates (they are no keep-out); the sculpture wins over type.
//
// A block nearer a keep-out than `fallPx`: the type keeps its whole depth to the block's own edge, and the keep-out's fall is
// the gap between the two and no wider (`shadeKeepFalls`), so the box is still clear of shade and the block still whole. A block
// that lies on a keep-out leaves no gap: the field is then 0 inside the box, whole in the block beside it, with a hard edge
// between. By layout no block lies on the sculpture.
//
// A block may stand in part (`share`, 0 to 1: its type arriving, leaving, or crossing with another side in a move). The field
// under it is that share of the depth, and it shortens a keep-out's fall by that share of the way from `fallPx` to the gap, so a
// block at share 0 is the same field as no block and nothing of the field starts or ends at one frame.
//
// The stage's file (the lead's ruling). The chunk's names all begin `softShade` or `uSoftShade`, so they stand beside a drawer's
// own (the rain has a `uShade` of its own, another thing).
//
// THE SCENE'S FIELD (the lead's ruling of 11:40 AM MT, Dec 6, 2026; kit/spec/SCREENS.md 8: "with a fall-off so wide that no edge
// can be seen", "Never a hard box, a flat black panel or a grey bar"). The field every layer behind type reads is not made from
// the blocks' boxes. It is ONE smooth field over the whole frame with two terms only: by the distance from the showcase's centre
// (the light is kept in a pool round the showcase, where no type stands, and falls away from it over `fallPx`) and by height
// (deepest at the frame's top, a share of that at the horizon's row and under it). No term knows a block's sides.
// The blocks only set how deep the field is and how large the pool: three numbers a frame, worked once by the sky, which knows
// the light behind the type (src/world/sky/panorama.ts), and handed in as one texel (`uSoftShadeNeed`: red the depth at the top,
// green the pool's size as a share of its most, blue the horizon's depth as a share of the top's). `softShadeScene` is the field and `shadeSceneAt` its twin in script, line for
// line. A frame wider than tall, whose type stands to the sides of the showcase, has the OVAL instead (the lead's words
// of 12:08 PM, 12:46 PM and 1:09 PM MT, Dec 6, 2026: "The weather is never dimmed as a whole"; a closed pool reads as a lamp
// and two side fields as a shaft): no field inside an oval round the showcase's middle, the weight rising from its rim along
// every line out from the middle, each side as deep as its own type asks and no place brought under its side's level (`softShadeOval`).
// The pool is an ellipse on the showcase's box (the first keep-out), its half sides the box's times the pool's size; a
// place's way out of it is measured along the line from the centre, so the fall is `fallPx` long on every such line.

import type { FrameRect, WorldShade } from '../../core/frame';

/** The most text blocks and keep-outs a frame may carry: the size of the chunk's two lists. A frame with more is refused by name. */
export const SHADE_BLOCKS_MOST = 16;
export const SHADE_KEEPS_MOST = 4;
/** The least fall-off the division is guarded with, CSS px: a fall-off of 0 is a hard edge and nothing is divided by 0. */
const FALL_LEAST_PX = 1e-6;
/** The least share of its light a place keeps under the deepest side field: the logarithm's floor. */
export const KEPT_LEAST = 1e-4;
/** The side fields' stops: the kept light is this power of a straight fall, worked by squaring three times (AUTHORED: near even stops with no guarded function in the chunk). */
export const SIDE_STOPS = 8;
/** The least device px a CSS px the pixel's place is divided by. */
const PX_PER_CSS_LEAST = 1e-4;
const HALF = 0.5;
/** The oval's two sides meet over its top and under its foot: a line out from the middle is wholly of the left or of the right where the cosine of its turn from the showcase's row is this or more, and a blend of the two between (AUTHORED: 0.5, sixty degrees from the row, so a block to a side stands wholly in its own side's depth). */
const OVAL_TURN = 0.5;
/** The luminance of a linear colour (Rec. 709's weights, https://en.wikipedia.org/wiki/Relative_luminance): a place's own light, which the ceiling is held by. */
const LUMA = [0.2126, 0.7152, 0.0722] as const;
/** The curve's two numbers: t * t * (3 - 2 t), level at 0 and at 1. */
const CURVE_A = 3;
const CURVE_B = 2;

/**
 * The chunk. `p` is the pixel in CSS px of the frame from its top left, as the frame's rectangles are; from a fragment that is
 * `vec2(gl_FragCoord.x, heightInDevicePx - gl_FragCoord.y) / pixelRatio`. The uniforms are filled by `shadeUniforms`.
 */
export const SHADE_GLSL = /* glsl */ `
#define SHADE_BLOCKS_MOST ${SHADE_BLOCKS_MOST}
#define SHADE_KEEPS_MOST ${SHADE_KEEPS_MOST}
uniform vec4 uSoftShadeBlocks[SHADE_BLOCKS_MOST];
uniform float uSoftShadeBlockShares[SHADE_BLOCKS_MOST];
uniform int uSoftShadeBlockCount;
uniform vec4 uSoftShadeKeeps[SHADE_KEEPS_MOST];
uniform float uSoftShadeKeepFalls[SHADE_KEEPS_MOST];
uniform int uSoftShadeKeepCount;
uniform float uSoftShadeGone; // how far the field has crossed to its form with no box, 0 to 1 (shadeGone): 0 the sculpture stands whole
// 1 where the field is asked for with the showcase's box, 0 while it is asked for with none (softShadeScene's cross; the need's second row).
float softShadeBoxed = 1.0;
uniform float uSoftShadeFallPx;
uniform float uSoftShadeDepth;
uniform sampler2D uSoftShadeNeed;
uniform vec2 uSoftShadeFrame;
uniform vec4 uSoftShadePool; // the showcase's box: its centre (x, y) and its half sides, CSS px of the frame; half sides of 0: no pool
uniform vec4 uSoftShadeRise; // the horizon's row (CSS px), the side fields' longest fall (CSS px; 0: the pool's form), the pool's most size, half the open middle's width (CSS px)
float softShadeOff(vec2 p, vec4 r){
  vec2 h = r.zw * ${HALF.toFixed(1)};
  vec2 d = max(abs(p - (r.xy + h)) - h, 0.0);
  return length(d);
}
float softShadeNear(float off, float fall){
  float t = clamp(1.0 - off / max(fall, ${FALL_LEAST_PX.toExponential()}), 0.0, 1.0);
  return t * t * (${CURVE_A.toFixed(1)} - ${CURVE_B.toFixed(1)} * t);
}
// Where the type stands: the blocks' own nearness at a pixel, 0 to 1, with no keep-out and no depth in it. The field
// below is made of it; a drawer that asks only where type stands (the sharp sky's lit masses) reads it alone, so a
// block that lies on a keep-out still counts as standing type there.
float softShadeStands(vec2 p){
  float block = 0.0;
  for (int i = 0; i < SHADE_BLOCKS_MOST; i++) { if (i >= uSoftShadeBlockCount) break; block = max(block, uSoftShadeBlockShares[i] * softShadeNear(softShadeOff(p, uSoftShadeBlocks[i]), uSoftShadeFallPx)); }
  return block;
}
float softShadeField(vec2 p){
  if (uSoftShadeBlockCount == 0 && uSoftShadeKeepCount == 0) return 0.0;
  float block = softShadeStands(p);
  float keep = 0.0;
  for (int i = 0; i < SHADE_KEEPS_MOST; i++) { if (i >= uSoftShadeKeepCount) break; keep = max(keep, softShadeNear(softShadeOff(p, uSoftShadeKeeps[i]), uSoftShadeKeepFalls[i])); }
  return uSoftShadeDepth * block * (1.0 - keep * (1.0 - uSoftShadeGone));
}
// The scene's one field. The pool: how far a place stands outside it, CSS px along the line from its centre, 0 inside it.
float softShadeCurve(float t){
  t = clamp(t, 0.0, 1.0);
  return t * t * (${CURVE_A.toFixed(1)} - ${CURVE_B.toFixed(1)} * t);
}
float softShadeOut(vec2 p, float pool){
  vec2 d = p - uSoftShadePool.xy;
  float e = length(d / max(uSoftShadePool.zw * pool, vec2(${FALL_LEAST_PX.toExponential()})));
  return length(d) * (1.0 - 1.0 / max(e, 1.0));
}
// By height: 0 at the horizon's row and under it, 1 at the frame's top, level at both.
float softShadeUp(float y){
  return softShadeCurve((uSoftShadeRise.x - y) / max(uSoftShadeRise.x, ${FALL_LEAST_PX.toExponential()}));
}
// Under the horizon's row the field dies away over the frame's fall, in either form: 1 on the row and above it, 0 one fall
// under it and beyond. A layer that reads the field there (the far sea) joins the sky with no step, and the near sea keeps
// its own light.
float softShadeUnder(float y){
  return 1.0 - softShadeCurve((y - uSoftShadeRise.x) / max(uSoftShadeFallPx, ${FALL_LEAST_PX.toExponential()}));
}
float softShadeForm(vec2 p, float amount, float pool, float low){
  float away = uSoftShadePool.z * softShadeBoxed > 0.0 ? softShadeCurve(softShadeOut(p, pool) / max(uSoftShadeFallPx, ${FALL_LEAST_PX.toExponential()})) : 1.0;
  return amount * away * mix(low, 1.0, softShadeUp(p.y)) * softShadeUnder(p.y);
}
// The stops: the light kept falls by near even stops along a fall (the kept share is the eighth power of a straight fall
// along the curve; a side's depth is that straight fall's whole depth), so the eye meets no knee where a deep field begins.
float softShadeStops(float fall){
  float kept = 1.0 - fall;
  kept *= kept;
  kept *= kept;
  return kept * kept;
}
// The oval (a frame wider than tall; the lead's word of 1:09 PM MT, Dec 6, 2026): the field's weight goes by the distance
// from the showcase's middle in both directions. No field inside the oval whose half width is the open middle's
// (uSoftShadeRise.w) on the showcase's own row and whose half height is the need picture's own (more.b of the horizon's
// row); from its rim the weight rises along every line out from the middle, over the left's fall to the left and the
// right's to the right within sixty degrees of that row and a blend of the two by the line's turn over the top and under the foot, and holds from there to the frame's
// edges. The depth and the ceiling are blended the same way. THE CEILING: a place gives up no more light than brings its
// own light (light: the layer's own colour's luminance there) down to its side's level; a place at or under that level is
// left as it is. more.r and more.g carry one over the level for the left and the right, as q / (1 + q); 0: no level.
float softShadeOval(vec2 p, vec4 form, vec4 more, float light){
  vec2 d = (p - uSoftShadePool.xy) / max(vec2(uSoftShadeRise.w, more.b * uSoftShadeRise.x), vec2(${FALL_LEAST_PX.toExponential()}));
  float e = length(d);
  float side = softShadeCurve(${HALF.toFixed(1)} + d.x / max(e, ${FALL_LEAST_PX.toExponential()}) * ${(HALF / OVAL_TURN).toFixed(4)});
  float fall = mix(form.b, form.a, side) * uSoftShadeRise.y / max(uSoftShadeRise.w, ${FALL_LEAST_PX.toExponential()});
  float kept = softShadeStops(mix(form.r, form.g, side) * softShadeCurve((e - 1.0) / max(fall, ${FALL_LEAST_PX.toExponential()})));
  float over = mix(more.r / max(1.0 - more.r, ${FALL_LEAST_PX.toExponential()}), more.g / max(1.0 - more.g, ${FALL_LEAST_PX.toExponential()}), side);
  return 1.0 - max(kept, min(1.0, 1.0 / max(over * light, ${FALL_LEAST_PX.toExponential()})));
}
// The pool has the same ceiling by place (the lead's word of 2:55 PM MT, Dec 6, 2026): more.r carries one over its level.
// The need's picture has two rows: the fit with the box (row 0) and the fit with none (row 1).
float softShadeSceneBy(vec2 p, float light){
  int row = softShadeBoxed > 0.0 ? 0 : 1;
  vec4 form = texelFetch(uSoftShadeNeed, ivec2(0, row), 0), more = texelFetch(uSoftShadeNeed, ivec2(1, row), 0);
  if(uSoftShadeRise.y * softShadeBoxed > 0.0) return softShadeOval(p, form, more, light);
  float pool = softShadeForm(p, form.r, form.g * uSoftShadeRise.z, form.b);
  return more.r > 0.0 ? min(pool, 1.0 - min(1.0, (1.0 - more.r) / max(more.r * light, ${FALL_LEAST_PX.toExponential()}))) : pool;
}
// THE CROSS (kit/FAULTS.md rows 538 and 539): the box is the sculpture's, and a sculpture that leaves is off the frame's list at
// the instant its way is done. While it forms or unforms the field goes between its form with the box and its form with none
// by the share of the sculpture that is gone, so neither form comes or goes at one frame. Whole (0): the form with the box
// alone, as it was to the bit.
float softShadeScene(vec2 p, float light){
  float boxed = softShadeSceneBy(p, light);
  if(uSoftShadeGone <= 0.0) return boxed;
  softShadeBoxed = 0.0;
  float bare = softShadeSceneBy(p, light);
  softShadeBoxed = 1.0;
  return mix(boxed, bare, uSoftShadeGone);
}
`;

/**
 * How a layer behind type reads the scene's field, as one line of its fragment shader: its own colour times one less the field
 * at its own pixel, behind a depth over 0 so a frame with no shade runs none of it. `uSoftShadeFrame` is the height in device px
 * of the target the layer is drawn into and its device px a CSS px. `colour` is the name of the layer's own colour.
 */
export const shadeSceneLine = (colour: string): string =>
  `if(uSoftShadeDepth > 0.0) ${colour} *= 1.0 - softShadeScene(vec2(gl_FragCoord.x, uSoftShadeFrame.x - gl_FragCoord.y) / max(uSoftShadeFrame.y, ${PX_PER_CSS_LEAST.toExponential()}), dot(${colour}, vec3(${LUMA.map((n) => n.toFixed(4)).join(', ')})));`;

/** How far a pixel stands outside a rectangle, CSS px: 0 inside it. `softShadeOff` of the chunk. */
function softShadeOff(x: number, y: number, r: FrameRect): number {
  const hx = r.width * HALF, hy = r.height * HALF;
  const dx = Math.max(Math.abs(x - (r.x + hx)) - hx, 0), dy = Math.max(Math.abs(y - (r.y + hy)) - hy, 0);
  return Math.hypot(dx, dy);
}

/** 1 at a rectangle, 0 from `fall` away, level at both ends. `softShadeNear` of the chunk. */
function softShadeNear(off: number, fall: number): number {
  const t = Math.min(Math.max(1 - off / Math.max(fall, FALL_LEAST_PX), 0), 1);
  return t * t * (CURVE_A - CURVE_B * t);
}

/** A share held from 0 to 1. */
const unit = (share: number): number => Math.min(Math.max(share, 0), 1);

/** The frame's two lists, refused by name where one is longer than the chunk's. */
function listsOf(shade: WorldShade): { blocks: readonly FrameRect[]; shares: readonly number[]; keep: readonly FrameRect[] } {
  if (shade.blocks.length > SHADE_BLOCKS_MOST) throw new Error(`The shade carries ${shade.blocks.length} text blocks; the field holds ${SHADE_BLOCKS_MOST} at most (SHADE_BLOCKS_MOST).`);
  if (shade.keep.length > SHADE_KEEPS_MOST) throw new Error(`The shade carries ${shade.keep.length} keep-outs; the field holds ${SHADE_KEEPS_MOST} at most (SHADE_KEEPS_MOST).`);
  return { blocks: shade.blocks.map((block) => block.rect), shares: shade.blocks.map((block) => unit(block.share ?? 1)), keep: shade.keep };
}

/** The gap between two rectangles, CSS px: 0 where they touch or one lies on the other. */
function gapOf(a: FrameRect, b: FrameRect): number {
  const dx = Math.max(a.x - (b.x + b.width), b.x - (a.x + a.width), 0), dy = Math.max(a.y - (b.y + b.height), b.y - (a.y + a.height), 0);
  return Math.hypot(dx, dy);
}

/**
 * Each keep-out's own fall, CSS px, in the keep-outs' order: the shade's `fallPx`, or the gap to the nearest block where that is
 * less, so a block is whole to its own edge (type wins outside the box) and the box is clear to its own (the sculpture wins on
 * it). 0 where a block touches the box or lies on it. A block that stands in part shortens the fall by its share of the way from
 * `fallPx` to its gap: at share 0 not at all, as if it were not there. Worked out in script once a frame and handed to the chunk
 * as it is.
 */
export function shadeKeepFalls(shade: WorldShade): number[] {
  const { blocks, shares, keep } = listsOf(shade);
  return keep.map((box) => blocks.reduce((fall, block, i) => Math.min(fall, shade.fallPx - shares[i]! * (shade.fallPx - Math.min(shade.fallPx, gapOf(box, block)))), shade.fallPx));
}

/**
 * The field at a pixel (CSS px of the frame from its top left): the share of its own brightness a drawer gives up there, 0 to the
 * shade's depth. `softShadeField` of the chunk, line for line. No shade: 0.
 */
export function shadeFieldAt(shade: WorldShade | null | undefined, x: number, y: number): number {
  if (!shade) return 0;
  return fieldBy(shade, shadeKeepFalls(shade), x, y);
}

/** Where the type stands at a pixel: the blocks' own nearness, 0 to 1. `softShadeStands` of the chunk, line for line. No shade: 0. */
export function shadeStandsAt(shade: WorldShade | null | undefined, x: number, y: number): number {
  if (!shade) return 0;
  const { blocks, shares } = listsOf(shade);
  let block = 0;
  for (let i = 0; i < blocks.length; i++) block = Math.max(block, shares[i]! * softShadeNear(softShadeOff(x, y, blocks[i]!), shade.fallPx));
  return block;
}

/**
 * The share of the sculpture's going at which the field begins to cross to its form with no box (SHADE_CROSS_FROM, 0 to 1).
 * Source: the type judge's reading run inside the move, Now to This Week on iPhone under rain, Dec 13, 2026. With the cross
 * begun at the move's first frame the ground under "61°" stood at 0.200 at frame 60 and 0.282 at frame 90 of the 120 the
 * sculpture takes to go, where main's held 0.164 and 0.184 (limit 0.183) and the word still stood 2.47 and 1.57 to 1 on it;
 * by frame 117 the word is 1.05 to 1. So the form with the box holds while the leaving words can be read and the cross runs
 * through the last 26 frames of the going (frames 94 to 120), smooth at both ends, and the first 26 of a coming. Begun at
 * frame 90 it put "NOW" on 0.187 at frame 96 where main's held 0.180 under the limit 0.183, so it begins 4 frames later.
 */
export const SHADE_CROSS_FROM = 94 / 120;

/**
 * How far the field has crossed from its form round the kept box to its form with none, 0 to 1 (`uSoftShadeGone`): none
 * until the sculpture is SHADE_CROSS_FROM gone (one less `WorldShade.keepShare`), whole when it is all gone, smooth between;
 * 0 with no box or no shade.
 */
export function shadeGone(shade: WorldShade | null | undefined): number {
  if (!shade || shade.keep.length === 0) return 0;
  const t = unit((1 - unit(shade.keepShare ?? 1) - SHADE_CROSS_FROM) / (1 - SHADE_CROSS_FROM));
  return t * t * (3 - 2 * t);
}

/** The same with the keep-outs' falls worked out before, for a walk over many pixels of one frame. */
export function fieldBy(shade: WorldShade, keepFalls: readonly number[], x: number, y: number): number {
  const { keep } = listsOf(shade);
  const block = shadeStandsAt(shade, x, y);
  let kept = 0;
  for (let i = 0; i < keep.length; i++) kept = Math.max(kept, softShadeNear(softShadeOff(x, y, keep[i]!), keepFalls[i]!));
  return shade.depth * block * (1 - kept * (1 - shadeGone(shade)));
}

/**
 * The scene's field in plain numbers: the showcase's box (centre and half sides; half sides of 0: no pool), the fall's width,
 * the horizon's row and the side fields' fall (0: the pool's form), all CSS px of the frame. What `uSoftShadePool`,
 * `uSoftShadeFallPx` and `uSoftShadeRise` carry.
 */
export interface ShadeForm { x: number; y: number; halfX: number; halfY: number; fallPx: number; horizonY: number; sideFallPx: number; sideOpenPx: number }

/** A frame's form: the pool stands on the first keep-out (the showcase's seen box); with none there is no pool. Null: no shade. */
export function shadeFormOf(shade: WorldShade | null | undefined, horizonY: number, sideFallPx: number = 0, sideOpenPx: number = 0): ShadeForm | null {
  if (!shade || !(shade.depth > 0)) return null;
  const box = listsOf(shade).keep[0];
  return { x: box ? box.x + box.width * HALF : 0, y: box ? box.y + box.height * HALF : 0, halfX: box ? box.width * HALF : 0, halfY: box ? box.height * HALF : 0, fallPx: shade.fallPx, horizonY, sideFallPx: box ? sideFallPx : 0, sideOpenPx: box ? sideOpenPx : 0 };
}

/** The fall's curve, level at 0 and at 1. `softShadeCurve` of the chunk. */
export function shadeCurve(t: number): number {
  const c = Math.min(Math.max(t, 0), 1);
  return c * c * (CURVE_A - CURVE_B * c);
}

/** How far a place stands outside the pool of size `pool`, CSS px along the line from its centre: 0 inside it. `softShadeOut` of the chunk. */
export function shadeOut(form: ShadeForm, pool: number, x: number, y: number): number {
  const dx = x - form.x, dy = y - form.y;
  const e = Math.hypot(dx / Math.max(form.halfX * pool, FALL_LEAST_PX), dy / Math.max(form.halfY * pool, FALL_LEAST_PX));
  return Math.hypot(dx, dy) * (1 - 1 / Math.max(e, 1));
}

/** By height: 0 at the horizon's row and under it, 1 at the frame's top, level at both. `softShadeUp` of the chunk. */
export function shadeUp(form: ShadeForm, y: number): number {
  return shadeCurve((form.horizonY - y) / Math.max(form.horizonY, FALL_LEAST_PX));
}
/** The field's share under the horizon's row: 1 on it and above, 0 one frame's fall under it and beyond. `softShadeUnder` of the chunk. */
export function shadeUnder(form: ShadeForm, y: number): number {
  return 1 - shadeCurve((y - form.horizonY) / Math.max(form.fallPx, FALL_LEAST_PX));
}

/**
 * The scene's field at a pixel (CSS px of the frame from its top left): the share of its own brightness every layer behind type
 * gives up there. `amount`: the depth at the frame's top; `pool`: the pool's size in the showcase's box; `low`: the horizon's
 * depth as a share of the top's (the sky's three numbers a frame). `softShadeForm` of the chunk, line for line, and the pool's
 * ceiling of `softShadeScene` after it. No form: 0.
 */
export function shadeSceneAt(form: ShadeForm | null | undefined, amount: number, pool: number, low: number, x: number, y: number, over: number = 0, light: number = 0): number {
  if (!form) return 0;
  const away = form.halfX > 0 ? shadeCurve(shadeOut(form, pool, x, y) / Math.max(form.fallPx, FALL_LEAST_PX)) : 1;
  const own = amount * away * (low + (1 - low) * shadeUp(form, y)) * shadeUnder(form, y);
  // The pool's ceiling by place: `over` is one over the pool's level (0: none) and `light` the layer's own light at the place.
  return over > 0 ? Math.min(own, 1 - Math.min(1, 1 / Math.max(over * light, FALL_LEAST_PX))) : own;
}

/** The stops: the kept light is the eighth power of one less a straight fall, by three squarings. `softShadeStops` of the chunk. */
export function shadeStops(fall: number): number {
  let kept = 1 - fall;
  kept *= kept;
  kept *= kept;
  return kept * kept;
}
/**
 * The oval at a place (CSS px of the frame from its top left): `softShadeOval` of the chunk, line for line. `left`, `right`: the
 * straight falls' whole depths; the falls in CSS px on the showcase's row; `overLeft`, `overRight`: one over each side's level
 * (0: none); `ovalPx`: the open oval's half height; `light`: the place's own luminance. No form: 0.
 */
export function shadeOvalAt(form: ShadeForm | null | undefined, left: number, right: number, leftFallPx: number, rightFallPx: number, overLeft: number, overRight: number, ovalPx: number, light: number, x: number, y: number): number {
  if (!form) return 0;
  const dx = (x - form.x) / Math.max(form.sideOpenPx, FALL_LEAST_PX), dy = (y - form.y) / Math.max(ovalPx, FALL_LEAST_PX);
  const e = Math.hypot(dx, dy);
  const side = shadeCurve(HALF + dx / Math.max(e, FALL_LEAST_PX) * (HALF / OVAL_TURN));
  const mix = (a: number, b: number) => a + (b - a) * side;
  const fall = mix(leftFallPx, rightFallPx) / Math.max(form.sideOpenPx, FALL_LEAST_PX);
  const kept = shadeStops(mix(left, right) * shadeCurve((e - 1) / Math.max(fall, FALL_LEAST_PX)));
  return 1 - Math.max(kept, Math.min(1, 1 / Math.max(mix(overLeft, overRight) * light, FALL_LEAST_PX)));
}

/** The holders of the scene's field as a drawer first makes them: no shade, no need picture, a frame of no height. */
export function shadeHolders(): Record<string, { value: unknown }> {
  const holders: Record<string, { value: unknown }> = {};
  for (const [name, value] of Object.entries(shadeUniforms(null))) holders[name] = { value };
  holders.uSoftShadeNeed = { value: null };
  holders.uSoftShadeFrame = { value: [0, 1] };
  holders.uSoftShadePool = { value: [0, 0, 0, 0] };
  holders.uSoftShadeRise = { value: [1, 0, 1, 0] };
  return holders;
}

/**
 * The one setter: writes a frame's shade into the holders by the chunk's own names, with the frame's two numbers: the height in
 * device px of the target the layers are drawn into, and its device px a CSS px. `form`: the scene's field in plain numbers
 * (`shadeFormOf`) and the pool's most size; without it the pool and the rise are left as they stood. The field's three numbers a
 * frame are the sky's to draw and to hand in (`uSoftShadeNeed`). No shade: both counts and the depth 0, so the field is 0 everywhere.
 */
export function setShadeHolders(u: Record<string, { value: unknown }>, shade: WorldShade | null | undefined, heightPx: number, pxPerCss: number, form?: ShadeForm | null, poolMost: number = 1): void {
  for (const [name, value] of Object.entries(shadeUniforms(shade))) u[name]!.value = value;
  u.uSoftShadeFrame!.value = [heightPx, Math.max(pxPerCss, PX_PER_CSS_LEAST)];
  if (form && u.uSoftShadePool && u.uSoftShadeRise) {
    u.uSoftShadePool.value = [form.x, form.y, form.halfX, form.halfY];
    u.uSoftShadeRise.value = [form.horizonY, form.sideFallPx, poolMost, form.sideOpenPx];
  }
}

/** The chunk's uniforms for a frame's shade, by the chunk's own names: each list of boxes as x, y, width, height in a row, the blocks' shares one a block, all padded with 0. */
export interface ShadeUniforms {
  uSoftShadeBlocks: number[];
  uSoftShadeBlockShares: number[];
  uSoftShadeBlockCount: number;
  uSoftShadeKeeps: number[];
  uSoftShadeKeepFalls: number[];
  uSoftShadeKeepCount: number;
  uSoftShadeGone: number;
  uSoftShadeFallPx: number;
  uSoftShadeDepth: number;
}

const flat = (rects: readonly FrameRect[], most: number): number[] =>
  Array.from({ length: most }, (_, i) => rects[i]).flatMap((r) => (r ? [r.x, r.y, r.width, r.height] : [0, 0, 0, 0]));

/** What a drawer sets on its material for a frame. No shade: both counts and the depth 0, so the field is 0 everywhere. */
export function shadeUniforms(shade: WorldShade | null | undefined): ShadeUniforms {
  const { blocks, shares, keep } = shade ? listsOf(shade) : { blocks: [], shares: [], keep: [] };
  return {
    uSoftShadeBlocks: flat(blocks, SHADE_BLOCKS_MOST),
    uSoftShadeBlockShares: Array.from({ length: SHADE_BLOCKS_MOST }, (_, i) => shares[i] ?? 0),
    uSoftShadeBlockCount: blocks.length,
    uSoftShadeKeeps: flat(keep, SHADE_KEEPS_MOST),
    uSoftShadeKeepFalls: Array.from({ length: SHADE_KEEPS_MOST }, (_, i) => (shade ? shadeKeepFalls(shade)[i] ?? 0 : 0)),
    uSoftShadeKeepCount: keep.length,
    uSoftShadeGone: shadeGone(shade),
    uSoftShadeFallPx: shade ? shade.fallPx : 0,
    uSoftShadeDepth: shade ? shade.depth : 0,
  };
}
