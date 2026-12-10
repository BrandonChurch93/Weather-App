// The sea through a change of size (kit/FAULTS.md row 340; the frame's seam `WorldFormat.reflow`).
// A layout's sea is its own: its list of waves, its numbers, and how many reads along the view its shader takes
// (WATER.footTaps). Where the layout's word turned, all of that stepped in one frame. Here are the three weights
// that carry one sea through the move; the pipeline hands them to the sea's uniforms. No state and no clock: the
// same move and the same share give the same numbers, and the way back meets the same frames in reverse.
import { WATER } from './settings';

export type SeaLayout = keyof typeof WATER.footTaps;

const RANK: Readonly<Record<SeaLayout, number>> = { iphone: 0, ipad: 1, desktop: 2 };
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** Whether the move goes to the larger layout. */
export const reflowUp = (from: SeaLayout, to: SeaLayout): boolean => RANK[from] < RANK[to];

/**
 * The relay's place: 0 with the smaller layout's sea whole, 1 with the larger's. The share of the way toward the
 * larger layout raised to `WATER.reflow.hold`, so the smaller layout's sea is held longer.
 */
export function relayPlace(from: SeaLayout, to: SeaLayout, share: number): number {
  const s = clamp01(share);
  return Math.pow(reflowUp(from, to) ? s : 1 - s, WATER.reflow.hold);
}

/**
 * The weight of the layout arrived at in a number that is a layout's own: the relay's place seen from the move's
 * own end, so the numbers and the waves go together.
 */
export function reflowWeight(from: SeaLayout, to: SeaLayout, share: number): number {
  const s = clamp01(share);
  return reflowUp(from, to) ? Math.pow(s, WATER.reflow.hold) : 1 - Math.pow(1 - s, WATER.reflow.hold);
}

/**
 * One long wave's turn in the relay at `place`: whose wave it is (`larger`: the larger layout's) and the share of
 * its own height it stands at. Wave `j` of `perSet` hands over at its own place, the places spread evenly in a
 * fixed order; within `WATER.reflow.dip` of it the leaving wave sinks to nothing and its heir rises from nothing.
 */
export function relayWave(j: number, perSet: number, place: number): { larger: boolean; height: number } {
  const dip = WATER.reflow.dip, at = dip + (1 - 2 * dip) * ((((j * 13 + 5) % perSet) + 0.5) / perSet), d = Math.min(1, Math.abs(place - at) / dip);
  return { larger: !(place < at), height: d * d * (3 - 2 * d) };
}

/**
 * How far `layout`'s reads along the view are folded onto two reads' places (the shader's uTapFold): 0 at rest and
 * wherever the other layout of the move reads as many; else a soft step to 1 at `flip`, the share at which the
 * layout's word turns, over `WATER.reflow.fold` of the move before it (the layout that leaves) or after it (the
 * one that arrives).
 */
export function tapFold(layout: SeaLayout, from: SeaLayout, to: SeaLayout, share: number, flip: number): number {
  if (from === to) return 0;
  const mine = Math.max(...WATER.footTaps[layout]), other = Math.max(...WATER.footTaps[from === layout ? to : from]);
  if (mine <= other) return 0;
  const w = Math.max(WATER.reflow.fold, 1e-6), s = clamp01(share), k = from === layout ? clamp01((s - (flip - w)) / w) : 1 - clamp01((s - flip) / w);
  return k * k * (3 - 2 * k);
}
