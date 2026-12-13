// The soft shade's fit (kit/spec/SCREENS.md 8; kit/03-METHOD.md part 15; the lead's rulings of 11:40 AM, 12:46 PM and
// 1:09 PM MT, Dec 6, 2026): the scene's one field (../shared/shade.ts) has no form from the blocks; they only fit its
// numbers a frame. The pool's form (a frame taller than wide): the pool's size, the depth at the frame's top and the
// depth at the horizon. The oval (a frame wider than tall): each side's depth, fall and level. SHADE_FIT_GLSL is the
// fit as the need's pass runs it (./panorama.ts) and `shadeFit` and `shadeFitSides` the same arithmetic in script, line
// for line, for the tests and the proofs. A change to one is a change to the other.
import type { FrameRect, WorldShade } from '../../core/frame';
import { KEPT_LEAST, SIDE_STOPS, shadeCurve, shadeOut, shadeUp, type ShadeForm } from '../shared/shade';
import { SHADE_FORM } from './constants';
import showcase from '../../../config/showcase.json';

/**
 * The shade's depth by day (config look.shade.depthMost, the stage's: src/scenes/shade.ts). The oval's needs are whole
 * at it and go with the frame's depth under it; never 0 here, so a config with no depth by day divides by no nought.
 */
const DAY_DEPTH = Math.max(showcase.look.shade.depthMost, 1e-6);

const f = (n: number): string => n.toFixed(6);

/**
 * The places of a block the fit reads: the place nearest the pool's centre, then a grid of three by three from edge
 * to edge (the corners, the sides' middles, the middle). The field's least under a block lies on its side toward the
 * pool, at the nearest place or beside it.
 */
