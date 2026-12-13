// The swipe's word (kit/spec/SCREENS.md R50; kit/spec/MOTION.md 9.3, place to place: "the old place's sculpture slides off the way of the
// swipe ... the new one gathers from the other side"). The swipe on Now says, before it tells the address, the place it leaves, the place it
// asks for and its step: 1 for a swipe to the left (the next saved place), -1 for one to the right (the previous one). The runtime takes the
// word once, for the first state it is asked for at that place, and the move started for that state slides the swipe's way. A tap, a key,
// Search and the Map say nothing: their slide keeps `PLACE_SLIDE.way`. No clock is read and nothing is drawn here.
import { settle } from './ease';
import { SWIPE_FOLLOW } from './settings';

export type SwipeStep = -1 | 1;

let said: { from: string; to: string; step: SwipeStep } | null = null;

/** The swipe's own call, before `nav.set`. */
export function saySwipe(from: string, to: string, step: SwipeStep): void {
  said = { from, to, step };
}

/**
 * The step of the swipe that asked for `place`, taken once; null where no swipe asked for it. While the app still stands at the place the
 * swipe left, the word waits; a state at any other place than the two drops it (the address went elsewhere, so no later tap inherits it).
 */
export function swipeTaken(place: string): SwipeStep | null {
  if (!said || place === said.from) return null;
  const step = place === said.to ? said.step : null;
  said = null;
  return step;
}

// THE SCULPTURE FOLLOWS THE FINGER (fault row 586; kit 9.3: "During a swipe the sculptures follow the finger one for one until let go"). The swipe on Now says
// the finger's sideways travel while it is down, in CSS px of the reference frame. Lifted on a swipe, the travel is kept until the move starts and the move
// takes it (`swipeMoveTook`): its slide goes on from where the finger left the sculpture. Lifted short, or where no place lies that way, the sculpture
// comes back to rest in `SWIPE_FOLLOW.backBeats` by `settle`, on the runtime's own bars.
let held: { px: number; goes: boolean } | { fromPx: number; atBars: number | null } | null = null;

/** The finger's travel from where it went down. */
export function dragSwipe(px: number): void {
  held = { px, goes: false };
}
/** The finger is lifted: `goes` where its swipe asks for a place (the move takes the travel), else the sculpture comes back. */
export function letGoSwipe(goes: boolean): void {
  if (!held || !('px' in held)) return;
  held = goes ? { px: held.px, goes } : held.px === 0 ? null : { fromPx: held.px, atBars: null };
}
/** How far off its rest the sculpture stands at this instant, CSS px of the reference frame: under the finger, held for the move, or on its way back. */
export function swipeHeldPx(atBars: number): number {
  if (!held) return 0;
  if ('px' in held) return held.px;
  if (held.atBars === null) held.atBars = atBars;
  const since = ((atBars - held.atBars) * 4) / SWIPE_FOLLOW.backBeats;
  if (since < 1) return held.fromPx * (1 - settle(since));
  held = null;
  return 0;
}
/** The move the swipe asked for has started: it has the travel, and nothing is held from here. */
export function swipeMoveTook(): void {
  if (held && 'px' in held && held.goes) held = null;
}
