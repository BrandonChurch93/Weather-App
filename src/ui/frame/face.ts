// What a screen is drawn from, and the interface's whole answer for the canvas for one frame
// (kit/03-METHOD.md, 15; D126, D135): the shared controls' panels and icons (`interfacePanels`) with the
// icons of the screen in view beside them, and those of the screen under Search with ids that start `under:`.
// Pure: no DOM, no clock, no timer. The frame on the page (`Frame.tsx`) and the frame staged for the canvas
// build the screen's props through the one function here, so the two cannot differ.

import { OTHER_ID } from './cross';
import type { Address } from '../../app/address';
import { BACK_TREE } from '../../app/store';
import type { WorldIcon } from '../../core/frame';
import { settle, touchScaleOf, type MoveNow, type ObjectTouch } from '../../motion';
import { HOVER_RIM, HOVER_RISE, PRESSED_SINK } from '../../motion/settings';
import { controlPlaces } from '../controls/places';
import type { FrameLayout } from '../layout/layout';
import type { HoursHand, Navigation, OpeningView, PanelScroll, ScreenProps, TimeBar, TouchRead, Values } from '../screens/contract';
import { partShown } from '../screens/shared/move';
import { interfacePanels, tabOf, type InterfacePanel, type InterfacePanels, type LitMove, type PanelTouch, type WordWidth } from './panels';
import { LIT_PILL_BEATS, LIT_WORD_TURNS_AT } from './settings';
import { addressDrawn, stateView } from './states';

/** The sheet and the list that lie over a screen: neither is a panel that scrolls the scene (MOTION 9.7). */
export const OVER_ROUTES: readonly Address['route'][] = ['warning', 'search'];

export interface ScreenShown {
  frame: FrameLayout;
  /** The address the frame draws. */
  address: Readonly<Address>;
  nav: Navigation;
  values: Values;
  motionBars: number;
  worldMinutes: number;
  reducedMotion: boolean;
  moving: MoveNow | null;
  opening: OpeningView | null;
  hours: HoursHand | null;
  timeBar: TimeBar | null;
  touch: TouchRead | null;
  scroll: PanelScroll | null;
}

/** The props the screen in view is drawn with. */
export function screenPropsOf(shown: ScreenShown): ScreenProps {
  // The address drawn (states.ts): an address with nothing to show is its fall-back's, for the page and the canvas alike.
  const address = addressDrawn(shown.address, shown.values);
  return {
    frame: shown.frame,
    address,
    nav: shown.nav,
    values: shown.values,
    state: stateView(address, shown.values),
    time: { motionBars: shown.motionBars, worldMinutes: shown.worldMinutes },
    reducedMotion: shown.reducedMotion,
    move: shown.moving,
    opening: shown.opening,
    hours: shown.hours,
    timeBar: shown.timeBar,
    touch: shown.touch,
    scroll: OVER_ROUTES.includes(address.route) ? null : shown.scroll,
  };
}

/** The props of the screen that lies under Search: the same frame and values on its own address, and no scroll. */
export function underPropsOf(props: ScreenProps, under: Readonly<Address>): ScreenProps {
  const address = addressDrawn(under, props.values);
  return { ...props, address, state: stateView(address, props.values), scroll: null };
}

/** How much of the two controls that belong to a screen is shown, 0 to 1. */
export interface ControlShares {
  backPill: number;
  bottomRow: number;
}

/**
 * The Back pill and the bottom row through a move between two screens (SCREENS R05: a part with no place on the
 * other side goes in the first half and a new one comes in the second). A control both sides have, the Back pill
 * with the same word, stays whole; one that only the side drawn has goes and comes as that screen's own parts do
 * (`partShown`), so it is never there at once. `drawn` is the address the frame draws. No move: both whole.
 * `side`: how much of the side drawn is there where the frame lays the shares itself (a reduced fade on the page,
 * fade.ts); null or left out, the screens' word.
 */
export function controlShares(move: MoveNow | null, drawn: Pick<Address, 'route' | 'place'>, frame: FrameLayout, side: number | null = null): ControlShares {
  if (!move || move.state.done || !move.state.running || move.from.route === move.to.route) return { backPill: 1, bottomRow: 1 };
  const other = drawn.route === move.from.route ? move.to.route : move.from.route;
  const otherBack = BACK_TREE[other] ?? null;
  const there = controlPlaces(frame, other, otherBack !== null);
  const shown = side ?? partShown(move, drawn);
  return {
    backPill: there.backPill && otherBack === (BACK_TREE[drawn.route] ?? null) ? 1 : shown,
    bottomRow: there.bottomRow ? 1 : shown,
  };
}

