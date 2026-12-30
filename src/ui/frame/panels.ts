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
import { CONTROL, controlPlaces, FIELD_PLACES } from '../controls/places';
import { copy } from '../copy';
import type { FrameLayout } from '../layout/layout';
import { PANELS_BY, SEARCH_DIM_BRIGHTNESS } from './settings';

export interface PanelRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A touched panel's shares: `hover` 0 to 1 over its half beat, `press` 1 while held; both spring back to 0 over the release's beat. */
/**
 * The ring of light of a press (MOTION 9.6): how far it has spread, 0 up to 1 over its beat, and the point of the
 * frame it spreads from, CSS px from the frame's top left.
 */
export interface PanelRing { share: number; atPx: readonly [number, number] }
export interface PanelTouch { hover: number; press: number; /** Given while a press's ring is on its way; left out otherwise. */ ring?: PanelRing }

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
  /**
   * How far the panel's hover and its press have come this frame (MOTION 9.6; face.ts `touchShares`): the canvas
   * draws the look between `rest`, `hover` and `pressed` by them. Left out: the look is the state's, whole.
   */
  touch?: PanelTouch;
}

export interface InterfaceIcon {
  id: string;
  rect: PanelRect;
  /** The icon's code, or a glyph's name. */
  code: string;
  state: string;
  phase: number;
  /** The id of the glass panel the icon stands on (`WorldIcon.panel`, named in `faceOf`); absent where it stands on none. */
  panel?: string | null;
}

/**
 * The width of a word at scale 1, CSS px, in the row word type or, asked by `role`, the tab pill's own: `lit` is
 * the weight of a lit word.
 * The caller gives it (the font's own advance widths); with none, the panels whose width hangs on a word
 * are left out and named in `unsized`.
 */
export type WordWidth = (word: string, lit: boolean, role?: WordRole) => number;
/** The type a measured word is set in: the row word of SCREENS section 8 (the Back pill's word; the default), or the tab pill's own (src/ui/type/tabWord.ts). */
export type WordRole = 'rowWord' | 'tabWord';

export interface InterfacePanels {
  /** Back to front: a later panel lies on an earlier one. */
  panels: InterfacePanel[];
  icons: InterfaceIcon[];
  /** The ids of panels left out because no word width was given. */
  unsized: string[];
}

