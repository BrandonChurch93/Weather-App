// The store and the addresses (kit/spec/SCREENS.md R06 to R08; kit/05-ARCHITECTURE.md, The state).
import { describe, expect, it, vi } from 'vitest';
import { chooseWriteForm, parseAddress, ROUTES, writeAddress } from '../src/app/address';
import { BACK_TREE, createStore, type StoreHost } from '../src/app/store';
import type { AppConfig } from '../src/core/config';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');

function fakeHost(start: string) {
  const history = [start];
  let at = 0;
  let moved: (() => void) | null = null;
  const host: StoreHost = {
    href: () => new URL(history[at], 'http://host.test').href,
    push(url) {
      history.splice(at + 1);
      history.push(url);
      at += 1;
    },
    replace(url) {
      history[at] = url;
    },
    listen(callback) {
      moved = callback;
      return () => {
        moved = null;
      };
    },
  };
  return {
    host,
    history,
    now: () => history[at],
    browserBack() {
      at -= 1;
      moved?.();
    },
    /** A script's `location.hash = ...`: a new entry whose query before the `#` stays as it was. */
    setHash(hash: string) {
      const url = new URL(history[at], 'http://host.test');
      history.splice(at + 1);
      history.push(`${url.pathname}${url.search}${hash}`);
      at += 1;
      moved?.();
    },
  };
}

const open = (start: string, form = chooseWriteForm(new URL(start, 'http://host.test').pathname)) => {
  const fake = fakeHost(start);
  const store = createStore(config, fake.host, form, new URL(start, 'http://host.test').pathname);
  store.subscribe(() => undefined);
  return { ...fake, store };
};

describe('explicit place selections', () => {
  it('delegates to the visitor without also navigating to a shared address', () => {
    const { store } = open('#/places', 'hash')
    const select = vi.fn()
    const go = vi.spyOn(store.nav, 'go')
    store.onSelectPlace(select)
    store.nav.selectPlace!('seattle-wa')
    store.nav.selectPlace!('here')
    expect(select.mock.calls).toEqual([['seattle-wa'], ['here']])
    expect(go).not.toHaveBeenCalled()
  })

  it('still opens Now at the chosen place when there is no visitor handler', () => {
    const { store } = open('#/places', 'hash')
    const go = vi.spyOn(store.nav, 'go')
    store.nav.selectPlace!('seattle-wa')
    expect(go).toHaveBeenCalledExactlyOnceWith('now', { place: 'seattle-wa' })
  })
})

describe('R07, the two forms of an address', () => {
  it('reads every route as a real path and as the same name after #/', () => {
    for (const route of ROUTES) {
      const name = route === 'now' ? '' : route;
      expect(parseAddress(`/${name}`, config).route).toBe(route);
      expect(parseAddress(`/a/long/path/index.html#/${name}`, config).route).toBe(route);
      expect(parseAddress(`/a/long/path/#/${name}`, config).route).toBe(route);
    }
  });
  it('reads the query before the # and inside it; the one inside wins', () => {
    const address = parseAddress('/x/index.html?layer=wind&step=3#/map?step=7', config);
    expect([address.route, address.layer, address.step]).toEqual(['map', 'wind', 7]);
  });
  it('an address the app does not know draws Now, in either form', () => {
    expect(parseAddress('/nowhere', config).route).toBe('now');
    expect(parseAddress('/x/index.html#/nowhere', config).route).toBe('now');
    expect(parseAddress('/x/index.html#map', config).route).toBe('now');
  });
  it('writes real paths only where the host was seen to rewrite', () => {
    expect(chooseWriteForm('/map')).toBe('path');
    expect(chooseWriteForm('/sources/')).toBe('path');
    expect(chooseWriteForm('/')).toBe('hash');
    expect(chooseWriteForm('/', true)).toBe('path');
    expect(chooseWriteForm('/index.html')).toBe('hash');
    expect(chooseWriteForm('/a/long/path/index.html')).toBe('hash');
    expect(chooseWriteForm('/a/long/path/map')).toBe('hash');
    expect(chooseWriteForm('/a/long/path/', true)).toBe('hash');
  });
  it('what it writes in either form reads back as the same address', () => {
    for (const route of ROUTES) {
      const address = parseAddress(`/${route === 'now' ? '' : route}?place=boise-id&kind=snow&size=ipad&chrome=1`, config);
      expect(parseAddress(writeAddress(address, 'path'), config)).toEqual(address);
      const hashed = writeAddress(address, 'hash', '/a/long/path/index.html');
      expect(hashed.startsWith('/a/long/path/index.html?')).toBe(true);
      expect(hashed.endsWith(`#/${route === 'now' ? '' : route}`)).toBe(true);
      expect(parseAddress(hashed, config)).toEqual(address);
    }
  });
  it('navigating on a host that does not rewrite keeps the page path and writes after #/', () => {
    const { store, now } = open('/a/long/path/index.html?size=iphone');
    store.nav.go('map', { layer: 'wind' });
    expect(now()).toBe('/a/long/path/index.html?layer=wind&size=iphone#/map');
    store.openTab('now');
    expect(now()).toBe('/a/long/path/index.html?size=iphone#/');
  });
  it('navigating on a host seen to rewrite writes real paths', () => {
    const { store, now } = open('/map');
    store.nav.go('storm', { storm: 'atlanta-1' });
    expect(now()).toBe('/storm?storm=atlanta-1');
  });
});

