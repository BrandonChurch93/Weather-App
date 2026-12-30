// The store (kit/05-ARCHITECTURE.md, The state; kit/spec/SCREENS.md R06 to
// R08). The address is the only holder of the state it names: every
// navigation call writes a new address and the screen is drawn again from it.
// What the app remembers beside it lasts only while the app is open and is
// never needed to draw an address: where the Map was left, and the screen
// under Search.

import type { AppConfig } from '../core/config';
import { formatQuery, parseAddress, writeAddress, type Address, type Route, type WriteForm } from './address';

// FILM SHOWCASE R37 (Dec 30, 2026): the tabs of the current app (src/app/tabTaps.ts, the visitor's bar): Now, Forecast,
// Map, Places. Tonight and Week are the Forecast tab's two pages, as in the live app; the capture's pill reads the same.
export type Tab = 'now' | 'forecast' | 'map' | 'places';
export type AddressChange = Partial<Pick<Address, 'place' | 'layer' | 'view' | 'step' | 'storm' | 'q' | 'page'>>;

/** R08: Back goes up a fixed tree. A route with no entry has no Back pill. */
export const BACK_TREE: Partial<Record<Route, Route>> = {
  tonight: 'now', week: 'now', wind: 'now', humidity: 'now', pressure: 'now', sun: 'now', moon: 'now',
  storm: 'map', warning: 'map', sources: 'places',
};

/** The tab lit on each route (SCREENS.md 3, the journey). Search takes the tab of the screen underneath. */
const TAB_OF: Record<Exclude<Route, 'search'>, Tab> = {
  now: 'now', tonight: 'forecast', week: 'forecast', wind: 'now', humidity: 'now', pressure: 'now', sun: 'now', moon: 'now',
  map: 'map', storm: 'map', warning: 'map', places: 'places', sources: 'places',
};
/** The tab a screen belongs to. Search has none of its own: it keeps the tab of the screen under it. */
export const tabOfRoute = (route: Exclude<Route, 'search'>): Tab => TAB_OF[route];

export const READING_PAGES = ['wind', 'humidity', 'pressure', 'sun', 'moon'] as const;

/** The window's part in the store, so the store can be tested without one. */
export interface StoreHost {
  href(): string;
  push(url: string): void;
  replace(url: string): void;
  /** Calls back when the browser's own Back or Forward moved. Returns the way to stop. */
  listen(moved: () => void): () => void;
}

export interface Navigation {
  go(route: Route, change?: AddressChange): void;
  /** A visitor chose a result or saved place. Ordinary route changes are read-only. */
  selectPlace(id: string): void;
  set(change: AddressChange, how?: 'push' | 'replace'): void;
  /** Places' edit state (D86): on Places, writes `edit=1` or takes it away, with `replace`. Off Places, nothing. */
  setEditing(editing: boolean): void;
  back(): void;
  openSearch(): void;
  closeSearch(): void;
  href(route: Route, change?: AddressChange): string;
  /** "Use my location" (R31): hands the ask to whoever took it with `onAskLocation`; with nobody there, nothing. */
  askLocation(): void;
  /** The saved places' three acts (DATA 9.4): each goes to whoever took them with `onSavedPlaces`; with nobody there, nothing. */
  savePlace(place: string): void;
  removePlace(place: string): void;
  movePlace(place: string, index: number): void;
}

/** One act on the saved places. */
export type SavedPlacesAct = { act: 'save'; place: string } | { act: 'remove'; place: string } | { act: 'move'; place: string; index: number };

export interface Store {
  address(): Address;
  /** The app takes the ask for the device's position here (the value source answers it). */
  onAskLocation(asked: () => void): void;
  onSelectPlace(selected: (id: string) => void): void;
  /** The app takes the saved places' acts here (the value source's store carries them out). */
  onSavedPlaces(acted: (act: SavedPlacesAct) => void): void;
  /**
   * The Map's view as the runtime's hand holds it and the address does not yet (src/app/mapFingers.ts), or null.
   * Read on the way off the Map: the view is written into the Map's own address first, so the Map reopens on it
   * and the browser's Back finds it.
   */
  onMapView(unwritten: () => string | null): void;
  /** R31: the ids of the places the visitor last put in view, newest first, six at most. A place loaded with the page, or reached by the browser's Back, is not one. */
  opened(): readonly string[];
  /** The list as the device kept it, handed in once when the app starts. */
  seedOpened(ids: readonly string[]): void;
  subscribe(changed: () => void): () => void;
  nav: Navigation;
  /** The tab lit. */
  tab(): Tab;
  /** Where the Back pill goes, or null when the screen has none. */
  backTo(): Route | null;
  /** The tab pill: another tab opens its root; the lit tab on a sub-screen returns to the root; on the root it does nothing. */
  openTab(tab: Tab): void;
  /** The Escape key: close the Warning sheet, leave Search, or press the Back pill. */
  escape(): void;
  /** The route under Search. */
  under(): Route;
  /** The address under Search (the screen underneath and its own queries), for the place in view. */
  underAddress(): Address;
  /** The review menu (SCREENS.md 10): sets any query of the address but the mode. `size` is a preset's name, `WxH`, or null for the window. */
  review(change: Partial<Omit<Address, 'mode' | 'size' | 'review'>> & { sizeName?: string | null }): void;
  /** Reads an address given from outside (`window.drawn.setAddress`). The mode stays the page's. */
  load(address: string): void;
  form(): WriteForm;
  setForm(form: WriteForm): void;
}

