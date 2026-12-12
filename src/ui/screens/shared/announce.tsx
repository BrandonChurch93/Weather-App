// What is said once, politely, when the place in view changes or a warning for it is new (kit/spec/SCREENS.md 9,
// Names read aloud): "Now showing Atlanta." and "Severe thunderstorm warning for Atlanta." A screen reader reads a
// polite status when its words change, after the sentence it is in. FOUND Dec 12, 2026: the two sentences were in
// the copy and nothing on the page said them.
import { useEffect, useState } from 'react';
import { copy } from '../../copy';
import type { ScreenPart, Values } from '../contract';

/** The place in view and its warning, as words; null: none. */
export interface InView {
  place: string | null;
  warning: string | null;
}

/** The part's name. */
export const ANNOUNCE_PART = 'own:said-place';

/** In the page for a screen reader, not on the screen: one px, cut away. */
const UNSEEN = { position: 'absolute', left: 0, top: 0, width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap', pointerEvents: 'none' } as const;

/** A warning's name in whole words: "Severe thunderstorm warning"; any other event as it is written, its first letter alone a capital. */
export function warningWords(event: string): string {
  if (/tornado/i.test(event)) return copy.readAloud.warning.tornado;
  if (/hurricane/i.test(event)) return copy.readAloud.warning.hurricane;
  if (/severe thunderstorm/i.test(event)) return copy.readAloud.warning.severeThunderstorm;
  const lower = event.trim().toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

/** What is in view, from the values of the place in view. */
export function inViewOf(values: Values): InView {
  const place = values.get('place.name')?.text ?? null;
  const event = values.get('place.warning')?.raw;
  return { place, warning: typeof event === 'string' && event !== '' ? warningWords(event) : null };
}

/**
 * What to say when the view goes from `before` to `now`, or nothing ('').
 * - The first view of a page load says nothing: nothing has changed.
 * - Another place: "Now showing Atlanta."; inside a warning, the warning after it.
 * - The same place with a warning it had not: "Severe thunderstorm warning for Atlanta."
 * - A warning that ends says nothing.
 */
export function saidFor(before: InView, now: InView): string {
  if (now.place === null || before.place === null) return '';
  const warning = now.warning !== null ? copy.readAloud.warningFor(now.warning, now.place) : '';
  if (now.place !== before.place) return warning === '' ? copy.readAloud.nowShowing(now.place) : `${copy.readAloud.nowShowing(now.place)} ${warning}`;
  return now.warning !== null && now.warning !== before.warning ? warning : '';
}

/** What was last in view on this page load: kept across the screens, so a place chosen on another screen is said when Now shows it. */
let last: InView = { place: null, warning: null };

/** For a test: forget what was in view. */
export function forgetInView(): void {
  last = { place: null, warning: null };
}

/** The polite status itself: empty until there is something to say, then the last thing said. */
export function Announce({ place, warning }: InView) {
  const [said, setSaid] = useState('');
  useEffect(() => {
    const now = { place, warning };
    const words = saidFor(last, now);
    if (now.place !== null) last = now;
    if (words !== '') setSaid(words);
  }, [place, warning]);
  return <span role="status" aria-live="polite" data-announce="" style={UNSEEN}>{said}</span>;
}

/**
 * The status as a part of a screen: no ink, no pointer, no box. In an opening it is counted with the condition
 * (every part of Now but the place, the temperature and the swipe follows an arrival); it has nothing to fade.
 * With no place to name it is not given.
 */
export function announceParts(values: Values): ScreenPart[] {
  const view = inViewOf(values);
  if (view.place === null) return [];
  return [{ name: ANNOUNCE_PART, arrives: 'condition', at: { x: 0, y: 0, space: 'frame' }, block: false, content: <Announce place={view.place} warning={view.warning} /> }];
}
