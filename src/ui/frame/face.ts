// What a screen is drawn from, and the interface's whole answer for the canvas for one frame
// (kit/03-METHOD.md, 15; D126, D135): the shared controls' panels and icons (`interfacePanels`) with the
// icons of the screen in view beside them, and those of the screen under Search with ids that start `under:`.
// Pure: no DOM, no clock, no timer. The frame on the page (`Frame.tsx`) and the frame staged for the canvas
// build the screen's props through the one function here, so the two cannot differ.

import type { Address } from '../../app/address';
import { BACK_TREE } from '../../app/store';
import type { WorldIcon, WorldPanel } from '../../core/frame';
import type { MoveNow } from '../../motion';
import { controlPlaces } from '../controls/places';
import type { FrameLayout, LayoutName } from '../layout/layout';
import type { HoursHand, Navigation, OpeningView, PanelScroll, ScreenProps, TimeBar, TouchRead, Values } from '../screens/contract';
import { partShown } from '../screens/shared/move';
import { interfacePanels, type InterfacePanels, type WordWidth } from './panels';
import { stateView } from './states';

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
  return {
    frame: shown.frame,
    address: shown.address,
    nav: shown.nav,
    values: shown.values,
    state: stateView(shown.address, shown.values),
    time: { motionBars: shown.motionBars, worldMinutes: shown.worldMinutes },
    reducedMotion: shown.reducedMotion,
    move: shown.moving,
    opening: shown.opening,
    hours: shown.hours,
    timeBar: shown.timeBar,
    touch: shown.touch,
    scroll: OVER_ROUTES.includes(shown.address.route) ? null : shown.scroll,
  };
}

/** The props of the screen that lies under Search: the same frame and values on its own address, and no scroll. */
export function underPropsOf(props: ScreenProps, under: Readonly<Address>): ScreenProps {
  return { ...props, address: under, state: stateView(under, props.values), scroll: null };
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
 * What the runtime asks the interface with for a frame it stages (`RuntimeOptions.face(address, size, at)`, D126,
 * D135, D153; the shape agreed with the runtime's keeper, Dec 5, 2026, 8:30 AM MT, whose `src/capture/drawn.ts`
 * holds the types). `address` is the one the interface stands on in that frame (D120: through a move's first half
 * the one it leaves, from the half on the one it arrives at). These are the same shapes with the three fields the
 * frame asked for left optional, so the page stands before and after the runtime gives them.
 */
export interface FaceSize {
  /** CSS px of the frame staged. */
  width: number;
  height: number;
  /** The layout the frame is drawn in: held through the give of a move between two sizes (R04). */
  layout?: LayoutName;
}
export interface FaceInstant {
  motionBars: number;
  worldMs: number;
  move: MoveNow | null;
  /** What `info().opening` answers for the frame; null where there is no opening. */
  opening?: unknown;
  /** The minutes of the place's local day the frame shows (`info().worldTimeMinutes`). */
  worldMinutes?: number;
}

/** What the interface answers: `WorldFrame.panels` and `WorldFrame.icons`, in CSS px of the frame. */
export interface Face {
  panels: readonly WorldPanel[];
  icons: readonly WorldIcon[];
}

/** What every id of the screen under Search starts with, as the shared controls' do (`interfacePanels`). */
export const UNDER_ID = 'under:';

/** A screen's own icons from the props it is drawn with: the screens' pure function (`screenIcons`). */
export type IconsOf = (props: ScreenProps) => readonly WorldIcon[];

/**
 * The interface for the canvas: the shared controls' panels and icons, then the under screen's icons (Desktop and
 * iPad, where a screen lies behind Search), then those of the screen in view. `under` is the address of the screen
 * behind Search, or null. `iconsOf` null: the shared controls alone.
 */
export function faceOf(props: ScreenProps, under: Readonly<Address> | null, wordWidth: WordWidth | null, iconsOf: IconsOf | null): InterfacePanels {
  const { frame, address } = props;
  const out = interfacePanels(address, frame, under ? under.route : null, wordWidth);
  // The Back pill's panel arrives and leaves with the pill on the page.
  const back = controlShares(props.move ?? null, address, frame).backPill;
  if (back < 1) out.panels = out.panels.map((panel) => (panel.id === 'back-pill' ? { ...panel, phase: panel.phase * back } : panel));
  if (!iconsOf || !address.ui || frame.layout === 'glance') return out;
  const wide = frame.layout === 'desktop' || frame.layout === 'ipad';
  const below = address.route === 'search' && wide && under !== null ? iconsOf(underPropsOf(props, under)).map((icon) => ({ ...icon, id: `${UNDER_ID}${icon.id}` })) : [];
  return { ...out, icons: [...out.icons, ...below, ...iconsOf(props)] };
}
