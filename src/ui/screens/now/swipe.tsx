// The swipe from place to place on Now (kit/spec/SCREENS.md 4, R50): with a finger, a sideways swipe that
// starts outside the ring's band and on no control goes to another saved place, left to the next one and right
// to the previous one, in the order of R33. The list does not wrap. The move itself is the runtime's
// (kit/spec/MOTION.md 9.3): this part only tells the address.
import { useEffect, useRef } from 'react';
import { swipeStep } from '../../controls/pages';
import { saySwipe } from '../../../motion/swipe';
import type { ScreenPart, ScreenProps } from '../contract';

/**
 * The saved place a swipe goes to, or null when it goes nowhere: `step` is 1 for a swipe to the left (the next
 * place) and -1 for one to the right. From a place that is not saved a swipe either way goes to the first
 * saved place; at the first and at the last saved place there is nothing further.
 */
export function placeAfter(saved: readonly string[], inView: string, step: -1 | 0 | 1): string | null {
  if (step === 0 || saved.length === 0) return null;
  const at = saved.indexOf(inView);
  if (at < 0) return saved[0]!;
  return saved[at + step] ?? null;
}

/** What a swipe may not start on: a control, and the ring's band (a drag there turns the hours). */
export const SWIPE_NOT_ON = '[data-control], [data-ring-band], button, a, input, select, textarea, [role="button"], [role="dialog"]';

/** It listens on the page and takes no pointer of its own. A mouse does not swipe: only a finger's touch is followed. */
function PlaceSwipe({ props }: { props: ScreenProps }) {
  const live = useRef(props);
  live.current = props;
  useEffect(() => {
    let from: { id: number; x: number; y: number } | null = null;
    const start = (event: TouchEvent): void => {
      const touch = event.touches[0];
      const on = event.target instanceof Element ? event.target : null;
      from = event.touches.length === 1 && touch && !(on && on.closest(SWIPE_NOT_ON)) ? { id: touch.identifier, x: touch.clientX, y: touch.clientY } : null;
    };
    const end = (event: TouchEvent): void => {
      const began = from;
      from = null;
      if (!began) return;
      const touch = Array.from(event.changedTouches).find((one) => one.identifier === began.id);
      if (!touch) return;
      const { address, frame, nav, values } = live.current;
      if (address.route !== 'now') return;
      const step = swipeStep(touch.clientX - began.x, touch.clientY - began.y, frame.s);
      const to = placeAfter(values.ids('place'), address.place, step);
      if (to === null || to === address.place) return;
      // The move slides the way of the swipe (kit/spec/MOTION.md 9.3): the runtime is told the step before the address.
      if (step !== 0) saySwipe(address.place, to, step);
      nav.set({ place: to });
    };
    const cancel = (): void => {
      from = null;
    };
    const quiet = { passive: true } as const;
    document.addEventListener('touchstart', start, quiet);
    document.addEventListener('touchend', end);
    document.addEventListener('touchcancel', cancel);
    return () => {
      document.removeEventListener('touchstart', start);
      document.removeEventListener('touchend', end);
      document.removeEventListener('touchcancel', cancel);
    };
  }, []);
  return <span data-place-swipe="" aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, pointerEvents: 'none' }} />;
}

/** The part: nothing is drawn. */
export function placeSwipe(props: ScreenProps): ScreenPart {
  return { name: 'own:swipe', block: false, at: { x: 0, y: 0, space: 'frame' }, content: <PlaceSwipe props={props} /> };
}