describe('the address is the only holder of its state', () => {
  it('every navigation call lands in the address, and the address alone gives the same state back', () => {
    const { store, now } = open('/map');
    store.nav.set({ layer: 'cloud', step: 5, view: '39.74,-104.99,8.00' });
    store.nav.go('places', { page: 2 });
    store.nav.go('wind', { place: 'boise-id' });
    expect(parseAddress(now(), config)).toEqual(store.address());
    expect(store.address()).toMatchObject({ route: 'wind', place: 'boise-id', page: 1, layer: 'rain', step: 0, view: null });
  });
  it('a route keeps only the queries it reads; the place in view and the queries of the whole app stay', () => {
    const { store } = open('/map?layer=wind&step=4&place=boise-id&kind=snow&size=ipad&chrome=1&state=offline');
    store.nav.go('storm', { storm: 's1' });
    expect(store.address()).toMatchObject({ route: 'storm', storm: 's1', layer: 'rain', step: 0, place: 'boise-id', kind: 'snow', chrome: true, state: 'offline' });
    expect(store.address().size.name).toBe('ipad');
    store.nav.go('warning', { storm: 's1' });
    store.nav.go('now');
    expect(store.address().storm).toBeNull();
  });
  it('typing replaces the address and leaves no step in history', () => {
    const { store, history } = open('/');
    store.nav.openSearch();
    const steps = history.length;
    store.nav.set({ q: 'd' }, 'replace');
    store.nav.set({ q: 'de' }, 'replace');
    expect(history.length).toBe(steps);
    expect(store.address().q).toBe('de');
  });
  it("the browser's own Back follows history", () => {
    const { store, browserBack } = open('/');
    store.nav.go('wind');
    store.nav.go('moon');
    browserBack();
    expect(store.address().route).toBe('wind');
  });
  it('the mode belongs to the page and outlives every address', () => {
    const { store } = open('/?mode=capture&size=iphone');
    store.load('/map?layer=wind');
    expect(store.address()).toMatchObject({ route: 'map', layer: 'wind', mode: 'capture', data: 'showcase' });
  });
});

describe('R08, Back goes up a fixed tree', () => {
  it('Tonight, This week and the five reading pages go to Now; Storm and Warning to the Map; Sources to Places', () => {
    expect(BACK_TREE).toEqual({
      tonight: 'now', week: 'now', wind: 'now', humidity: 'now', pressure: 'now', sun: 'now', moon: 'now',
      storm: 'map', warning: 'map', sources: 'places',
    });
    for (const route of ROUTES) {
      const { store } = open(`/${route === 'now' ? '' : route}`);
      const up = store.backTo();
      store.nav.back();
      expect(store.address().route).toBe(up ?? route);
    }
  });
  it('Back does not follow history: Wind, then Moon, then Back is Now', () => {
    const { store } = open('/wind');
    store.nav.go('moon');
    store.nav.back();
    expect(store.address().route).toBe('now');
  });
  it('Now, the Map, Places and Search have no Back pill', () => {
    for (const route of ['', 'map', 'places', 'search']) expect(open(`/${route}`).store.backTo()).toBeNull();
  });
});