/** The queries a route reads (the Addresses table). `place` and the queries of the whole app stay on every route. */
function onlyItsOwn(address: Address): Address {
  const next = { ...address };
  if (next.route !== 'map') Object.assign(next, { layer: 'rain', view: null, step: 0 });
  if (next.route !== 'storm' && next.route !== 'warning') next.storm = null;
  if (next.route !== 'search') next.q = '';
  if (next.route !== 'places') Object.assign(next, { page: 1, editing: false });
  return next;
}

/** The queries only one route reads, by their names in an address (the Addresses table). */
const ROUTE_QUERIES = ['layer', 'view', 'step', 'storm', 'q', 'page', 'edit'] as const;

/** True when `href` names a query of another route than the address's: one the address, written, would not hold. */
function staleQueries(href: string, address: Address): boolean {
  const url = new URL(href, 'http://app.invalid/');
  const inHash = new URLSearchParams(url.hash.includes('?') ? url.hash.slice(url.hash.indexOf('?') + 1) : '');
  const written = new URLSearchParams(formatQuery(address));
  return ROUTE_QUERIES.some((name) => (url.searchParams.has(name) || inHash.has(name)) && !written.has(name));
}

/** R31: "with an empty field the list shows the last six places opened". */
export const OPENED_MOST = 6;

