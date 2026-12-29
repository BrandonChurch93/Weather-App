// THE RUNS OF A LIST OF SLOTS, AS NUMBERS ALONE: which slots of a list a draw holds (the ones in use, and of them the
// ones a rule keeps), the list's cut into runs by birth (./flight.ts), and each run's own share of the list's two
// attributes. The pipeline made these in the page's thread at its own making, six lists a page: MEASURED Dec 29, 2026
// (this sandbox's processor, a phone's frame, a build with its names kept), 47 ms of the making's one 84 ms task;
// the lead's rented Tesla T4 gave that task 149 to 197 ms with the simple picture standing in sight. No part of it
// reads the card or the page, so the worker that makes the lists makes these with them (../prebuild.ts) and the
// pipeline takes them, once. A page with no worker, a capture, and every later asking make them here as ever: one
// function, so the numbers are the same to the bit.
import { flightParts, type FlightPart } from './flight';
import { slotInUse, type Slot } from './slots';

/** Which of the slots in use a list keeps: all (null), the drops of `sizeMm` and over, or the ones whose first attribute's fourth number is `w` and over. */
export type PickKeep = null | { sizeMm: number } | { w: number };
/** One asking: the count in use, the list's count, the rule, the most runs, and the triangles of the list's one mark. */
export interface PickAsk { inUse: number; count: number; keep: PickKeep; parts: number; triangles: number }
/** A run and its own share of the two attributes, four numbers a slot. */
export interface PickRun { part: FlightPart; a: Float32Array; b: Float32Array }
type Slots = { a: Float32Array; b: Float32Array; list: readonly Slot[] };

/** The making itself: nothing kept. */
export function makePicks(slots: Slots, ask: PickAsk): PickRun[] {
  const { inUse, count, keep } = ask;
  const kept = (id: number): boolean => keep === null || ('sizeMm' in keep ? slots.list[id].sizeMm >= keep.sizeMm : slots.a[id * 4 + 3] >= keep.w);
  const ids = slots.list.map((_, id) => id).filter((id) => slotInUse(id, inUse, count) && kept(id));
  return flightParts(ids.map((id) => slots.a[id * 4]), ask.parts, ask.triangles).map((part) => {
    const pick = (from: Float32Array) => { const to = new Float32Array((part.to - part.from) * 4); for (let n = part.from, o = 0; n < part.to; n++, o += 4) { const i = ids[n] * 4; to[o] = from[i]; to[o + 1] = from[i + 1]; to[o + 2] = from[i + 2]; to[o + 3] = from[i + 3]; } return to; };
    return { part, a: pick(slots.a), b: pick(slots.b) };
  });
}

/** An asking as a key: its five and no others. */
export const pickKey = (ask: PickAsk): string => JSON.stringify([ask.inUse, ask.count, ask.keep === null ? null : 'sizeMm' in ask.keep ? ['sizeMm', ask.keep.sizeMm] : ['w', ask.keep.w], ask.parts, ask.triangles]);

// Kept by the list itself (the very object `buildSlots` hands out), so runs made of one list are never taken for another's.
const picksMade = new WeakMap<object, Map<string, PickRun[]>>();
/** Runs made elsewhere (off the page's thread, ../prebuild.ts) of this very list: the next `picksOf` of the same asking takes them, once. */
export function primePicks(slots: object, ask: PickAsk, picks: PickRun[]): void {
  let of = picksMade.get(slots);
  if (!of) picksMade.set(slots, of = new Map());
  of.set(pickKey(ask), picks);
}
/** The runs of a list for an asking: the ones kept for it, once, or made here. */
export function picksOf(slots: Slots, ask: PickAsk): PickRun[] {
  const of = picksMade.get(slots), key = pickKey(ask), held = of?.get(key);
  if (held) { of!.delete(key); return held; }
  return makePicks(slots, ask);
}
