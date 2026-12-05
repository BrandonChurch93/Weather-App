// The panels and icons of the interface for one frame, for the canvas to draw
// (kit/03-METHOD.md, 15; kit/sheets/interface.md 4.1 and 8). A pure function:
// it reads no DOM, no clock and no timer, so `src/capture/drawn.ts` may call it
// while it stages a frame. It gives the shared controls of the frame (the tab
// pill and its lit inner pill, the Back pill, the search field or button) and
// the dim behind Search. A screen's own panels are the screen's to add.
//
// The members are those of `WorldPanel` and `WorldIcon` of `src/core/frame.ts`,
// with the three the lead ruled in on Dec 5, 2026 (`kind`, `brightness`,
// `state`); they are typed here until the seam has them.

import type { Address, Route } from '../../app/address';
import { BACK_TREE, type Tab } from '../../app/store';
import { CONTROL, controlPlaces } from '../controls/places';
import { copy } from '../copy';
import type { FrameLayout } from '../layout/layout';
import { STAND_IN_CONTROLS } from '../controls/standIn';
import { PANELS_BY, PANELS_VIEW, SEARCH_DIM_BRIGHTNESS } from './settings';

export interface PanelRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface InterfacePanel {
  id: string;
  /** CSS px of the frame, from its top left. */
  rect: PanelRect;
  /** Corner radius, CSS px. */
  radius: number;
  /** `glass`: a glass panel. `dim`: a flat layer that darkens what lies behind it. */
  kind: 'glass' | 'dim';
  /** For `dim`: the share of brightness kept, 0 to 1. 1 on a glass panel. */
  brightness: number;
  /** `rest`, `hover`, `pressed` or `chosen` (D24). This function gives `rest` and `chosen`; the pointer's states are the live interface's. */
  state: string;
  /** 0 to 1: how much of the panel has arrived. 1 here; a move sets it. */
  phase: number;
}

export interface InterfaceIcon {
  id: string;
  rect: PanelRect;
  /** The icon's code, or a glyph's name. */
  code: string;
  state: string;
  phase: number;
}

/**
 * The width of a word in the row word type at scale 1, CSS px: `lit` is the heavier weight of a lit word.
 * The caller gives it (the font's own advance widths); with none, the panels whose width hangs on a word
 * are left out and named in `unsized`.
 */
export type WordWidth = (word: string, lit: boolean) => number;

export interface InterfacePanels {
  /** Back to front: a later panel lies on an earlier one. */
  panels: InterfacePanel[];
  icons: InterfaceIcon[];
  /** The ids of panels left out because no word width was given. */
  unsized: string[];
}

const TABS: readonly Tab[] = ['now', 'map', 'places'];
const TAB_OF: Partial<Record<Route, Tab>> = {
  now: 'now', tonight: 'now', week: 'now', wind: 'now', humidity: 'now', pressure: 'now', sun: 'now', moon: 'now',
  map: 'map', storm: 'map', warning: 'map', places: 'places', sources: 'places',
};
/** The tab a route belongs to, or null (Search has none of its own). */
export const tabOf = (route: Route): Tab | null => TAB_OF[route] ?? null;

/**
 * The tab pill's lit inner pill between two tabs (D197; MOTION 6's ease, law M11): in a move from a screen of one
 * tab to a screen of another it travels from the old word to the new, its width going with it. `way` is the share
 * of the way gone, 0 to 1. `fade` (reduced motion): it does not travel; the old one goes and the new one comes by
 * `way`, with the 1-beat fade. `lit` is the word that is lit at this instant, white and heavier (D214): the old word
 * until the half of the pill's own travel (of the fade), the new one from it, whatever the rest of the interface
 * stands on (D120). Formed from the move alone by `litMove` (src/ui/frame/face.ts).
 */
export interface LitMove {
  from: Tab;
  to: Tab;
  way: number;
  fade: boolean;
  lit: Tab;
}

/** The tab pill and the inner box of each of its three words, CSS px of the frame, as laid out with `lit` the heavier word. */
export interface TabPillBoxes {
  pill: PanelRect;
  inner: Record<Tab, PanelRect>;
}

