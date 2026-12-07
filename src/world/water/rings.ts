// The ring trains of the rain on the water (kit/spec/MOTION.md 2.2, What one drop does at the water).
// One mechanism (the lead's ruling D88): where and when a drop lands is the rain's own `landings` and `sinceLandS`
// (src/world/weather/hits.ts). This file only turns that list into the stamps alive at one share of the loop.
// No state and no clock: the same hits and the same share of the loop give the same stamps.
import { sinceLandS, type Landing } from '../weather/hits';
import { RINGS } from './settings';

/** The numbers one stamp carries: x, z on the resting water in metres, the ring's age in real seconds, its drop's size in mm. */
export const RING_STRIDE = 4;

/** The class of a drop's ring by its size (MOTION 2.2's table): 0 under classMm[0], 1 under classMm[1], 2 over. */
export const ringClass = (sizeMm: number): 0 | 1 | 2 => (sizeMm >= RINGS.classMm[1] ? 2 : sizeMm >= RINGS.classMm[0] ? 1 : 0);

/** How many copies of one ring can be alive at once: its life in shown seconds over the loop, rounded up (MOTION 2.1, A slot that outlives the loop). */
export const ringCopies = (cls: number, loopS: number, S: number): number => Math.max(1, Math.ceil(RINGS.lifeS[cls] / Math.max(S, 1e-6) / Math.max(loopS, 1e-6)));

/** The most stamps a list of `hits` landings can hold at once. */
export const ringStampsMost = (hits: number, loopS: number, S: number): number => hits * Math.max(ringCopies(0, loopS, S), ringCopies(1, loopS, S), ringCopies(2, loopS, S));

/**
 * The real seconds after which a ring of this class draws nothing more: its tail (the front less the train's length)
 * has passed its reach, where the height is 0. A stamp older than this adds only zeros to the rings' texture and
 * still cost its whole square, so the list ends a ring here (D163: the stamps' cost).
 */
export const ringSpentS = (cls: number): number =>
  Math.min(RINGS.lifeS[cls], Math.max(RINGS.growS, (RINGS.reachM[cls] + RINGS.crests[cls] * RINGS.crestGapM - RINGS.frontStartM) / Math.max(RINGS.speedMS, 1e-6)));

/**
 * The side of the rings' stamp texture, px, for a frame drawn `drawnWidthPx` wide (D183): the layout's own side at
 * the width its picture has, less in step with a narrower frame, never under the floor nor over the layout's side.
 */
export function ringSizePx(layout: keyof typeof RINGS.sizePx, level: string, drawnWidthPx: number): number {
  const full = Math.round(RINGS.sizePx[layout] * (level === 'low' ? RINGS.lowSize : 1));
  const follow = Math.round((full * Math.max(drawnWidthPx, 0)) / Math.max(RINGS.sizeAtWidthPx[layout], 1));
  return Math.min(full, Math.max(Math.min(RINGS.sizeFloorPx, full), follow));
}

/**
 * The stamp's shape: a flat ring of `RINGS.stampSides` sides, each corner as (cos, sin, 0 on the inner edge and 1 on
 * the outer). The shader puts the inner corners on the ring's tail and the outer ones just outside its front, so the
 * calm disc inside a spread ring is not drawn at all. `out` is how far the outer corners stand out for the sides to
 * clear the front's circle.
 */
export function ringStampShape(): { position: Float32Array; index: number[]; out: number } {
  const n = Math.max(3, Math.round(RINGS.stampSides)), position = new Float32Array(n * 2 * 3), index: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a);
    position.set([c, s, 0, c, s, 1], i * 6);
    const i0 = i * 2, i1 = i * 2 + 1, j0 = ((i + 1) % n) * 2, j1 = j0 + 1;
    index.push(i0, i1, j1, i0, j1, j0);
  }
  return { position, index, out: 1 / Math.cos(Math.PI / n) };
}

/**
 * The stamps alive at the loop's share `loop` (0 to 1), in the hits' order, written into `out` (4 numbers a stamp).
 * A ring whose life is longer than the loop stands as copies born one loop apart. Returns how many were written.
 */
export function ringStamps(hits: readonly Landing[], loop: number, loopS: number, S: number, out: Float32Array): number {
  let n = 0;
  const most = Math.floor(out.length / RING_STRIDE);
  for (const hit of hits) {
    if (hit.sizeMm < RINGS.fromMm) continue;
    const cls = ringClass(hit.sizeMm), lifeShownS = RINGS.lifeS[cls] / Math.max(S, 1e-6), spentS = ringSpentS(cls);
    const since = sinceLandS(hit, loop, loopS), copies = ringCopies(cls, loopS, S);
    for (let k = 0; k < copies && n < most; k++) {
      const shownS = since + k * loopS;
      if (shownS >= lifeShownS || shownS * S >= spentS) break;
      out[n * RING_STRIDE] = hit.x; out[n * RING_STRIDE + 1] = hit.z; out[n * RING_STRIDE + 2] = shownS * S; out[n * RING_STRIDE + 3] = hit.sizeMm;
      n += 1;
    }
  }
  return n;
}

/** A cover over the sea: a rectangle on the resting water, its middle (m), half its width and half its depth (m), and its turn about the upright (rad, as the stage turns a box). */
export interface RingCover { x: number; z: number; halfW: number; halfD: number; turnRad: number }

/** Whether a ring of a drop of `sizeMm` landed at (`x`, `z`) lies, to its whole reach and `RINGS.coverInM` more, under `cover`. */
export function ringUnder(x: number, z: number, sizeMm: number, cover: RingCover): boolean {
  const c = Math.cos(cover.turnRad), s = Math.sin(cover.turnRad), dx = x - cover.x, dz = z - cover.z;
  const reach = RINGS.reachM[ringClass(sizeMm)] + RINGS.coverInM;
  // Into the cover's own frame (the inverse of a turn about the upright).
  return Math.abs(dx * c - dz * s) + reach <= cover.halfW && Math.abs(dx * s + dz * c) + reach <= cover.halfD;
}

/**
 * Takes out of the list `out` (the first `n` stamps, as `ringStamps` wrote them) every stamp of a ring that lies whole
 * under `cover`; the rest keep their order. The stamps are about the rain's place (`placeX`, `placeZ`, m), the cover
 * is on the stage. A ring is judged by its whole reach, not by its age, so it is in or out for its whole life.
 * Returns how many are left.
 */
export function ringsClearOf(out: Float32Array, n: number, cover: RingCover, placeX: number, placeZ: number): number {
  let kept = 0;
  for (let i = 0; i < n; i++) {
    const o = i * RING_STRIDE;
    if (ringUnder(out[o] + placeX, out[o + 1] + placeZ, out[o + 3], cover)) continue;
    if (kept !== i) out.copyWithin(kept * RING_STRIDE, o, o + RING_STRIDE);
    kept += 1;
  }
  return kept;
}