export const SHADE_FIT_GLSL = /* glsl */ `
// The largest pool that leaves a place in the field's whole depth: the fall's whole width stands between the two.
float shadePoolAt(vec2 p){
  vec2 d = p - uSoftShadePool.xy;
  float e = length(d / max(uSoftShadePool.zw, vec2(1e-6)));
  return e * (1.0 - uSoftShadeFallPx / max(length(d), 1e-6));
}
float shadeBlockPool(vec4 r){
  float pool = shadePoolAt(clamp(uSoftShadePool.xy, r.xy, r.xy + r.zw));
  for(int a = 0; a < 3; a++) for(int b = 0; b < 3; b++) pool = min(pool, shadePoolAt(r.xy + r.zw * vec2(float(a), float(b)) * 0.5));
  return pool;
}
// The least share of the field's depth a block stands in, by the pool.
float shadeBlockAway(vec4 r, float pool){
  if(uSoftShadePool.z * softShadeBoxed <= 0.0) return 1.0;
  float least = softShadeOut(clamp(uSoftShadePool.xy, r.xy, r.xy + r.zw), pool);
  for(int a = 0; a < 3; a++) for(int b = 0; b < 3; b++) least = min(least, softShadeOut(r.xy + r.zw * vec2(float(a), float(b)) * 0.5, pool));
  return softShadeCurve(least / max(uSoftShadeFallPx, 1e-6));
}
// The field's three numbers from the blocks' needs: the depth at the frame's top, the pool's size, the horizon's depth
// as a share of the top's. The top is as deep as the deepest need and no deeper; the horizon is the least depth that
// leaves every block its own need at its lower edge, where the field over it is least.
// No need counts for more than the frame's own depth (uSoftShadeDepth, the stage's: config look.shade.depthMost by
// day, falling to 0 with the sun): the pool takes no more of a place than that.
vec3 shadeFit(float needs[SHADE_BLOCKS_MOST]){
  float pool = ${f(SHADE_FORM.poolMost)};
  for(int j = 0; j < SHADE_BLOCKS_MOST; j++){
    if(j < uSoftShadeBlockCount) pool = min(pool, mix(${f(SHADE_FORM.poolMost)}, shadeBlockPool(uSoftShadeBlocks[j]), smoothstep(0.0, ${f(SHADE_FORM.needSoft)}, needs[j])));
  }
  pool = clamp(pool, ${f(SHADE_FORM.poolLeast)}, ${f(SHADE_FORM.poolMost)});
  float counted[SHADE_BLOCKS_MOST];
  float top = 0.0;
  for(int j = 0; j < SHADE_BLOCKS_MOST; j++){
    counted[j] = j < uSoftShadeBlockCount ? min(needs[j], uSoftShadeDepth) * clamp(shadeBlockAway(uSoftShadeBlocks[j], pool) / ${f(SHADE_FORM.countFrom)}, 0.0, 1.0) : 0.0;
    top = max(top, counted[j]);
  }
  float low = 0.0;
  for(int j = 0; j < SHADE_BLOCKS_MOST; j++){
    if(j < uSoftShadeBlockCount){
      float up = softShadeUp(uSoftShadeBlocks[j].y + uSoftShadeBlocks[j].w);
      low = max(low, (counted[j] - top * up) / max(1.0 - up, 1e-4));
    }
  }
  return vec3(top, pool, top > 0.0 ? clamp(low / top, 0.0, 1.0) : 1.0);
}
// The pool's level (the lead's word of 2:55 PM MT, Dec 6, 2026: the pool has the oval's ceiling by place): the light
// an asking block's brightest place is left with (its need held to the frame's depth, as in shadeFit), the lowest of
// the blocks'; one over it as q / (1 + q), 0 with no need.
float shadePoolOver(float needs[SHADE_BLOCKS_MOST], float lights[SHADE_BLOCKS_MOST]){
  float over = 0.0;
  for(int j = 0; j < SHADE_BLOCKS_MOST; j++){
    if(j < uSoftShadeBlockCount && needs[j] > 0.0) over = max(over, 1.0 / max(lights[j] * (1.0 - min(needs[j], uSoftShadeDepth)), 1e-6));
  }
  return over / (1.0 + over);
}
// The oval from the blocks' needs (a frame wider than tall): the left side's depth and the right's (each the straight
// fall whose eighth power keeps what the side's deepest need keeps: never deeper than the need), each side's fall as
// a share of the longest, and in more one over each side's level (as q / (1 + q)) and the oval's half height.
// A block is of the side its place nearest the showcase's column stands on; a block across the column is of no side. A
// block is counted at its counted column (sideCountAt of its width out from its inner edge): its side's fall ends there,
// so the field has the block's need on that column and holds it to the frame's edge, and the block's inner part is left
// to the third means. A block whose counted column stands nearer the open middle than sideFrom of the longest fall asks
// nothing (the ring's labels beside the showcase: the third means), and wholly from sideWhole on; a fall is never shorter
// than sideFrom of the longest, and it comes in with a block's need over needSoft, so nothing jumps as a need begins.
// A side's level is the light its asking block's brightest place is left with (lights: that place's own light, in the
// scene's measure): the ceiling no place of that side is brought under. The lowest level of a side's blocks stands.
vec4 shadeFitSides(float needs[SHADE_BLOCKS_MOST], float lights[SHADE_BLOCKS_MOST], out vec4 more){
  float left = 0.0, right = 0.0, fallLeft = 1.0, fallRight = 1.0, overLeft = 0.0, overRight = 0.0;
  for(int j = 0; j < SHADE_BLOCKS_MOST; j++){
    // A need goes with the frame's depth as a share of the day's own (DAY_DEPTH): whole by day, and it leaves with
    // the day in a move into a night and at dusk, as a need that ends does, by no step.
    needs[j] *= min(uSoftShadeDepth / ${f(DAY_DEPTH)}, 1.0);
    if(j < uSoftShadeBlockCount && needs[j] > 0.0){
      vec4 r = uSoftShadeBlocks[j];
      float off = clamp(uSoftShadePool.x, r.x, r.x + r.z) - uSoftShadePool.x;
      float stands = (abs(off) + r.z * ${f(SHADE_FORM.sideCountAt)} - uSoftShadeRise.w) / max(uSoftShadeRise.y, 1e-6);
      float asks = clamp((stands - ${f(SHADE_FORM.sideFrom)}) / ${f(SHADE_FORM.sideWhole - SHADE_FORM.sideFrom)}, 0.0, 1.0);
      float ends = max(stands, ${f(SHADE_FORM.sideFrom)}) / max(asks * clamp(needs[j] / ${f(SHADE_FORM.needSoft)}, 0.0, 1.0), 1e-4);
      // The block's level: the light its brightest place is left with. One over it, so that no level is 0.
      float over = asks > 0.0 ? 1.0 / max(lights[j] * (1.0 - needs[j] * asks), 1e-6) : 0.0;
      if(off < 0.0){ left = max(left, needs[j] * asks); fallLeft = min(fallLeft, ends); overLeft = max(overLeft, over); }
      if(off > 0.0){ right = max(right, needs[j] * asks); fallRight = min(fallRight, ends); overRight = max(overRight, over); }
    }
  }
  more = vec4(overLeft / (1.0 + overLeft), overRight / (1.0 + overRight), ${f(SHADE_FORM.ovalUp)} * uSoftShadePool.y / max(uSoftShadeRise.x, 1e-6), 1.0);
  return vec4(1.0 - safePow(max(1.0 - left, ${KEPT_LEAST.toExponential()}), ${f(1 / SIDE_STOPS)}), 1.0 - safePow(max(1.0 - right, ${KEPT_LEAST.toExponential()}), ${f(1 / SIDE_STOPS)}), fallLeft, fallRight);
}
`;

const places = (form: ShadeForm, r: FrameRect): [number, number][] => {
  const list: [number, number][] = [[Math.min(Math.max(form.x, r.x), r.x + r.width), Math.min(Math.max(form.y, r.y), r.y + r.height)]];
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) list.push([r.x + r.width * a * 0.5, r.y + r.height * b * 0.5]);
  return list;
};

/** The largest pool that leaves a place in the field's whole depth. `shadePoolAt` of the chunk. */
function poolAt(form: ShadeForm, x: number, y: number): number {
  const dx = x - form.x, dy = y - form.y;
  const e = Math.hypot(dx / Math.max(form.halfX, 1e-6), dy / Math.max(form.halfY, 1e-6));
  return e * (1 - form.fallPx / Math.max(Math.hypot(dx, dy), 1e-6));
}

