// The drops in flight. The slot list stands in the order of birth, so the drops a frame shows are a short run of
// it: a drop is drawn from its birth to its landing (its hang and its fall, about one shown second of the loop's
// eight), and a crown for its short life after the landing. The list is cut into parts by birth, and a draw takes
// only the parts that hold a drop the frame can show. Pure numbers and no clock: after a run's first draw (the door,
// below) the loop's phase alone names the parts, so two draws of one frame take the same ones.

import { RAIN } from './settings';

/** A run of the slot list: slots `from` up to `to` (not with it), and the least and the greatest birth it holds. */
export interface FlightPart { from: number; to: number; first: number; last: number; tier?: number }

/** A list's one mark, as far as the cut reads it: a geometry's index and its corners. */
export interface FlightMark { index: { count: number } | null; attributes: { position?: { count: number } } }
/** The triangles of one mark: its index's, or with no index its corners' (three a triangle). A mark with neither has none. */
export const markTriangles = (mark: FlightMark): number => Math.floor((mark.index ? mark.index.count : mark.attributes.position?.count ?? 0) / 3);

/** How many runs a list of `n` marks is cut into: at most `parts`, each of at least a run's worth of triangles and of marks (below). */
export const runsOf = (n: number, parts: number, each?: number): number =>
  Math.max(1, Math.floor(Math.min(parts, each === undefined ? Infinity : n / Math.max(RAIN.flight.runTriangles / each, RAIN.flight.runMarks))) || 1); // a count that is no number is one run

/**
 * Cuts a list of births (each a share of the loop, in the list's order) into at most `parts` runs of equal length.
 * Empty runs are left out. `mark`: the list's one mark (or its triangles), where the caller names it. A run then
 * holds at least `RAIN.flight.runTriangles` triangles (the lead's ruling of Dec 7, 2026, 1:07 AM MT, the fall's
 * share of a frame's draws): a run is a draw, and a frame takes every run its window of the loop touches, so a run
 * shorter than that costs a draw to save fewer triangles than the draw is worth. One rule for every list, level
 * and size: a list of few or cheap marks (a level that keeps a share of the drops, the mirror's heavier drops) is
 * cut into few long runs, a list of dear ones (the crowns) into many short ones. And a run holds at least
 * `RAIN.flight.runMarks` marks (the lead's ruling of Dec 7, 2026, 6:12 AM MT): by triangles alone a list of dear
 * marks at a level that keeps half the drops was cut into more runs than the tree before it made, and a frame
 * took more draws for the crowns at `low` than it had. The marks are the same marks in the
 * same order whatever the cut. A mark of no triangles (or a list under one run's worth) is one run: never none.
 */
export function flightParts(births: ArrayLike<number>, parts: number, mark?: FlightMark | number): FlightPart[] {
  const each = mark === undefined ? undefined : typeof mark === 'number' ? mark : markTriangles(mark);
  const out: FlightPart[] = [];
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
    const k = runsOf(n, parts, each);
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
// `one`: the frame's boxed rain is a miniature's, drawn as the list's first run alone (./setup.ts). Asked from the
// birth only: a boxed rain makes no crown.
let boxedAir = 0, oneRun = false;
export const sayBoxedAir = (share: number, one = false): void => { boxedAir = share; oneRun = one; };
// THE DOOR BEHIND THE PRELOADER (kit/FAULTS.md 162) is the pipeline's, not this file's: on a live page the pipeline
// draws every run of every held list once where nothing is seen, at its own making, so a run's buffers stand before
// the first frame (src/world/pipeline.ts, the block that fills its unseen scene; pinned by tests/rain-flight.test.ts).
// The rule below is asked of runs whose buffers are made already, and adds no draw of its own.
export function partInFlight(part: FlightPart, loop: number, fromShare: number, toShare: number): boolean {
  if ((part.tier ?? 0) >= listsFalling) return false; // a further list the frame's rate does not reach: no drop of it falls
  if (oneRun && fromShare <= 0) return part.from === 0;
  const wide = part.last - part.first;
  if (fromShare <= 0) toShare = Math.max(toShare, boxedAir); // asked from the birth, so for the drops in the air: a boxed drop is drawn until it lands on its own floor (a crown is asked from its landing, and a boxed rain makes none)
  if (toShare - fromShare + wide >= 1) return true;
  // The part's ages run from `young` (its last born) up to `young + wide`, and may pass the loop's end.
  const young = (((loop - part.last) % 1) + 1) % 1, old = young + wide;
  return (young <= toShare && old >= fromShare) || (old >= 1 && old - 1 >= fromShare);
}
