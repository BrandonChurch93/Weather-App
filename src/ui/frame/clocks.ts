// The clocks of the blocks in a change of size (fault 340; kit/spec/MOTION.md 9.3; the lead's ruling of Dec 9, 2026,
// 12:01 PM MT: where and when of the hours against the readings is the frame's). One place says WHEN each block
// travels and when it rearranges itself; `slideOf` (slide.ts) poses the block by `travel`, the block draws itself by
// `arrange` (contract.ts, `Reflow.arrange`). All in shares of the move as counted (`state.share`), never in frames.
//
// iPad and Desktop (LAB R, `STEPS` below): three steps. To the ring: the room first (the list's rows fold away in their
//   order, the readings and every other block travel to iPad's places), then the stage draws the ring, then the hours
//   come round it seat by seat. From the ring: the mirror, and the list's rows open in their order, last of all.
//   An hour is its row or its stack and never between; it changes its form while none of it is seen.
// iPad to iPhone, and mirrored on the way back: the grid's four readings turn into the column's rows one after
//   another (`COLUMN`), so no two of them are between their forms where their words could meet.
// Every other block rides the move's own word (`way`); between iPad and Desktop the room's (`roomWay`).

import { RING_STEPS } from '../../scenes/now/settings';
import type { LayoutName } from '../layout/layout';

/** The list's rows, in shares of the ROOM's step: each `apart` after the one over it, each `opens` long; the six are done in a quarter of the step (the step is as long as the old whole move, so a row is as far behind the last in time as it was) (cell D's `leaves` and `flight` are in its commit). */
export const HOURS = { apart: 0.03, opens: 0.1, rows: 6 } as const;
/** Between iPad and Desktop, in shares of the room's step: the second pair leaves `apart` after the first, each is `long` on its way. */
export const READINGS = { apart: 0.1, long: 0.55 } as const;
/**
 * iPad to iPhone, each reading's two windows in shares of the move: [travel from, travel long, arrange from, arrange long].
 * The left pair (wind, pressure) rise a row in the grid's form, then open into rows; the right pair turn where they stand.
 * In this order no two are between their forms where their words could meet: wind's value passes over humidity's label,
 * humidity is a row before pressure's value comes under it, the sun's label stays right until pressure's value has passed.
 */
export const COLUMN: Readonly<Record<string, readonly [number, number, number, number]>> = {
  wind: [0, 0.1, 0.1, 0.12],
  pressure: [0.04, 0.1, 0.2, 0.12],
  humidity: [0.1, 0.12, 0.1, 0.12],
  sun: [0.3, 0.12, 0.3, 0.12],
};

const clamp = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);

/** One block's clocks: `travel` 0 at the place of the layout left, 1 arrived; `arrange` 0 the arrangement left, 1 the one arrived at. */
export interface BlockClock { travel: number; arrange: number; /** Between iPad and Desktop, how much of an hour is seen; left out, the block is whole. */ seen?: number }

/** The row an hour's name stands in in Desktop's list (`listed`: the hours the list holds, the first row first), or null where the list has none. */
export function rowOf(name: string, listed: readonly number[]): number | null {
  const hour = /^hour:(\d+)$/.exec(name);
  const row = hour ? listed.indexOf(Number(hour[1])) : -1;
  return row >= 0 ? row : null;
}

/**
 * LAB R (Brandon's words of Dec 9, 2026, 12:41 PM MT; the lead's order of 12:46 PM): a move in which a ring arrives is three
 * steps, in shares of the move's time. Desktop to iPad: ROOM, every block at iPad's spacing by `room` and no hour seen; the
 * ring's glass drawn round, whole at `whole`; then the hours round it from NOW, seat by seat, the first at `whole`, each next
 * `apart` later, each `long`. iPad to Desktop is the mirror (1 - share), but the list's rows open in their own order.
 * THE STAGE OWNS THESE FOUR NUMBERS (its mail of 12:57 PM: a move of 7 beats; the room 2, the ring whole at 4, a seat every sixth
 * of a beat, each a beat long): read by name from its settings (src/scenes/now/settings.ts, `RING_STEPS`).
 */
export const STEPS = RING_STEPS;

const swell = (x: number): number => x * x * (3 - 2 * x);

/** The share of the room's step the list's rows take, first to last. */
const LIST_LONG = (HOURS.rows - 1) * HOURS.apart + HOURS.opens;

/** How far the room's step has run, 0 to 1 and not eased: it is the move's first `STEPS.room` on the way to the ring's layout, its last on the way from it. */
const roomStep = (up: boolean, share: number): number => clamp(up ? (share - (1 - STEPS.room)) / STEPS.room : share / STEPS.room);

