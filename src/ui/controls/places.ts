// Where the shared controls sit (kit/spec/SCREENS.md 3: The tab pill, Back,
// The search field, The bottom row). Pure arithmetic on the frame; every
// number is CSS px of the frame, ready to draw.

import type { Route } from '../../app/address';
import { LAYOUT_RULES, type FrameLayout } from '../layout/layout';

/** The sizes of the controls in CSS px of a reference frame. */
export const CONTROL = {
  pillHeight: 44,
  innerPillHeight: 36,
  /** The tab pill's three cells (the lead's ruling 5 of Dec 5, 2026: the pictures win). MEASURED on approved Desktop
   *  01, 09 and 16 on the cells' middle line (rows 142 to 146 at 2x), by the lit lines of the rims: the pill x 1165
   *  to 1651; the lit cell 1172 to 1317 under "Now", 1321 to 1464 under "Map", 1468 to 1643 under "Places". So the
   *  cells are 73, 72 and 88 px (the words' advances at 15 px are 32.7, 31.6 and 47.6: 20 px either side of a word),
   *  they do not touch (3 device px between two rims: a gap of 2), and they stand 4 px in from the pill, which is
   *  244 px. It was 18 and 6, read on row 128, 8 px above the middle line, where a cell's round end stands 1.9 px
   *  in: that reading was the frame's own slip. Before that it was 20 and no gap. */
  innerPillPadding: 20,
  tabGap: 2,
  pillInset: 4,
  /** The field on Desktop and iPad (D73, Dec 5, 2026): one width a layout on every screen, at rest and in use; it never
   *  changes width. MEASURED on the approved pictures, the border's peaks on the field's mid row: all 16 Desktop
   *  pictures 300 wide (x 1058 to 1358), all 16 iPad pictures 236 wide (x 914 to 1150). */
  searchField: { desktop: 300, ipad: 236 },
  /** The halo round the field in use. MEASURED on approved Desktop 15: 4 px wide outside the border (x 1054 to 1058,
   *  y 46 to 50), rgb 18 25 44 on a ground of 0 8 29: white at 7%. The same on iPad 15 and iPhone 15. */
  searchHalo: 4, searchHaloWhite: 0.07,
  /** The clear button of the field in use, shown while it holds a letter. MEASURED on approved Desktop 15: a disc 18 px
   *  wide (x 1327 to 1345, y 63 to 81), 13 px from the field's right edge, rgb 100 103 120 on the field's 21 25 51:
   *  white at 34%; its cross 6.5 px wide, 1.5 px thick, rgb 13 18 44. Its 44 px target is the field's right end. */
  clearDisc: 18, clearInset: 13, clearWhite: 0.34, clearCross: 6.5, clearStroke: 1.5, clearCrossColour: 'rgb(13 18 44)',
  /** The Back pill: a chevron drawn as a shape, then the tab's word. MEASURED on approved Desktop 04, 13 and 02 (pill
   *  from x 50): the chevron 6.5 x 11 px with a 2 px round stroke at x 66.5 to 73, y 66.5 to 77.5; the word from x 82;
   *  the pill ends 18 px after the word (131 for "Now", 130 for "Map"). */
  backLeft: 16.5, backChevron: 6.5, backChevronTall: 11, backStroke: 2, backGap: 9, backRight: 18,
  searchButton: 44,
  /** iPhone Search (screen 15): the field is 289 px wide from the left margin; "Cancel" stands at its right, 8 px clear (SCREENS.md 9). */
  searchPhone: 289,
  cancelGap: 8,
  /** What iPhone 15 leaves for "Cancel": 393 less two margins of 20, the field and the gap. */
  cancelWidth: 393 - 2 * 20 - 289 - 8,
  /** The bottom row: type size and the gap between words. */
  rowType: 15, rowTypePhone: 13, rowGap: 24, rowGapPhone: 22,
  /** The centred row on a phone too narrow for it at a text size (`rowFit`): the least gap between its words, and the least it keeps to each edge. */
  rowGapLeast: 12, rowEdge: 12,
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
  /** "Cancel" at the right of the field, on the Search screen of iPhone and Short. */
  cancel: Box | null;
  bottomRow: Box | null;
}

