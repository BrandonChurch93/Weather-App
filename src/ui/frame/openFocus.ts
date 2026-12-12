// SEARCH OPENED BY ITS OWN ADDRESS (a link, a reload, a page kept in the browser's history). No press opened it, so
// nothing gave the field the focus: SEEN by the Now screens' seat on a live page, Dec 12, 2026: at #/search the keys a
// visitor typed went nowhere until the field was tapped. Opened by a press, the field holds the focus for as long as
// Search is open (Frame.tsx); opened by its address it now takes it once, when the field first stands in the page.
//
// Not where a visitor is already in another control (they got there first), and only on the live page: a still draws
// its own caret, and the page that plays itself has nobody typing. A phone's own keyboard comes only with a touch;
// there the field has the focus and the keyboard waits for the tap (on a real card UNKNOWN).
import type { Mode, Route } from '../../app/address';

/** Where the focus is as the page finds it. */
export type FocusNow = 'nowhere' | 'field' | 'elsewhere';

/** What the frame does about the field's focus on a page opened at an address: take it, wait for the field, or leave it for good. */
export type OpenFocus = 'take' | 'wait' | 'leave';

/** Under the cover the page takes no focus: how often the field is asked again until it does, in ms. */
export const OPEN_FOCUS_EVERY_MS = 200;

/** True for a page that opens at Search and has a visitor to type in it. */
export const opensAtSearch = (route: Route, mode: Mode): boolean => route === 'search' && mode === 'live';

export function openFocus(route: Route, hasField: boolean, focus: FocusNow): OpenFocus {
  if (route !== 'search' || focus === 'elsewhere' || focus === 'field') return 'leave';
  return hasField ? 'take' : 'wait';
}
