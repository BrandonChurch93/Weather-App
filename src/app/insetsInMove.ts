// The insets of the instant inside a move between two sizes (law M11; the lead's word, Dec 6, 2026, 1:16 AM MT).
// A pane that goes from one size to another is one pane, so its insets go with it: they are the pane's own way
// between the two ends' insets: each end's own whole CSS px at that end, and the straight mix between them, not rounded to a px,
// while the pane is on its way (the lead's word, Dec 9, 2026, 9:15 PM MT: rounded, the top went 61, 61, 61, 61, 60, 60, 59, 59
// over a move's first frames and the hero stood and stepped by turns). Before this the frame took the leaving
// size's insets until the move's half and the arriving size's from there (the address the words stand on, D120),
// which was a step of 54 px at the top and 22 px at the bottom in a move to or from iPhone.
// The mix stands on a grid of 2^-40 px (the lead's word, Dec 10, 2026, 5:29 AM MT): a bar placed from a band's inner
// edge takes the band's full height off the inset and a reader puts it back (src/ui/frame/chrome.ts), and a float
// near 54 keeps fewer bits than one near 0.07, so the unrounded mix came back changed in its last bits at 241 of the
// 801 widths between iPad and iPhone. On the grid a value under 64 px keeps 46 bits and both sums are exact; the most
// an inset moves by it is 4.5e-13 px. The two ends are untouched: each is its own whole CSS px.
import type { Insets } from '../ui/layout/layout';

/** One end of a size move: the pane's size there in CSS px and the insets of that size. */
export interface SizeEnd { width: number; height: number; insets: Insets }

/**
 * How far the pane has come from `from` to `to`, 0 to 1, read off the pane itself: by its width, and by its height
 * where the two ends are one width. The runtime moves the pane as the camera moves (src/capture/drawn.ts), so this
 * is the move's own eased share, and the insets never run ahead of the pane or behind it.
 */
export function paneShare(from: SizeEnd, to: SizeEnd, width: number, height: number): number {
  const wide = to.width - from.width;
  const high = to.height - from.height;
  const share = wide !== 0 ? (width - from.width) / wide : high !== 0 ? (height - from.height) / high : 1;
  return Math.min(1, Math.max(0, share));
}

/** The grid the mix between two ends stands on, steps to a px: 2^40. */
const GRID = 2 ** 40;

/** The insets of a pane `width` by `height` on its way from `from` to `to`: an end's own at that end, the straight mix between (on the grid). */
export function insetsInMove(from: SizeEnd, to: SizeEnd, width: number, height: number): Insets {
  const share = paneShare(from, to, width, height);
  const one = (a: number, b: number) => (share <= 0 ? a : share >= 1 ? b : Math.round((a + (b - a) * share) * GRID) / GRID);
  return {
    top: one(from.insets.top, to.insets.top),
    right: one(from.insets.right, to.insets.right),
    bottom: one(from.insets.bottom, to.insets.bottom),
    left: one(from.insets.left, to.insets.left),
  };
}
