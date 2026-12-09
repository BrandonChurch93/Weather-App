// The clocks of the blocks in a change of size (fault 340; kit/spec/MOTION.md 9.3; the lead's ruling of Dec 9, 2026,
// 12:01 PM MT: where and when of the hours against the readings is the frame's). One place says WHEN each block
// travels and when it rearranges itself; `slideOf` (slide.ts) poses the block by `travel`, the block draws itself by
// `arrange` (contract.ts, `Reflow.arrange`). All in shares of the move as counted (`state.share`), never in frames.
//
// iPad to Desktop, and the same windows mirrored on the way back (1 - share):
//   a reading travels first: the lower pair from the flip, the upper pair `READINGS.apart` later, over
//     1 / `READINGS.rate` of the move, and arranges itself on the same clock;
//   an hour of the list stays the ring's stack on the ring until it leaves: the first at `HOURS.leaves`, each next
//     `HOURS.apart` later, each `HOURS.flight` long, so the last has left before the ring is gone;
//   landed, the stack opens into its row over `HOURS.opens` (back: the row closes first, then flies);
//   the list's own furniture (the trace, the control) comes once the last row is open, over `HOURS.opens`.
// Every other block rides the move's own word (`way`).

import type { LayoutName } from '../layout/layout';

export const HOURS = { leaves: 0.2, apart: 0.03, flight: 0.16, opens: 0.1, rows: 6 } as const;
export const READINGS = { apart: 1 / 24, rate: 2.4 } as const;

const clamp = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);

/** One block's clocks: `travel` 0 at the place of the layout left, 1 arrived; `arrange` 0 the arrangement left, 1 the one arrived at. */
export interface BlockClock { travel: number; arrange: number }

/** The row an hour's name stands in in Desktop's list (`listed`: the hours the list holds, the first row first), or null where the list has none. */
export function rowOf(name: string, listed: readonly number[]): number | null {
  const hour = /^hour:(\d+)$/.exec(name);
  const row = hour ? listed.indexOf(Number(hour[1])) : -1;
  return row >= 0 ? row : null;
}

/** The share of the way from the ring to the list an hour has flown, and how far its row is open, at `share` of the move from iPad to Desktop. */
function flight(row: number, share: number): { flown: number; open: number } {
  const leaves = HOURS.leaves + row * HOURS.apart;
  return { flown: clamp((share - leaves) / HOURS.flight), open: clamp((share - leaves - HOURS.flight) / HOURS.opens) };
}

/** How far the list's own furniture has come at `share` of the move from iPad to Desktop. */
export function furniture(share: number): number {
  return clamp((share - (HOURS.leaves + (HOURS.rows - 1) * HOURS.apart + HOURS.flight + HOURS.opens)) / HOURS.opens);
}

/** A reading's way down at `share` of the move from iPad to Desktop. */
function read(name: string, share: number): number {
  return clamp((share - (/pressure|sun/.test(name) ? 0 : READINGS.apart)) * READINGS.rate);
}

/** True where the two layouts are iPad and Desktop, either way: the one pair whose hours change their form. */
export const ringAndList = (from: LayoutName, to: LayoutName): boolean => (from === 'ipad' && to === 'desktop') || (from === 'desktop' && to === 'ipad');

/** The clocks of the block `name` at `share` of the move (`way`: the move's own eased word; `listed`: the hours Desktop's list holds). */
export function blockClock(from: LayoutName, to: LayoutName, name: string, share: number, way: number, listed: readonly number[]): BlockClock {
  if (ringAndList(from, to)) {
    const up = to === 'desktop';
    const at = up ? share : 1 - share;
    const row = rowOf(name, listed);
    if (row !== null) {
      const { flown, open } = flight(row, at);
      return up ? { travel: flown, arrange: open } : { travel: 1 - flown, arrange: 1 - open };
    }
    if (name.startsWith('reading:')) {
      const down = read(name, at);
      return up ? { travel: down, arrange: down } : { travel: 1 - down, arrange: 1 - down };
    }
  }
  return { travel: way, arrange: way };
}