/** `place` is the pill's place among the controls (`controlPlaces(...).tabPill`). */
export function tabPillBoxes(place: { x: number; y: number; height: number; centred?: boolean }, s: number, lit: Tab | null, wordWidth: WordWidth): TabPillBoxes {
  const widths = TABS.map((tab) => wordWidth(copy.tab[tab], tab === lit) * s + 2 * CONTROL.innerPillPadding * s);
  const width = widths.reduce((sum, one) => sum + one, 0) + 2 * CONTROL.pillInset * s;
  const left = place.centred ? place.x - width / 2 : place.x;
  const height = CONTROL.innerPillHeight * s;
  const inner = {} as Record<Tab, PanelRect>;
  let x = left + CONTROL.pillInset * s;
  TABS.forEach((tab, i) => {
    inner[tab] = { x, y: place.y + (place.height - height) / 2, width: widths[i]!, height };
    x += widths[i]!;
  });
  return { pill: { x: left, y: place.y, width, height: place.height }, inner };
}

/** One lit fill of the tab pill: its rectangle and how much of it is there, 0 to 1. */
export interface LitFill {
  rect: PanelRect;
  shown: number;
}

/** The tab pill at an instant: the word that is lit, the pill laid out with that word the heavier, and the lit fills. */
export interface LitNow {
  lit: Tab | null;
  boxes: TabPillBoxes;
  fills: LitFill[];
}

/**
 * The tab pill and its lit inner pill at an instant. `standing` is the tab the standing address lights (null: none,
 * as on Search). At rest the fill is the lit word's box. In a move between two tabs the lit word is the move's
 * (`LitMove.lit`) and the pill is laid out with it the heavier; the fill stands `way` of the way from the old word's
 * box, as laid out with the old word lit, to the new word's box, as laid out with the new word lit, so it starts and
 * stops on a word as drawn and does not jump where the lit word turns. In a reduced fade: the two words' boxes as
 * laid out at this instant, the old one going and the new one coming.
 */
export function litNow(place: { x: number; y: number; height: number; centred?: boolean }, s: number, standing: Tab | null, wordWidth: WordWidth, move: LitMove | null): LitNow {
  if (standing === null || move === null || move.from === move.to) {
    const boxes = tabPillBoxes(place, s, standing, wordWidth);
    return { lit: standing, boxes, fills: standing === null ? [] : [{ rect: boxes.inner[standing], shown: 1 }] };
  }
  const boxes = tabPillBoxes(place, s, move.lit, wordWidth);
  if (move.fade) return { lit: move.lit, boxes, fills: [{ rect: boxes.inner[move.from], shown: 1 - move.way }, { rect: boxes.inner[move.to], shown: move.way }] };
  const from = tabPillBoxes(place, s, move.from, wordWidth).inner[move.from];
  const to = tabPillBoxes(place, s, move.to, wordWidth).inner[move.to];
  const mix = (a: number, b: number): number => a + (b - a) * move.way;
  return { lit: move.lit, boxes, fills: [{ rect: { x: mix(from.x, to.x), y: mix(from.y, to.y), width: mix(from.width, to.width), height: mix(from.height, to.height) }, shown: 1 }] };
}

/** The search glyph's box, CSS px at scale 1 (Controls.tsx). */
const GLYPH = 18;
const FIELD_PADDING = 16;

/**
 * `under` is the route of the screen that lies behind Search (the screen Search was opened from), or null.
 * `values` is not read yet: no shared control hangs on a value. `lit`: the lit inner pill's travel in a move between
 * two tabs (`LitMove`); the panel keeps the id of the tab the address lights and stands where the travel has it. In a
 * reduced fade it stands on its own word: each of the fade's two pictures is asked with its own address.
 */
