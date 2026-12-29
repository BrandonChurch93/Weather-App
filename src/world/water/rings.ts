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
 * clear the front's circle. With `card` the stamp is the four corners of the square round the front and the calm
 * disc is drawn (it adds 0): sixteen triangles a stamp become two, where triangles are the budget (./cost.ts).
 */
export function ringStampShape(card = false): { position: Float32Array; index: number[]; out: number } {
  // A card (./cost.ts, seaLight): the square round the front's circle, two triangles, every corner an outer one.
  if (card) return { position: new Float32Array([-1, -1, 1, 1, -1, 1, 1, 1, 1, -1, 1, 1]), index: [0, 1, 2, 0, 2, 3], out: 1 };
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
 * Which hits of a list wait (LAB r25 fit 2e: no ring in a ring): a large drop that lands within the reach of an older
 * large drop's bold ring still in its life waits, and rings as the tree does. By the list alone: neither the loop's
 * share nor the frame is read, so a list asked again answers from what it answered before (a list at rest is the
 * same array frame after frame, and the question is one of every large drop against every drop).
 */
const waitsBy = new WeakMap<readonly Landing[], Map<string, Uint8Array>>();
function ringWaits(hits: readonly Landing[], loopS: number, S: number): Uint8Array {
  const key = `${loopS} ${S}`;
  let held = waitsBy.get(hits);
  if (!held) { held = new Map(); waitsBy.set(hits, held); }
  let waits = held.get(key);
  if (waits) return waits;
  const B = RINGS.bold;
  waits = new Uint8Array(hits.length);
  for (let i = 0; i < hits.length; i++) {
    const hit = hits[i];
    if (hit.sizeMm < RINGS.fromMm) continue;
    waits[i] = hit.sizeMm >= B.fromMm && hits.some((o) => { const d = (((hit.landS - o.landS) % loopS) + loopS) % loopS; return o.sizeMm >= B.fromMm && d > 0 && d * S < B.lifeS && Math.hypot(o.x - hit.x, (o.z - hit.z) / B.alongView) < B.reachM; }) ? 1 : 0;
  }
  held.set(key, waits);
  return waits;
}

/**
 * The stamps alive at the loop's share `loop` (0 to 1), in the hits' order, written into `out` (4 numbers a stamp).
 * A ring whose life is longer than the loop stands as copies born one loop apart. Returns how many were written.
 */
export function ringStamps(hits: readonly Landing[], loop: number, loopS: number, S: number, out: Float32Array): number {
  let n = 0;
  const most = Math.floor(out.length / RING_STRIDE), waiting = ringWaits(hits, loopS, S);
  for (let i = 0; i < hits.length; i++) {
    const hit = hits[i];
    if (hit.sizeMm < RINGS.fromMm) continue;
    const cls = ringClass(hit.sizeMm), lifeShownS = RINGS.lifeS[cls] / Math.max(S, 1e-6), spentS = ringSpentS(cls);
    const since = sinceLandS(hit, loop, loopS), copies = ringCopies(cls, loopS, S);
    // LAB r25 fit 2e: no ring in a ring. A large drop that waits rings as the tree does (its size is written below nought).
    const waits = waiting[i] === 1;
    for (let k = 0; k < copies && n < most; k++) {
      const shownS = since + k * loopS;
      if (shownS >= lifeShownS || shownS * S >= spentS) break;
      out[n * RING_STRIDE] = hit.x; out[n * RING_STRIDE + 1] = hit.z; out[n * RING_STRIDE + 2] = shownS * S; out[n * RING_STRIDE + 3] = waits ? -hit.sizeMm : hit.sizeMm;
      n += 1;
    }
  }
  return n;
}