/** How far the room is from the ring's layout's spacing toward Desktop's, 0 to 1 and not eased, at `share` of the move's time. */
function towardDesktop(up: boolean, share: number): number {
  return up ? roomStep(up, share) : 1 - roomStep(up, share);
}

/**
 * The room's word as this file reckons it: how far every block that only travels has come from the layout left to the one arrived at.
 * The blocks ride the mover's own word (its `parts` traveller, re-timed by the stage over the room's step); this is the check beside it
 * (the readout `room`, `off`).
 */
export function roomWay(to: LayoutName, share: number): number {
  const toward = swell(towardDesktop(to === 'desktop', share));
  return to === 'desktop' ? toward : 1 - toward;
}

/** How much of the list's row `row` is seen: on the way to the ring's layout the rows fold away from the first over the step's first quarter, on the way from it they open from the first over its last quarter. */
export function rowSeen(up: boolean, row: number, share: number): number {
  const step = roomStep(up, share);
  return up ? clamp((step - (1 - LIST_LONG) - row * HOURS.apart) / HOURS.opens) : 1 - clamp((step - row * HOURS.apart) / HOURS.opens);
}

/** How much of the hour in the ring's seat `seat` (0 the first after NOW) is seen: none before the ring is whole. */
export function seatSeen(up: boolean, seat: number, share: number): number {
  return clamp(((up ? 1 - share : share) - STEPS.whole - seat * STEPS.apart) / STEPS.long);
}

/** How much of the list's own furniture (the trace, the control) is seen: it goes and comes over all of the rows' time. */
export function furniture(up: boolean, share: number): number {
  const step = roomStep(up, share);
  return up ? clamp((step - (1 - LIST_LONG)) / LIST_LONG) : 1 - clamp(step / LIST_LONG);
}

/** A reading's way toward Desktop's place: the lower pair first on the way down, the upper pair first on the way up, both inside the room's step. */
function read(name: string, toward: number): number {
  return clamp((toward - (/pressure|sun/.test(name) ? 0 : READINGS.apart)) / READINGS.long);
}

/** True where the two layouts are iPad and Desktop, either way: the one pair whose hours change their form. */
export const ringAndList = (from: LayoutName, to: LayoutName): boolean => (from === 'ipad' && to === 'desktop') || (from === 'desktop' && to === 'ipad');

/** True where the two layouts are iPad and iPhone, either way: the pair whose readings go between a grid and a column. */
export const gridAndColumn = (from: LayoutName, to: LayoutName): boolean => (from === 'ipad' && to === 'iphone') || (from === 'iphone' && to === 'ipad');

/**
 * The clocks of the block `name` at `share` of the move (`way`: the move's own eased word; `listed`: the hours Desktop's list holds).
 * Between iPad and Desktop `seen` is how much of an hour is seen, and its `travel` and `arrange` are 0 or 1 and nothing between:
 * the hour is its row in the list or its stack on the ring, never on the way, and it changes its form while none of it is seen.
 */
export function blockClock(from: LayoutName, to: LayoutName, name: string, share: number, way: number, listed: readonly number[]): BlockClock {
  if (ringAndList(from, to)) {
    const up = to === 'desktop';
    const hour = /^hour:(\d+)$/.exec(name);
    if (hour || /^own:(now-mark|ring)$/.test(name)) {
      const row = rowOf(name, listed);
      const rows = row === null ? 0 : rowSeen(up, row, share);
      // The row: until it has folded on the way to the ring, from where it begins to open on the way from it.
      const inList = row !== null && (up ? roomStep(up, share) >= 1 - LIST_LONG + row * HOURS.apart : rows > 0);
      // The seat: the hour's place in the ring's own order from NOW (the ring begins where the list does); NOW's word on the first seat's clock.
      const seat = hour ? Math.max(0, Number(hour[1]) - (listed[0] ?? Number(hour[1]))) : 0;
      const formed = inList === up ? 1 : 0;
      return { travel: formed, arrange: formed, seen: inList ? rows : seatSeen(up, seat, share) };
    }
    if (name.startsWith('reading:')) {
      const down = read(name, towardDesktop(up, share));
      return up ? { travel: down, arrange: down } : { travel: 1 - down, arrange: 1 - down };
    }
  }
  const column = gridAndColumn(from, to) && name.startsWith('reading:') ? COLUMN[name.slice(8)] : undefined;
  if (column) {
    const at = to === 'iphone' ? share : 1 - share;
    // Slow to start and slow to stop, as the move's own word is.
    const eased = (begins: number, long: number): number => { const x = clamp((at - begins) / long); return x * x * (3 - 2 * x); };
    const travel = eased(column[0], column[1]), arrange = eased(column[2], column[3]);
    return to === 'iphone' ? { travel, arrange } : { travel: 1 - travel, arrange: 1 - arrange };
  }
  return { travel: way, arrange: way };
}
