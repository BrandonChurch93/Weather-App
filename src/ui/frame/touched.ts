// A control of the page and the thing on the stage it is one thing with (kit/spec/SCREENS.md 4: "a control under
// the pointer brightens its type to full white", from the app's own state and never the browser's hover rule;
// kit/spec/MOTION.md 7.2 and 9.6: the icon rises and its plate's rim brightens in half a beat). Where the pointer
// is over the staged thing (`touch.hover('now.plate.3')`, the pointer's own call and a judged row's) the control
// that names it is under the pointer too, so its type goes to full white by the same share in the same frame;
// where the staged thing is held pressed the control is pressed too and its type dims as under its own press.
// The rise and the rim are the stage's and the family's: nothing of theirs is drawn here.

import type { Route } from '../../app/address';
import type { TouchRead } from '../screens/contract';
import { touchShares } from './face';

/** One row: on `route`, a part named `<part>:<n>` is one thing with each of `objects`, `#` standing for `n`. */
export interface OneWith {
  route: Route;
  part: string;
  objects: readonly string[];
}

/** The controls that are one thing with a staged object. Now's day and its plate with the icon over it. */
export const ONE_WITH: readonly OneWith[] = [{ route: 'now', part: 'day', objects: ['now.plate.#', 'now.plate.#.icon'] }];

/** The staged objects the part of a screen is one thing with; none for a part with no row. */
export function oneWith(route: Route, part: string): readonly string[] {
  const colon = part.indexOf(':');
  if (colon < 0) return [];
  const head = part.slice(0, colon);
  const n = part.slice(colon + 1);
  if (!/^\d+$/.test(n)) return [];
  const out: string[] = [];
  for (const row of ONE_WITH) if (row.route === route && row.part === head) for (const object of row.objects) out.push(object.replace('#', n));
  return out;
}

/** How far the touch of the things a part is one with has come: the hover and the press, each 0 to 1. */
export interface TouchShared {
  hover: number;
  press: number;
}

const NONE: TouchShared = { hover: 0, press: 0 };

/**
 * How far the hover and the press of the things the part is one with have come at the frame being drawn, each 0 to
 * 1 (a release passes 0 by a hair on its way back, as the stage's does): the largest of theirs. The press is whole
 * for as long as the thing is held (the lead's ruling D295, Dec 6, 2026, 12:27 PM MT: a day is one control, its
 * plate, its body and its type take one state together). Nothing with no touch read, for a part with no row and
 * at rest.
 */
export function touchShared(route: Route, part: string, touch: TouchRead | null | undefined): TouchShared {
  if (!touch) return NONE;
  let hover = 0, press = 0;
  for (const object of oneWith(route, part)) {
    const shares = touchShares(object, touch.read(object));
    if (shares === null) continue;
    if (shares.hover > hover) hover = shares.hover;
    if (shares.press > press) press = shares.press;
  }
  return hover === 0 && press === 0 ? NONE : { hover, press };
}

/** The hover of `touchShared` alone. */
export function hoverShared(route: Route, part: string, touch: TouchRead | null | undefined): number {
  return touchShared(route, part, touch).hover;
}