/**
 * The lit inner pill's travel in a move, from the move alone (D197): between screens of two tabs it goes from the
 * old word to the new over `LIT_PILL_BEATS` from the move's start (the whole move, where the move is shorter), fast
 * at first and slow to stop (`settle`). Under reduced motion every move is the 1-beat fade and nothing travels: the
 * old one goes and the new one comes by the fade's own share. The lit word, white and heavier, turns from the old
 * to the new at the half of the pill's own beat, and under reduced motion at the fade's half (D214); the rest of
 * the interface turns at the move's half (D120). Null: no move, a move inside one tab, or a move to or from Search,
 * which lights no tab of its own.
 */
export function litMove(move: MoveNow | null): LitMove | null {
  if (!move || move.state.done || !move.state.running) return null;
  const from = tabOf(move.from.route);
  const to = tabOf(move.to.route);
  if (from === null || to === null || from === to) return null;
  if (move.move.name === 'reduced-fade') return { from, to, way: move.state.share, fade: true, lit: move.state.share < LIT_WORD_TURNS_AT ? from : to };
  const beats = Math.min(LIT_PILL_BEATS, move.move.lengthBeats);
  const gone = beats > 0 ? Math.min(move.state.beat / beats, 1) : 1;
  return { from, to, way: settle(gone), fade: false, lit: gone < LIT_WORD_TURNS_AT ? from : to };
}

/** What every id of the screen under Search starts with, as the shared controls' do (`interfacePanels`). */
export const UNDER_ID = 'under:';

// STAND-IN (`icons-on-panels` in parts/PARTS.json). The canvas draws the small icons in its pass `glass` and the
// interface's panels after them in `over`, so an icon that stands on a panel would lie under its glass and show as a
// soft smear through it. The interface names the panel each icon stands on (`WorldIcon.panel`), and the world has a
// pass after the panels (`over-glass`); until the small icons are drawn in that pass by that word (MEASURED on main
// `6f684392`: `src/world/small/index.ts` draws its icon boxes in `passes: ['glass']` and nothing under `src/world/`
// reads `panel`), the interface hands the canvas no icon of the screen in view whose centre stands on a glass panel
// of that screen: today Search's row icons on Desktop and iPad, which stand on its list. The flag is struck, and
// this filter with it, when the icons are drawn there.
// ENDED FOR SEARCH'S ROWS ALONE (the lead, Dec 6, 2026, 10:35 PM MT): the canvas draws those over their glass now
// (`icon('d', 'I07', 'row')` reads `over` true in tests/small-glyphs.test.ts), so the icons that stand on the panels
// named in `ICONS_DRAWN_OVER` are handed. Every other glass panel of a screen keeps the flag until its glyph is drawn.
export const STAND_IN_ICONS_ON_PANELS = true;
/** The glass panels of a screen whose icons the canvas draws over the glass: the flag above no longer holds theirs back. */
export const ICONS_DRAWN_OVER: readonly string[] = ['search-list', 'search-row-lit', 'search-ground'];

type Box = { x: number; y: number; width: number; height: number };
/** Whether the centre of `rect` stands inside `on`. */
const centreIn = (rect: Box, on: Box): boolean => rect.x + rect.width / 2 > on.x && rect.x + rect.width / 2 < on.x + on.width && rect.y + rect.height / 2 > on.y && rect.y + rect.height / 2 < on.y + on.height;

/**
 * The icon with the panel it stands on named (`WorldIcon.panel`, the stage's word: the `WorldPanel.id`): the glass
 * panel its centre stands in, the last of those handed (the one drawn over the others: the lit row on Search's list,
 * the lit inner pill on the tab pill). On no panel the icon is handed as it is, with no `panel`.
 */
export function onPanel<T extends { rect: Box }>(icon: T, panels: readonly InterfacePanel[]): T & { panel?: string } {
  for (let i = panels.length - 1; i >= 0; i -= 1) {
    const panel = panels[i]!;
    if (panel.kind === 'glass' && centreIn(icon.rect, panel.rect)) return { ...icon, panel: panel.id };
  }
  return icon;
}

/** The panel under which the screen underneath is cut away: Search's list. */
export const UNDER_CUT_BY = 'search-list';

/** A screen's own icons from the props it is drawn with: the screens' pure function (`screenIcons`). */
export type IconsOf = (props: ScreenProps) => readonly WorldIcon[];

