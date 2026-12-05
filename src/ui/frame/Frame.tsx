// The frame: the interface laid over the world's canvas. It picks the layout
// from its own width and height (R03, R04), draws the shared controls in
// their places and the parts of the screen the address names, and answers
// the Escape and "/" keys.

import { useEffect, useMemo, useRef, useSyncExternalStore, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent } from 'react';
import type { Route } from '../../app/address';
import { READING_PAGES, type Store, type Tab } from '../../app/store';
import { BackPill, BottomRow, SearchButton, SearchField, TabPill } from '../controls/Controls';
import { controlPlaces, type Box } from '../controls/places';
import { nearestControl } from '../controls/Press';
import { FLAT } from '../controls/standIn';
import { copy } from '../copy';
import { frameLayout, type FrameLayout, type Insets, type LayoutName } from '../layout/layout';
import type { ScreenDefinition, ScreenProps, Values } from '../screens/contract';
import { SCREENS } from '../screens/registry';
import { standInScreen } from '../screens/standIn';
import { layoutClass } from '../type';
import { PartView } from './PartView';
import { routeDrawn, stateView } from './states';
import styles from './Frame.module.css';

export interface FrameProps {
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
}

const TABS: readonly { id: Tab; word: string }[] = [
  { id: 'now', word: copy.tab.now },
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

function ScreenHost({ definition, props }: { definition: ScreenDefinition; props: ScreenProps }) {
  const parts = definition.parts(props);
  // Parts of one group share one Tab stop: the first of the group (SCREENS.md 9, Keyboard).
  const first = new Map<string, string>();
  for (const part of parts) if (part.group && part.press && !first.has(part.group)) first.set(part.group, part.name);
  return (
    <>
      {parts.map((part) => (
        <PartView key={part.name} part={part} frame={props.frame} stop={!part.group || first.get(part.group) === part.name} />
      ))}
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

export function Frame({ W, H, insets, store, values, worldMinutes, motionBars, reducedMotion }: FrameProps) {
  const address = useSyncExternalStore(store.subscribe, store.address);
  const before = useRef<LayoutName | null>(null);
  const field = useRef<HTMLInputElement | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  const { top, right, bottom, left } = insets;
  const frame: FrameLayout = useMemo(
    () => frameLayout(W, H, { top, right, bottom, left }, before.current),
    [W, H, top, right, bottom, left],
  );
  before.current = frame.layout;

  const route: Route = address.route;
  const backTo = store.backTo();
  const places = controlPlaces(frame, route, backTo !== null);
  const searching = route === 'search';

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement;
      if (event.key === 'Escape') {
        if (typing) (event.target as HTMLElement).blur();
        store.escape();
        event.preventDefault();
      } else if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        if (field.current) field.current.focus();
        else store.nav.openSearch();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [store]);

  // When a screen opens, focus goes to its title (SCREENS.md 9). Search keeps the field.
  const opened = useRef<Route | null>(null);
  useEffect(() => {
    const inRow = document.activeElement instanceof HTMLElement && document.activeElement.closest('[data-part="bottom-row"]') !== null;
    if (opened.current !== null && opened.current !== route && route !== 'search' && !inRow) {
      if (field.current && document.activeElement === field.current) field.current.blur();
      root.current?.querySelector<HTMLElement>('[data-title]')?.focus({ preventScroll: true });
    }
    opened.current = route;
  }, [route]);

  // Where two touch targets overlap, the tap goes to the control whose drawn centre is nearest.
  const onClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (event.detail === 0 || !root.current) return; // A key press, or a tap already passed on.
    const candidates = Array.from(root.current.querySelectorAll<HTMLElement>('button > [data-target]')).map((target) => ({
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

  const state = stateView(address, values);
  const screenProps: ScreenProps = {
    frame,
    address,
    nav: store.nav,
    values,
    state,
    time: { motionBars, worldMinutes },
    reducedMotion,
  };
  // Glance: the showcase, the temperature and the condition, nothing else: Now's parts, whatever the route.
  // Under `no-storm` a Storm or Warning address draws the Map (SCREENS.md 5).
  const registered = SCREENS[frame.layout === 'glance' ? 'now' : routeDrawn(route, state.name)];
  const definition = registered.not?.includes(frame.layout) ? standInScreen(registered.route, registered.title) : registered;
  const phone = frame.layout === 'iphone' || frame.layout === 'short';

  return (
    <div ref={root} className={`${styles.interface} ${layoutClass(frame.layout === 'desktop' || frame.layout === 'ipad' ? frame.layout : 'iphone')}`} onClickCapture={onClickCapture} onKeyDown={groupKeys} style={{ fontFamily: FLAT.type, ['--s' as string]: frame.s }} data-interface="" data-layout={frame.layout} data-route={route} data-state={state.name ?? undefined} data-scale={frame.s.toFixed(4)}>
      {places.backPill && backTo ? (
        <div key="back-pill" className={styles.part} style={boxStyle(places.backPill)} data-part="back-pill">
          <BackPill s={frame.s} word={copy.backTo(copy.tab[backTo as Tab])} onBack={store.nav.back} />
        </div>
      ) : null}
      {places.tabPill ? (
        <div key="tab-pill" className={styles.part} style={boxStyle(places.tabPill)} data-part="tab-pill">
          <TabPill s={frame.s} tabs={TABS} lit={store.tab()} dimmed={searching} onTab={store.openTab} />
        </div>
      ) : null}
      {places.searchField ? (
        <div key="search-field" className={styles.part} style={boxStyle(places.searchField)} data-part="search-field">
          <SearchField
            s={frame.s}
            words={copy.searchField}
            value={address.q}
            inUse={searching}
            onOpen={store.nav.openSearch}
            onType={(text) => (searching ? store.nav.set({ q: text }, 'replace') : undefined)}
            field={field}
          />
        </div>
      ) : null}
      {places.searchButton ? (
        <div key="search-field" className={styles.part} style={boxStyle(places.searchButton)} data-part="search-field">
          <SearchButton s={frame.s} words={copy.searchField} onOpen={store.nav.openSearch} />
        </div>
      ) : null}
      <ScreenHost key={definition.route} definition={definition} props={screenProps} />
      {places.bottomRow ? (
        <div key="bottom-row" className={styles.part} style={boxStyle(places.bottomRow)} data-part="bottom-row">
          <BottomRow s={frame.s} phone={phone} pages={PAGES} lit={route as (typeof READING_PAGES)[number]} onPage={(page) => store.nav.go(page)} />
        </div>
      ) : null}
      {address.chrome && frame.layout === 'iphone' ? (
        <>
          <div className={styles.statusBar} data-chrome="status-bar" aria-hidden="true">
            <span className={styles.statusClock}>{statusClock(worldMinutes)}</span>
            <span className={styles.statusSigns}>
              <span className={styles.statusSign} style={{ width: 17 }} />
              <span className={styles.statusSign} style={{ width: 15 }} />
              <span className={styles.statusSign} style={{ width: 25 }} />
            </span>
          </div>
          <div className={styles.homeBar} data-chrome="home-bar" aria-hidden="true" />
        </>
      ) : null}
    </div>
  );
}
