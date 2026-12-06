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
// The stage's file (the lead's ruling): no drawer reads it yet, and no pixel moves until one does. The chunk's names all begin
// `softShade` or `uSoftShade`, so they stand beside a drawer's own (the rain has a `uShade` of its own, another thing).

import type { FrameRect, WorldShade } from '../../core/frame';

/** The most text blocks and keep-outs a frame may carry: the size of the chunk's two lists. A frame with more is refused by name. */
export const SHADE_BLOCKS_MOST = 16;
export const SHADE_KEEPS_MOST = 4;
/** The least fall-off the division is guarded with, CSS px: a fall-off of 0 is a hard edge and nothing is divided by 0. */
const FALL_LEAST_PX = 1e-6;
const HALF = 0.5;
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
uniform float uSoftShadeFallPx;
uniform float uSoftShadeDepth;
float softShadeOff(vec2 p, vec4 r){
  vec2 h = r.zw * ${HALF.toFixed(1)};
  vec2 d = max(abs(p - (r.xy + h)) - h, 0.0);
  return length(d);
}
float softShadeNear(float off, float fall){
  float t = clamp(1.0 - off / max(fall, ${FALL_LEAST_PX.toExponential()}), 0.0, 1.0);
  return t * t * (${CURVE_A.toFixed(1)} - ${CURVE_B.toFixed(1)} * t);
}
float softShadeField(vec2 p){
  float block = 0.0;
  for (int i = 0; i < SHADE_BLOCKS_MOST; i++) { if (i < uSoftShadeBlockCount) block = max(block, uSoftShadeBlockShares[i] * softShadeNear(softShadeOff(p, uSoftShadeBlocks[i]), uSoftShadeFallPx)); }
  float keep = 0.0;
  for (int i = 0; i < SHADE_KEEPS_MOST; i++) { if (i < uSoftShadeKeepCount) keep = max(keep, softShadeNear(softShadeOff(p, uSoftShadeKeeps[i]), uSoftShadeKeepFalls[i])); }
  return uSoftShadeDepth * block * (1.0 - keep);
}
`;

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

/** The same with the keep-outs' falls worked out before, for a walk over many pixels of one frame. */
export function fieldBy(shade: WorldShade, keepFalls: readonly number[], x: number, y: number): number {
  const { blocks, shares, keep } = listsOf(shade);
  let block = 0;
  for (let i = 0; i < blocks.length; i++) block = Math.max(block, shares[i]! * softShadeNear(softShadeOff(x, y, blocks[i]!), shade.fallPx));
  let kept = 0;
  for (let i = 0; i < keep.length; i++) kept = Math.max(kept, softShadeNear(softShadeOff(x, y, keep[i]!), keepFalls[i]!));
  return shade.depth * block * (1 - kept);
}

/** The chunk's uniforms for a frame's shade, by the chunk's own names: each list of boxes as x, y, width, height in a row, the blocks' shares one a block, all padded with 0. */
export interface ShadeUniforms {
  uSoftShadeBlocks: number[];
  uSoftShadeBlockShares: number[];
  uSoftShadeBlockCount: number;
  uSoftShadeKeeps: number[];
  uSoftShadeKeepFalls: number[];
  uSoftShadeKeepCount: number;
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
    uSoftShadeFallPx: shade ? shade.fallPx : 0,
    uSoftShadeDepth: shade ? shade.depth : 0,
  };
}