export function createStore(config: AppConfig, host: StoreHost, form: WriteForm, basePath: string): Store {
  let address = parseAddress(host.href(), config);
  let writeForm = form;
  // Remembered while the app is open, and no longer.
  let mapLeft: Pick<Address, 'layer' | 'view' | 'step'> | null = null;
  let underSearch: Address | null = null;
  let askedLocation: (() => void) | null = null;
  let onSelectPlace: ((id: string) => void) | null = null;
  let savedActed: ((act: SavedPlacesAct) => void) | null = null;
  let mapUnwritten: (() => string | null) | null = null;
  /** A place id as the address writes one; a move goes to a whole position from 0. Anything else is dropped, not passed on. */
  const isPlace = (place: string): boolean => /^[a-z0-9-]+$/.test(place);
  /** A view as the address reads one (`lat,lon,span`): anything else is not written. */
  const isMapView = (view: string): boolean => /^-?\d+(\.\d+)?,-?\d+(\.\d+)?,\d+(\.\d+)?$/.test(view);
  // R31: the places the visitor last opened, newest first.
  let opened: string[] = [];
  const listeners = new Set<() => void>();
  let stopListening: (() => void) | null = null;

  const remember = () => {
    if (address.route === 'map') mapLeft = { layer: address.layer, view: address.view, step: address.step };
  };
  remember();

  const tell = () => listeners.forEach((changed) => changed());
  const write = (next: Address) => writeAddress(next, writeForm, basePath);
  const same = (a: Address, b: Address) => write(a) === write(b);

  const commit = (next: Address, how: 'push' | 'replace') => {
    if (same(next, address)) return;
    // Off the Map with a view the hand holds and the address does not: the Map's own entry takes it first.
    if (address.route === 'map' && next.route !== 'map') {
      const view = mapUnwritten?.() ?? null;
      if (view !== null && view !== address.view && isMapView(view)) {
        address = { ...address, view };
        remember();
        host.replace(write(address));
      }
    }
    // A place the visitor put in view is the newest of the places opened (R31): once in the list, six at most.
    if (next.place !== address.place) opened = [next.place, ...opened.filter((id) => id !== next.place)].slice(0, OPENED_MOST);
    address = next;
    remember();
    if (how === 'push') host.push(write(next));
    else host.replace(write(next));
    tell();
  };

  const target = (route: Route, change: AddressChange = {}): Address => {
    let base: Address = { ...address, route };
    // The Map reopens where it was left, unless the call says otherwise.
    if (route === 'map' && address.route !== 'map' && mapLeft) base = { ...base, ...mapLeft };
    return onlyItsOwn({ ...base, ...change });
  };

  const nav: Navigation = {
    selectPlace(id) {
      if (onSelectPlace) onSelectPlace(id);
      else nav.go('now', { place: id });
    },
    go(route, change) {
      commit(target(route, change), 'push');
    },
    set(change, how = 'push') {
      commit(onlyItsOwn({ ...address, ...change }), how);
    },
    setEditing(editing) {
      if (address.route !== 'places' || address.editing === editing) return;
      commit(onlyItsOwn({ ...address, editing }), 'replace');
    },
    back() {
      const up = BACK_TREE[address.route];
      if (up) nav.go(up);
    },
    openSearch() {
      if (address.route === 'search') return;
      underSearch = address;
      nav.go('search');
    },
    closeSearch() {
      if (address.route !== 'search') return;
      const under = underSearch;
      underSearch = null;
      if (under) commit({ ...under, place: address.place }, 'push');
      else nav.go('now');
    },
    askLocation() {
      askedLocation?.();
    },
    savePlace(place) {
      if (isPlace(place)) savedActed?.({ act: 'save', place });
    },
    removePlace(place) {
      if (isPlace(place)) savedActed?.({ act: 'remove', place });
    },
    movePlace(place, index) {
      if (isPlace(place) && Number.isFinite(index)) savedActed?.({ act: 'move', place, index: Math.max(0, Math.floor(index)) });
    },
    href(route, change) {
      return write(target(route, change));
    },
  };

  const under = (): Route => (underSearch ? underSearch.route : 'now');
  const tab = (): Tab => TAB_OF[address.route === 'search' ? (under() as Exclude<Route, 'search'>) : address.route];

  return {
    address: () => address,
    subscribe(changed) {
      listeners.add(changed);
      const stop = listeners.size === 1 ? host.listen(() => {
        address = onlyItsOwn({ ...parseAddress(host.href(), config), mode: address.mode });
        // An address set from outside (a script's `location.hash`, a link typed by hand) may carry a query of the
        // route it left, which the hash form writes before the `#`: the bar is set right, so that going back to
        // that route does not find it (`edit=1` after Places, a `q` after Search).
        if (staleQueries(host.href(), address)) host.replace(write(address));
        if (address.route !== 'search') underSearch = null;
        remember();
        tell();
      }) : null;
      if (stop) stopListening = stop;
      return () => {
        listeners.delete(changed);
        if (listeners.size === 0 && stopListening) {
          stopListening();
          stopListening = null;
        }
      };
    },
    nav,
    tab,
    backTo: () => BACK_TREE[address.route] ?? null,
    openTab(wanted) {
      // The Forecast tab opens on Tonight, as a visitor's does from Now (src/app/tabTaps.ts, `pageOfTab`).
      const root: Route = wanted === 'forecast' ? 'tonight' : wanted;
      if (address.route === root) return;
      nav.go(root);
    },
    onAskLocation(asked) {
      askedLocation = asked;
    },
    onSelectPlace(selected) {
      onSelectPlace = selected;
    },
    onMapView(unwritten) {
      mapUnwritten = unwritten;
    },
    onSavedPlaces(acted) {
      savedActed = acted;
    },
    opened: () => opened,
    seedOpened(ids) {
      opened = [...new Set(ids)].slice(0, OPENED_MOST);
    },
    escape() {
      if (address.route === 'warning') nav.go('storm', { storm: address.storm });
      else if (address.route === 'search') nav.closeSearch();
      else nav.back();
    },
    under,
    underAddress: () => ({ ...(underSearch ?? { ...address, route: 'now' as Route }), place: address.place, q: '', state: address.state }),
    review(change) {
      const { sizeName, ...rest } = change;
      let next: Address = { ...address, ...rest };
      if (sizeName !== undefined) {
        // The size is read as the address reads it, so the menu can write nothing an address cannot hold.
        const url = new URL(write({ ...next, size: { name: null, width: null, height: null } }), 'http://app.invalid');
        if (sizeName !== null) url.searchParams.set('size', sizeName);
        next = { ...next, size: parseAddress(url.pathname + url.search + url.hash, config).size };
      }
      if (next.route !== 'search') underSearch = null;
      commit(onlyItsOwn(next), 'push');
    },
    load(next) {
      const parsed = parseAddress(next, config, address.mode);
      address = { ...parsed, mode: address.mode, data: address.mode === 'capture' || address.mode === 'autopilot' ? 'showcase' : parsed.data };
      if (address.route !== 'search') underSearch = null;
      remember();
      tell();
    },
    form: () => writeForm,
    setForm(next) {
      writeForm = next;
    },
  };
}
/**
 * A host that keeps one word of the query in every address the app writes: a check's own word, which the Addresses
 * table does not hold (`graphics=light`, src/app/graphics/index.ts), stays in the address bar through every change
 * of view, so a reload or a copied link opens as it was asked.
 */
export function keepingWord(host: StoreHost, name: string, value: string): StoreHost {
  const kept = (url: string): string => {
    const mark = url.indexOf('#');
    const head = mark < 0 ? url : url.slice(0, mark), tail = mark < 0 ? '' : url.slice(mark);
    const ask = head.indexOf('?');
    const words = new URLSearchParams(ask < 0 ? '' : head.slice(ask + 1));
    words.set(name, value);
    return `${ask < 0 ? head : head.slice(0, ask)}?${words.toString()}${tail}`;
  };
  return { ...host, push: (url) => host.push(kept(url)), replace: (url) => host.replace(kept(url)) };
}

/** The store's host in a browser window. */
export function windowHost(): StoreHost {
  return {
    href: () => window.location.href,
    push: (url) => window.history.pushState(null, '', url),
    replace: (url) => window.history.replaceState(null, '', url),
    listen(moved) {
      window.addEventListener('popstate', moved);
      window.addEventListener('hashchange', moved);
      return () => {
        window.removeEventListener('popstate', moved);
        window.removeEventListener('hashchange', moved);
      };
    },
  };
}
