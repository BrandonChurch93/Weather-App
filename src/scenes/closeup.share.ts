// The travelling close view (Q47 of kit/REQUESTS.md; the lead's order of Dec 6, 2026, 12:44 AM MT): `diag=closeup` takes a share,
// `format.closeup`, from 0 (the screen's own frame, the same staging to the last figure) to 1 (the close-up as it was before the
// share, and what a frame that names no share is given). Between, the camera alone travels on the straight way from the one to the
// other, and the small bodies the close-up leaves out arrive by `form`. The share is the frame's: nothing here keeps a state, and
// the easing over time is the film's.

import type { Vec3, WorldArrival, WorldCamera, WorldFormat } from '../core/frame';
import { form } from '../motion/ease';
import { FORM_BEATS } from '../motion/settings';
import { CLOSEUP_BODIES, CLOSEUP_EDGE_PASSES, CLOSEUP_SAME_DEPTH_SHARE, CLOSEUP_WHOLE } from './closeup.settings';

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));
const lerp = (from: number, to: number, share: number): number => from + (to - from) * share;

/** How far the close view has travelled on this frame, 0 to 1: the frame's own word, or whole where it names none or no number. */
export function closeupShare(format: WorldFormat): number {
  const share = format.closeup;
  return typeof share === 'number' && Number.isFinite(share) ? clamp01(share) : CLOSEUP_WHOLE;
}

/**
 * How far along the straight way from the far camera to the near one the camera stands at a share: the subject's depth falls by the
 * same ratio for each equal step of the share, so it grows on the frame at one rate from end to end and not all at once at the end.
 * 0 at share 0 and 1 at share 1, to the bit; the share itself where the two depths are one.
 */
export function travelOf(share: number, farM: number, nearM: number): number {
  if (share <= 0) return 0;
  if (share >= 1) return 1;
  const ratio = nearM / farM;
  if (!(ratio > 0) || Math.abs(1 - ratio) < CLOSEUP_SAME_DEPTH_SHARE) return share;
  return (1 - ratio ** share) / (1 - ratio);
}

/**
 * How far the subject has grown on the frame at a point of the way, 0 at the far camera and 1 at the near one: its size is as one
 * over its depth, so this is the share of the way in one over the depth. The travel itself where the two depths are one.
 */
export function grownOf(travel: number, farM: number, nearM: number): number {
  if (travel <= 0) return 0;
  if (travel >= 1) return 1;
  const ratio = nearM / farM;
  if (!(ratio > 0) || Math.abs(1 - ratio) < CLOSEUP_SAME_DEPTH_SHARE) return travel;
  return (1 / (1 + (ratio - 1) * travel) - 1) / (1 / ratio - 1);
}

/**
 * The camera between two of one lens and tilt: it stands `travel` of the straight way from the first to the second, and its axis
 * meets the frame `grown` of the way from the first's column and row to the second's. With `grown` the share the subject has
 * grown by (`grownOf`), each side of a subject that stands at one depth goes evenly, and one way, from where the first camera
 * sees it to where the second does: it is never cut between two ends that hold it whole.
 */
export function cameraBetween(from: WorldCamera, to: WorldCamera, travel: number, grown: number = travel): WorldCamera {
  if (travel <= 0) return from;
  if (travel >= 1) return to;
  const position = [0, 1, 2].map((axis) => lerp(from.position[axis], to.position[axis], travel)) as unknown as Vec3;
  const between: WorldCamera = { ...from, position, focalPx: lerp(from.focalPx, to.focalPx, grown), axisX: lerp(from.axisX, to.axisX, grown) };
  if (from.horizonY !== null && to.horizonY !== null) between.horizonY = lerp(from.horizonY, to.horizonY, grown);
  return between;
}

/**
 * What bounds a row's turns beside the share (the lead's rulings of Dec 6, 2026, 5:27 and 5:59 AM MT):
 * `insideFrom[index]` is the share from which, downward, the body `index` stands whole inside the frame (`wholeInsideFrom`); a body's
 * turn begins no earlier, so none begins while the frame's edge cuts it. `reducedMotion` is the device's ask (law M10).
 */
export interface SmallBodyTurns {
  insideFrom?: readonly number[] | null;
  reducedMotion?: boolean;
}

