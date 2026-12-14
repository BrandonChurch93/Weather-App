// The clocks of the blocks in a change of size (fault 340; kit/spec/MOTION.md 9.3; the lead's ruling of Dec 9, 2026,
// 12:01 PM MT: where and when of the hours against the readings is the frame's). One place says WHEN each block
// travels and when it rearranges itself; `slideOf` (slide.ts) poses the block by `travel`, the block draws itself by
// `arrange` (contract.ts, `Reflow.arrange`). All in shares of the move as counted (`state.share`), never in frames.
//
// iPad and Desktop (LAB R, `STEPS` below): three steps. To the ring: the room first (the list's rows fold away in their
//   order, the readings and every other block travel to iPad's places), then the stage draws the ring, then the hours
//   come round it seat by seat. From the ring: the mirror, and the list's rows open in their order, last of all.
//   An hour is its row or its stack and never between; it changes its form while none of it is seen.
// iPad to iPhone and back: the grid's four readings turn into the column's rows one after another, each way by its own
//   table (`COLUMN`, `COLUMN_BACK`), so no two of them are between their forms where their words could meet.
// Every other block rides the move's own word (`way`): between iPad and Desktop the mover's `parts` traveller, which the stage times over the room's step.

import { RING_ENTRANCE, RING_STEPS, RING_WITH_GLASS, ringClockBeats, seatFromBeats } from '../../scenes/now/settings';
import { SIZE_RING, sizeRoomBeats } from '../../motion/settings';
import type { LayoutName } from '../layout/layout';

/**
 * The list's rows, in shares of the ROOM's step. LAB (row 4, the lead's rulings of Dec 9, 2026, 3:51 and 4:31 PM MT): they fold from the FOOT up, each `apart`
 * after the one under it, each `opens` long (0.2 s, 0.11 s apart), so every row is gone before the readings rise to where it stood; the way up is the mirror
 * (the first row opens first). Term (f): no row is drawn at the instant the layout switches. R04 puts that at 1324 px going up (SCREENS 64), 0.42 of the
 * step from Desktop's rest between the film's two sizes, so the six rows take the step's last 0.375 on the way up and its first 0.375 on the way down.
 */
export const HOURS = { apart: 0.055, opens: 0.1, rows: 6 } as const;
/** Between iPad and Desktop, in shares of the room's step: the second pair leaves `apart` after the first, each is `long` on its way. */
export const READINGS = { apart: 0.1, long: 0.75 } as const;
/**
 * iPad to iPhone, each reading's two windows in shares of the move: [travel from, travel long, arrange from, arrange long].
 * iPad's form of a reading is two lines, about 25 px of ink, in the column's rows of 23.5: so the order is by what is in whose way.
 * Wind rises to its row in the grid's form and stands a little over it (slide.ts, `READ_LIFT`); humidity goes across to its row under it and
 * turns as it goes, never ahead of its way (a value turned at the grid's seat stands past the window's edge: drawn so, 24 px, Dec 9, 2026);
 * the sun goes down to the last row and opens; wind opens over humidity's row; pressure rises and opens last.
 * No word of a reading comes nearer the window's edge than the column's own 20 px (19 on the model).
 * FOUND on a model of the four readings fed by two drawn sweeps (Denver, Dec 9, 2026): no ink within 6 px at three instants a still,
 * none with every word a quarter wider, none with any one number a hundredth off. The old one table read both ways left 10 and 4 frames of ink on ink.
 */
/**
 * LAB (step 2, Dec 9, 2026): the readings' road between iPad's grid and iPhone's column in TWO LEGS, in shares of the move counted toward
 * iPhone (toward iPad the same road is read from the move's end). Each reading is one part from the box it rests in to the box it rests in
 * (slide.ts), in px from the window's right edge. Leg 1, to `legs`: over the first `rows` all four go up or down to their rows in the
 * grid's two columns and the left pair (wind, pressure) turns into the row's form where it stands (nothing is right of it yet); from
 * `right` to `legs` the right pair turns in its place. Leg 2, the rest: the left pair, in rows, goes across over the right pair's rows,
 * each on its own line. The turns are in the half of the move where the window is wide: there the grid's lines are not laid closer than
 * their own words are high (DRAWN, the first cut of this road: with the right pair turned at 0.5 to 0.8, its label's box lay 0.8 px on
 * its value's in 4 instants toward iPad, the layout's scale 0.47). On a model of the two rests as drawn: 0 instants of 241 with a word box
 * on another reading's, least air 4.5 px (the column's own row gap), 4.3 px with every word a quarter wider.
 */
