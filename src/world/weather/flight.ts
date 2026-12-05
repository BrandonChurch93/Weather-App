// The drops in flight. The slot list stands in the order of birth, so the drops a frame shows are a short run of
// it: a drop is drawn from its birth to its landing (its hang and its fall, about one shown second of the loop's
// eight), and a crown for its short life after the landing. The list is cut into parts by birth, and a draw takes
// only the parts that hold a drop the frame can show. Pure numbers: no state and no clock, the loop's phase alone
// names the parts, so two draws of one frame take the same ones.

/** A run of the slot list: slots `from` up to `to` (not with it), and the least and the greatest birth it holds. */
export interface FlightPart { from: number; to: number; first: number; last: number }

/** Cuts a list of births (each a share of the loop, in the list's order) into `parts` runs of equal length. Empty runs are left out. */
export function flightParts(births: ArrayLike<number>, parts: number): FlightPart[] {
  const out: FlightPart[] = [];
  const n = births.length, k = Math.max(1, Math.floor(parts));
  for (let p = 0; p < k; p++) {
    const from = Math.floor((p * n) / k), to = Math.floor(((p + 1) * n) / k);
    if (to <= from) continue;
    let first = Infinity, last = -Infinity;
    for (let i = from; i < to; i++) { first = Math.min(first, births[i]); last = Math.max(last, births[i]); }
    out.push({ from, to, first, last });
  }
  return out;
}

/**
 * Whether a part can hold a drop whose age, as a share of the loop, lies from `fromShare` to `toShare` at the loop's
 * phase `loop` (a slot's age is the share of the loop since its birth, round the loop's end). Give the two shares
 * with their margin: a part that is named and holds nothing to show costs a few marks, a part left out wrongly
 * would take drops out of the picture.
 */
export function partInFlight(part: FlightPart, loop: number, fromShare: number, toShare: number): boolean {
  const wide = part.last - part.first;
  if (toShare - fromShare + wide >= 1) return true;
  // The part's ages run from `young` (its last born) up to `young + wide`, and may pass the loop's end.
  const young = (((loop - part.last) % 1) + 1) % 1, old = young + wide;
  return (young <= toShare && old >= fromShare) || (old >= 1 && old - 1 >= fromShare);
}
