// What a screen is drawn from, and the interface's whole answer for the canvas for one frame
// (kit/03-METHOD.md, 15; D126, D135): the shared controls' panels and icons (`interfacePanels`) with the
// icons of the screen in view beside them, and those of the screen under Search with ids that start `under:`.
// Pure: no DOM, no clock, no timer. The frame on the page (`Frame.tsx`) and the frame staged for the canvas
// build the screen's props through the one function here, so the two cannot differ.

import type { Address } from '../../app/address';
import type { WorldIcon } from '../../core/frame';
import type { MoveNow } from '../../motion';
import type { FrameLayout } from '../layout/layout';
import type { HoursHand, Navigation, OpeningView, PanelScroll, ScreenProps, TimeBar, TouchRead, Values } from '../screens/contract';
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
  if (!iconsOf || !address.ui || frame.layout === 'glance') return out;
  const wide = frame.layout === 'desktop' || frame.layout === 'ipad';
  const below = address.route === 'search' && wide && under !== null ? iconsOf(underPropsOf(props, under)).map((icon) => ({ ...icon, id: `${UNDER_ID}${icon.id}` })) : [];
  return { ...out, icons: [...out.icons, ...below, ...iconsOf(props)] };
}
