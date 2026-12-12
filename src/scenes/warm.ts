// THE DOORS' HOME SCREENS (FRAME's count D559 of Dec 11, 2026, 7:31 PM MT, on main a9784526 at 1408x792, level high: in
// Now to This Week the pillars' program and 121 buffers were made in the move's fifth frame; in the move to Storm the rod's
// buffers in frame 177). A body of the stage that is told by its screen's staged objects has a door that makes "the rods
// of that part the frame it is named with holds" (src/world/stage/index.ts, `createRodDrawer`). On another screen the
// frame named held none of them, so the door made nothing and the first frame that drew the part made it all.
// `warmHome` names, for such a part, the screen whose frame at rest holds its bodies: the runtime hands the door that
// frame where the page's own frames do not draw the part (src/capture/drawn.ts, `warmPart`).
import type { Route } from '../app/address';

/** Part by part, the screen whose staged frame at rest tells the part's bodies. Only parts whose door reads its frame's objects. */
export const WARM_HOMES: Readonly<Record<string, Route>> = {
  pillars: 'week',
  'pressure-needle': 'pressure',
  'wind-arrow': 'wind',
  'moon-stars': 'moon',
  rod: 'storm',
};

/** The screen a part's door is to be handed the frame of where the page in hand does not draw the part; null: the part has none. */
export function warmHome(part: string): Route | null {
  return Object.prototype.hasOwnProperty.call(WARM_HOMES, part) ? WARM_HOMES[part]! : null;
}
