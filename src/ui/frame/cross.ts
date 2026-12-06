// The numbers' cross of a move (kit/spec/MOTION.md 9, Place to place: "Beat 2: the new one gathers from the other
// side; the numbers cross-fade"). The interface stands on one address at a time (the one a move leaves until its
// half, the one it arrives at from there; D120), so alone it can only cut from one place's words to the other's.
// While the move's `numbers` traveller is on its way the frame therefore draws both sides: the address it stands
// on, and under it, out of reach, the other. How much of each is there is the screens' own word
// (`partShown(move, address)` of src/ui/screens/shared/move.tsx), asked for each side with its own address.
// Kind to kind is the same cross on the traveller `vapour-moves` (the screens' builder's reading, Dec 5, 2026: the
// kit names no beat for those words): there the place stays and the kind tells the two sides apart.
// Pure: a function of the move, so a frame of a move is the same frame however it was reached.

import type { Address } from '../../app/address';
import type { MoveNow } from '../../motion';
import { partShown } from '../screens/shared/move';

/** The traveller of a place move that carries the numbers from one place's to the other's (src/motion/moves.ts). */
export const NUMBERS_TRAVELLER = 'numbers';
/** The traveller of a kind move through which the words of the two kinds cross. */
export const KIND_TRAVELLER = 'vapour-moves';

/** What every id of the other side's icons starts with on the canvas, as the screen under Search's start with `under:`. */
export const OTHER_ID = 'other:';

/** What tells the two sides of a move apart. */
type Side = Readonly<Pick<Address, 'route' | 'place' | 'kind'>>;

/** The traveller the move's words cross on: a place move's `numbers`, a kind move's `vapour-moves`; null for any other move. */
function crossTraveller(move: MoveNow): string | null {
  if (move.from.route !== move.to.route) return null;
  const name = move.from.place !== move.to.place ? NUMBERS_TRAVELLER : move.from.kind !== move.to.kind ? KIND_TRAVELLER : null;
  return name !== null && move.move.travels.some((one) => one.name === name) ? name : null;
}

/**
 * How far the numbers have crossed, 0 to 1, or null where the move crosses none: no move, a move over or not
 * begun, one with no traveller to cross on, or one between two screens (there the screens go and come whole).
 */
export function numbersCrossing(move: MoveNow | null | undefined): number | null {
  if (!move || move.state.done || !move.state.running) return null;
  const name = crossTraveller(move);
  const state = name === null ? null : move.state.travels.find((one) => one.name === name);
  return state ? Math.min(1, Math.max(0, state.share)) : null;
}

/**
 * The other side of the move, to be drawn beside the address the frame stands on (`drawn`): the address arrived at
 * while the frame stands on the one left, and the one left while it stands on the one arrived at. Null outside the
 * cross (the share at 0 or at 1: one side alone is there), where `drawn` is neither end of the move, and where the
 * screens give both sides whole (`partShown` 1 for each: a move whose words they do not fade), so that two sets of
 * words never stand whole on one another.
 */
export function crossOther(move: MoveNow | null | undefined, drawn: Side): Address | null {
  const share = numbersCrossing(move);
  if (!move || share === null || share <= 0 || share >= 1) return null;
  const same = (one: Side, two: Side): boolean => one.route === two.route && one.place === two.place && one.kind === two.kind;
  const other = same(drawn, move.from) ? move.to : same(drawn, move.to) ? move.from : null;
  if (other === null) return null;
  return partShown(move, drawn) < 1 || partShown(move, other) < 1 ? other : null;
}