const READING: readonly Route[] = ['wind', 'humidity', 'pressure', 'sun', 'moon'];

/** How the bottom row stands where it is centred (a phone): the gap between its words, and the text size factor its words take. */
export interface RowFit {
  gap: number;
  grow: number;
}

/**
 * The centred bottom row at a text size (R44) in a window too narrow for it. MEASURED on a visitor's own window at 320x640 at text size
 * 1.3 on main 4ea4271f (Dec 14, 2026): the row "Wind Humidity Pressure Sun Moon" stood 350 px wide in 320, the lit word cut 15 px by
 * the left edge and the last by the right. Where the words at `f` and the layout's gap fit `room`, nothing changes. Else the gap
 * gives way first, down to `least`; then the words take the largest factor under `f` that fits, never under 1 (at 1 the row is the
 * layout's own). `wide`: each word's width at the factor 1, in the same px as `room`, `gap` and `least`.
 */
export function rowFit(wide: readonly number[], room: number, gap: number, least: number, f: number): RowFit {
  const words = wide.reduce((sum, one) => sum + one, 0);
  const gaps = Math.max(0, wide.length - 1);
  if (gaps === 0 || f <= 1 || f * words + gaps * gap <= room) return { gap, grow: f };
  const left = (room - f * words) / gaps;
  if (left >= least) return { gap: left, grow: f };
  return { gap: Math.min(gap, least), grow: Math.max(1, Math.min(f, (room - gaps * least) / words)) };
}

