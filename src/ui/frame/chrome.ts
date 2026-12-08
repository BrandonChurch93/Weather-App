// The device bars under `chrome=1` (SCREENS.md 2, R01): the iPhone's status bar and home bar belong to the device,
// and the app draws them only so that a frame of the named iPhone size matches the pictures. They stand in the
// bands the insets leave free, and nowhere else:
//
// - Only under a size given by its name (`size=iphone`, or a move between two such sizes). With no `size=` the
//   insets are the device's own: on a phone the device draws its own bars there, in a desktop window there is no
//   band at all, and a bar drawn then lies on the screen's first line. The same for a size given in px (`393x852`),
//   which has no insets.
// - Placed from the band's inner edge, so a band that grows in a move between two sizes (src/app/insetsInMove.ts)
//   brings its bar in with it and no bar stands on the content while the band is still short.
// - A band of 0 px draws no bar.

import type { Address } from '../../app/address';
import { LAYOUTS, type Insets, type LayoutName } from '../layout/layout';

/** The home bar's rest over the frame's bottom edge at the band's full height, px (SCREENS.md 2). */
export const HOME_BAR_OVER_BOTTOM = 8;

export interface DeviceBars {
  /** The status bar's top edge, px from the frame's top (0 at the full band, negative while the band is short); null: not drawn. */
  statusTop: number | null;
  /** The home bar's bottom edge, px over the frame's bottom (8 at the full band, less while the band is short); null: not drawn. */
  homeBottom: number | null;
}

/**
 * Where the device bars stand on a frame, or null when none is drawn. `full` is the bands at their full height:
 * the named iPhone size's own insets, handed by the page from the config; null or left out, no bar is drawn.
 */
export function deviceBars(
  address: Readonly<Pick<Address, 'chrome' | 'size'>>,
  layout: LayoutName,
  insets: Readonly<Insets>,
  full: Readonly<Insets> | null | undefined,
): DeviceBars | null {
  const name = address.size.name;
  if (!address.chrome || layout !== 'iphone' || name === null || !(LAYOUTS as readonly string[]).includes(name) || !full) return null;
  const statusTop = insets.top > 0 ? Math.min(0, insets.top - full.top) : null;
  const homeBottom = insets.bottom > 0 ? Math.min(HOME_BAR_OVER_BOTTOM, HOME_BAR_OVER_BOTTOM - (full.bottom - insets.bottom)) : null;
  return statusTop === null && homeBottom === null ? null : { statusTop, homeBottom };
}
