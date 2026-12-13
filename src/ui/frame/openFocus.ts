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

/** True for a page that opens at Search and has a visitor to type in it. */
export const opensAtSearch = (route: Route, mode: Mode): boolean => route === 'search' && mode === 'live';

export function openFocus(route: Route, hasField: boolean, focus: FocusNow): OpenFocus {
  if (route !== 'search' || focus === 'elsewhere' || focus === 'field') return 'leave';
  return hasField ? 'take' : 'wait';
}

/**
 * ENTER IN THE FIELD OF AN OPEN SEARCH (kit/spec/SCREENS.md line 563: "Enter opens the lit row, or the first row when
 * none is lit"). SEEN by the Now screens' seat on a live page, Dec 12, 2026: iPhone, "boise" typed, Enter: nothing
 * opened; READ in the source the same night: no line took that key at any size, a row opened only by a press or by
 * Enter on a row that held the focus. `rows`: the names of the list's parts that take a press, in the order they
 * stand (src/ui/screens/search.tsx: `own:location` where the list asks for the device's place, then `own:row:N`).
 * `wide`: Desktop and iPad, where the first place's row is the lit one; on the narrower layouts none is lit.
 * The name of the part to press, or null where the list holds no row (nothing found, the first letters still asked).
 */
export function rowForEnter(rows: readonly string[], wide: boolean): string | null {
  const lit = 'own:row:0';
  if (wide && rows.includes(lit)) return lit;
  return rows[0] ?? null;
}