/** A screen's own glass panels from the props it is drawn with: the screens' pure function (`screenPanels`): Search's list and its lit row. */
export type PanelsOf = (props: ScreenProps) => readonly InterfacePanel[];

/** The page's part a canvas panel is pressed by, where its name is not the panel's id: the iPhone search button stands in the field's part. */
const PRESSED_BY: Readonly<Record<string, string>> = { 'search-button': 'search-field' };

/**
 * Whether a touch read off the runtime is a press held (MOTION 9.6): the thing stands sunk by the press's whole
 * share under whatever its hover has raised it to. A release (the spring back to rest) and a hover alone are not.
 */
export function pressHeld(id: string, touch: ObjectTouch | null): boolean {
  if (touch === null) return false;
  const hover = (touch.rimBrightness - 1) / HOVER_RIM;
  const raised = touchScaleOf(id) === 'medium' ? HOVER_RISE * hover : 0;
  return Math.abs(touch.rise - (raised - PRESSED_SINK)) < 1e-9;
}

/**
 * How far a touch read off the runtime has come (MOTION 9.6; the motion's `touchState`): `hover` is the rim's
 * brightening as a share of its whole (0 to 1 over half a beat), `press` the sink as a share of its whole (1 while
 * held). After the release both go back to 0 together with `spring` over 1 beat, a hair past it on the way. Null:
 * at rest.
 */
export function touchShares(id: string, touch: ObjectTouch | null): PanelTouch | null {
  if (touch === null) return null;
  const hover = (touch.rimBrightness - 1) / HOVER_RIM;
  const raised = touchScaleOf(id) === 'medium' ? HOVER_RISE * hover : 0;
  const press = (raised - touch.rise) / PRESSED_SINK;
  const near = (value: number): number => (Math.abs(value) < 1e-9 ? 0 : Math.abs(value - 1) < 1e-9 ? 1 : value);
  const shares = { hover: near(hover), press: near(press) };
  return shares.hover === 0 && shares.press === 0 ? null : shares;
}

/** The glass panels that are controls themselves: under the pointer their glass brightens (D24: a glass control "brightens only"). */
const GLASS_CONTROLS: ReadonlySet<string> = new Set(['back-pill', 'search-field', 'search-button', 'place:add']);
/** And a screen's own round button that is a glass panel by its part's name: Places' remove buttons (`removePanels`, src/ui/screens/places.tsx). `place:add` is Now's "Add" pill, named to the pointer by `data-glass-of`. */
const glassControl = (id: string): boolean => GLASS_CONTROLS.has(id) || id.startsWith('own:remove:');

/**
 * The touched look on the canvas's glass (D24; SCREENS.md 4: "from the app's own state"): a glass panel at rest
 * whose part of the page is under the pointer or held pressed (`runtime.drawn.touch.hover(<part>)` and
 * `.press(<part>, x, y)`, the pointer's own calls and a judged row's) is handed the shares of its hover and its
 * press, and the canvas draws the look between its states by them: the hover comes in half a beat (on a panel that
 * is a control itself: the Back pill, the search field, the round search button), the press stands within the frame,
 * the release goes back in 1 beat. Its state is `pressed` for as long as it is held and
 * `rest` otherwise (a hover on its way is no state of its own). The lit inner pill keeps `chosen`.
 */
export function pressedPanels(panels: InterfacePanel[], touch: TouchRead | null): InterfacePanel[] {
  if (touch === null) return panels;
  return panels.map((panel) => {
    if (panel.kind !== 'glass' || panel.state !== 'rest') return panel;
    const part = PRESSED_BY[panel.id] ?? panel.id;
    const read = touch.read(part);
    const shares = touchShares(part, read);
    if (shares === null) return panel;
    // A panel that only holds controls (the tab pill) is pressed with them and has no hover of its own.
    const worn = glassControl(panel.id) ? shares : { hover: 0, press: shares.press };
    if (worn.hover === 0 && worn.press === 0) return panel;
    // The ring of light of the press (MOTION 9.6), while it is on its way: from the point pressed, over this panel's glass.
    const ring = read !== null && read.ringOfLight !== null && read.atPx !== null ? { share: read.ringOfLight, atPx: read.atPx } : null;
    return { ...panel, state: pressHeld(part, read) ? 'pressed' : panel.state, touch: ring ? { ...worn, ring } : worn };
  });
}

/** The glass panel that is itself a control of the page (`Press` with `glass`), by the control's name. */
const GLASS_OF_CONTROL: Readonly<Record<string, string>> = { back: 'back-pill', 'search-button': 'search-button' };

