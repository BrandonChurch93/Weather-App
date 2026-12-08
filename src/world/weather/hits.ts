// The hits of the rain on the water: one pure function of the slot list, read by the crowns and by the water's rings.
// No state and no clock: the same slot list, loop and wind give the same hits (kit/spec/MOTION.md 2.1, 2.2).
import { RAIN } from './settings';
import { leanTan } from './lean';
import { slotInUse, type Slot } from './slots';

/** One drop's landing: its place on the resting water in metres, the shown second of the loop it lands in, its size, its number in the slot list. */
export interface Landing { x: number; z: number; landS: number; sizeMm: number; id: number }

/** What the hits are worked from: the loop's shown seconds, the frame's lean (`rainLean`), gravity, and how many slots are in use (which ones: `slotInUse`). */
export interface HitsSetup { loopS: number; lean: readonly [number, number]; g: number; inUse?: number; hangShownS?: number }

/**
 * Every landing of the loop, in the slot list's order. The same lines as the shaders' `slotAge() - uHang - aSlot2.w`
 * (the time) and `aSlot.y + slotLean() * slotY0()` (the place), without the sculpture's hover.
 */
export function landings(slots: readonly Slot[], o: HitsSetup): Landing[] {
  // The list's own slots only: a pool's further lists (`Slot.tier`) fall by the frame's rate, and their landings are
  // not in this list (the rings' buffer is sized for the list; said to the water's builder).
  const firstFurther = slots.findIndex((slot) => (slot.tier ?? 0) > 0), count = firstFurther < 0 ? slots.length : firstFurther;
  const hang = o.hangShownS ?? RAIN.hangShownS, n = Math.min(count, o.inUse ?? count);
  const out: Landing[] = [];
  for (let id = 0; id < count; id++) {
    if (!slotInUse(id, n, count)) continue; // the slots a layout draws, spread through the loop
    const s = slots[id];
    const landS = (((s.birth * o.loopS + hang + s.fallShownS) % o.loopS) + o.loopS) % o.loopS;
    out.push({ x: s.x + leanTan(s.sizeMm, s.beadY, o.lean, o.g) * s.beadY, z: s.z, landS, sizeMm: s.sizeMm, id });
  }
  return out;
}

/** The shown seconds since a landing at the loop's share `loop` (0 to 1): 0 as it lands, wrapping with the loop. */
export const sinceLandS = (hit: Landing, loop: number, loopS: number): number => (((loop * loopS - hit.landS) % loopS) + loopS) % loopS;