export function interfacePanels(address: Pick<Address, 'route' | 'ui'>, frame: FrameLayout, under: Route | null = null, wordWidth: WordWidth | null = null, lit: LitMove | null = null): InterfacePanels {
  const out: InterfacePanels = { panels: [], icons: [], unsized: [] };
  if (!address.ui || frame.layout === 'glance') return out;
  const s = frame.s;
  const glass = (id: string, rect: PanelRect, state = 'rest'): void => {
    out.panels.push({ id, rect, radius: rect.height / 2, kind: 'glass', brightness: 1, state, phase: 1 });
  };

  const controlsOf = (route: Route, prefix: string, lit: Tab | null, travel: LitMove | null = null): void => {
    const places = controlPlaces(frame, route, (BACK_TREE[route] ?? null) !== null);
    if (places.backPill) {
      const back = BACK_TREE[route];
      if (wordWidth && back) {
        const width = (CONTROL.backLeft + CONTROL.backChevron + CONTROL.backGap + CONTROL.backRight) * s + wordWidth(copy.tab[back as Tab], true) * s;
        glass(`${prefix}back-pill`, { x: places.backPill.x, y: places.backPill.y, width, height: places.backPill.height });
      } else out.unsized.push(`${prefix}back-pill`);
    }
    if (places.tabPill) {
      if (wordWidth) {
        const now = litNow(places.tabPill, s, lit, wordWidth, travel);
        glass(`${prefix}tab-pill`, now.boxes.pill);
        // In a reduced fade each of the two pictures has the lit pill of its own address, on that word as the pill is laid out at this instant.
        if (lit !== null && travel !== null && travel.fade) glass(`${prefix}tab-pill:${lit}`, now.boxes.inner[lit], 'chosen');
        else for (const fill of now.fills) glass(`${prefix}tab-pill:${lit}`, fill.rect, 'chosen');
      } else out.unsized.push(`${prefix}tab-pill`);
    }
    for (const [id, box] of [['search-field', places.searchField], ['search-button', places.searchButton]] as const) {
      if (!box || box.width === null) continue;
      glass(`${prefix}${id}`, { x: box.x, y: box.y, width: box.width, height: box.height });
      const size = GLYPH * s;
      const x = id === 'search-field' ? box.x + FIELD_PADDING * s : box.x + (box.width - size) / 2;
      out.icons.push({ id: `${prefix}${id}:glyph`, rect: { x, y: box.y + (box.height - size) / 2, width: size, height: size }, code: 'search', state: 'rest', phase: 1 });
    }
  };

  const wide = frame.layout === 'desktop' || frame.layout === 'ipad';
  if (address.route === 'search' && wide && under !== null) {
    // Behind Search: the screen it was opened from, then the dim over the whole frame, then Search's own controls.
    controlsOf(under, 'under:', TAB_OF[under] ?? null);
    // The field is the one control that stays above the dim; the under screen's own is not drawn twice.
    out.panels = out.panels.filter((panel) => panel.id !== 'under:search-field');
    out.icons = out.icons.filter((icon) => icon.id !== 'under:search-field:glyph');
    out.panels.push({ id: 'search-dim', rect: { x: 0, y: 0, width: frame.W, height: frame.H }, radius: 0, kind: 'dim', brightness: SEARCH_DIM_BRIGHTNESS, state: 'rest', phase: 1 });
    controlsOf('search', '', under === null ? null : TAB_OF[under] ?? null);
    return out;
  }
  controlsOf(address.route, '', address.route === 'search' ? null : TAB_OF[address.route] ?? null, lit);
  return out;
}

/**
 * Whether the canvas draws the panels' glass for this page (kit/03-METHOD.md part 15), so the page lays no fill of
 * its own: by `PANELS_BY`, never where the stand-in drawer draws the picture (it has no pass for them), and, while
 * the controls are flagged a stand-in, only in the view `diag=panels` of capture.
 */
export function canvasDrawsGlass(diag: string | null, drawer: 'pipeline' | 'standins', by: 'canvas' | 'page' = PANELS_BY, standIn: boolean = STAND_IN_CONTROLS): boolean {
  return by === 'canvas' && drawer === 'pipeline' && (!standIn || diag === PANELS_VIEW);
}

/**
 * The panels handed to the canvas: all of them, as ever (its readouts and the view of the interface's boxes read
 * them), or none where the setting names the page's own fill as the one in force.
 */
export function panelsForCanvas<T>(panels: readonly T[], by: 'canvas' | 'page' = PANELS_BY): readonly T[] {
  return by === 'canvas' ? panels : [];
}