export const COLUMN_ROAD = { legs: 0.5, rows: 0.3, right: 0.25 } as const;
/**
 * LAB (step 2, the lead's ruling of Dec 9, 2026, 9:59 PM MT, road iii): between iPhone and iPad the ring's hour words LEAVE FIRST and come back
 * after the hero is home, both ways. Shares of the move's time: every hour word is gone by `gone`; the hero goes straight between its rests
 * from `gone` to the search's end (slide.ts, `SEARCH.long`); the hours come back from `back` to the move's end. NOW's word stands.
 */
export const HOURS_AWAY = { gone: 0.2, back: 0.8 } as const;

const clamp = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);

/** One block's clocks: `travel` 0 at the place of the layout left, 1 arrived; `arrange` 0 the arrangement left, 1 the one arrived at. */
export interface BlockClock { travel: number; arrange: number; /** LAB (step 2): where a block goes across on another clock than it goes up or down (the readings between grid and column), that clock; left out, `travel`. */ across?: number; /** Between iPad and Desktop, how much of an hour is seen; left out, the block is whole. */ seen?: number; /** LAB give-up 1: between iPad and Desktop, how much of the hour's part of the layout LEFT is seen. */ was?: number; }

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
 * THE STAGE OWNS THESE FOUR NUMBERS: read by name from its settings (src/scenes/now/settings.ts, `RING_STEPS`; the lab's join of
 * Dec 10, 2026: a move of 6 beats, the room 2, the ring whole at 4, a seat every seventh of a beat and three sevenths long; `whole` is
 * where the first seat's WORDS begin, 0.3 of a seat after the ring is whole, and `long` the rest of a seat).
 */
export const STEPS = RING_STEPS;

/** The share of the room's step the list's rows take, first to last. */
const LIST_LONG = (HOURS.rows - 1) * HOURS.apart + HOURS.opens;

/** How far the room's step has run, 0 to 1 and not eased: it is the move's first `STEPS.room` on the way to the ring's layout, its last on the way from it. */
/** LAB CELL (D1752): the room's share of the move by the ring's layout (src/motion/settings.ts, `sizeRoomBeats`); these clocks are iPad's pair's. */
export const roomShare = (ringed: string): number => sizeRoomBeats(ringed) / SIZE_RING.beats;
const ROOM = roomShare('ipad');
const roomStep = (up: boolean, share: number): number => clamp(up ? (share - (1 - ROOM)) / ROOM : share / ROOM);

/** How far the room's step is from Desktop's rest, 0 to 1 and not eased: one number both ways, so the list's rows are their own mirror. */
const fromList = (up: boolean, share: number): number => (up ? 1 - roomStep(up, share) : roomStep(up, share));
/** Where row `row` (0 the first) begins to fold, in shares of the step from Desktop's rest: the last row first. */
const rowFrom = (row: number): number => (HOURS.rows - 1 - row) * HOURS.apart;

/** How far the room is from the ring's layout's spacing toward Desktop's, 0 to 1 and not eased, at `share` of the move's time. */
function towardDesktop(up: boolean, share: number): number {
  return up ? roomStep(up, share) : 1 - roomStep(up, share);
}

/** How much of the list's row `row` is seen: on the way to the ring's layout the rows fold away from the last up over the step's first half, on the way from it they open from the first down over its last half. */
export function rowSeen(up: boolean, row: number, share: number): number {
  return 1 - clamp((fromList(up, share) - rowFrom(row)) / HOURS.opens);
}

/**
 * How much of the WORDS of the hour in the ring's seat `seat` (0 the first after NOW) is seen: none before the ring is whole.
 * LAB (the lead's rulings of Dec 10, 2026, 2:03 AM and 11:42 AM MT): the words come with the hour's body and never before it, over the span
 * the stage states: they begin at `whole + seat * apart` (0.3 of the seat's body in) and are whole `long` later, with the body; the way to
 * Desktop is the mirror. `ring`: the layout whose ring it is (iPad's entrance runs less far forward than iPhone's; settings.ts, `ringForwardBeats`).
 */
export function seatSeen(up: boolean, seat: number, share: number, gone = 0, ring: 'ipad' | 'iphone' = 'iphone'): number {
  // LAB CELL, THE HOURS COME WITH THE GLASS (the lead's D1439 of Dec 13, 2026, term 3; src/scenes/now/settings.ts, `RING_WITH_GLASS`): the
  // seat's body begins when the head of the glass passes it, `seat + 1` hours less `gone` (the share of the running hour that is gone)
  // round from NOW's point, and its words begin `seatWordsAfter` of its `seatBeats` later and are whole with it, as before.
  if (RING_WITH_GLASS.on) {
    const beat = ringClockBeats((up ? 1 - share : share) * SIZE_RING.beats, ring);
    const from = seatFromBeats((seat + 1 - gone) * 30) + RING_ENTRANCE.seatWordsAfter * RING_ENTRANCE.seatBeats;
    return clamp((beat - from) / ((1 - RING_ENTRANCE.seatWordsAfter) * RING_ENTRANCE.seatBeats));
  }
  return clamp(((up ? 1 - share : share) - STEPS.whole - seat * STEPS.apart) / STEPS.long);
}

/** How much of the list's own furniture (the trace, the control) is seen: it goes and comes over all of the rows' time. */
export function furniture(up: boolean, share: number): number {
  return 1 - clamp(fromList(up, share) / LIST_LONG);
}

/** A reading's way toward Desktop's place, not eased (slide.ts eases it): toward Desktop the lower pair leaves first, from it the upper pair; both inside the room's step, three quarters of it each (a way shorter than 1.25 s ends on a step over 2 px a frame at 15 a second). */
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
      // LAB give-up 1 (the lead's ruling of Dec 10, 2026, 2:36 AM MT): an hour the list and the ring both have is TWO parts, the row of the one
      // layout and the stack of the other, each drawn as its own layout rests it; `seen` is the part of the layout in view, `was` the part
      // of the layout left. The seat: the hour's place in the ring's own order from NOW (the ring begins where the list does); NOW's word on the first seat's clock.
      const row = rowOf(name, listed);
      const rows = row === null ? 0 : rowSeen(up, row, share);
      const stack = seatSeen(up, hour ? Math.max(0, Number(hour[1]) - (listed[0] ?? Number(hour[1]))) : 0, share, 0, 'ipad');
      return { travel: 1, arrange: 1, seen: up ? rows : stack, was: up ? stack : rows };
    }
    if (name.startsWith('reading:')) {
      const down = read(name, towardDesktop(up, share));
      return up ? { travel: down, arrange: down } : { travel: 1 - down, arrange: 1 - down };
    }
  }
  // LAB (the give-back for the 10:41 mend's bytes): the two old tables of windows (COLUMN, COLUMN_BACK) are out; `COLUMN_ROAD` is the road.
  const column = gridAndColumn(from, to) && name.startsWith('reading:');
  if (column) {
    const at = to === 'iphone' ? share : 1 - share;
    const smooth = (x: number): number => { const c = clamp(x); return c * c * (3 - 2 * c); };
    const second = (at - COLUMN_ROAD.legs) / (1 - COLUMN_ROAD.legs), leftPair = /wind|pressure/.test(name);
    const travel = smooth(at / COLUMN_ROAD.rows), arrange = leftPair ? travel : smooth((at - COLUMN_ROAD.right) / (COLUMN_ROAD.legs - COLUMN_ROAD.right));
    // The right pair's 6 px across go with their value's own way across (reflow.tsx, `turned`: the first half of the turn), so the value is never nearer the window's edge than the column's 20 px.
    const across = leftPair ? smooth(second) : clamp(2 * arrange);
    return to === 'iphone' ? { travel, across, arrange } : { travel: 1 - travel, across: 1 - across, arrange: 1 - arrange };
  }
  return { travel: way, arrange: way };
}