/**
 * A capture frame's `look=<control>,<hover|pressed>` on the canvas's glass: where the control named is itself a glass
 * panel (the Back pill, the round search button) and the panel is at rest, the panel takes that state, as the page's
 * own fill brightens with the control where the page draws it; a tab word pressed gives the tab pill `pressed` (the
 * judged row "the pressed tab pill"). Any other control's look is its type's alone.
 */
export function lookPanels(panels: InterfacePanel[], look: Address['look']): InterfacePanel[] {
  if (look === null) return panels;
  // A tab word pressed is the pill pressed, as the pointer's hand presses the pill by the word under it; hovered it is type alone.
  const id = GLASS_OF_CONTROL[look.control] ?? (look.state === 'pressed' && look.control.startsWith('tab:') ? 'tab-pill' : undefined);
  if (id === undefined) return panels;
  return panels.map((panel) => (panel.id === id && panel.kind === 'glass' && panel.state === 'rest' ? { ...panel, state: look.state } : panel));
}

/**
 * The interface for the canvas: the shared controls' panels and icons, then the panels of the screen in view (over
 * the shared ones, so Search's list lies on the dimmed screen), then the under screen's icons (Desktop and iPad,
 * where a screen lies behind Search), then those of the screen in view. `under` is the address of the screen
 * behind Search, or null. `iconsOf` null: the shared controls alone. `panelsOf` null: no screen has glass of its own.
 * `other`: the props of the other side of a move whose numbers cross (cross.ts), or null; its icons are handed too,
 * their ids starting `other:`.
 */
export function faceOf(props: ScreenProps, under: Readonly<Address> | null, wordWidth: WordWidth | null, iconsOf: IconsOf | null, panelsOf: PanelsOf | null = null, other: ScreenProps | null = null): InterfacePanels {
  const { frame, address } = props;
  const out = interfacePanels(address, frame, under ? addressDrawn(under, props.values).route : null, wordWidth, litMove(props.move ?? null));
  // The Back pill's panel arrives and leaves with the pill on the page.
  const back = controlShares(props.move ?? null, address, frame).backPill;
  if (back < 1) out.panels = out.panels.map((panel) => (panel.id === 'back-pill' ? { ...panel, phase: panel.phase * back } : panel));
  if (panelsOf && address.ui && frame.layout !== 'glance') out.panels = [...out.panels, ...panelsOf(props)];
  out.panels = pressedPanels(out.panels, props.touch ?? null);
  out.panels = lookPanels(out.panels, address.look ?? null);
  if (!iconsOf || !address.ui || frame.layout === 'glance') return out;
  const wide = frame.layout === 'desktop' || frame.layout === 'ipad';
  // The screen underneath is cut away under Search's list (the page's `underCut`): an icon of it whose centre stands
  // under the list is not handed either, or the list's glass would show it as a soft smear.
  const list = out.panels.find((panel) => panel.id === UNDER_CUT_BY)?.rect ?? null;
  const cut = (rect: Box): boolean => list !== null && centreIn(rect, list);
  // Every icon names the panel it stands on, among the panels handed in this frame.
  const named = <T extends { rect: Box }>(icon: T): T & { panel?: string } => onPanel(icon, out.panels);
  const below = address.route === 'search' && wide && under !== null ? iconsOf(underPropsOf(props, under)).filter((icon) => !cut(icon.rect)).map((icon) => named({ ...icon, id: `${UNDER_ID}${icon.id}` })) : [];
  // STAND-IN (`icons-on-panels`): an icon of the screen in view whose centre stands on a glass panel of that screen is
  // not handed while the canvas draws the small icons under the panels. Search's list and its lit row are out of it.
  const glass = STAND_IN_ICONS_ON_PANELS && panelsOf ? panelsOf(props).filter((panel) => panel.kind === 'glass' && !ICONS_DRAWN_OVER.includes(panel.id)).map((panel) => panel.rect) : [];
  const own = iconsOf(props).filter((icon) => !glass.some((rect) => centreIn(icon.rect, rect))).map(named);
  // The numbers' cross of a move (cross.ts): the other side's icons stand with this side's, each by its own share
  // (`phase`, the screens' `partShown` for that side), so an icon goes as its number goes and none changes at a cut.
  const crossed = other ? iconsOf(other).filter((icon) => !glass.some((rect) => centreIn(icon.rect, rect))).map((icon) => named({ ...icon, id: `${OTHER_ID}${icon.id}` })) : [];
  return { ...out, icons: [...out.icons.map(named), ...below, ...crossed, ...own] };
}