describe('the tab pill', () => {
  it('the tab lit follows the journey table', () => {
    const lit: Record<string, string> = {
      now: 'now', tonight: 'now', week: 'now', wind: 'now', humidity: 'now', pressure: 'now', sun: 'now', moon: 'now',
      map: 'map', storm: 'map', warning: 'map', places: 'places', sources: 'places', search: 'now',
    };
    for (const route of ROUTES) expect(open(`/${route === 'now' ? '' : route}`).store.tab(), route).toBe(lit[route]);
  });
  it('on Search the tab lit is that of the screen underneath', () => {
    const { store } = open('/map');
    store.nav.openSearch();
    expect([store.address().route, store.tab(), store.under()]).toEqual(['search', 'map', 'map']);
  });
  it('another tab opens its root; the lit tab on a sub-screen returns to the root; on the root it does nothing', () => {
    const { store, history } = open('/wind');
    store.openTab('now');
    expect(store.address().route).toBe('now');
    const steps = history.length;
    store.openTab('now');
    expect(history.length).toBe(steps);
    store.openTab('places');
    expect(store.address().route).toBe('places');
  });
  it('the Map tab reopens the map where it was left: same layer, view and step', () => {
    const { store } = open('/map?layer=wind&step=7&view=39.74,-104.99,8.00');
    store.openTab('now');
    expect(store.address()).toMatchObject({ layer: 'rain', step: 0, view: null });
    store.openTab('map');
    expect(store.address()).toMatchObject({ route: 'map', layer: 'wind', step: 7, view: '39.74,-104.99,8.00' });
    store.nav.go('storm', { storm: 's1' });
    store.nav.back();
    expect(store.address()).toMatchObject({ route: 'map', layer: 'wind', step: 7 });
  });
});

describe('Search and the Escape key', () => {
  it('Search opens over a screen and closes back to it', () => {
    const { store } = open('/week?place=boise-id');
    store.nav.openSearch();
    store.nav.set({ q: 'atl' }, 'replace');
    store.nav.closeSearch();
    expect(store.address()).toMatchObject({ route: 'week', place: 'boise-id', q: '' });
  });
  it('Search opened by its own address closes to Now', () => {
    const { store } = open('/search?q=den');
    expect(store.address().q).toBe('den');
    store.nav.closeSearch();
    expect(store.address().route).toBe('now');
  });
  it('Escape closes the Warning sheet, leaves Search, or presses the Back pill', () => {
    const warning = open('/warning?storm=s1').store;
    warning.escape();
    expect(warning.address()).toMatchObject({ route: 'storm', storm: 's1' });
    warning.escape();
    expect(warning.address().route).toBe('map');
    const search = open('/sun').store;
    search.nav.openSearch();
    search.escape();
    expect(search.address().route).toBe('sun');
    search.escape();
    expect(search.address().route).toBe('now');
    search.escape();
    expect(search.address().route).toBe('now');
  });
});

describe('"Use my location" (R31)', () => {
  it('the ask goes to whoever took it, once a press, and with nobody there nothing happens', () => {
    const { store } = open('/search');
    expect(() => store.nav.askLocation()).not.toThrow();
    let asked = 0;
    store.onAskLocation(() => {
      asked += 1;
    });
    store.nav.askLocation();
    store.nav.askLocation();
    expect(asked).toBe(2);
    expect(store.address().route).toBe('search');
  });
});

describe('the saved places\' three acts (DATA 9.4)', () => {
  it('save, remove and move go to whoever took them, as they were asked; with nobody there nothing happens', () => {
    const { store } = open('/places');
    expect(() => store.nav.savePlace('seattle-wa')).not.toThrow();
    const acts: unknown[] = [];
    store.onSavedPlaces((act) => acts.push(act));
    store.nav.savePlace('seattle-wa');
    store.nav.movePlace('seattle-wa', 0);
    store.nav.removePlace('seattle-wa');
    expect(acts).toEqual([
      { act: 'save', place: 'seattle-wa' },
      { act: 'move', place: 'seattle-wa', index: 0 },
      { act: 'remove', place: 'seattle-wa' },
    ]);
    expect(store.address().route).toBe('places');
  });
  it('a move goes to a whole position from 0; an id the address could not write, or a position that is no number, is dropped', () => {
    const { store } = open('/places');
    const acts: unknown[] = [];
    store.onSavedPlaces((act) => acts.push(act));
    store.nav.movePlace('nampa-id', 2.7);
    store.nav.movePlace('nampa-id', -3);
    store.nav.movePlace('nampa-id', Number.NaN);
    store.nav.savePlace('Not A Place');
    store.nav.removePlace('');
    expect(acts).toEqual([
      { act: 'move', place: 'nampa-id', index: 2 },
      { act: 'move', place: 'nampa-id', index: 0 },
    ]);
  });
});

