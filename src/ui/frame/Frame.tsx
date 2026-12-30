// The frame: the interface laid over the world's canvas. It picks the layout
// from its own width and height (R03, R04), draws the shared controls in
// their places and the parts of the screen the address names, and answers
// the Escape and "/" keys.

import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type FocusEvent as ReactFocusEvent, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent } from 'react';
import { LAYERS, type Address, type Route } from '../../app/address';
import { BACK_TREE, READING_PAGES, tabOfRoute, type Store, type Tab } from '../../app/store';
import { BackPill, BottomRow, CancelWord, SearchButton, SearchField, TabPill } from '../controls/Controls';
import { CONTROL, controlPlaces, rowFit, type Box, type RowFit } from '../controls/places';
import { createLookBook, FocusShown, LookShown, LooksWorn, LookTime, nearestControl } from '../controls/Press';
import { FLAT } from '../controls/standIn';
import { controlName, copy } from '../copy';
import { frameLayout, type FrameLayout, type Insets, type LayoutName } from '../layout/layout';
import type { MoveNow } from '../../motion';
import type { HoursHand, OpeningView, PanelScroll, ScreenDefinition, ScreenPart, ScreenProps, TimeBar, TouchRead, Values } from '../screens/contract';
import { screenPanels } from '../screens/icons';
import { SCREENS } from '../screens/registry';
import { standInScreen } from '../screens/standIn';
import { layoutClass } from '../type';
import { NoPicture } from './noPicture';
import { nearOf } from '../screens/shared/move';
import { deviceBars } from './chrome';
import { SearchDim } from './dim';
import { OVER_ROUTES, controlShares, coverShare, dimShare, fadePill, litMove, screenPropsOf, sheetLeaves, underPropsOf } from './face';
import { glassByCanvasAt, listClear, listRoom, litNow, PHONE_SEARCH_PILL, searchCoversCanvas, underCut } from './panels';
import { PartView } from './PartView';
import { partBlockRect } from './shade';
import { SHEET_PART, holdSheet, sheetHeldIn, sheetMove, sheetShift } from './sheet';
import { reflowOf, slideOf, slidStyle, type RingRun, type Slid, type Slide, type SlideNow } from './slide';
import { touchShared } from './touched';
import { arrivedShare, controlsShare, unseenInOpening } from './opening';
import { createLitRow, openFocus, opensAtSearch, rowAfterKey, rowForEnter, type LitRow } from './openFocus';
import { fadeSides } from './fade';
import { Review, type ReviewProps } from './Review';
import { partsOnLand } from './land';
import { lateShares, NEVER_LATE, partCross, partsChanged, valuesStood, type LateRead } from './late';
import { addressDrawn, routeDrawn } from './states';
import { GLASS_HOVER_WHITE, GLASS_PRESSED_WHITE, PRESSED_WHITE, SEARCH_DIM_BRIGHTNESS } from './settings';
import { fontWordWidth } from './wordWidth';
import { textSizeNow } from '../screens/shared/textSize';
import styles from './Frame.module.css';
import { VisitorPill, type VisitorNavigation } from './VisitorNavigation';
export type { VisitorTab, VisitorNavigation } from './VisitorNavigation';

export interface FrameProps {
  /** The visitor's requested destination, independent of the scene currently drawn. */
  visitorNavigation?: VisitorNavigation;
  /** The frame's own width and height, CSS px. */
  W: number;
  H: number;
  insets: Insets;
  store: Store;
  values: Values;
  /** World time in minutes of the place's day, and motion time in bars. */
  worldMinutes: number;
  motionBars: number;
  reducedMotion: boolean;
  /**
   * True where the canvas draws the panels' glass and the dim behind Search (`glassByCanvas`, panels.ts): the
   * page lays no fill of its own under a shared control, and dims the interface under Search and not the picture.
   * Left out: the page's own fill.
   */
  canvasGlass?: boolean;
  /**
   * What the page says where the picture would stand when no picture can be drawn (no WebGL2): one line in the
   * page's own type at the middle of the frame, on nothing. Left out or null: nothing is said.
   */
  noPicture?: string | null;
  /**
   * The layout the frame came from, for R04's give. Left out (a visitor's window): the layout the frame last had.
   * Given (capture): null for an address alone, so a frame is a function of its address; inside a move between
   * two sizes, the layout the move left (D58).
   */
  layoutFrom?: LayoutName | null;
  /** LAB (capture's road): the layout the frame is laid in whatever its size picks: the one a move between two layouts arrives at. */
  layoutAs?: LayoutName;
  /** The move the frame drawn is in, from the runtime; null or left out when none runs. */
  moving?: MoveNow | null;
  /** Under reduced motion, a visitor's change of size (MOTION 12.12, a 1-beat fade): how much of the interface arrived at is there, 0 to 1; null or left out at every other time. */
  sizeFade?: number | null;
  /**
   * The address the frame draws, where it is not the store's: live, the address a move leaves, until the move's
   * half (as capture's `setMove` stands on it), and the address of the picture drawn last while a newer one waits
   * for its frame. Null or left out: the store's. What takes the visitor's hand at once (the text in the search
   * field, the review menu) reads the store's whatever this is.
   */
  shown?: Readonly<Address> | null;
  /** The slide of a step of layout the frame drawn is in (src/ui/frame/slide.ts); null or left out when none runs. */
  slide?: SlideNow | null;
  /** LAB (the lead's ruling of Dec 9, 2026, 10:41 PM MT): the ring's own run between iPhone and Desktop (slide.ts, `RingRun`); null or left out, none. */
  ringRun?: RingRun | null;
  /** The opening the frame drawn is in, from the runtime (`info().opening`); null or left out when the screen has arrived. */
  opening?: OpeningView | null;
  /** How much of the preloader's cover the page's type stands over, 1 to 0: 1 while the page is held under it whole, less as it fades (src/app/main.tsx, `unseen`); left out, 0. Live only. */
  coverStands?: number;
  scenePresented?: boolean;
  /** The runtime's hours' hand and time bar, handed on to the screens untouched; null until the picture exists. */
  hours?: HoursHand | null;
  timeBar?: TimeBar | null;
  /** Hover and pressed, and the panels' scroll, from the runtime; null or left out until the picture exists. */
  touch?: TouchRead | null;
  scroll?: PanelScroll | null;
  /**
   * Numbers that land late (O20; src/ui/frame/late.ts): `values` are the state's own, and this says how far the
   * page's clock has taken them. Null or left out: whole. Not taken: the screen is drawn without them; from their
   * beat the two pictures cross by the share, the one without them underneath and out of reach.
   */
  late?: LateRead | null;
  /**
   * The chips follow the land (src/ui/frame/land.ts): how much of what stands on the Map's land is drawn, 0 to 1.
   * 0: no chip, dot or pointer is drawn. Null or left out: whole.
   */
  land?: number | null;
  /**
   * The other side of a move whose numbers cross (src/ui/frame/cross.ts; MOTION 9, Place to place, beat 2): its
   * address and its values. While it is given the frame draws that side's screen too, under the one it stands on and
   * out of reach; how much of each is there is the screens' own word (`partShown`). Null or left out: one side.
   */
  other?: { address: Readonly<Address>; values: Values } | null;
  /**
   * The bands the device bars of `chrome=1` stand in at their full height: the named iPhone size's own insets, from
   * the page's config (src/ui/frame/chrome.ts). Null or left out: no device bar is drawn.
   */
  bars?: Readonly<Insets> | null;
  /** The 25 kinds and the recorded days on hand, for the review menu. */
  kinds?: readonly string[];
  recordedDays?: readonly string[];
  /** The holder of the row of Search the keys have lit, where the canvas reads it too (./openFocus.ts); left out, the frame keeps its own. */
  rowLit?: LitRow;
}