/**
 * A small body the close-up leaves out (a platform, the icon over it), at a share of the close view: not staged from
 * `CLOSEUP_BODIES.absentFrom` up, whole (no `arrival`, as on the screen's own frame) from `CLOSEUP_BODIES.wholeTo` down, and between
 * arriving by `form`, its vapour first and its glass after, as far as the share has come between the two.
 *
 * In a row of `count` bodies the body `index` (0 the first) has a window of its own inside those two shares: it starts
 * `CLOSEUP_BODIES.stagger` of the way times `index / (count - 1)` after the first and forms over the rest of the way, so the row
 * arrives one body after another and no two at one frame. From the first body's turn the whole row is staged; a body before its
 * own turn carries an arrival of nothing (vapour 0, glass 0). The three numbers a body is drawn by are its arrival's `glass`, `vapour`
 * and `opacity` (1 throughout: `form` is no fade). A body alone (`count` 1, as where none is named) takes the whole way.
 *
 * With `turns.insideFrom` (the frame's edge named) the row's way begins where its first body stands whole inside the frame (the
 * greatest of the shares, `absentFrom` at most) and ends at `CLOSEUP_BODIES.edge.wholeTo`, share 0: the row is whole on the screen's
 * own frame, the film's cue, and not before. The stagger, `CLOSEUP_BODIES.edge.stagger`, is laid over that way in the row's order,
 * and a body whose own share is lower begins there and forms over what is left of its window. With no `insideFrom` the way is the
 * whole of `absentFrom` to `wholeTo` with `CLOSEUP_BODIES.stagger`.
 *
 * Under reduced motion (`turns.reducedMotion`; kit/spec/MOTION.md, M10 and 9.2; kit/spec/SCREENS.md, Reduced motion) there is no
 * stagger and no forming: the row comes as one fade, every body at one opacity from 0 at `absentFrom` to whole at `wholeTo`, glass
 * and vapour whole throughout. How long the fade takes is the share's own time, the caller's.
 */
export function smallBodyAt(share: number, index = 0, count = 1, turns: SmallBodyTurns | null = null): { staged: boolean; arrival: WorldArrival | null } {
  // The row is staged as one from its first body's turn: a body whose own turn has not come stands at `form`'s start (vapour 0,
  // glass 0: nothing of it is drawn), so the row's count, by which the family phases the plates' float, is the same on every frame.
  if (!(share < CLOSEUP_BODIES.absentFrom)) return { staged: false, arrival: null };
  if (turns?.reducedMotion) {
    if (share <= CLOSEUP_BODIES.wholeTo) return { staged: true, arrival: null };
    const faded = clamp01((CLOSEUP_BODIES.absentFrom - share) / (CLOSEUP_BODIES.absentFrom - CLOSEUP_BODIES.wholeTo));
    return { staged: true, arrival: { way: 'fade', share: faded, vapour: 1, glass: 1, opacity: faded, weatherBorn: true } };
  }
  // With the frame's edge named the row's way ends at the screen's own frame (the cue) and has the edge's own stagger.
  const inside = turns?.insideFrom ?? null;
  const wholeTo = inside ? CLOSEUP_BODIES.edge.wholeTo : CLOSEUP_BODIES.wholeTo;
  const stagger = inside ? CLOSEUP_BODIES.edge.stagger : CLOSEUP_BODIES.stagger;
  if (share <= wholeTo) return { staged: true, arrival: null };
  const rowFrom = inside && inside.length > 0 ? Math.min(CLOSEUP_BODIES.absentFrom, Math.max(...inside)) : CLOSEUP_BODIES.absentFrom;
  const way = Math.max(0, rowFrom - wholeTo);
  const late = count > 1 ? (stagger * way * clamp01(index / (count - 1))) : 0;
  const own = count > 1 ? way * (1 - stagger) : way;
  const from = Math.min(rowFrom - late, inside?.[index] ?? CLOSEUP_BODIES.absentFrom);
  const to = Math.max(wholeTo, from - own);
  // A body that stands inside the frame only from the way's end down has no window: it is at nothing until it is whole.
  const done = from > to ? clamp01((from - share) / (from - to)) : 0;
  if (done >= 1) return { staged: true, arrival: null };
  const glass = form(done * FORM_BEATS);
  return { staged: true, arrival: { way: 'form', share: done, vapour: glass.vapour, glass: glass.glass, opacity: 1, weatherBorn: glass.weatherBorn } };
}

/**
 * The share of the close view from which, downward, a body stands whole inside the frame: the camera pulls back as the share falls,
 * so a body the near camera's frame cuts comes inside at one share and stays. `inside` says whether the camera at a share holds the
 * body whole (read from the camera, by the caller: `seenBox` of the body's corners against the frame). `absentFrom` where the body is
 * inside there already, and also where the far camera's own frame cuts it (share 0, the screen's own: no share then holds it, and
 * its turn is not held back). Found by halving, `CLOSEUP_EDGE_PASSES` times.
 */
export function wholeInsideFrom(far: WorldCamera, near: WorldCamera, inside: (camera: WorldCamera) => boolean): number {
  const at = (share: number): WorldCamera => {
    const travel = travelOf(share, far.position[2], near.position[2]);
    return cameraBetween(far, near, travel, grownOf(travel, far.position[2], near.position[2]));
  };
  if (inside(at(CLOSEUP_BODIES.absentFrom)) || !inside(far)) return CLOSEUP_BODIES.absentFrom;
  let low = 0;
  let high: number = CLOSEUP_BODIES.absentFrom;
  for (let pass = 0; pass < CLOSEUP_EDGE_PASSES; pass += 1) {
    const middle = (low + high) / 2;
    if (inside(at(middle))) low = middle;
    else high = middle;
  }
  return low;
}