const TABS: readonly Tab[] = ['now', 'forecast', 'map', 'places'];
const TAB_OF: Partial<Record<Route, Tab>> = {
  now: 'now', tonight: 'forecast', week: 'forecast', wind: 'now', humidity: 'now', pressure: 'now', sun: 'now', moon: 'now',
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
  const widths = TABS.map((tab) => wordWidth(copy.tab[tab], tab === lit, 'tabWord') * s + 2 * CONTROL.innerPillPadding * s);
  const gap = CONTROL.tabGap * s;
  const width = widths.reduce((sum, one) => sum + one, 0) + (TABS.length - 1) * gap + 2 * CONTROL.pillInset * s;
  const left = place.centred ? place.x - width / 2 : place.x;
  const height = CONTROL.innerPillHeight * s;
  const inner = {} as Record<Tab, PanelRect>;
  let x = left + CONTROL.pillInset * s;
  TABS.forEach((tab, i) => {
    inner[tab] = { x, y: place.y + (place.height - height) / 2, width: widths[i]!, height };
    x += widths[i]! + gap;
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
  const covered = searchCoversCanvas(address.route, frame.layout);
  const glass = (id: string, rect: PanelRect, state = 'rest'): void => {
    // Search off Desktop and iPad: the canvas draws the scene soft and dimmed there (the screens' panel `search-ground`),
    // and the field's pill stands on it as glass of its own look (`PHONE_SEARCH_STATE`). Where the canvas draws no
    // panels nothing reads this and the page lays the fitted fill (`PHONE_SEARCH_PILL`).
    out.panels.push({ id, rect, radius: rect.height / 2, kind: 'glass', brightness: 1, state: covered && state === 'rest' ? PHONE_SEARCH_STATE : state, phase: 1 });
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
      const x = id === 'search-field' ? box.x + FIELD_PLACES[isWide(frame.layout) ? 'wide' : 'phone'].pad * s : box.x + (box.width - size) / 2;
      out.icons.push({ id: `${prefix}${id}:glyph`, rect: { x, y: box.y + (box.height - size) / 2, width: size, height: size }, code: 'search', state: 'rest', phase: 1 });
    }
  };

  const wide = isWide(frame.layout);
  if (address.route === 'search' && wide && under !== null) {
    // Behind Search: the screen it was opened from, then the dim over the whole frame, then Search's own controls.
    controlsOf(under, 'under:', TAB_OF[under] ?? null);
    // The field is the one control that stays above the dim; the under screen's own is not drawn twice.
    out.panels = out.panels.filter((panel) => panel.id !== 'under:search-field');
    out.icons = out.icons.filter((icon) => icon.id !== 'under:search-field:glyph');
    const below = out.panels;
    out.panels = [];
    controlsOf('search', '', TAB_OF[under] ?? null);
    // The tab pill is dimmed with the screen underneath (SCREENS.md 3): it lies under the dim, once. Search's own
    // stands in for the under screen's where that screen has one, and the field alone is above the dim.
    const own = out.panels;
    // The field in use is the dark glass with the lit rim (`SEARCH_FIELD_STATE`), as on iPhone Search: MEASURED Dec 12,
    // 2026 on approved Desktop 15 and iPad 15 (device px, two to a CSS px): the body (36, 41, 64) under the upper rim,
    // the rim (222, 222, 226) along the top, (131, 135, 148) at the sides, (127, 129, 142) along the foot. At rest it
    // was the lighter glass of a control with a rim on its upper arc alone (the lead's row of Dec 12, 2026, 3:08 PM MT:
    // "the field's edge dimmer than approved 15").
    const field = own.filter((panel) => panel.id === 'search-field').map((panel) => (panel.state === 'rest' ? { ...panel, state: SEARCH_FIELD_STATE } : panel));
    const dimmed = own.filter((panel) => panel.id !== 'search-field' && !below.some((one) => one.id === `under:${panel.id}`));
    out.panels = [...below, ...dimmed, { id: 'search-dim', rect: { x: 0, y: 0, width: frame.W, height: frame.H }, radius: 0, kind: 'dim', brightness: SEARCH_DIM_BRIGHTNESS, state: 'rest', phase: 1 }, ...field];
    return out;
  }
  controlsOf(address.route, '', address.route === 'search' ? null : TAB_OF[address.route] ?? null, lit);
  return out;
}

const isWide = (layout: FrameLayout['layout']): boolean => layout === 'desktop' || layout === 'ipad';

/**
 * Search off Desktop and iPad is a plain dark screen over the whole canvas (kit/spec/SCREENS.md, screen 15, Behind:
 * "a plain dark screen, no scene"; D70), so nothing the canvas draws is seen there.
 */
export function searchCoversCanvas(route: Route, layout: FrameLayout['layout']): boolean {
  return route === 'search' && !isWide(layout);
}

/**
 * Whether the canvas draws the panels' glass for this page (kit/03-METHOD.md part 15), so the page lays no fill of
 * its own: by `PANELS_BY`, and never where the stand-in drawer draws the picture (it has no pass for them). Where the
 * browser cannot draw the picture at all (no WebGL2) the app says so itself and the page fills (src/app/main.tsx).
 * Named `canvasDrawsGlass` while it also read the address's view and the controls' flag (to the flip, D113).
 */
export function glassByCanvas(drawer: 'pipeline' | 'standins', by: 'canvas' | 'page' = PANELS_BY): boolean {
  return by === 'canvas' && drawer === 'pipeline';
}

/**
 * iPhone Search's pill (the row `search-pill-on-phone` of parts/PARTS.json, unit interface; the lead's order of
 * Dec 5, 2026, 9:34 PM MT). On iPhone, Search is a plain dark screen over the whole canvas (SCREENS, screen 15,
 * Behind), so the canvas draws no glass there and the page lays the search field's pill itself. That fill is the
 * named fallback, fitted to the approved picture of iPhone Search, whose pill is dark glass with a lit rim.
 *
 * MEASURED on approved iPhone 15 (1179 by 2556 px, 3 device px a CSS px; the pill's rows 180 to 311 at x 500):
 * the glass (36, 41, 64) under its upper rim, falling to (20, 25, 50) at 0.45 of its height and rising to
 * (26, 30, 55) at its foot, the same along the whole pill (rows 192, 246 and 300 read at seven places each);
 * the rim 1 CSS px wide, (222, 222, 226) along the top, (133, 136, 149) at the sides and (131, 133, 146) along
 * the foot. As white over the glass under it: 0.85 at the top, 0.48 at the sides, 0.46 at the foot. The edge is
 * white at 0.47 all round and the lit line over it along the top is white at 0.72 (0.47 and 0.72 one over the
 * other are 0.85).
 */
/**
 * The state the field's panel is handed with on iPhone Search (the world's look of that name, src/world/panels/settings.ts):
 * dark glass over the dimmed scene with a lit rim, as approved iPhone 15 has it.
 */
export const PHONE_SEARCH_STATE = 'dark';
/** The same look for the field in use on Desktop and iPad, where it stands above the dim (approved Desktop 15 and iPad 15). */
export const SEARCH_FIELD_STATE = PHONE_SEARCH_STATE;

export const PHONE_SEARCH_PILL = {
  glass: 'linear-gradient(180deg, rgb(36 41 64) 0%, rgb(20 25 50) 45%, rgb(26 30 55) 100%)',
  edge: 'rgb(255 255 255 / 0.47)',
  rim: 'rgb(255 255 255 / 0.72)',
} as const;

/**
 * The same for one screen as drawn. To Dec 11, 2026 it was never so on iPhone Search (a plain dark screen covered the
 * canvas there); the canvas now draws that screen's ground and its field's glass, so the answer is the canvas's on
 * every screen. The route and the layout are kept in the call for the callers and the tests that name them.
 */
export function glassByCanvasAt(canvasGlass: boolean, _route: Route, _layout: FrameLayout['layout']): boolean {
  return canvasGlass;
}

/**
 * The panels handed to the canvas: all of them, as ever (its readouts and the view of the interface's boxes read
 * them), or none where the setting names the page's own fill as the one in force.
 */
export function panelsForCanvas<T>(panels: readonly T[], by: 'canvas' | 'page' = PANELS_BY): readonly T[] {
  return by === 'canvas' ? panels : [];
}

/** The mask of the screen underneath, as CSS for its layer. */
export interface UnderCut {
  maskImage: string;
  maskPosition: string;
  maskSize: string;
  maskRepeat: 'no-repeat';
  maskComposite: string;
}

/**
 * The screen underneath, cut away where a panel of the canvas's glass stands over it. The canvas lies under the whole
 * page, so its glass cannot cover the words of the screen underneath: the page lets them go by the share the glass
 * has arrived (`phase`), and what is seen there is the glass alone, over the scene. A mask of plain gradients (no
 * picture to load, so a still is whole on its first frame): the layer whole, less the panel's rounded box at its phase.
 * Null where there is nothing to cut.
 */
export function underCut(panel: InterfacePanel | null, fadeTo: number | null = null, clear = 0): UnderCut | null {
  if (panel === null || panel.phase <= 0 || panel.rect.width <= 0 || panel.rect.height <= 0) return null;
  const { x, y, width: w, height: h } = panel.rect;
  const r = Math.max(0, Math.min(panel.radius, w / 2, h / 2));
  const ink = `rgb(0 0 0 / ${round4(Math.min(1, panel.phase))})`;
  const flat = `linear-gradient(${ink}, ${ink})`;
  // `fadeTo`: the cut goes on under the box's foot and thins to nothing at this height of the frame, CSS px
  // (`listRoom`), whole for the first `clear` px and then by `letGoAt`: what stands close under a short panel is gone
  // and what stands far under it is whole. The box's lower corners are then square, since the cut does not end at them.
  const fade = fadeTo !== null && fadeTo > y + h ? fadeTo - (y + h) : 0;
  const still = Math.max(0, Math.min(clear, fade));
  const inkAt = (share: number): string => `rgb(0 0 0 / ${round4(Math.min(1, panel.phase) * letGoAt(share))})`;
  const thinning = `linear-gradient(to bottom, ${ink} ${px(still)}, ${LET_GO_STOPS.map((share) => `${inkAt(share)} ${px(still + share * (fade - still))}`).join(', ')}, transparent ${px(fade)})`;
  const corner = (cx: string, cy: string, lower = false): string => (lower && fade > 0 ? flat : `radial-gradient(circle at ${cx} ${cy}, ${ink} ${px(r - 0.5)}, transparent ${px(r + 0.5)})`);
  // The whole layer first, then the box in seven pieces that do not overlap: the middle band, the two strips, the four corners.
  const pieces: { image: string; box: [number, number, number, number] }[] = [
    { image: flat, box: [x, y + r, w, h - 2 * r] },
    { image: flat, box: [x + r, y, w - 2 * r, r] },
    { image: flat, box: [x + r, y + h - r, w - 2 * r, r] },
    { image: corner('100%', '100%'), box: [x, y, r, r] },
    { image: corner('0%', '100%'), box: [x + w - r, y, r, r] },
    { image: corner('100%', '0%', true), box: [x, y + h - r, r, r] },
    { image: corner('0%', '0%', true), box: [x + w - r, y + h - r, r, r] },
    { image: thinning, box: [x, y + h, w, fade] },
  ].filter((piece) => piece.box[2] > 0 && piece.box[3] > 0) as { image: string; box: [number, number, number, number] }[];
  return {
    maskImage: ['linear-gradient(#000, #000)', ...pieces.map((piece) => piece.image)].join(', '),
    maskPosition: ['0 0', ...pieces.map((piece) => `${px(piece.box[0])} ${px(piece.box[1])}`)].join(', '),
    maskSize: ['100% 100%', ...pieces.map((piece) => `${px(piece.box[2])} ${px(piece.box[3])}`)].join(', '),
    maskRepeat: 'no-repeat',
    // The first layer is kept only where it falls outside the ones below it; those add up to the box.
    maskComposite: ['subtract', ...pieces.map(() => 'add')].join(', '),
  };
}

/** The list of Search on Desktop and iPad with its six rows, reference px tall (kit/spec/SCREENS.md, Screen 15, List: "300 x 282 px under the field"). */
export const SEARCH_LIST_FULL_PX = 282;
/**
 * The room the list takes when it is full, for the cut of the screen underneath: the list's own box, never shorter than
 * its six rows. SEEN Dec 12, 2026 on a live page (the lead's eye): with one row in the list ("Use my location") the
 * hours of Desktop Now stood whole right under the short panel, as if they were its rows, and on iPad the panel's edge
 * ran through the first line of the readings. With six rows, as approved 15 has it, none of them is seen. So what the
 * full list would cover is let go whenever a list stands, however short; the glass itself keeps its own box.
 */
/** Under a short list the screen underneath is let go whole at least this far below the list's foot, reference px, before it thins. START. */
export const SEARCH_LIST_CLEAR_PX = 12;
/**
 * The thinning takes only this much at the foot of the room, reference px; above it the room is let go whole. START.
 * SEEN Dec 12, 2026 on a live page (the lead's eye, D644): with the thinning spread down the whole room, Desktop Now's
 * hours stood at part strength under the short list, their icons later and fainter than their words (an icon at part
 * strength also clouds over, src/world/small `boxForm`), and iPad Now's readings were a smudge of numbers. Nothing in
 * the room is to stand half read: the tail is only for a thing that crosses the room's foot, so no line of type is
 * cut through with a hard edge.
 */
export const SEARCH_LIST_TAIL_PX = 24;
/** How far below the list's foot the cut is whole, CSS px: all of the room but its tail, never less than `SEARCH_LIST_CLEAR_PX`, never more than the room. */
export function listClear(panel: InterfacePanel | null, s: number): number {
  const room = listRoom(panel, s);
  if (panel === null || room === null) return 0;
  const under = room.rect.height - panel.rect.height;
  return Math.min(under, Math.max(SEARCH_LIST_CLEAR_PX * s, under - SEARCH_LIST_TAIL_PX * s));
}
/** The power of the share by which the screen underneath comes back down the room under a short list. START. */
export const SEARCH_LIST_LET_GO_POWER = 3;
/**
 * How much is let go at a share of the way from where the thinning starts (0) to the foot of the room (1): 1 less the
 * share to `SEARCH_LIST_LET_GO_POWER`, so what stands near the list is gone and the last of the room is nearly whole.
 * SEEN Dec 12, 2026 on a live page: with an even fall iPad Now's readings stood as half read ghosts right under the
 * panel, with the square still as a faint smudge of two numbers.
 */
export const letGoAt = (share: number): number => 1 - Math.min(1, Math.max(0, share)) ** SEARCH_LIST_LET_GO_POWER;
/** The shares at which the page's mask is given a stop between its ends: straight between them it stays within 0.03 of `letGoAt`. */
const LET_GO_STOPS = [0.2, 0.4, 0.6, 0.8, 0.9] as const;
/**
 * How much of a thing of the screen underneath is let go at a height of the frame (CSS px) under Search's list: all
 * of it down to the list's own foot and `listClear` more (the room but its tail), then less by `letGoAt` down to the
 * foot of the room the full list takes (`listRoom`), none below. The page's mask (`underCut` with `fadeTo`) and the canvas's
 * icons go by the one number.
 */
export function listLetGo(panel: InterfacePanel | null, s: number, y: number): number {
  const room = listRoom(panel, s);
  if (panel === null || room === null) return 0;
  const foot = panel.rect.y + panel.rect.height, end = room.rect.y + room.rect.height;
  if (y < panel.rect.y || y >= end) return 0;
  const from = Math.min(end, foot + listClear(panel, s));
  return y <= from ? 1 : letGoAt((y - from) / (end - from));
}
export function listRoom(panel: InterfacePanel | null, s: number): InterfacePanel | null {
  if (panel === null) return null;
  const height = Math.max(panel.rect.height, SEARCH_LIST_FULL_PX * s);
  return height === panel.rect.height ? panel : { ...panel, rect: { ...panel.rect, height } };
}

const round4 = (value: number): number => Math.round(value * 10000) / 10000;
const px = (value: number): string => `${Math.round(value * 100) / 100}px`;