/** The 16 screens and the Sources page, as the review menu lists them. */
const REVIEW_SCREENS = (Object.keys(SCREENS) as Route[]).flatMap((route): ReviewProps['screens'][number][] =>
  route === 'map'
    ? LAYERS.map((layer) => ({ id: `map:${layer}`, route, layer, title: `${SCREENS.map.title}, ${copy.layer[layer]}` }))
    : [{ id: route, route, title: SCREENS[route].title }],
);

/** The sheets: screens that open over another and give focus back to the control that opened them (SCREENS.md 9). */
const OVER = OVER_ROUTES;
/**
 * The page's own fills under the shared controls, set to nothing: the canvas draws their glass (the controls read the
 * three, Controls.tsx), and with it the glass's hover and pressed looks (face.ts `pressedPanels`; the page's white
 * lift of a glass control under the pointer, controls.module.css, is the named fallback's alone).
 */
const NO_PAGE_GLASS = { '--page-glass': 'transparent', '--page-glass-lit': 'transparent', '--page-edge': 'transparent', '--glass-hover': 0, '--glass-pressed': 0 } as const;
/** Under Search's plain dark screen the page lays the field's pill by the fill fitted to the approved picture (the named fallback, src/ui/frame/panels.ts). */
const PHONE_SEARCH_GLASS = { '--page-glass': PHONE_SEARCH_PILL.glass, '--page-edge': PHONE_SEARCH_PILL.edge, '--page-rim': PHONE_SEARCH_PILL.rim } as const;
const FIELD = 'search field';

const TABS: readonly { id: Tab; word: string }[] = [
  { id: 'now', word: copy.tab.now },
  { id: 'forecast', word: copy.tab.forecast },
  { id: 'map', word: copy.tab.map },
  { id: 'places', word: copy.tab.places },
];
const PAGES = READING_PAGES.map((id) => ({ id, word: copy.page[id] }));

const boxStyle = (box: Box) => ({
  left: box.x,
  top: box.y,
  width: box.width ?? undefined,
  height: box.height,
  transform: box.centred ? 'translateX(-50%)' : undefined,
});

/** "7:42": world time on the status bar under `chrome=1`, with no AM or PM (R01). */
export function statusClock(worldMinutes: number): string {
  const whole = ((Math.floor(worldMinutes) % 1440) + 1440) % 1440;
  const hour = Math.floor(whole / 60) % 12 || 12;
  return `${hour}:${String(whole % 60).padStart(2, '0')}`;
}

/**
 * THE LIT ROW IS SAID. Down and Up in Search's field move the lit row and the focus stays in the field (row 518), so
 * a screen reader that follows the focus hears nothing of the move. READ Dec 13, 2026: no line of the page told it.
 * The row's own spoken words stand in a polite status, as the place in view does (src/ui/screens/shared/announce.tsx):
 * in the page, not on the screen, one px, cut away. Empty until a key has lit a row; a letter typed empties it.
 */
export const SAID_ROW = { position: 'absolute', left: 0, top: 0, width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap', pointerEvents: 'none' } as const;

/**
 * `share`: how much of the screen's parts is drawn, over what the opening has of them (the numbers' cross of late.ts); 1 or left out, whole.
 * `land`: how much of what stands on the Map's land is drawn (land.ts); at 0 those parts are not on the page at all.
 * `slide`: the slide of a step of layout, where one runs: each part is drawn in its pose (slide.ts).
 * `pose`: outside such a slide, a part's pose by its name (the Warning sheet on its way, sheet.ts); null for a part at its place.
 * `shownOf`: how much of a part is there by its name, over the rest (what only Storm's side has, in the sheet's move); 1 or left out, whole.
 * `only`: the one part drawn, by its name; left out, every part.
 * `saidRow`: Search's own host alone: the row the keys have lit, or null; left out, the host says nothing (`SAID_ROW`).
 */
function ScreenHost({ definition, props, share = 1, land = 1, slide = null, pose = null, shownOf = null, only = null, saidRow }: { definition: ScreenDefinition; props: ScreenProps; share?: number; land?: number; slide?: Slide | null; pose?: ((name: string) => Slid | null) | null; shownOf?: ((name: string) => number) | null; only?: string | null; saidRow?: number | null }) {
  const all = partsOnLand<ScreenPart>(props.address.route, definition.parts(props), land);
  const drawn = only === null ? all : all.filter((one) => one.part.name === only);
  const parts = drawn.map((one) => one.part);
  const byLand = new Map(drawn.map((one) => [one.part.name, one.byLand]));
  // Parts of one group share one Tab stop: the first of the group (SCREENS.md 9, Keyboard).
  const first = new Map<string, string>();
  for (const part of parts) if (part.group && part.press && !first.has(part.group)) first.set(part.group, part.name);
  const said = typeof saidRow === 'number' ? parts.find((part) => part.name === `own:row:${saidRow}`)?.spoken ?? '' : '';
  return (
    <>
      {saidRow === undefined ? null : <span role="status" aria-live="polite" data-said-row="" style={SAID_ROW}>{said}</span>}
      {parts.map((part) => {
        // A control that is one thing with a staged thing takes that thing's hover and press (touched.ts; D295).
        const shared = part.press ? touchShared(props.address.route, part.name, props.touch) : null;
        const slid = slide ? slide(part.name) : pose ? pose(part.name) : null;
        return <PartView key={part.name} part={part} frame={props.frame} stop={!part.group || first.get(part.group) === part.name} arrived={arrivedShare(part, props.opening) * share * (byLand.get(part.name) ?? 1) * (slid ? slid.shown : 1) * (shownOf ? shownOf(part.name) : 1)} hover={shared?.hover ?? 0} press={shared?.press ?? 0} slid={slid} />;
      })}
      {/* LAB A1b: the parts drawn in the form they left (slide.ts; ported by name from b8405dff). */}
      {/* LAB give-up 1: between iPad and Desktop a part of the layout left wears that layout's type at that layout's scale (as the pill's two parts do), so it leaves at the px it rested at. */}
      {slide ? slide.olds.map((old) => {
        const view = <PartView key={old.part.name} part={old.part} frame={old.frame} stop={false} arrived={share * old.slid.shown} slid={old.slid} />;
        return old.frame.layout === 'iphone' || props.frame.layout === 'iphone' ? view : <div key={old.part.name} className={layoutClass(old.frame.layout === 'desktop' ? 'desktop' : 'ipad')} style={{ display: 'contents', ['--s' as string]: old.frame.s }}>{view}</div>;
      }) : null}
    </>
  );
}

/** Arrow keys inside a group of parts move the focus along it, in the order the screen lists them. */
function groupKeys(event: ReactKeyboardEvent<HTMLDivElement>): void {
  const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  const step = keys[event.key];
  const from = event.target instanceof HTMLElement ? event.target.closest<HTMLElement>('[data-group]') : null;
  if (!step || !from || !(event.target instanceof HTMLButtonElement)) return;
  const group = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(`[data-group="${from.dataset.group}"] button`));
  const next = group[group.indexOf(event.target) + step];
  if (!next) return;
  next.focus();
  event.preventDefault();
}

