// What a screen is drawn from, and the interface's whole answer for the canvas for one frame
// (kit/03-METHOD.md, 15; D126, D135): the shared controls' panels and icons (`interfacePanels`) with the
// icons of the screen in view beside them, and those of the screen under Search with ids that start `under:`.
// Pure: no DOM, no clock, no timer. The frame on the page (`Frame.tsx`) and the frame staged for the canvas
// build the screen's props through the one function here, so the two cannot differ.

import { OTHER_ID } from './cross';
import { controlsShare } from './opening';
import type { Address } from '../../app/address';
import { BACK_TREE } from '../../app/store';
import type { WorldIcon } from '../../core/frame';
import { settle, touchScaleOf, type MoveNow, type ObjectTouch } from '../../motion';
import { HOVER_RIM, HOVER_RISE, PRESSED_SINK } from '../../motion/settings';
import { controlPlaces } from '../controls/places';
import type { FrameLayout } from '../layout/layout';
import type { HoursHand, Navigation, OpeningView, PanelScroll, ScreenProps, TimeBar, TouchRead, Values } from '../screens/contract';
import { partShown } from '../screens/shared/move';
import { interfacePanels, listLetGo, listRoom, tabOf, type InterfacePanel, type InterfacePanels, type LitMove, type PanelTouch, type WordWidth } from './panels';
import { LIT_PILL_BEATS, LIT_WORD_TURNS_AT } from './settings';
import { sheetMove } from './sheet';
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
  /** The row of Search the keys have lit (./openFocus.ts, `LitRow`); null or left out: the layout's own. */
  litRow?: number | null;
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
    ...(address.route === 'search' && typeof shown.litRow === 'number' ? { litRow: shown.litRow } : null),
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
 * The tab pill in a reduced fade (fade.ts) between a screen that has it and one that has not (a phone's Storm and its
 * Warning sheet, which covers the frame's foot). The page stands on one side and turns at the fade's half (D120), so
 * before this the pill's words stood whole to the half and were gone in the next frame, and came back the same way
 * (MEASURED Dec 11, 2026, LIVE WINDOW, iPhone 393, reduced motion: the pill at 1 with the sheet at 0.45, absent with
 * the sheet at 0.51). Now it goes with the side that has it: `own` is how much of the pill of the side drawn is
 * there; `other`, where only the other side has one, how much of that one is drawn with the other side, else null.
 * No fade, or a pill on both sides or on neither: whole, once.
 */
export function fadePill(fade: { own: number; otherShare: number } | null, here: boolean, there: boolean): { own: number; other: number | null } {
  if (fade === null || here === there) return { own: 1, other: null };
  return here ? { own: fade.own, other: null } : { own: 1, other: fade.otherShare };
}

/**
 * Search where it is a screen of its own (off Desktop and iPad it covers the whole canvas; SCREENS, screen 15): how much
 * of the side drawn stands in a move to or from it. The page draws one side at a time and turns at the move's half (D120),
 * and the screens' own rule fades the list's type alone (`partShown`: "a list or a sheet over a screen"), which is right
 * where the screen underneath stays (Desktop, iPad). On a phone nothing stays, so before this the whole type of the screen
 * left, its controls and the ground stood whole to the half and were gone in the next frame (MEASURED Dec 11, 2026,
 * CAPTURE, iPhone 393, Now to Search at quarter beats: 6, 7, 6, then 32% of the frame changed in one step). A first form:
 * the side left goes over the first half of the move, the side arrived at comes over the second. 1 on Desktop and iPad, in
 * every other move, at rest, and in the reduced fade, which lays its own share on each side.
 */
export function coverShare(move: MoveNow | null | undefined, drawn: Pick<Address, 'route'>, frame: Pick<FrameLayout, 'layout'>): number {
  if (frame.layout === 'desktop' || frame.layout === 'ipad' || frame.layout === 'glance') return 1;
  return searchSide(move, drawn);
}

/**
 * Search's dim over the screen underneath (Desktop and iPad; MOTION 7.6: opening and closing take 2 beats, "the dim
 * lifts"): how much of it stands. The dim is Search's side's alone, and the page turns to that side at the move's half,
 * so before this the whole dim stood in one frame (MEASURED Dec 11, 2026, CAPTURE, Desktop 1408, Now to Search at
 * quarter beats: 1, 1, 1, then 8% of the frame changed in one step, the same closing). It comes over the second half
 * opening and goes over the first half closing. 1 at rest, on the other side, and in the reduced fade.
 */
export function dimShare(move: MoveNow | null | undefined, drawn: Pick<Address, 'route'>): number {
  return drawn.route === 'search' ? searchSide(move, drawn) : 1;
}

/**
 * Search's ground where Search covers the canvas (the screens' panel `search-ground`, the scene soft and dimmed): how
 * much of it stands in a move to or from Search. It rises over the WHOLE move opening and goes over the whole move
 * closing, under whichever side is drawn, so the words of the side left go into a scene already going soft and the
 * field arrives over one half soft. Before this it came with Search's side alone (`coverShare`), and at the move's
 * half the scene stood bare and sharp, no word on it (MEASURED Dec 11, 2026, CAPTURE, iPhone 393, stills at eighth
 * beats). null outside such a move, on Desktop, iPad and Glance, and in the reduced fade: the ground is then the
 * drawn screen's own, whole.
 */
export function groundShare(move: MoveNow | null | undefined, frame: Pick<FrameLayout, 'layout'>): number | null {
  if (frame.layout === 'desktop' || frame.layout === 'ipad' || frame.layout === 'glance') return null;
  if (!move || move.state.done || !move.state.running || move.move.name === 'reduced-fade') return null;
  if ((move.from.route === 'search') === (move.to.route === 'search')) return null;
  const share = Math.min(1, Math.max(0, move.state.share));
  return move.to.route === 'search' ? share : 1 - share;
}

/** In a move to or from Search: the side drawn by its half of the move, the side left 1 to 0 over the first, the side arrived at 0 to 1 over the second. Else 1. */
function searchSide(move: MoveNow | null | undefined, drawn: Pick<Address, 'route'>): number {
  if (!move || move.state.done || !move.state.running || move.move.name === 'reduced-fade') return 1;
  if ((move.from.route === 'search') === (move.to.route === 'search')) return 1;
  const share = Math.min(1, Math.max(0, move.state.share));
  return drawn.route === move.from.route ? Math.max(0, 1 - 2 * share) : Math.max(0, 2 * share - 1);
}

/**
 * In the Warning sheet's move (sheet.ts, `sheetMove`), while the frame stands on Storm's side: how much of each shared
 * control that the Warning's side does not have is there (the tab pill at the foot of a phone, which the sheet
 * covers). It goes with Storm's own parts over the first beat and comes back over the second when the sheet leaves
 * (SCREENS R05). 1 for a control both sides have, on the Warning's side, and outside such a move.
 */
export function sheetLeaves(move: MoveNow | null | undefined, drawn: Pick<Address, 'route'>, frame: FrameLayout): { tabPill: number; bottomRow: number } {
  const sheet = drawn.route === 'storm' ? sheetMove(move) : null;
  if (sheet === null) return { tabPill: 1, bottomRow: 1 };
  const here = controlPlaces(frame, 'storm', (BACK_TREE.storm ?? null) !== null);
  const there = controlPlaces(frame, 'warning', (BACK_TREE.warning ?? null) !== null);
  return { tabPill: here.tabPill && !there.tabPill ? sheet.goes : 1, bottomRow: here.bottomRow && !there.bottomRow ? sheet.goes : 1 };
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

// ICONS ON PANELS (`icons-on-panels` in parts/PARTS.json; built Dec 11, 2026). The canvas draws the interface's panels
// in its pass `over`, after the glass of the scene. An icon that stands on a panel is drawn in the pass after the
// panels by the word the interface gives it (`WorldIcon.panel`, named below by `onPanel`; src/world/small/index.ts
// reads it as `over`). So every icon of the screen in view is handed, on a panel or not. Until this day the
// interface held back an icon whose centre stood on a glass panel of its own screen, Search's list, its lit row and
// its ground apart; no screen handed an icon on any other panel, so no frame changed when the filter went.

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
/** The screens' panel that is a whole screen's ground (`SEARCH_GROUND`, src/ui/screens/icons.ts): drawn before the controls' glass. */
export const GROUND_PANEL = 'search-ground';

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
  // In the opening the shared controls' glass and the icons on it arrive with the controls' words on the page, the
  // tab pill last (`controlsShare`; MOTION 9.3: "beats 5 to 8 the interface arrives"). Before this line they were
  // handed whole from the first frame, so from the middle of beat 2 the blue opened onto a tab pill and a search
  // field of bare glass, three beats before their words (MEASURED Dec 11, 2026, CAPTURE, Desktop 1408).
  // To and from a Search that covers the canvas they go and come with their side of the move (`coverShare`).
  const cover = coverShare(props.move ?? null, address, frame);
  // Search's dim on Desktop and iPad comes and goes with Search's half of the move (`dimShare`).
  const dim = dimShare(props.move ?? null, address);
  if (dim < 1) out.panels = out.panels.map((panel) => (panel.id === 'search-dim' ? { ...panel, phase: panel.phase * dim } : panel));
  const arrived = controlsShare(props.opening) * cover;
  if (arrived < 1) {
    out.panels = out.panels.map((panel) => ({ ...panel, phase: panel.phase * arrived }));
    out.icons = out.icons.map((icon) => ({ ...icon, phase: icon.phase * arrived }));
  }
  // The Warning sheet's move (sheet.ts): a control only Storm's side has goes with that side's own parts, its glass with its word.
  const leaves = sheetLeaves(props.move ?? null, address, frame);
  if (leaves.tabPill < 1) out.panels = out.panels.map((panel) => (panel.id === 'tab-pill' || panel.id.startsWith('tab-pill:') ? { ...panel, phase: panel.phase * leaves.tabPill } : panel));
  // The Back pill's panel arrives and leaves with the pill on the page.
  const back = controlShares(props.move ?? null, address, frame).backPill;
  if (back < 1) out.panels = out.panels.map((panel) => (panel.id === 'back-pill' ? { ...panel, phase: panel.phase * back } : panel));
  let lentGround = false;
  if (panelsOf && address.ui && frame.layout !== 'glance') {
    // A screen's ground (iPhone Search's soft, dimmed scene) lies under every control: it is handed first.
    // In a move to or from such a Search the ground rises and goes over the whole move (`groundShare`): on Search's
    // side by that share, not by the side's own half; on the other side it is lent from Search's, handed first too.
    const rise = groundShare(props.move ?? null, frame), move = props.move ?? null;
    const own = panelsOf(props).map((panel) => (panel.id === GROUND_PANEL ? (rise === null ? panel : { ...panel, phase: panel.phase * rise }) : cover < 1 ? { ...panel, phase: panel.phase * cover } : panel));
    const lent = rise !== null && move && address.route !== 'search' ? panelsOf({ ...props, address: move.to.route === 'search' ? move.to : move.from }).filter((panel) => panel.id === GROUND_PANEL).map((panel) => ({ ...panel, phase: panel.phase * rise })) : [];
    lentGround = lent.length > 0;
    out.panels = [...lent, ...own.filter((panel) => panel.id === GROUND_PANEL), ...out.panels, ...own.filter((panel) => panel.id !== GROUND_PANEL)];
  }
  out.panels = pressedPanels(out.panels, props.touch ?? null);
  out.panels = lookPanels(out.panels, address.look ?? null);
  if (!iconsOf || !address.ui || frame.layout === 'glance') return out;
  const wide = frame.layout === 'desktop' || frame.layout === 'ipad';
  // The screen underneath is cut away under Search's list (the page's `underCut`): an icon of it whose centre stands
  // under the list is not handed either, or the list's glass would show it as a soft smear.
  // Under a short list the room the full list would take is let go too, thinning only at its foot (`listLetGo`): an
  // icon there is handed at the share the page's words keep at its centre's height, none in the room's whole part.
  const listPanel = out.panels.find((panel) => panel.id === UNDER_CUT_BY) ?? null;
  const list = listRoom(listPanel, frame.s)?.rect ?? null;
  const kept = (rect: Box): number => (list !== null && centreIn(rect, list) ? 1 - listLetGo(listPanel, frame.s, rect.y + rect.height / 2) : 1);
  // Every icon names the panel it stands on, among the panels handed in this frame.
  // A ground lent from Search is under this screen's icons, not their glass: they are drawn as at rest and go soft with the scene.
  const stood = lentGround ? out.panels.filter((panel) => panel.id !== GROUND_PANEL) : out.panels;
  const named = <T extends { rect: Box }>(icon: T): T & { panel?: string } => onPanel(icon, stood);
  const below = address.route === 'search' && wide && under !== null ? iconsOf(underPropsOf(props, under)).map((icon) => ({ icon, share: kept(icon.rect) })).filter(({ share }) => share > 0).map(({ icon, share }) => named({ ...icon, id: `${UNDER_ID}${icon.id}`, ...(share < 1 ? { phase: icon.phase * share } : {}) })) : [];
  // Every icon of the screen in view is handed: one that stands on a glass panel is drawn over it (`icons-on-panels`).
  const own = (cover < 1 ? iconsOf(props).map((icon) => ({ ...icon, phase: icon.phase * cover })) : iconsOf(props)).map(named);
  // The numbers' cross of a move (cross.ts): the other side's icons stand with this side's, each by its own share
  // (`phase`, the screens' `partShown` for that side), so an icon goes as its number goes and none changes at a cut.
  const crossed = other ? iconsOf(other).map((icon) => named({ ...icon, id: `${OTHER_ID}${icon.id}` })) : [];
  return { ...out, icons: [...out.icons.map(named), ...below, ...crossed, ...own] };
}
