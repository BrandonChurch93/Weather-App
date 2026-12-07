// The drops in flight. The slot list stands in the order of birth, so the drops a frame shows are a short run of
// it: a drop is drawn from its birth to its landing (its hang and its fall, about one shown second of the loop's
// eight), and a crown for its short life after the landing. The list is cut into parts by birth, and a draw takes
// only the parts that hold a drop the frame can show. Pure numbers: no state and no clock, the loop's phase alone
// names the parts, so two draws of one frame take the same ones.

// The most runs a list is cut into (the lead's ruling of Dec 6, 2026, 10:39 PM MT, fault 144: a level that keeps
// only a share of the drops draws them in fewer runs, so in fewer draws; a run is then longer, and the marks are the
// same marks in the same order). Said by the slots' own test of which slots a list keeps (./slots.ts, slotInUse),
// which whoever cuts a list has just asked for every slot of it: no clock and nothing of an earlier list is read.
// Unsaid, a list is cut into as many runs as are asked.
let runsMost = Infinity;
export const sayRunsMost = (runs: number): void => { runsMost = runs; };

/** A run of the slot list: slots `from` up to `to` (not with it), and the least and the greatest birth it holds. */
export interface FlightPart { from: number; to: number; first: number; last: number; tier?: number }

/** Cuts a list of births (each a share of the loop, in the list's order) into `parts` runs of equal length. Empty runs are left out. */
export function flightParts(births: ArrayLike<number>, parts: number): FlightPart[] {
  const out: FlightPart[] = [];
  const k = Math.max(1, Math.floor(Math.min(parts, runsMost)));
  // A pool's further lists (a birth of 1 and over: the list's number is added whole to it, ./slots.ts) stand woven
  // after the list, in the order of birth together. The list is cut on its own, so its runs are the same runs with
  // or without the pool; the further lists are cut together, so one run holds the drops of all of them born in one
  // share of the loop and a heavy rain is drawn in twice the list's draws, not once more for every list. A run's
  // births are the fractions, and its `tier` is the least list it holds.
  let start = 0;
  while (start < births.length) {
    const pool = births[start] >= 1;
    let end = start; while (end < births.length && births[end] >= 1 === pool) end++;
    const n = end - start;
    for (let p = 0; p < k; p++) {
      const from = start + Math.floor((p * n) / k), to = start + Math.floor(((p + 1) * n) / k);
      if (to <= from) continue;
      let first = Infinity, last = -Infinity, tier = Infinity;
      for (let i = from; i < to; i++) { const list = Math.floor(births[i]); first = Math.min(first, births[i] - list); last = Math.max(last, births[i] - list); tier = Math.min(tier, list); }
      out.push(tier === 0 ? { from, to, first, last } : { from, to, first, last, tier });
    }
    start = end;
  }
  return out;
}

/**
 * Whether a part can hold a drop whose age, as a share of the loop, lies from `fromShare` to `toShare` at the loop's
 * phase `loop` (a slot's age is the share of the loop since its birth, round the loop's end). Give the two shares
 * with their margin: a part that is named and holds nothing to show costs a few marks, a part left out wrongly
 * would take drops out of the picture.
 */
// How many lists fall on the frame being drawn (the rate's count, ./births.ts: 1 is the list, 2.5 the list and one
// and a half more). Said by the rain's own frame update before the frame's draws (./setup.ts), from the frame alone:
// no clock and nothing kept from an earlier frame is read. Unsaid, every list is taken.
let listsFalling = Infinity;
export const sayListsFalling = (lists: number): void => { listsFalling = lists; };

// How long a boxed rain's drop is in the air, from its birth to its landing on the box's floor, as a share of the
// loop: its hang and its fall through the box's height, with the margin. 0: the frame's rain states no box. Said with
// the lists, by the same frame update, from the frame alone. THE FAULT IT MENDS (kit/FAULTS.md 175): whoever asks
// gives the open rain's ages (its longest fall is from the sculpture's belly to the sea), and a box may be higher
// than that: when the fault was found the phone's Map held its cloud raised on the line of sight, and its rain fell
// 0.85 m where the open rain's longest fall is 0.47 m. The drops in the lower part of such a box are older than the
// asked ages, and their runs were left out of the picture. So no asked age ends before a boxed drop lands, whatever
// height a stage gives its box.
let boxedAir = 0;
export const sayBoxedAir = (share: number): void => { boxedAir = share; };

export function partInFlight(part: FlightPart, loop: number, fromShare: number, toShare: number): boolean {
  if ((part.tier ?? 0) >= listsFalling) return false; // a further list the frame's rate does not reach: no drop of it falls
  const wide = part.last - part.first;
  if (fromShare <= 0) toShare = Math.max(toShare, boxedAir); // asked from the birth, so for the drops in the air: a boxed drop is drawn until it lands on its own floor (a crown is asked from its landing, and a boxed rain makes none)
  if (toShare - fromShare + wide >= 1) return true;
  // The part's ages run from `young` (its last born) up to `young + wide`, and may pass the loop's end.
  const young = (((loop - part.last) % 1) + 1) % 1, old = young + wide;
  return (young <= toShare && old >= fromShare) || (old >= 1 && old - 1 >= fromShare);
}