export function Frame({ W, H, visitorNavigation, insets, store, values: valuesGiven, worldMinutes, motionBars, reducedMotion, canvasGlass: worldGlass = false, noPicture = null, layoutFrom, layoutAs, moving = null, sizeFade = null, shown = null, opening = null, coverStands = 0, scenePresented = true, slide: slideNow = null, ringRun = null, hours = null, timeBar = null, touch: touchRead = null, scroll = null, late = null, land: landGiven = null, other = null, bars = null, kinds = [], recordedDays = [], rowLit: rowLitGiven }: FrameProps) {
  // Numbers that land late: until their beat the whole frame is drawn from the values as they stood before.
  const lateNow = lateShares(late ?? NEVER_LATE);
  // The chips follow the land (land.ts): how much of what stands on it is drawn.
  const land = landGiven === null ? 1 : Math.min(1, Math.max(0, landGiven));
  const valuesTaken = valuesGiven;
  const values = lateNow.numbers > 0 ? valuesGiven : valuesStood(late, valuesGiven);
  // The third argument is the same read for a render with no page under it (a test's static markup).
  const held = useSyncExternalStore(store.subscribe, store.address, store.address);
  // The address drawn (states.ts): under `no-storm` a Storm or Warning address is the Map's, whole (SCREENS.md 5).
  const address: Readonly<Address> = addressDrawn(shown ?? held, values);
  // The type's near ground on the tab pill's words (the type's line; src/ui/type/settings.ts, NEAR_KINDS): under fog on a screen of the place they stood under 3 to 1 on the glass.
  const nearClassName = nearOf({ address, values });
  const near = nearClassName === undefined ? '' : ` ${nearClassName}`;
  const before = useRef<LayoutName | null>(null);
  const field = useRef<HTMLInputElement | null>(null);
  // THE KEYS TYPED WHILE SEARCH OPENS FROM THE ROUND BUTTON. A layout with the button has no field until Search is in
  // view, and Search comes by a move: the keys a visitor types in between went to the button and were lost. MEASURED on
  // a live page, Dec 12, 2026, 5:33 AM MT, iPhone 393x852: a click on the button, then "Reno" typed at once: the field
  // came empty. So a field that is not seen stands in the page on those layouts and takes the focus with the press;
  // what is typed into it is the address's text, and the field proper takes the focus from it when Search is in view.
  // A phone's own keyboard comes only with a focus given inside a press: this is that focus (on a real card UNKNOWN).
  const early = useRef<HTMLInputElement | null>(null);
  // The row of Search the keys have lit (SCREENS line 563): held outside React, since the canvas draws its plate.
  const rowLit = useMemo(() => rowLitGiven ?? createLitRow(), [rowLitGiven]);
  const [, rowLitMoved] = useState(0);
  const openByButton = () => {
    store.nav.openSearch();
    // Only expose the temporary input during the handoff. Leaving a second
    // named searchbox in the accessibility tree makes voice navigation ambiguous.
    if (visitorNavigation && early.current) early.current.hidden = false;
    early.current?.focus({ preventScroll: true });
  };
  const root = useRef<HTMLDivElement | null>(null);
  // The looks the controls wear, for the parts that wear a control's look (`ScreenPart.wears`).
  const looks = useMemo(createLookBook, []);
  const { top, right, bottom, left } = insets;
  const frame: FrameLayout = useMemo(
    () => frameLayout(W, H, { top, right, bottom, left }, layoutFrom === undefined ? before.current : layoutFrom, layoutAs),
    [W, H, top, right, bottom, left, layoutFrom, layoutAs],
  );
  before.current = frame.layout;
  // The device bars of `chrome=1`: in the insets' own bands, under a size given by its name (chrome.ts).
  const deviceBarsNow = deviceBars(address, frame.layout, insets, bars);

  const route: Route = address.route;
  // Read off the address drawn, as the store reads them off its own.
  const backTo = BACK_TREE[route] ?? null;
  const tab: Tab = route === 'search' ? store.tab() : tabOfRoute(route);
  const searching = route === 'search';
  const visitorBody = searching ? undefined : visitorNavigation?.forecast ? 'forecast' : visitorNavigation?.lightMap ? 'map' : undefined;
  const places = controlPlaces(frame, visitorBody ? 'now' : route, !visitorBody && backTo !== null);
  // Under Search's plain dark screen (iPhone) the canvas is covered: the page fills there, whoever draws the glass elsewhere.
  const canvasGlassAsked = worldGlass && !visitorBody;
  const canvasGlass = glassByCanvasAt(canvasGlassAsked, route, frame.layout);

  // SCREENS 4 has the field open Search when it takes the focus; SCREENS 9 puts the field in the Tab order
  // ahead of the content and the bottom row. Both hold only if a focus that arrives by Tab does not open
  // Search (else the keyboard never passes the field): walked to, the field wears the ring and opens Search
  // at Enter, Down, or the first letter typed. A pointer and "/" open it at once, as before.
  const walked = useRef(false);
  useEffect(() => {
    if (!scenePresented) return undefined;
    const onKey = (event: KeyboardEvent) => {
      walked.current = event.key === 'Tab';
    };
    const onPointer = () => {
      walked.current = false;
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', onPointer, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', onPointer, true);
    };
  }, [scenePresented]);

  useEffect(() => {
    if (!scenePresented) return undefined;
    const onKey = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement;
      if (event.target === field.current && store.address().route !== 'search' && (event.key === 'Enter' || event.key === 'ArrowDown')) {
        event.preventDefault();
        fromField.current = true;
        store.nav.openSearch();
        return;
      }
      // Enter in the field of an open Search opens the lit row, or the first where none is lit (SCREENS line 563;
      // ./openFocus.ts, `rowForEnter`): the field proper, and the unseen one that holds the keys while Search comes.
      const inField = store.address().route === 'search' && (event.target === field.current || event.target === early.current);
      if (inField && (event.key === 'Enter' || event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        const rows = Array.from(root.current?.querySelectorAll<HTMLElement>('[data-part][data-group="rows"]') ?? []).filter((row) => row.closest('[data-under]') === null && row.querySelector('button') !== null);
        const places = rows.filter((row) => (row.dataset.part ?? '').startsWith('own:row:')).length;
        const wideNow = before.current === 'desktop' || before.current === 'ipad';
        const q = store.address().q;
        // Down and Up move the lit row and the caret stays where it is; the focus stays in the field.
        if (event.key !== 'Enter') {
          rowLit.set(rowAfterKey(event.key, rowLit.read(q), places, wideNow), q);
          rowLitMoved((n) => n + 1);
          event.preventDefault();
          return;
        }
        const lit = rowLit.read(q);
        const name = lit !== null && places > 0 ? `own:row:${Math.min(lit, places - 1)}` : rowForEnter(rows.map((row) => row.dataset.part ?? ''), wideNow);
        const button = name === null ? null : rows.find((row) => row.dataset.part === name)?.querySelector<HTMLButtonElement>('button') ?? null;
        event.preventDefault();
        if (button && button.getAttribute('aria-disabled') !== 'true') button.click();
        return;
      }
      if (event.key === 'Escape') {
        if (typing) (event.target as HTMLElement).blur();
        store.escape();
        event.preventDefault();
      } else if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        if (field.current) field.current.focus();
        else openByButton();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [store, rowLit, scenePresented]);
  // Search left: the next one opens with its layout's own row lit.
  useEffect(() => {
    if (route !== 'search') rowLit.set(null, '');
  }, [route, rowLit]);

  // R48: with `review=1` set, the backquote key hides and shows the menu.
  const [menuShown, setMenuShown] = useState(true);
  const reviewing = held.review && held.mode !== 'capture' && held.mode !== 'autopilot';
  useEffect(() => {
    if (!reviewing || !scenePresented) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== '`' || event.target instanceof HTMLInputElement) return;
      event.preventDefault();
      setMenuShown((shown) => !shown);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reviewing, scenePresented]);

  // The control the focus was on before it went to the search field: the field opens Search by taking focus.
  const cameFrom = useRef<string | null>(null);
  /** True when Search was opened from the field while the field already held the focus (walked to by Tab). */
  const fromField = useRef(false);
  const onFocusCapture = (event: ReactFocusEvent<HTMLDivElement>) => {
    if (event.target !== field.current) return;
    const before = event.relatedTarget instanceof HTMLElement ? event.relatedTarget.dataset.control : undefined;
    cameFrom.current = before ?? null;
  };

  // What held the focus at the moment the address changed, read before the page is drawn again
  // (a control that leaves the page loses the focus with it).
  const activeAtChange = useRef<string | null>(null);
  useEffect(
    () =>
      store.subscribe(() => {
        const active = document.activeElement;
        activeAtChange.current = active instanceof HTMLElement ? (active === field.current ? FIELD : active.dataset.control ?? null) : null;
      }),
    [store],
  );

  // When a screen opens, focus goes to its title (SCREENS.md 9). Search keeps the field.
  // When a sheet or Search closes, focus returns to the control that opened it.
  const opened = useRef<Route | null>(null);
  const opener = useRef<{ route: Route; control: string | null } | null>(null);
  useEffect(() => {
    const before = opened.current;
    opened.current = route;
    if (before === null || before === route) return;
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (OVER.includes(route)) {
      const held = activeAtChange.current;
      // Opened from the field itself after a walk to it by Tab: the field is the control that opened Search.
      opener.current = { route, control: held === FIELD ? (fromField.current ? FIELD : cameFrom.current) : held };
      fromField.current = false;
      if (route === 'search') {
        // The field holds the focus for as long as Search is open (the round button of iPhone opens it without one).
        if (field.current && active !== field.current) field.current.focus({ preventScroll: true });
        return;
      }
    }
    if (active?.closest('[data-part="bottom-row"]')) return; // The arrow keys of the bottom row keep the focus in the row.
    if (active?.closest('[data-visitor-nav]') && !OVER.includes(route)) return;
    if (field.current && active === field.current) field.current.blur();
    const toTitle = () => root.current?.querySelector<HTMLElement>(':scope > [data-title]')?.focus({ preventScroll: true });
    if (OVER.includes(before) && opener.current?.route === before) {
      const control = opener.current.control;
      opener.current = null;
      const back = control === FIELD ? field.current : control ? root.current?.querySelector<HTMLElement>(`:scope > [data-part] [data-control="${CSS.escape(control)}"]`) : null;
      if (back === field.current) walked.current = true; // The focus comes back to the field; it does not open Search again.
      if (back) back.focus({ preventScroll: true });
      else toTitle();
      return;
    }
    toTitle();
  }, [route]);

  // What is not seen takes no finger and no focus (D656; opening.ts, `unseenInOpening`): after every draw of the
  // interface while an opening runs, a part whose own strength is under the half is made inert and marked, and is
  // freed in the draw its strength passes it or the opening ends. A part inert for a reason of its own is left alone.
  // A part that held the focus when it was put out of reach (Search opened by its own address: the field takes the
  // focus on the first draw, before the opening has begun) is given it back in the draw it is freed, if the focus is
  // nowhere then. MEASURED Dec 12, 2026, live page 1408x792: without this the field lost the focus for good.
  const openingRuns = opening !== null;
  const unseenMarked = useRef(false);
  const unseenFocus = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    // Row 573 (the data's lines; the frame's term of Dec 13, 2026, 8:51 AM MT): while a changed answer crosses, a part
    // that changed is held by the same rule, so its new form takes no finger and no focus until its own strength
    // passes the half. A part both answers hold is never touched by it.
    if (!root.current || (!openingRuns && changedParts === null && !unseenMarked.current)) return;
    let marked = false;
    for (const part of root.current.querySelectorAll<HTMLElement>('[data-part], [data-unseen]')) {
      const mine = part.hasAttribute('data-unseen');
      if (unseenInOpening(part.style.opacity, openingRuns) || (changedParts !== null && changedParts.has(part.getAttribute('data-part') ?? '') && unseenInOpening(part.style.opacity, true))) {
        if (!mine && !part.inert) {
          const active = document.activeElement;
          if (active instanceof HTMLElement && part.contains(active)) unseenFocus.current = active;
          part.inert = true;
          part.setAttribute('data-unseen', '');
        }
      } else if (mine) {
        part.inert = false;
        part.removeAttribute('data-unseen');
        const back = unseenFocus.current;
        if (back !== null && part.contains(back)) {
          unseenFocus.current = null;
          if (document.activeElement === null || document.activeElement === document.body) back.focus({ preventScroll: true });
        }
      }
      marked = marked || part.hasAttribute('data-unseen');
    }
    unseenMarked.current = marked;
  });

  // Search opened by its own address takes the focus once, when the field first stands in the page (openFocus.ts).
  // A part not yet seen in the opening takes no focus (the effect above holds it inert until it is), so the field is
  // asked again after each frame the page draws, until it has it or the visitor has gone elsewhere. No timer: the frame
  // is drawn again with every picture, and that is the only clock the page has (tests/no-wall-clock.test.ts).
  const openWatch = useRef<boolean | null>(null);
  useEffect(() => {
    if (openWatch.current === null) {
      const first = store.address();
      openWatch.current = opensAtSearch(first.route, first.mode);
    }
    if (!openWatch.current) return;
    const active = document.activeElement;
    const focus = active !== null && active === field.current ? 'field' : active instanceof HTMLElement && active !== document.body && active !== early.current ? 'elsewhere' : 'nowhere';
    const now = openFocus(store.address().route, field.current !== null, focus);
    if (now === 'take') field.current?.focus({ preventScroll: true });
    if (now === 'leave' || (field.current !== null && document.activeElement === field.current)) openWatch.current = false;
  });

  // Where two touch targets overlap, the tap goes to the control whose drawn centre is nearest.
  const onClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (event.detail === 0 || !root.current) return; // A key press, or a tap already passed on.
    // The pill's four buttons own full-height, disjoint targets. Never redirect
    // a press to a departing or inert scene control underneath the glass.
    if (visitorNavigation && (event.target as HTMLElement).closest('[data-visitor-nav], [data-part="search-field"], [data-part="own:cancel"]')) return;
    const candidates = Array.from(root.current.querySelectorAll<HTMLElement>('button > [data-target]'))
      .filter(target => !visitorNavigation || !target.closest('[inert], [aria-hidden="true"], [data-visitor-nav]'))
      .map((target) => ({
      control: target.parentElement as HTMLElement,
      drawn: (target.parentElement as HTMLElement).getBoundingClientRect(),
      target: target.getBoundingClientRect(),
    }));
    const nearest = nearestControl(event.clientX, event.clientY, candidates);
    const hit = (event.target as HTMLElement).closest('button');
    if (nearest === null || hit === null || nearest === hit) return;
    event.stopPropagation();
    event.preventDefault();
    nearest.click();
  };

  // The frame's own controls arrive last in the opening, with the tab pill (MOTION 9.3; src/ui/frame/opening.ts).
  // To and from a Search that covers the canvas (iPhone) the screen and the controls go and come with their side of the move (face.ts, `coverShare`).
  const cover = coverShare(moving, address, frame);
  const controlsArrived = controlsShare(opening) * cover;
  const arriving = <T extends object>(style: T): T & { opacity?: number } => (controlsArrived < 1 ? { ...style, opacity: controlsArrived } : style);
  const searchStyle = (part: string, box: Box) => visitorNavigation
    ? { ...boxStyle(box), zIndex: 3 }
    : arriving(posed(part, boxStyle(box)));
  // The screen's props, built where the canvas's frame builds them (src/ui/frame/face.ts).
  // A reduced fade (fade.ts, Q41): both sides are drawn, each as it rests (the screens are handed no move), and the
  // frame lays the fade's share on each: the side left at 1 less the share, the side arrived at at the share.
  const fade = other ? fadeSides(moving, address) : null;
  const screenMove = fade ? null : moving;
  // The change of size as the screen's blocks read it (contract.ts, `Reflow`): one share for every block until the blocks' own clocks stand.
  // LAB (the lead's ruling of Dec 10, 2026, 10:00 AM MT): a visitor's own step from iPhone (no rest arrived at is handed) takes tree 37's road: tree 37's screens read no change of size, so none is handed and every block is drawn as it rests.
  const reflow = reflowOf(slideNow, frame, values);
  const screenPropsRest: ScreenProps = screenPropsOf({ frame, address, nav: store.nav, values, motionBars, worldMinutes, reducedMotion, moving: screenMove, opening, hours, timeBar, touch: touchRead, scroll, litRow: rowLit.read(address.q) });
  const screenProps: ScreenProps = reflow ? { ...screenPropsRest, reflow } : screenPropsRest;
  const state = screenProps.state;
  // Both page and canvas glass need the same cutout behind search results (`underCut`): whole under the
  // list's own box and down the room the full list takes (`listRoom`), thinning only over the room's last stretch
  // (`listClear`), so under a short list nothing stands half covered and nothing stands half read.
  const listPanel = route === 'search' ? screenPanels(screenProps).find((panel) => panel.id === 'search-list') ?? null : null;
  const listFoot = listRoom(listPanel, frame.s);
  const listCut = underCut(listPanel, listFoot ? listFoot.rect.y + listFoot.rect.height : null, listClear(listPanel, frame.s));
  // The Back pill and the bottom row go and come with their screen through a move (R05), under the opening's share.
  const through = controlShares(moving, address, frame, fade ? fade.own : null);
  // THE SHEET ARRIVES (sheet.ts; MOTION 8.4): through the whole of its move the Warning sheet is drawn, on its way from the
  // frame's foot (a phone) or its left edge (Desktop, iPad). While the frame stands on Storm's side (the move's first
  // half arriving, its second leaving; D120) the sheet is the Warning screen's own part, laid over Storm's and out of
  // reach, and what only Storm's side has (its heading, its facts, a phone's tab pill) goes or comes by `goes`.
  const sheetNow = fade || frame.layout === 'glance' ? null : sheetMove(moving);
  const sheetProps: ScreenProps | null = sheetNow ? (route === 'warning' ? screenPropsRest : route === 'storm' ? screenPropsOf({ frame, address: sheetNow.warning, nav: store.nav, values, motionBars, worldMinutes, reducedMotion, moving: screenMove, opening, hours: null, timeBar: null, touch: null, scroll: null }) : null) : null;
  // Under `no-storm` the Warning's address draws the Map (SCREENS.md 5): there is no sheet to carry.
  const sheetParts = sheetNow && sheetProps && sheetProps.address.route === 'warning' && routeDrawn('warning', sheetProps.state.name) === 'warning' && !SCREENS.warning.not?.includes(frame.layout) ? SCREENS.warning.parts(sheetProps) : null;
  const sheetPart = sheetParts ? sheetParts.find((part) => part.name === SHEET_PART) ?? null : null;
  const sheetBox = sheetPart ? partBlockRect({ name: sheetPart.name, at: sheetPart.at }, frame) : null;
  const sheetAt = sheetNow && sheetBox ? sheetShift(frame, sheetBox, sheetNow.way, sheetHeldIn(sheetNow)) : null;
  const sheetPose = sheetAt ? (name: string): Slid | null => (name === SHEET_PART ? { x: sheetAt.x, y: sheetAt.y, k: 1, shown: 1, at: [0, 0] } : null) : null;
  const sheetOver = sheetNow !== null && sheetParts !== null && sheetPose !== null && route === 'storm';
  const sheetStays = sheetOver && sheetParts ? new Set<string>(sheetParts.map((part) => part.name)) : null;
  const stormShown = sheetNow && sheetStays ? (name: string): number => (sheetStays.has(name) ? 1 : sheetNow.goes) : null;
  const leaves = sheetOver ? sheetLeaves(moving, address, frame) : { tabPill: 1, bottomRow: 1 };
  // Away from the Warning and from its sheet's way off, no finger holds a sheet: the next one begins at its rest.
  useEffect(() => {
    if (route !== 'warning' && !sheetOver) holdSheet(0);
  }, [route, sheetOver]);
  const fading = <T extends object>(style: T, share: number): T & { opacity?: number } => {
    const shownShare = controlsArrived * share;
    return shownShare < 1 ? { ...style, opacity: shownShare } : style;
  };
  // The tab pill's words do not wait for the opening on a live page (D682 (c), D756, Dec 12, 2026): they stand from
  // the first paint, on the cover too, and answer, so a visitor can go to Map or Places while the world loads
  // (MEASURED before, LIVE WINDOW, three sizes: for about 37 s only Add could be pressed). The pill's glass is the
  // canvas's and still arrives last in the opening, under them (face.ts); until it has, the word stood on wears a
  // flat lit fill, and the three a faint outline (`earlyLit`), going as the glass comes. While the cover stands the
  // two hold whole (`coverStands`): where the slow card ended the opening the cover leaves a frame later, and where
  // no opening plays the pill's share reads arrived from the start, so by the share alone the words stood bare on
  // the cover's ground. Where the cover fades (a return visit) the two go by the share of it that is left, as the
  // glass comes in over it (row 498). Capture's opening is as it was, frame for frame: there the words arrive with their glass.
  const wordsEarly = held.mode !== 'capture';
  const earlyLit = wordsEarly ? Math.max(1 - controlsShare(opening), coverStands) : 0;
  const fadingPill = <T extends object>(style: T, share: number): T & { opacity?: number } => {
    if (!wordsEarly) return fading(style, share);
    const shownShare = cover * share;
    return shownShare < 1 ? { ...style, opacity: shownShare } : style;
  };
  // The tab pill's lit inner pill in a move between two tabs (D197): it travels from the old word to the new, or
  // under reduced motion goes and comes with the fade, on the boxes the canvas's face is formed from (panels.ts).
  // The lit word turns with the pill, at the half of its travel (D214). At rest the fill is the lit word's own box
  // and nothing is measured.
  const lit = searching || visitorNavigation ? null : litMove(moving);
  const litWords = lit && places.tabPill ? fontWordWidth(frame.layout) : null;
  const litAt = lit && litWords && places.tabPill ? litNow(places.tabPill, frame.s, tab, litWords, lit) : null;
  const tabFills = litAt ? litAt.fills.map((fill) => ({ x: fill.rect.x - litAt.boxes.pill.x, width: fill.rect.width, shown: fill.shown })) : null;
  const litWord = lit ? lit.lit : tab;
  // What the frame being drawn reads of the two, on the interface for a test to see: the hour shown on Now's
  // ring (absent while the hand rests on now) and the knob's hours from NOW on the Map.
  const hand = route === 'now' && hours ? hours.read() : null;
  const knob = route === 'map' && timeBar ? timeBar.read() : null;
  // Glance: the showcase, the temperature and the condition, nothing else: Now's parts, whatever the route.
  // Under `no-storm` a Storm or Warning address draws the Map (SCREENS.md 5).
  const registered = SCREENS[frame.layout === 'glance' ? 'now' : routeDrawn(route, state.name)];
  const definition = registered.not?.includes(frame.layout) ? standInScreen(registered.route, registered.title) : registered;
  // A step of layout's slide (slide.ts): every part and shared control in its pose, as the canvas has its glass.
  const slide = slideOf(screenProps, (props) => definition.parts(props), slideNow, ringRun);
  const posed = <T extends { transform?: string }>(name: string, style: T): T => (slide ? slidStyle(style, slide(name)) : style);
  // The numbers' cross (late.ts): under the screen with its values, the same screen as it stood without them.
  const crossing = lateNow.before > 0 && lateNow.numbers > 0;
  const beforeProps: ScreenProps | null = crossing ? screenPropsOf({ frame, address, nav: store.nav, values: valuesStood(late, valuesTaken), motionBars, worldMinutes, reducedMotion, moving: screenMove, opening, hours: null, timeBar: null, touch: null, scroll: null }) : null;
  const beforeRegistered = beforeProps ? SCREENS[frame.layout === 'glance' ? 'now' : routeDrawn(route, beforeProps.state.name)] : null;
  const beforeDefinition = beforeRegistered ? (beforeRegistered.not?.includes(frame.layout) ? standInScreen(beforeRegistered.route, beforeRegistered.title) : beforeRegistered) : null;
  // Row 573 (the data's lines, the lead's D1157; late.ts): a changed answer crosses part by part, the old out and then the new in, never two
  // readable values at once. The parts are told apart on the same props but for the values; a part both screens hold the same stays whole.
  const stoodParts = late?.before && beforeDefinition && beforeProps ? beforeDefinition.parts(beforeProps) : null;
  const changedParts = stoodParts && beforeProps ? partsChanged(stoodParts, definition.parts(screenPropsOf({ frame, address, nav: store.nav, values: valuesTaken, motionBars, worldMinutes, reducedMotion, moving: screenMove, opening, hours: null, timeBar: null, touch: null, scroll: null }))) : null;
  const partShare = changedParts && late ? partCross(late.share) : null;
  const stoodShown = changedParts && partShare ? (name: string): number => (changedParts.has(name) ? partShare.before : 0) : null;
  const ownShown = changedParts && partShare ? (name: string): number => (stormShown ? stormShown(name) : 1) * (changedParts.has(name) ? partShare.numbers : 1) : stormShown;
  // The numbers' cross of a move (cross.ts): the move's other side, the same screen on the other address and values.
  const otherProps: ScreenProps | null = other && frame.layout !== 'glance' ? screenPropsOf({ frame, address: other.address, nav: store.nav, values: other.values, motionBars, worldMinutes, reducedMotion, moving: screenMove, opening, hours: null, timeBar: null, touch: null, scroll: null }) : null;
  const otherRegistered = otherProps ? SCREENS[routeDrawn(otherProps.address.route, otherProps.state.name)] : null;
  const otherDefinition = otherRegistered ? (otherRegistered.not?.includes(frame.layout) ? standInScreen(otherRegistered.route, otherRegistered.title) : otherRegistered) : null;
  // The centred bottom row (a phone) at a text size in a window too narrow for it (places.ts, `rowFit`): its gap gives way, then its words' size.
  // The widths are the font's own at the page's text size (wordWidth.ts); with no canvas to measure with (capture, a test) the row is the layout's.
  const rowFitOf = (box: Box, lit: string): RowFit | null => {
    const f = textSizeNow();
    const wide = box.centred && f > 1 ? fontWordWidth(frame.layout) : null;
    if (!wide) return null;
    return rowFit(PAGES.map((page) => (wide(page.word, page.id === lit) * frame.s) / f), W - 2 * CONTROL.rowEdge * frame.s, CONTROL.rowGapPhone * frame.s, CONTROL.rowGapLeast * frame.s, f);
  };
  // In a reduced fade the other side's Back pill and bottom row are drawn with it, where the side stood on has not
  // the same one (a control both sides have stays whole, once).
  const otherRoute = fade && otherProps ? otherProps.address.route : null;
  const otherBack = otherRoute ? BACK_TREE[otherRoute] ?? null : null;
  const otherPlaces = fade && otherRoute ? controlPlaces(frame, otherRoute, otherBack !== null) : null;
  const otherThrough = fade && otherProps ? controlShares(moving, otherProps.address, frame, fade.otherShare) : null;
  // The tab pill where only one side of a reduced fade has it: it goes and comes with that side (face.ts, `fadePill`).
  const pillFade = fadePill(fade && otherPlaces ? fade : null, places.tabPill !== null, otherPlaces !== null && otherPlaces.tabPill !== null);
  const phone = frame.layout === 'iphone' || frame.layout === 'short';
  // Behind Search: the screen underneath, not moved, dimmed (Desktop and iPad); a plain dark screen on iPhone.
  const wide = frame.layout === 'desktop' || frame.layout === 'ipad';
  // Where no plate marks the lit row (off Desktop and iPad) the row the keys have lit wears the keyboard's ring (Press.tsx, `FocusShown`); the focus itself stays in the field.
  const litRowNow = searching ? rowLit.read(address.q) : null;
  const litRing = !wide && litRowNow !== null ? `own:row:${litRowNow}` : null;
  // While Search closes, the store is already on the screen it closes to: that screen is the one underneath.
  const externalUnder = visitorNavigation?.selected === 'forecast' || visitorNavigation?.lightMap;
  const underAddress = searching && wide && !externalUnder ? addressDrawn(held.route === 'search' ? store.underAddress() : { ...held, q: '' }, values) : null;
  const underDefinition = underAddress ? SCREENS[routeDrawn(underAddress.route, state.name)] : null;
  const underPlaces = underAddress ? controlPlaces(frame, underAddress.route, (BACK_TREE[underAddress.route] ?? null) !== null) : null;
  const underBack = underAddress ? BACK_TREE[underAddress.route] ?? null : null;

  // The film's touch (`touch=<control>,<state>`, capture only): the control marked `data-touch` wears its pressed look while the finger is down.
  const touch = store.address().touch;
  const touched = touch !== null && touch.state !== 'up' ? touch.control : null;

  return (
    <LookTime.Provider value={motionBars}>
    <FocusShown.Provider value={store.address().focus ?? litRing}>
    <LookShown.Provider value={store.address().look}>
    <LooksWorn.Provider value={looks}>
    <div ref={root} className={`${styles.interface} ${layoutClass(frame.layout === 'desktop' || frame.layout === 'ipad' ? frame.layout : 'iphone')}`} data-rows-round={wide ? undefined : ''} onClickCapture={onClickCapture} onFocusCapture={onFocusCapture} onKeyDown={groupKeys} style={{ fontFamily: FLAT.type, ['--s' as string]: frame.s, ['--glass-hover' as string]: GLASS_HOVER_WHITE, ['--glass-pressed' as string]: GLASS_PRESSED_WHITE, ['--pressed-white' as string]: PRESSED_WHITE, ...(canvasGlass ? NO_PAGE_GLASS : null), ...(searchCoversCanvas(route, frame.layout) && !canvasGlass ? PHONE_SEARCH_GLASS : null), ...(!visitorNavigation && sizeFade !== null && sizeFade < 1 ? { opacity: sizeFade } : null) }} data-interface="" data-visitor-body={visitorBody} data-size-fade={sizeFade !== null && sizeFade < 1 ? sizeFade.toFixed(3) : undefined} data-panels={canvasGlass ? 'canvas' : 'page'} data-touched={touched ?? undefined} data-hour-shown={hand ? hand.shownHour.toFixed(3) : undefined} data-time-bar={knob ? knob.hoursFromNow.toFixed(3) : undefined} data-layout={frame.layout} data-insets={`${top} ${right} ${bottom} ${left}`} data-opening={opening ? opening.state : undefined} data-route={route} data-state={state.name ?? undefined} data-move={moving ? moving.move.name : undefined} data-move-share={moving ? moving.state.share : undefined} data-fade-own={fade ? fade.own.toFixed(3) : undefined} data-bars={motionBars} data-scale={frame.s.toFixed(4)}>
      {!wide && frame.layout !== 'glance' ? (
        <input
          key="early-keys"
          ref={early}
          hidden={visitorNavigation ? true : undefined}
          onBlur={visitorNavigation ? event => { event.currentTarget.hidden = true; } : undefined}
          type="search"
          tabIndex={-1}
          aria-label={copy.searchField}
          autoComplete="off"
          spellCheck={false}
          value={held.route === 'search' ? held.q : ''}
          onChange={(event) => {
            if (store.address().route === 'search') store.nav.set({ q: event.target.value }, 'replace');
          }}
          // Not seen and not pressed: 1 px at the corner, 16 px type so that a phone does not draw the page larger for it.
          style={{ position: 'fixed', left: 0, top: 0, width: 1, height: 1, opacity: 0, pointerEvents: 'none', border: 0, padding: 0, margin: 0, fontSize: 16, outline: 'none' }}
          data-early-keys=""
        />
      ) : null}
      {underAddress && underDefinition && underPlaces ? (
        <div key="under" className={styles.under} style={canvasGlass ? { filter: `brightness(${1 - (1 - SEARCH_DIM_BRIGHTNESS) * dimShare(moving, address)})`, ...(listCut ?? {}) } : listCut ?? undefined} data-cut={listCut ? 'search-list' : undefined} data-under={underAddress.route} aria-hidden="true" ref={(element) => element?.setAttribute('inert', '')}>
          {underPlaces.backPill && underBack ? (
            <div className={styles.part} style={boxStyle(underPlaces.backPill)}>
              <BackPill s={frame.s} word={copy.tab[underBack as Tab]} onBack={() => undefined} />
            </div>
          ) : null}
          <ScreenHost key={underDefinition.route} definition={underDefinition} props={underPropsOf(screenProps, underAddress)} land={land} />
          {underPlaces.bottomRow ? (
            <div className={styles.part} style={boxStyle(underPlaces.bottomRow)}>
              <BottomRow s={frame.s} phone={phone} pages={PAGES} lit={underAddress.route as (typeof READING_PAGES)[number]} onPage={() => undefined} fit={rowFitOf(underPlaces.bottomRow, underAddress.route)} />
            </div>
          ) : null}
        </div>
      ) : null}
      {searching && frame.layout !== 'glance' ? <SearchDim key="dim" plain={!wide} canvas={canvasGlass} onLeave={store.nav.closeSearch} /> : null}
      {places.backPill && backTo ? (
        <div key="back-pill" className={styles.part} style={fading(posed('back-pill', boxStyle(places.backPill)), through.backPill)} data-part="back-pill">
          {/* Over the iPhone Warning sheet the dialog holds the focus: the pill is no stop, and a tap on it is a tap outside, which closes the sheet (the store's `escape`). */}
          <BackPill
            s={frame.s}
            word={copy.tab[backTo as Tab]}
            onBack={route === 'warning' && frame.layout === 'iphone' ? store.escape : store.nav.back}
            stop={!(route === 'warning' && frame.layout === 'iphone')}
          />
        </div>
      ) : null}
      {/* LAB (step 2): in a change of size between a pill at the foot and a pill at the top the pill is two parts, each in its layout's own type and size at its rest place (slide.ts, `pills`). */}
      {visitorNavigation ? (
        places.tabPill && <VisitorPill key="visitor-nav" frame={frame} place={places.tabPill}
          navigation={visitorNavigation} reduced={reducedMotion} dimmed={searching} />
      ) : slide?.pills ? (
        ([['was:tab-pill', slide.pills.was], ['tab-pill', slide.pills.here]] as const).map(([name, pill]) => (pill ? (
          <div
            key={name}
            className={`${styles.part} ${layoutClass(pill.layout === 'desktop' || pill.layout === 'ipad' ? pill.layout : 'iphone')}${near}`}
            style={arriving({ left: pill.x, top: pill.y, height: CONTROL.pillHeight * pill.s, transform: 'translateX(-50%)', ...(name === 'tab-pill' ? {} : { pointerEvents: 'none' as const }), ['--s' as string]: pill.s })}
            data-part={name}
            aria-hidden={name === 'tab-pill' ? undefined : 'true'}
            ref={name === 'tab-pill' ? undefined : (element) => element?.setAttribute('inert', '')}
          >
            <TabPill s={pill.s} tabs={TABS} lit={tab} litWord={litWord} dimmed={searching} focusable={scenePresented && name === 'tab-pill'} onTab={name === 'tab-pill' ? store.openTab : () => undefined} />
          </div>
        ) : null))
      ) : places.tabPill ? (
        <div key="tab-pill" className={`${styles.part}${near}`} style={fadingPill(posed('tab-pill', boxStyle(places.tabPill)), leaves.tabPill * pillFade.own)} data-part="tab-pill">
          <TabPill s={frame.s} tabs={TABS} lit={tab} litWord={litWord} dimmed={searching} focusable={scenePresented} onTab={store.openTab} fills={tabFills} flatLit={earlyLit} />
        </div>
      ) : null}
      {places.searchField ? (
        <div key="search-field" className={styles.part} style={searchStyle('search-field', places.searchField)} data-part="search-field">
          <SearchField
            s={frame.s}
            open={visitorNavigation ? undefined : slide?.('search-field')?.open}
            phone={frame.layout !== 'desktop' && frame.layout !== 'ipad'}
            words={copy.searchField}
            value={held.q}
            inUse={searching}
            onOpen={() => (walked.current ? undefined : store.nav.openSearch())}
            onType={(text) => {
              if (store.address().route !== 'search') {
                fromField.current = true;
                store.nav.openSearch();
              }
              store.nav.set({ q: text }, 'replace');
            }}
            clearWord={controlName('clear')}
            onClear={() => {
              // The field keeps the focus and Search stays open: the visitor goes on typing.
              store.nav.set({ q: '' }, 'replace');
              field.current?.focus();
            }}
            field={field}
            caret={store.address().mode === 'capture'}
          />
        </div>
      ) : null}
      {places.cancel ? (
        <div key="cancel" className={styles.part} style={searchStyle('own:cancel', places.cancel)} data-part="own:cancel">
          <CancelWord word={copy.action.cancel} onCancel={store.nav.closeSearch} />
        </div>
      ) : null}
      {places.searchButton ? (
        <div key="search-field" className={styles.part} style={searchStyle('search-field', places.searchButton)} data-part="search-field">
          {/* LAB (step 2): in a change of size to or from a layout with the field, the button is the field at its least width. */}
          {!visitorNavigation && slide?.('search-field')?.open !== undefined ? (
            <SearchField s={frame.s} open={slide('search-field')!.open} words={copy.searchField} value="" inUse={false} onOpen={() => undefined} onType={() => undefined} clearWord={controlName('clear')} onClear={() => undefined} field={field} />
          ) : (
            <SearchButton s={frame.s} words={copy.searchField} onOpen={openByButton} />
          )}
        </div>
      ) : null}
      {visitorBody ? null : <>
      {crossing && beforeDefinition && beforeProps ? (
        <div key="late-before" className={styles.under} style={{ opacity: lateNow.before }} data-late-before="" aria-hidden="true" ref={(element) => element?.setAttribute('inert', '')}>
          <ScreenHost definition={beforeDefinition} props={beforeProps} land={land} shownOf={stoodShown} />
        </div>
      ) : null}
      {otherDefinition && otherProps ? (
        <div key="move-other" className={styles.under} data-move-other={otherProps.address.place} data-fade-other={fade ? fade.otherShare.toFixed(3) : undefined} aria-hidden="true" ref={(element) => element?.setAttribute('inert', '')}>
          {otherPlaces && otherThrough && otherPlaces.backPill && otherBack && otherThrough.backPill < 1 ? (
            <div className={styles.part} style={fading(boxStyle(otherPlaces.backPill), otherThrough.backPill)} data-other-part="back-pill">
              <BackPill s={frame.s} word={copy.tab[otherBack as Tab]} onBack={() => undefined} />
            </div>
          ) : null}
          <ScreenHost definition={otherDefinition} props={otherProps} share={fade ? fade.otherShare : 1} land={land} />
          {!visitorNavigation && otherPlaces && otherRoute && otherPlaces.tabPill && pillFade.other !== null ? (
            <div className={`${styles.part}${near}`} style={fading(boxStyle(otherPlaces.tabPill), pillFade.other)} data-other-part="tab-pill">
              <TabPill s={frame.s} tabs={TABS} lit={otherRoute === 'search' ? store.tab() : tabOfRoute(otherRoute)} dimmed={false} focusable={false} onTab={() => undefined} />
            </div>
          ) : null}
          {otherPlaces && otherThrough && otherPlaces.bottomRow && otherThrough.bottomRow < 1 ? (
            <div className={styles.part} style={fading(boxStyle(otherPlaces.bottomRow), otherThrough.bottomRow)} data-other-part="bottom-row">
              <BottomRow s={frame.s} phone={phone} pages={PAGES} lit={otherProps.address.route as (typeof READING_PAGES)[number]} onPage={() => undefined} fit={rowFitOf(otherPlaces.bottomRow, otherProps.address.route)} />
            </div>
          ) : null}
        </div>
      ) : null}
      <ScreenHost key={definition.route} definition={definition} props={screenProps} share={(crossing ? lateNow.numbers : 1) * (fade ? fade.own : 1) * cover} land={land} slide={slide} pose={route === 'warning' ? sheetPose : null} shownOf={ownShown} saidRow={searching ? litRowNow : undefined} />
      {places.bottomRow ? (
        <div key="bottom-row" className={styles.part} style={fading(posed('bottom-row', boxStyle(places.bottomRow)), through.bottomRow * leaves.bottomRow)} data-part="bottom-row">
          <BottomRow s={frame.s} phone={phone} pages={PAGES} lit={route as (typeof READING_PAGES)[number]} onPage={(page) => store.nav.go(page)} fit={rowFitOf(places.bottomRow, route)} />
        </div>
      ) : null}
      {/* The Warning sheet on its way while the frame stands on Storm's side (sheet.ts): over every part and control of Storm's, out of reach. */}
      {sheetOver && sheetNow && sheetProps ? (
        <div key="sheet-over" className={styles.under} data-sheet-over={sheetNow.way.toFixed(3)} aria-hidden="true" ref={(element) => element?.setAttribute('inert', '')}>
          <ScreenHost key="sheet-over" definition={SCREENS.warning} props={sheetProps} only={SHEET_PART} pose={sheetPose} land={land} />
        </div>
      ) : null}
      </>}
      {reviewing && menuShown ? (
        <Review
          frame={frame}
          address={held}
          screens={REVIEW_SCREENS}
          kinds={kinds}
          savedPlaces={values.ids('place')}
          recordedDays={recordedDays}
          onChange={store.review}
        />
      ) : null}
      {!visitorBody && noPicture !== null ? (
        <NoPicture words={noPicture} left={frame.area.x + frame.margin} width={frame.area.width - 2 * frame.margin} top={frame.top} bottom={frame.foot} />
      ) : null}
      {deviceBarsNow && deviceBarsNow.statusTop !== null ? (
        <div className={styles.statusBar} style={{ top: deviceBarsNow.statusTop }} data-chrome="status-bar" aria-hidden="true">
          <span className={styles.statusClock}>{statusClock(worldMinutes)}</span>
          <span className={styles.statusSigns}>
            <span className={styles.statusSign} style={{ width: 17 }} />
            <span className={styles.statusSign} style={{ width: 15 }} />
            <span className={styles.statusSign} style={{ width: 25 }} />
          </span>
        </div>
      ) : null}
      {deviceBarsNow && deviceBarsNow.homeBottom !== null ? (
        <div className={styles.homeBar} style={{ bottom: deviceBarsNow.homeBottom }} data-chrome="home-bar" aria-hidden="true" />
      ) : null}
    </div>
    </LooksWorn.Provider>
    </LookShown.Provider>
    </FocusShown.Provider>
    </LookTime.Provider>
  );
}
