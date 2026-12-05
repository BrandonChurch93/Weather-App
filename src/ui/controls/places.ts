// Where the shared controls sit (kit/spec/SCREENS.md 3: The tab pill, Back,
// The search field, The bottom row). Pure arithmetic on the frame; every
// number is CSS px of the frame, ready to draw.

import type { Route } from '../../app/address';
import { LAYOUT_RULES, type FrameLayout } from '../layout/layout';

/** The sizes of the controls in CSS px of a reference frame. */
export const CONTROL = {
  pillHeight: 44,
  innerPillHeight: 36,
  innerPillPadding: 20,
  pillInset: 4,
  searchRest: 236,
  searchOpen: 300,
  searchButton: 44,
  /** The bottom row: type size and the gap between words. */
  rowType: 15, rowTypePhone: 13, rowGap: 24, rowGapPhone: 22,
  /** The top of the bottom row in each reference frame. */
  rowTopDesktop: 715, rowTopIpad: 763, rowTopPhone: 742,
  /** The least touch target (SCREENS.md 9). */
  target: 44,
  /** Short layout: the tab pill and the search button sit this far from the top. */
  shortTop: 12,
} as const;

export interface Box {
  /** Left and top, CSS px of the frame. `centred` boxes give the centre line as x. */
  x: number;
  y: number;
  width: number | null;
  height: number;
  centred: boolean;
}

export interface ControlPlaces {
  tabPill: Box | null;
  backPill: Box | null;
  /** The field on Desktop and iPad. */
  searchField: Box | null;
  /** The round button on iPhone and Short. */
  searchButton: Box | null;
  bottomRow: Box | null;
}

const READING: readonly Route[] = ['wind', 'humidity', 'pressure', 'sun', 'moon'];

export function controlPlaces(frame: FrameLayout, route: Route, hasBack: boolean): ControlPlaces {
  const { layout, s, W, H, margin, top, area } = frame;
  const none: ControlPlaces = { tabPill: null, backPill: null, searchField: null, searchButton: null, bottomRow: null };
  if (layout === 'glance') return none;
  const pill = CONTROL.pillHeight * s;
  const left = area.x + margin;
  const right = area.x + area.width - margin;
  const centre = area.x + area.width / 2;
  const reading = READING.includes(route);

  if (layout === 'desktop' || layout === 'ipad') {
    const open = route === 'now' || route === 'search';
    const width = (open ? CONTROL.searchOpen : CONTROL.searchRest) * s;
    return {
      tabPill: { x: centre, y: top, width: null, height: pill, centred: true },
      backPill: hasBack ? { x: left, y: top, width: null, height: pill, centred: false } : null,
      searchField: { x: right - width, y: top, width, height: pill, centred: false },
      searchButton: null,
      bottomRow: reading
        ? { x: left, y: frame.y(layout === 'desktop' ? CONTROL.rowTopDesktop : CONTROL.rowTopIpad, 'bottom'), width: null, height: CONTROL.rowType * s * 1.4, centred: false }
        : null,
    };
  }

  if (layout === 'iphone') {
    // Hidden under the Warning sheet and on the Search screen (The tab pill).
    const covered = route === 'warning' || route === 'search';
    return {
      tabPill: covered ? null : { x: centre, y: H - LAYOUT_RULES.tabPillOverBottom - pill, width: null, height: pill, centred: true },
      backPill: hasBack && !covered ? { x: left, y: top, width: null, height: pill, centred: false } : null,
      searchField: null,
      searchButton: route === 'search' ? null : { x: right - CONTROL.searchButton * s, y: top, width: CONTROL.searchButton * s, height: CONTROL.searchButton * s, centred: false },
      bottomRow: reading ? { x: centre, y: frame.y(CONTROL.rowTopPhone, 'bottom'), width: null, height: CONTROL.rowTypePhone * s * 1.4, centred: true } : null,
    };
  }

  // Short: the tab pill top centre and the search button top right, both 12 px from the top; the bottom row along the foot.
  const shortTop = Math.max(CONTROL.shortTop, frame.insets.top + LAYOUT_RULES.clearOfInset);
  return {
    tabPill: { x: W / 2, y: shortTop, width: null, height: pill, centred: true },
    backPill: hasBack ? { x: margin, y: shortTop, width: null, height: pill, centred: false } : null,
    searchField: null,
    searchButton: route === 'search' ? null : { x: W - margin - CONTROL.searchButton, y: shortTop, width: CONTROL.searchButton, height: CONTROL.searchButton, centred: false },
    bottomRow: reading ? { x: margin, y: H - margin - CONTROL.rowTypePhone * 1.4, width: null, height: CONTROL.rowTypePhone * 1.4, centred: false } : null,
  };
}