describe('the places last opened (R31)', () => {
  it('a place the visitor puts in view is the newest; one already in the list moves to the front; six at most', () => {
    const { store } = open('/');
    expect(store.opened()).toEqual([]);
    store.nav.go('now', { place: 'seattle-wa' });
    store.nav.go('now', { place: 'atlanta-ga' });
    expect(store.opened()).toEqual(['atlanta-ga', 'seattle-wa']);
    store.nav.go('now', { place: 'seattle-wa' });
    expect(store.opened()).toEqual(['seattle-wa', 'atlanta-ga']);
    for (const place of ['a-aa', 'b-bb', 'c-cc', 'd-dd', 'e-ee']) store.nav.go('now', { place });
    expect(store.opened()).toEqual(['e-ee', 'd-dd', 'c-cc', 'b-bb', 'a-aa', 'seattle-wa']);
  });
  it('a change of screen with the same place adds nothing, and the place the page loaded with is not one', () => {
    const { store } = open('/wind?place=boise-id');
    store.nav.go('map');
    store.nav.openSearch();
    store.nav.closeSearch();
    expect(store.opened()).toEqual([]);
  });
  it('the list the device kept is taken once, without repeats, six at most', () => {
    const { store } = open('/');
    store.seedOpened(['a-aa', 'b-bb', 'a-aa', 'c-cc', 'd-dd', 'e-ee', 'f-ff', 'g-gg']);
    expect(store.opened()).toEqual(['a-aa', 'b-bb', 'c-cc', 'd-dd', 'e-ee', 'f-ff']);
    store.nav.go('now', { place: 'c-cc' });
    expect(store.opened()).toEqual(['c-cc', 'a-aa', 'b-bb', 'd-dd', 'e-ee', 'f-ff']);
  });
});

describe('D86, the edit state of Places has an address', () => {
  it('reads /places?edit=1 as editing; absent, or on another route, it is not', () => {
    expect(parseAddress('/places?edit=1', config).editing).toBe(true);
    expect(parseAddress('/places', config).editing).toBe(false);
    expect(parseAddress('/places?edit=0', config).editing).toBe(false);
    expect(parseAddress('/sources?edit=1', config).editing).toBe(false);
    expect(parseAddress('/x/index.html#/places?edit=1', config).editing).toBe(true);
  });
  it('the setter writes the address with replace, and takes the word away again', () => {
    const { store, history, now } = open('/places');
    store.nav.setEditing(true);
    expect(store.address().editing).toBe(true);
    expect(now()).toContain('edit=1');
    expect(history.length).toBe(1);
    store.nav.setEditing(false);
    expect(store.address().editing).toBe(false);
    expect(now()).not.toContain('edit');
    expect(history.length).toBe(1);
  });
  it('leaving Places ends it, and off Places the setter does nothing', () => {
    const { store, history, now } = open('/places?edit=1');
    expect(store.address().editing).toBe(true);
    store.nav.go('sources');
    expect(store.address().editing).toBe(false);
    expect(now()).not.toContain('edit');
    const before = history.length;
    store.nav.setEditing(true);
    expect(store.address().editing).toBe(false);
    expect(history.length).toBe(before);
  });
});

describe('an address set from outside (the lead, Dec 5, 2026, 7:07 AM MT)', () => {
  it('a hash set by a script on Places in its edit state leaves no edit=1 in the bar', () => {
    const { store, now, setHash } = open('/index.html?edit=1#/places');
    expect(store.address().editing).toBe(true);
    setHash('#/');
    expect(store.address().route).toBe('now');
    expect(store.address().editing).toBe(false);
    expect(now()).toBe('/index.html#/');
    setHash('#/places');
    expect(store.address().editing).toBe(false);
    expect(now()).toBe('/index.html#/places');
  });

  it('keeps the queries of the whole app and the route\'s own', () => {
    const { store, now, setHash } = open('/index.html?place=nampa&kind=rain&q=Sea#/search');
    setHash('#/map?layer=wind');
    expect(store.address().route).toBe('map');
    expect(store.address().q).toBe('');
    expect(store.address().layer).toBe('wind');
    expect(store.address().place).toBe('nampa');
    expect(store.address().kind).toBe('rain');
    expect(now()).not.toContain('q=');
    expect(now()).toContain('place=nampa');
  });

  it('leaves the bar alone when it names no query of another route', () => {
    const { now, setHash } = open('/index.html?place=nampa&debug=shaders#/');
    setHash('#/wind');
    expect(now()).toBe('/index.html?place=nampa&debug=shaders#/wind');
  });
});
