// The numbers' cross of a move (kit/spec/MOTION.md 9, Place to place: "Beat 2: the new one gathers from the other
// side; the numbers cross-fade"). The interface stands on one address at a time (the one a move leaves until its
// half, the one it arrives at from there; D120), so alone it can only cut from one place's words to the other's.
// While the move's `numbers` traveller is on its way the frame therefore draws both sides: the address it stands
// on, and under it, out of reach, the other. How much of each is there is the screens' own word
// (`partShown(move, address)` of src/ui/screens/shared/move.tsx), asked for each side with its own address.
// Pure: a function of the move, so a frame of a move is the same frame however it was reached.

import type { Address } from '../../app/address';
import type { MoveNow } from '../../motion';

/** The traveller of a move that carries the numbers from one place's to the other's (src/motion/moves.ts). */
export const NUMBERS_TRAVELLER = 'numbers';

/** What every id of the other side's icons starts with on the canvas, as the screen under Search's start with `under:`. */
export const OTHER_ID = 'other:';

/**
 * How far the numbers have crossed, 0 to 1, or null where the move crosses none: no move, a move over or not
 * begun, one with no `numbers` traveller, or one between two screens (there the screens go and come whole).
 */
export function numbersCrossing(move: MoveNow | null | undefined): number | null {
  if (!move || move.state.done || !move.state.running || move.from.route !== move.to.route) return null;
  if (!move.move.travels.some((one) => one.name === NUMBERS_TRAVELLER)) return null;
  const state = move.state.travels.find((one) => one.name === NUMBERS_TRAVELLER);
  return state ? Math.min(1, Math.max(0, state.share)) : null;
}

/**
 * The other side of the move, to be drawn beside the address the frame stands on (`drawn`): the address arrived at
 * while the frame stands on the one left, and the one left while it stands on the one arrived at. Null outside the
 * cross (the share at 0 or at 1: one side alone is there), and where `drawn` is neither end of the move.
 */
export function crossOther(move: MoveNow | null | undefined, drawn: Readonly<Pick<Address, 'route' | 'place'>>): Address | null {
  const share = numbersCrossing(move);
  if (!move || share === null || share <= 0 || share >= 1) return null;
  if (drawn.route !== move.from.route) return null;
  if (drawn.place === move.from.place) return move.to;
  if (drawn.place === move.to.place) return move.from;
  return null;
}
