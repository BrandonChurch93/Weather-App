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
// THE SCENE'S FIELD (the lead's rulings of 10:05 AM MT, Dec 6, 2026; kit/03-METHOD.md part 15: "only as far as the limit asks",
// "so no edge is seen"). The depth is not one number for a frame: each block gives up only what brings its brightest part to its
// own limit, its need, 0 for a block under its limit. Blocks whose falls meet are one zone, and a zone darkens as one body to the
// deepest need in it and no deeper, so no block's own form is drawn inside it; a block that stands alone keeps its own need.
// `softShadeScene` is that field, and `shadeSceneAt` its twin in script, line for line. Every layer behind type reads the one
// field through it (the kit: "the scene itself darkens that zone"), with the same holders and the same need picture: one texel a
// block, the zone's need, drawn once a frame by the sky (src/world/sky/panorama.ts), which knows the light behind the type.
// `setShadeHolders` fills the holders; `shadeLinks` says which blocks are of one zone.

import type { FrameRect, WorldShade } from '../../core/frame';

/** The most text blocks and keep-outs a frame may carry: the size of the chunk's two lists. A frame with more is refused by name. */
export const SHADE_BLOCKS_MOST = 16;
export const SHADE_KEEPS_MOST = 4;
/** The least fall-off the division is guarded with, CSS px: a fall-off of 0 is a hard edge and nothing is divided by 0. */
const FALL_LEAST_PX = 1e-6;
/**
 * How far two blocks join into one zone, in falls: at this gap and beyond each keeps its own need. 1: a whole fall stands between
 * them. AUTHORED (the lead's ruling of 10:05 AM MT, Dec 6, 2026, one body; at 2, where two falls only touch, Now on Desktop joins
 * the week's row to the hours' column 180 px above it and darkens the sea under a row that stood at a sixth of its limit).
 */