export function controlPlaces(frame: FrameLayout, route: Route, hasBack: boolean): ControlPlaces {
  const { layout, s, W, H, margin, foot, top, area } = frame;
  const none: ControlPlaces = { tabPill: null, backPill: null, searchField: null, searchButton: null, cancel: null, bottomRow: null };
  if (layout === 'glance') return none;
  const pill = CONTROL.pillHeight * s;
  const left = area.x + margin;
  const right = area.x + area.width - margin;
  const centre = area.x + area.width / 2;
  const reading = READING.includes(route);

  if (layout === 'desktop' || layout === 'ipad') {
    const width = CONTROL.searchField[layout] * s;
    return {
      tabPill: { x: centre, y: top, width: null, height: pill, centred: true },
      backPill: hasBack ? { x: left, y: top, width: null, height: pill, centred: false } : null,
      searchField: { x: right - width, y: top, width, height: pill, centred: false },
      searchButton: null,
      cancel: null,
      bottomRow: reading
        ? { x: left, y: frame.y(layout === 'desktop' ? CONTROL.rowTopDesktop : CONTROL.rowTopIpad, 'bottom'), width: null, height: CONTROL.rowType * s * 1.4, centred: false }
        : null,
    };
  }

  if (layout === 'iphone') {
    // A phone narrower than iPhone 15's 393 (SCREENS 2: 360 and 375 wide): the field gives way and "Cancel" keeps its
    // width inside the right margin. Before this the field kept 289 px and "Cancel" stood from 317 to 373 of a frame
    // 360 wide, its last letters outside the frame (MEASURED by the screens' keeper on main 17532865, Dec 11, 2026:
    // "ends at x 367 of 360"). At 393 and wider nothing changes.
    const phoneField = Math.min(CONTROL.searchPhone * s, right - left - (CONTROL.cancelGap + CONTROL.cancelWidth) * s);
    // The tab pill is hidden under the Warning sheet and on the Search screen (The tab pill).
    const covered = route === 'warning' || route === 'search';
    return {
      tabPill: covered ? null : { x: centre, y: H - LAYOUT_RULES.tabPillOverBottom - pill, width: null, height: pill, centred: true },
      // The Back pill stands above the open Warning sheet (MEASURED by the lead on approved iPhone 14: "Map" at top
      // left, beside the search button). The frame covers it only while the sheet's top stands over it (its raised
      // rest, top 104): src/ui/frame/Frame.module.css.
      backPill: hasBack && route !== 'search' ? { x: left, y: top, width: null, height: pill, centred: false } : null,
      searchField: route === 'search' ? { x: left, y: top, width: phoneField, height: pill, centred: false } : null,
      searchButton: route === 'search' ? null : { x: right - CONTROL.searchButton * s, y: top, width: CONTROL.searchButton * s, height: CONTROL.searchButton * s, centred: false },
      cancel:
        route === 'search'
          ? { x: left + phoneField + CONTROL.cancelGap * s, y: top, width: CONTROL.cancelWidth * s, height: pill, centred: false }
          : null,
      bottomRow: reading ? { x: centre, y: frame.y(CONTROL.rowTopPhone, 'bottom'), width: null, height: CONTROL.rowTypePhone * s * 1.4, centred: true } : null,
    };
  }

  // Short: the tab pill top centre and the search button top right, both 12 px from the top; the bottom row along the foot.
  const shortTop = Math.max(CONTROL.shortTop, frame.insets.top + LAYOUT_RULES.clearOfInset);
  return {
    // Search uses the iPhone screen on Short: the field and "Cancel", no tab pill.
    tabPill: route === 'search' ? null : { x: W / 2, y: shortTop, width: null, height: pill, centred: true },
    backPill: hasBack ? { x: margin, y: shortTop, width: null, height: pill, centred: false } : null,
    searchField: route === 'search' ? { x: margin, y: shortTop, width: CONTROL.searchPhone, height: pill, centred: false } : null,
    searchButton: route === 'search' ? null : { x: W - margin - CONTROL.searchButton, y: shortTop, width: CONTROL.searchButton, height: CONTROL.searchButton, centred: false },
    cancel: route === 'search' ? { x: margin + CONTROL.searchPhone + CONTROL.cancelGap, y: shortTop, width: CONTROL.cancelWidth, height: pill, centred: false } : null,
    bottomRow: reading ? { x: margin, y: H - foot - CONTROL.rowTypePhone * 1.4, width: null, height: CONTROL.rowTypePhone * 1.4, centred: false } : null,
  };
}

/**
 * Where the field's glyph and letters stand, CSS px at scale 1: the pill's padding before the glyph, the gap after
 * it, the typed word's lift above the field's middle line and the space after the last letter before the drawn text
 * cursor. `wide` is Desktop's and iPad's (`FIELD_TEXT` of Controls.tsx says how they were found). `phone`, MEASURED
 * on approved iPhone 15 against ours at 3x with `wide`'s numbers: the magnifier's ink began 9 device px to the right
 * (117 against 108) and the word 12 (194 against 182), and the word stood 2 device px high (rows 227 to 258 against
 * 229 to 260): so 3 px less padding, 1 px less gap and a third of a px of lift. The cursor stood 1 device px left
 * with 1.7 (259 to 263 against 260 to 264): a third of a px more.
 */
export const FIELD_PLACES = {
  wide: { pad: 16, gap: 8, lift: 1, after: 1.7 },
  phone: { pad: 13, gap: 7, lift: 1 / 3, after: 1.7 + 1 / 3 },
} as const;
/**
 * A lift as the page lays it: the browser stands a field's line on whole px, so the whole px above the lift are
 * padding at the field's foot (`foot`, twice the px, for the line stands in the middle of what is left) and the rest
 * is a move down of the field as painted (`down`), which is not held to whole px.
 */
export const fieldLift = (lift: number): { foot: number; down: number } => ({ foot: 2 * Math.ceil(lift), down: Math.ceil(lift) - lift });
