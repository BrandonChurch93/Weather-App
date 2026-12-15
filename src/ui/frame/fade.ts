// A reduced fade on the page (Q41; kit/spec/MOTION.md 9.2: under reduced motion a frame of a move is the blend of
// two pictures, the one held and the live one, by the fade's share). The canvas is that blend by the runtime's own
// hand. The page's parts were not: the interface stands on one address at a time (the one left until the fade's
// half, the one arrived at from there), and the screens fade a side out over the first half and in over the second
// (`partShown`, their word for full motion and for a page that draws one side), so at the half there was no word
// on the page under two pictures half there each. So in a reduced fade the frame draws both sides, the one it
// stands on and under it, out of reach, the other, hands each screen no move (each is drawn as it rests) and lays
// the fade's share on each side itself: the side left at 1 less the share, the side arrived at at the share.
// Pure: a function of the move, so a frame of a fade is the same frame however it was reached.

import type { Address } from '../../app/address';
import type { MoveNow } from '../../motion';
import { partShown, placeFades } from '../screens/shared/move';

/** The move every move is under reduced motion (src/motion/moves.ts). */
export const REDUCED_FADE = 'reduced-fade';

/** What tells the two sides of a move apart. */
type Side = Readonly<Pick<Address, 'route' | 'place' | 'kind'>>;

export interface FadeSides {
  /** How much of the side the frame stands on is there, 0 to 1. */
  own: number;
  /** The other side's address, and how much of it is there: 1 less `own`. */
  other: Readonly<Address>;
  otherShare: number;
  /**
   * The keeper's line (Dec 14, 2026; the lead's ruling D1826, term 3: "Reduced motion: one fade, no doubled words"): a fade between two
   * places of a screen whose numbers are the place's. There the screens dip their own words (`placeFades`, src/ui/screens/shared/move.tsx:
   * the one left out over the first half, the one arrived at in over the second, the words the same at both standing), so the frame hands
   * them the move and lays no share on the two screens itself. Both sides are still drawn, so the page is the same whichever it stands on.
   */
  dips: boolean;
}

/**
 * The two sides of a reduced fade as the page lays them, or null: no move, a move over or not begun, a move that is
 * not the fade, the share at 0 or at 1 (one side alone is there), `drawn` neither end of the move or both, and a
 * fade whose two ends the screens draw alike (`partShown` 1 for each: the hour, the Map's layer, a size).
 */
export function fadeSides(move: MoveNow | null | undefined, drawn: Side): FadeSides | null {
  if (!move || move.state.done || !move.state.running || move.move.name !== REDUCED_FADE) return null;
  const share = Math.min(1, Math.max(0, move.state.share));
  if (share <= 0 || share >= 1) return null;
  const same = (one: Side, two: Side): boolean => one.route === two.route && one.place === two.place && one.kind === two.kind;
  const leaving = same(drawn, move.from);
  if (leaving === same(drawn, move.to)) return null;
  const dips = placeFades(move);
  if (!dips && partShown(move, move.from) >= 1 && partShown(move, move.to) >= 1) return null;
  const own = leaving ? 1 - share : share;
  return { own, other: leaving ? move.to : move.from, otherShare: 1 - own, dips };
}

/** The other side of a reduced fade, beside the address the frame stands on; null where `fadeSides` is. */
export function fadeOther(move: MoveNow | null | undefined, drawn: Side): Readonly<Address> | null {
  return fadeSides(move, drawn)?.other ?? null;
}