const ZONE_REACH_FALLS = 1;
/** The least device px a CSS px the pixel's place is divided by. */
const PX_PER_CSS_LEAST = 1e-4;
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
uniform sampler2D uSoftShadeNeed;
uniform vec2 uSoftShadeFrame;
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
float softShadeScene(vec2 p){
  float block = 0.0;
  for (int i = 0; i < SHADE_BLOCKS_MOST; i++) { if (i < uSoftShadeBlockCount) block = max(block, texelFetch(uSoftShadeNeed, ivec2(i, 0), 0).r * uSoftShadeBlockShares[i] * softShadeNear(softShadeOff(p, uSoftShadeBlocks[i]), uSoftShadeFallPx)); }
  float keep = 0.0;
  for (int i = 0; i < SHADE_KEEPS_MOST; i++) { if (i < uSoftShadeKeepCount) keep = max(keep, softShadeNear(softShadeOff(p, uSoftShadeKeeps[i]), uSoftShadeKeepFalls[i])); }
  return block * (1.0 - keep);
}
`;

/**
 * How a layer behind type reads the scene's field, as one line of its fragment shader: its own colour times one less the field
 * at its own pixel, behind a depth over 0 so a frame with no shade runs none of it. `uSoftShadeFrame` is the height in device px
 * of the target the layer is drawn into and its device px a CSS px. `colour` is the name of the layer's own colour.
 */
export const shadeSceneLine = (colour: string): string =>
  `if(uSoftShadeDepth > 0.0) ${colour} *= 1.0 - softShadeScene(vec2(gl_FragCoord.x, uSoftShadeFrame.x - gl_FragCoord.y) / max(uSoftShadeFrame.y, ${PX_PER_CSS_LEAST.toExponential()}));`;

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

/**
 * The scene's field at a pixel (CSS px of the frame from its top left): the share of its own brightness every layer behind type
 * gives up there. `needs`: the zone's need under each block, in the blocks' order (`shadeZoneNeeds`). `softShadeScene` of the
 * chunk, line for line. No shade: 0.
 */
export function shadeSceneAt(shade: WorldShade | null | undefined, needs: readonly number[], x: number, y: number): number {
  if (!shade || !(shade.depth > 0)) return 0;
  const { blocks, shares, keep } = listsOf(shade);
  const keepFalls = shadeKeepFalls(shade);
  let block = 0;
  for (let i = 0; i < blocks.length; i++) block = Math.max(block, (needs[i] ?? 0) * shares[i]! * softShadeNear(softShadeOff(x, y, blocks[i]!), shade.fallPx));
  let kept = 0;
  for (let i = 0; i < keep.length; i++) kept = Math.max(kept, softShadeNear(softShadeOff(x, y, keep[i]!), keepFalls[i]!));
  return block * (1 - kept);
}

/**
 * Which blocks are of one zone, as a table: row i, column j is how wholly block j's need counts under block i, 0 to 1. Two
 * blocks are joined by the share of the one's fall that the other cuts short: wholly where they touch or lie on each other
 * (the two plateaus stand edge to edge, and a difference between them would be a bar), not at all where their gap is `fallPx`
 * times ZONE_REACH_FALLS or more (the whole of the fall's own curve stands between them, so the change from the one need to
 * the other is the fall's own and no edge is seen), and by the share of the way between, so two blocks that draw near in a move
 * join with no step. A zone is every block joined to another through any chain of such pairs. A block counts by its own share, and a chain by the least join and the least share on it, so a block that is
 * only arriving joins two groups by as much as it stands: at share 0 it joins nothing and counts for nothing, and nothing of
 * the field starts or ends at one frame. A block always counts wholly under itself.
 */
export function shadeLinks(shade: WorldShade | null | undefined): number[][] {
  if (!shade) return [];
  const { blocks, shares } = listsOf(shade);
  const n = blocks.length;
  const fall = Math.max(shade.fallPx, FALL_LEAST_PX);
  // The widest way from i to j: a way is as wide as the least join and the least share on it, the far end's own included.
  const links = blocks.map((a, i) => blocks.map((b, j) => (i === j ? 1 : unit(1 - gapOf(a, b) / (ZONE_REACH_FALLS * fall)) * shares[j]!)));
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (i !== j) links[i]![j] = Math.max(links[i]![j]!, Math.min(links[i]![k]!, links[k]![j]!));
  }
  return links;
}

/**
 * The zone's need under each block from the blocks' own needs: the deepest need in the block's zone, each by how wholly it
 * counts there (`shadeLinks`), and no deeper. The need picture's arithmetic (the sky's pass), in script for the tests.
 */
export function shadeZoneNeeds(shade: WorldShade | null | undefined, own: readonly number[]): number[] {
  const links = shadeLinks(shade);
  return links.map((row) => row.reduce((most, link, j) => Math.max(most, link * (own[j] ?? 0)), 0));
}

/** The holders of the scene's field as a drawer first makes them: no shade, no need picture, a frame of no height. */
export function shadeHolders(): Record<string, { value: unknown }> {
  const holders: Record<string, { value: unknown }> = {};
  for (const [name, value] of Object.entries(shadeUniforms(null))) holders[name] = { value };
  holders.uSoftShadeNeed = { value: null };
  holders.uSoftShadeFrame = { value: [0, 1] };
  return holders;
}

/**
 * The one setter: writes a frame's shade into the holders by the chunk's own names, with the frame's two numbers: the height in
 * device px of the target the layers are drawn into, and its device px a CSS px. The need picture is the sky's to draw and to
 * hand in (`uSoftShadeNeed`). No shade: both counts and the depth 0, so the field is 0 everywhere.
 */
export function setShadeHolders(u: Record<string, { value: unknown }>, shade: WorldShade | null | undefined, heightPx: number, pxPerCss: number): void {
  for (const [name, value] of Object.entries(shadeUniforms(shade))) u[name]!.value = value;
  u.uSoftShadeFrame!.value = [heightPx, Math.max(pxPerCss, PX_PER_CSS_LEAST)];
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
