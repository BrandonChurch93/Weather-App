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
import { SEARCH_DIM_BRIGHTNESS } from './settings';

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
/** The Back pill's padding at each side, CSS px at scale 1 (Controls.tsx). */
const BACK_PADDING = 18;
/** The search glyph's box, CSS px at scale 1 (Controls.tsx). */
const GLYPH = 18;
const FIELD_PADDING = 16;

/**
 * `under` is the route of the screen that lies behind Search (the screen Search was opened from), or null.
 * `values` is not read yet: no shared control hangs on a value.
 */
export function interfacePanels(address: Pick<Address, 'route' | 'ui'>, frame: FrameLayout, under: Route | null = null, wordWidth: WordWidth | null = null): InterfacePanels {
  const out: InterfacePanels = { panels: [], icons: [], unsized: [] };
  if (!address.ui || frame.layout === 'glance') return out;
  const s = frame.s;
  const glass = (id: string, rect: PanelRect, state = 'rest'): void => {
    out.panels.push({ id, rect, radius: rect.height / 2, kind: 'glass', brightness: 1, state, phase: 1 });
  };

  const controlsOf = (route: Route, prefix: string, lit: Tab | null): void => {
    const places = controlPlaces(frame, route, (BACK_TREE[route] ?? null) !== null);
    if (places.backPill) {
      const back = BACK_TREE[route];
      if (wordWidth && back) {
        const width = wordWidth(copy.backTo(copy.tab[back as Tab]), true) * s + 2 * BACK_PADDING * s;
        glass(`${prefix}back-pill`, { x: places.backPill.x, y: places.backPill.y, width, height: places.backPill.height });
      } else out.unsized.push(`${prefix}back-pill`);
    }
    if (places.tabPill) {
      if (wordWidth) {
        const inner = TABS.map((tab) => wordWidth(copy.tab[tab], tab === lit) * s + 2 * CONTROL.innerPillPadding * s);
        const width = inner.reduce((sum, one) => sum + one, 0) + 2 * CONTROL.pillInset * s;
        const left = places.tabPill.centred ? places.tabPill.x - width / 2 : places.tabPill.x;
        glass(`${prefix}tab-pill`, { x: left, y: places.tabPill.y, width, height: places.tabPill.height });
        let x = left + CONTROL.pillInset * s;
        TABS.forEach((tab, i) => {
          if (tab === lit) {
            const height = CONTROL.innerPillHeight * s;
            glass(`${prefix}tab-pill:${tab}`, { x, y: places.tabPill!.y + (places.tabPill!.height - height) / 2, width: inner[i]!, height }, 'chosen');
          }
          x += inner[i]!;
        });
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
  controlsOf(address.route, '', address.route === 'search' ? null : TAB_OF[address.route] ?? null);
  return out;
}
