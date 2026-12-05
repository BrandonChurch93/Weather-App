// The frame: the interface laid over the world's canvas. It picks the layout
// from its own width and height (R03, R04), draws the shared controls in
// their places and the parts of the screen the address names, and answers
// the Escape and "/" keys.

import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import type { Route } from '../../app/address';
import { READING_PAGES, type Store, type Tab } from '../../app/store';
import { BackPill, BottomRow, SearchButton, SearchField, TabPill } from '../controls/Controls';
import { controlPlaces, type Box } from '../controls/places';
import { FLAT } from '../controls/standIn';
import { copy } from '../copy';
import { frameLayout, type FrameLayout, type Insets, type LayoutName } from '../layout/layout';
import type { ScreenDefinition, ScreenProps, Values } from '../screens/contract';
import { SCREENS } from '../screens/registry';
import { standInScreen } from '../screens/standIn';
import { PartView } from './PartView';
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
  return (
    <>
      {parts.map((part) => (
        <PartView key={part.name} part={part} frame={props.frame} />
      ))}
    </>
  );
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
    if (opened.current !== null && opened.current !== route && route !== 'search') {
      if (field.current && document.activeElement === field.current) field.current.blur();
      root.current?.querySelector<HTMLElement>('[data-title]')?.focus({ preventScroll: true });
    }
    opened.current = route;
  }, [route]);

  const screenProps: ScreenProps = {
    frame,
    address,
    nav: store.nav,
    values,
    time: { motionBars, worldMinutes },
    reducedMotion,
  };
  const registered = SCREENS[route];
  const definition = registered.not?.includes(frame.layout) ? standInScreen(route, registered.title) : registered;
  const phone = frame.layout === 'iphone' || frame.layout === 'short';

  return (
    <div ref={root} className={styles.interface} style={{ fontFamily: FLAT.type }} data-interface="" data-layout={frame.layout} data-route={route} data-scale={frame.s.toFixed(4)}>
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
      {frame.layout === 'glance' ? null : <ScreenHost key={route} definition={definition} props={screenProps} />}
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
