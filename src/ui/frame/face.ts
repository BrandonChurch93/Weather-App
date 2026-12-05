// What a screen is drawn from, and the interface's whole answer for the canvas for one frame
// (kit/03-METHOD.md, 15; D126, D135): the shared controls' panels and icons (`interfacePanels`) with the
// icons of the screen in view beside them, and those of the screen under Search with ids that start `under:`.
// Pure: no DOM, no clock, no timer. The frame on the page (`Frame.tsx`) and the frame staged for the canvas
// build the screen's props through the one function here, so the two cannot differ.

import type { Address } from '../../app/address';
import { BACK_TREE } from '../../app/store';
import type { WorldIcon } from '../../core/frame';
import { settle, type MoveNow } from '../../motion';
import { controlPlaces } from '../controls/places';
import type { FrameLayout } from '../layout/layout';
import type { HoursHand, Navigation, OpeningView, PanelScroll, ScreenProps, TimeBar, TouchRead, Values } from '../screens/contract';
import { partShown } from '../screens/shared/move';
import { interfacePanels, tabOf, type InterfacePanel, type InterfacePanels, type LitMove, type WordWidth } from './panels';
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
 */
export function controlShares(move: MoveNow | null, drawn: Pick<Address, 'route' | 'place'>, frame: FrameLayout): ControlShares {
  if (!move || move.state.done || !move.state.running || move.from.route === move.to.route) return { backPill: 1, bottomRow: 1 };
  const other = drawn.route === move.from.route ? move.to.route : move.from.route;
  const otherBack = BACK_TREE[other] ?? null;
  const there = controlPlaces(frame, other, otherBack !== null);
  const shown = partShown(move, drawn);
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

/** A screen's own icons from the props it is drawn with: the screens' pure function (`screenIcons`). */
export type IconsOf = (props: ScreenProps) => readonly WorldIcon[];

/** A screen's own glass panels from the props it is drawn with: the screens' pure function (`screenPanels`): Search's list and its lit row. */
export type PanelsOf = (props: ScreenProps) => readonly InterfacePanel[];

/**
 * The interface for the canvas: the shared controls' panels and icons, then the panels of the screen in view (over
 * the shared ones, so Search's list lies on the dimmed screen), then the under screen's icons (Desktop and iPad,
 * where a screen lies behind Search), then those of the screen in view. `under` is the address of the screen
 * behind Search, or null. `iconsOf` null: the shared controls alone. `panelsOf` null: no screen has glass of its own.
 */
export function faceOf(props: ScreenProps, under: Readonly<Address> | null, wordWidth: WordWidth | null, iconsOf: IconsOf | null, panelsOf: PanelsOf | null = null): InterfacePanels {
  const { frame, address } = props;
  const out = interfacePanels(address, frame, under ? addressDrawn(under, props.values).route : null, wordWidth, litMove(props.move ?? null));
  // The Back pill's panel arrives and leaves with the pill on the page.
  const back = controlShares(props.move ?? null, address, frame).backPill;
  if (back < 1) out.panels = out.panels.map((panel) => (panel.id === 'back-pill' ? { ...panel, phase: panel.phase * back } : panel));
  if (panelsOf && address.ui && frame.layout !== 'glance') out.panels = [...out.panels, ...panelsOf(props)];
  if (!iconsOf || !address.ui || frame.layout === 'glance') return out;
  const wide = frame.layout === 'desktop' || frame.layout === 'ipad';
  const below = address.route === 'search' && wide && under !== null ? iconsOf(underPropsOf(props, under)).map((icon) => ({ ...icon, id: `${UNDER_ID}${icon.id}` })) : [];
  return { ...out, icons: [...out.icons, ...below, ...iconsOf(props)] };
}
