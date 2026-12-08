// The large cloud at a kind's own size (the lead's order of Dec 6, 2026, 2:55 PM MT: the built glass cloud claimed
// by each kind with its own size, place and settings). The cloud is built once, at `world.sculptureWidthM`; a frame
// whose glass object is narrower or wider than that is drawn through a camera moved toward or away from the cloud's
// own low point by the same share, with the same lens. A point q of the built cloud then falls on the pixel, and at
// the depth, where the point `low + share * (q - low)` of a cloud of the frame's size falls for the frame's camera.
// So every length the glass and its vapour name in metres (wall, seams, tiles, steps) keeps its share of the body,
// and no line of their shaders changes. At a share of exactly 1 nothing here is used: the frame's own camera draws.
import * as THREE from 'three';

type Vec3 = readonly [number, number, number];

/** The frame's glass against the built one: its box's width over the built width. 1 where the frame hands no glass. */
export function sculptureSize(glass: { box: readonly [number, number, number] } | undefined, builtWidthM: number): number {
  return glass ? glass.box[0] / builtWidthM : 1;
}

/** A place of the frame as the built cloud's camera sees it: its way from the cloud's low point over the share. */
export function toBuilt(p: Vec3, low: Vec3, share: number): [number, number, number] {
  return [low[0] + (p[0] - low[0]) / share, low[1] + (p[1] - low[1]) / share, low[2] + (p[2] - low[2]) / share];
}

/** A place of the built cloud where the frame's own cloud has it: its way from the low point times the share. */
export function toFrame(q: Vec3, low: Vec3, share: number): [number, number, number] {
  return [low[0] + (q[0] - low[0]) * share, low[1] + (q[1] - low[1]) * share, low[2] + (q[2] - low[2]) * share];
}

// Where the lens holds the one number that carries a length (2 * far * near / (near - far), in three's column order).
const LENS_LENGTH = 14;

/**
 * `into` becomes `from` as the built cloud is seen: the same turn, the place moved by `toBuilt`, and the lens's near
 * and far over the share, so a point's depth in the frame is the one its own place in the frame's cloud would have.
 */
export function sizeCamera(into: THREE.Camera, from: THREE.Camera, low: Vec3, share: number): THREE.Camera {
  into.projectionMatrix.copy(from.projectionMatrix);
  into.projectionMatrix.elements[LENS_LENGTH] /= share;
  into.projectionMatrixInverse.copy(into.projectionMatrix).invert();
  const at = toBuilt([from.matrixWorld.elements[12], from.matrixWorld.elements[13], from.matrixWorld.elements[14]], low, share);
  into.matrixWorld.copy(from.matrixWorld).setPosition(at[0], at[1], at[2]);
  into.matrixWorldInverse.copy(into.matrixWorld).invert();
  into.position.set(at[0], at[1], at[2]);
  return into;
}

/** The small lights of light() as the built cloud has them: each centre by `toBuilt`, each radius over the share. `at` is centre and radius, four numbers a light. */
export function sizeNear(into: number[], at: readonly number[], low: Vec3, share: number): void {
  const each = 4;
  for (let i = 0; i + each <= at.length; i += each) {
    const p = toBuilt([at[i], at[i + 1], at[i + 2]], low, share);
    into[i] = p[0]; into[i + 1] = p[1]; into[i + 2] = p[2]; into[i + 3] = at[i + 3] / share;
  }
}
