// The swipe's word (kit/spec/SCREENS.md R50; kit/spec/MOTION.md 9.3, place to place: "the old place's sculpture slides off the way of the
// swipe ... the new one gathers from the other side"). The swipe on Now says, before it tells the address, the place it leaves, the place it
// asks for and its step: 1 for a swipe to the left (the next saved place), -1 for one to the right (the previous one). The runtime takes the
// word once, for the first state it is asked for at that place, and the move started for that state slides the swipe's way. A tap, a key,
// Search and the Map say nothing: their slide keeps `PLACE_SLIDE.way`. No clock is read and nothing is drawn here.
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
