// A control of the page and the thing on the stage it is one thing with (kit/spec/SCREENS.md 4: "a control under
// the pointer brightens its type to full white", from the app's own state and never the browser's hover rule;
// kit/spec/MOTION.md 7.2 and 9.6: the icon rises and its plate's rim brightens in half a beat). Where the pointer
// is over the staged thing (`touch.hover('now.plate.3')`, the pointer's own call and a judged row's) the control
// that names it is under the pointer too, so its type goes to full white by the same share in the same frame.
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

/**
 * How far the hover of the things the part is one with has come at the frame being drawn, 0 to 1 (a release
 * passes 0 by a hair on its way back, as the stage's does): the largest of theirs. 0 with no touch read, for a
 * part with no row and at rest.
 */
export function hoverShared(route: Route, part: string, touch: TouchRead | null | undefined): number {
  if (!touch) return 0;
  let most = 0;
  for (const object of oneWith(route, part)) {
    const hover = touchShares(object, touch.read(object))?.hover ?? 0;
    if (hover > most) most = hover;
  }
  return most;
}