/** The least share of the field's depth a block stands in, by the pool. `shadeBlockAway` of the chunk. */
export function shadeBlockAway(form: ShadeForm, r: FrameRect, pool: number): number {
  if (!(form.halfX > 0)) return 1;
  return shadeCurve(Math.min(...places(form, r).map(([x, y]) => shadeOut(form, pool, x, y))) / Math.max(form.fallPx, 1e-6));
}

const smooth = (a: number, b: number, x: number): number => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };

/**
 * The field's three numbers from the blocks' own needs (each already by its block's share): the depth at the frame's
 * top, the pool's size in the showcase's box and the horizon's depth as a share of the top's. `shadeFit` of the
 * chunk, line for line.
 */
export function shadeFit(shade: WorldShade, form: ShadeForm, needs: readonly number[]): { amount: number; pool: number; low: number } {
  let pool: number = SHADE_FORM.poolMost;
  shade.blocks.forEach((block, j) => {
    const own = Math.min(...places(form, block.rect).map(([x, y]) => poolAt(form, x, y)));
    pool = Math.min(pool, SHADE_FORM.poolMost + (own - SHADE_FORM.poolMost) * smooth(0, SHADE_FORM.needSoft, needs[j] ?? 0));
  });
  pool = Math.min(Math.max(pool, SHADE_FORM.poolLeast), SHADE_FORM.poolMost);
  const counted = shade.blocks.map((block, j) => Math.min(needs[j] ?? 0, shade.depth) * Math.min(Math.max(shadeBlockAway(form, block.rect, pool) / SHADE_FORM.countFrom, 0), 1));
  const top = Math.max(0, ...counted);
  let low = 0;
  shade.blocks.forEach((block, j) => {
    const up = shadeUp(form, block.rect.y + block.rect.height);
    low = Math.max(low, (counted[j]! - top * up) / Math.max(1 - up, 1e-4));
  });
  return { amount: top, pool, low: top > 0 ? Math.min(Math.max(low / top, 0), 1) : 1 };
}

/**
 * The oval's numbers from the blocks' own needs and their brightest places' lights: the two sides' depths (straight
 * falls), their falls in CSS px on the showcase's row, one over each side's level (0: none) and the oval's half
 * height in CSS px. `shadeFitSides` of the chunk, line for line.
 */
export function shadeFitSides(shade: WorldShade, form: ShadeForm, needs: readonly number[], lights: readonly number[] = []): { left: number; right: number; leftFallPx: number; rightFallPx: number; overLeft: number; overRight: number; ovalPx: number } {
  let left = 0, right = 0, fallLeft = 1, fallRight = 1, overLeft = 0, overRight = 0;
  shade.blocks.forEach((block, j) => {
    const need = (needs[j] ?? 0) * Math.min(shade.depth / DAY_DEPTH, 1);
    if (!(need > 0)) return;
    const r = block.rect;
    const off = Math.min(Math.max(form.x, r.x), r.x + r.width) - form.x;
    const stands = (Math.abs(off) + r.width * SHADE_FORM.sideCountAt - form.sideOpenPx) / Math.max(form.sideFallPx, 1e-6);
    const asks = Math.min(Math.max((stands - SHADE_FORM.sideFrom) / (SHADE_FORM.sideWhole - SHADE_FORM.sideFrom), 0), 1);
    const ends = Math.max(stands, SHADE_FORM.sideFrom) / Math.max(asks * Math.min(Math.max(need / SHADE_FORM.needSoft, 0), 1), 1e-4);
    const over = asks > 0 ? 1 / Math.max((lights[j] ?? 0) * (1 - need * asks), 1e-6) : 0;
    if (off < 0) { left = Math.max(left, need * asks); fallLeft = Math.min(fallLeft, ends); overLeft = Math.max(overLeft, over); }
    if (off > 0) { right = Math.max(right, need * asks); fallRight = Math.min(fallRight, ends); overRight = Math.max(overRight, over); }
  });
  const straight = (need: number) => 1 - Math.pow(Math.max(1 - need, KEPT_LEAST), 1 / SIDE_STOPS);
  return { left: straight(left), right: straight(right), leftFallPx: fallLeft * form.sideFallPx, rightFallPx: fallRight * form.sideFallPx, overLeft, overRight, ovalPx: SHADE_FORM.ovalUp * form.y };
}

/**
 * One over the pool's level: the light an asking block's brightest place is left with, the lowest of the blocks'
 * (0: no block asks), each need held to the frame's depth. No place of the frame is brought under that level
 * (`shadeSceneAt`'s `over`). `shadePoolOver` of the chunk before its q / (1 + q).
 */
export function shadePoolOver(needs: readonly number[], lights: readonly number[], depth: number = 1): number {
  let over = 0;
  needs.forEach((need, j) => { if (need > 0) over = Math.max(over, 1 / Math.max((lights[j] ?? 0) * (1 - Math.min(need, depth)), 1e-6)); });
  return over;
}
