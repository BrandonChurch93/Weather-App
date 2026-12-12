// SCREENS.md 5: each of the eleven states, forced by `state=`, shows exactly
// the words of the table on the screen that carries them, and the data note
// of R49. The words are compared with the specification's own, written out
// here, so a slip in the copy table or in the frame both fail.
import { describe, expect, it } from 'vitest';
import type { Route } from '../src/app/address';
import { addressDrawn, routeDrawn, STATE_NAMES, stateView, stormless } from '../src/ui/frame/states';
import type { Value, Values } from '../src/ui/screens/contract';

const value = (text: string): Value => ({ text, spoken: text, raw: text });
const values = (state: string | null, more: Partial<Values> = {}, stored = false): Values => ({
  get: (name) => (stored && name === 'now.temp' ? value('64°') : stored && name === 'storm.untilTime' ? value('11:00 PM EDT') : undefined),
  count: () => 0,
  ids: () => [],
  mode: 'showcase',
  state,
  ...more,
});
const ROUTES: Route[] = ['now', 'tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'map', 'storm', 'warning', 'search', 'places', 'sources'];
const at = (route: Route, state: string, more: Partial<Values> = {}, stored = false) => stateView({ route, state }, values(state, more, stored));
const wordsOn = (state: string, more: Partial<Values> = {}, stored = false) =>
  Object.fromEntries(ROUTES.map((route) => [route, at(route, state, more, stored).words] as const).filter(([, words]) => words.length > 0));
const updated: Partial<Values> = { updated: (of) => value(of === 'storm' ? '9:20 PM EDT' : '6:12 PM') };

describe('the eleven states of section 5', () => {
  it('are eleven, by the names `state=` takes', () => {
    expect(STATE_NAMES).toEqual(['first-open', 'loading', 'location-off', 'outside-us', 'offline', 'stale', 'source-down', 'no-storm', 'no-places', 'no-match', 'storm-ended']);
  });
  it('an unknown name, or none, is no state', () => {
    expect(at('now', 'spinner').name).toBeNull();
    expect(stateView({ route: 'now', state: null }, values(null))).toEqual({ name: null, words: [], slot: null, note: null, bare: false });
  });
  it('first-open and loading: "Reading the sky." where the condition (Now) or the headline (Map, Places) goes', () => {
    for (const state of ['first-open', 'loading']) {
      expect(wordsOn(state)).toEqual({ now: ['Reading the sky.'], map: ['Reading the sky.'], places: ['Reading the sky.'] });
      expect(at('now', state).slot).toBe('condition');
      expect(at('map', state).slot).toBe('headline');
    }
    expect(at('now', 'first-open').bare).toBe(true);
    expect(at('now', 'loading').bare).toBe(false);
  });
  it('location-off and outside-us: one line of plain type in Search', () => {
    expect(wordsOn('location-off')).toEqual({ search: ['Location is off. Search a city instead.'] });
    expect(wordsOn('outside-us')).toEqual({ search: ['No forecast for where you are. Search a city instead.'] });
    expect(at('search', 'outside-us').slot).toBe('list');
  });
  it('offline: the note with stored data, the two lines with none', () => {
    // Restated Dec 12, 2026: the line held that Now alone says the two lines. The Map and Places now say them where their
    // headline goes, and every other page of weather is drawn as one of those three, so each is asked for the same two.
    const lines = ['No connection.', 'The weather returns when you are back online.'];
    // Restated again Dec 12, 2026: the line left Search out with Sources. Search now says the first line where its rows go
    // (the second is wider than the list's glass on Desktop).
    expect(wordsOn('offline')).toEqual(Object.fromEntries(ROUTES.filter((route) => route !== 'sources').map((route) => [route, route === 'search' ? lines.slice(0, 1) : lines])));
    expect(at('search', 'offline').slot).toBe('list');
    expect(at('search', 'offline', updated, true).words).toEqual([]);
    expect(at('map', 'offline').slot).toBe('headline');
    expect(at('week', 'offline').slot).toBe('hero');
    expect(at('now', 'offline').slot).toBe('hero');
    // RESTATED Dec 12, 2026 (was: `toEqual({})`, no page says a state's words while the weather is held). Places now says
    // the first line where its headline goes when no headline of the values stands there (it shows no note, R49, and was
    // SEEN live with no word on it).
    expect(wordsOn('offline', updated, true)).toEqual({ places: ['No connection.'] });
    expect(at('now', 'offline', updated, true).note).toBe('No connection · Updated 6:12 PM');
    expect(at('wind', 'offline', updated, true).note).toBe('No connection · Updated 6:12 PM');
    // The Map: the note alone (its time is in the stamp, R49); Places, Search and Sources show no note.
    expect(at('map', 'offline', updated, true).note).toBe('No connection');
    for (const route of ['places', 'search', 'sources'] as Route[]) expect(at(route, 'offline', updated, true).note, route).toBeNull();
  });
  it('stale: the Updated words on a reading, two lines when Now has no value left', () => {
    expect(at('wind', 'stale', updated, true).note).toBe('Updated 6:12 PM');
    expect(at('storm', 'stale', updated, true).note).toBe('Updated 9:20 PM EDT');
    expect(wordsOn('stale')).toEqual({ now: ['No weather for this place right now.', 'Trying again.'] });
  });
  it('source-down: one of the four notes, also on the Map', () => {
    const notes = { forecast: 'Forecast unavailable', 'rain-map': 'Rain map unavailable', radar: 'Radar unavailable', warnings: 'Warnings unavailable' } as const;
    for (const [down, note] of Object.entries(notes)) {
      expect(at('now', 'source-down', { down: down as keyof typeof notes }, true).note).toBe(note);
      expect(at('map', 'source-down', { down: down as keyof typeof notes }, true).note).toBe(note);
    }
    expect(wordsOn('source-down', { down: 'forecast' }, true)).toEqual({});
  });
  // SEEN on a live page, Dec 12, 2026, 6:49 AM MT, the weather service not answering on a first visit: Now was a place line,
  // "Forecast unavailable" and the sunrise over an empty page (iPhone 393x852: nothing else at all).
  it('source-down with the forecast failing and nothing stored: Now says its two lines where the hero goes, and keeps the note', () => {
    const view = at('now', 'source-down', { down: 'forecast' });
    expect(view.words).toEqual(['No weather for this place right now.', 'Trying again.']);
    expect(view.slot).toBe('hero');
    expect(view.note).toBe('Forecast unavailable');
    expect(view.bare).toBe(false);
    expect(wordsOn('source-down', { down: 'forecast' })).toEqual({ now: ['No weather for this place right now.', 'Trying again.'] });
    // Another source failing, or a temperature held: no words, as before.
    for (const down of ['rain-map', 'radar', 'warnings'] as const) expect(at('now', 'source-down', { down }).words).toEqual([]);
    expect(at('now', 'source-down', { down: 'forecast' }, true).words).toEqual([]);
    expect(at('now', 'source-down').words).toEqual([]);
  });
  it('R49: Search, Places and the Sources page show no note, in any state', () => {
    for (const state of STATE_NAMES) for (const route of ['search', 'places', 'sources'] as Route[]) expect(at(route, state, { ...updated, down: 'radar' }, true).note).toBeNull();
  });
  it('offline with nothing stored: no page is wordless', () => {
    // SEEN live with every outside call cut, Dec 12, 2026: the Map with no word of why, Places and This week their titles alone.
    const lines = ['No connection.', 'The weather returns when you are back online.'];
    for (const route of ['map', 'places'] as Route[]) {
      expect(at(route, 'offline').words, route).toEqual(lines);
      expect(at(route, 'offline').slot, route).toBe('headline');
      expect(at(route, 'offline').bare, route).toBe(true);
      expect(addressDrawn({ route, state: null, storm: null, place: 'denver-co' }, values('offline')).route, route).toBe(route);
    }
    // A page of one place's weather draws Now, whole; a Storm or Warning address the Map.
    for (const route of ['tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon'] as Route[]) {
      const asked = { route, state: null, storm: null, place: 'denver-co' };
      expect(addressDrawn(asked, values('offline')), route).toEqual({ ...asked, route: 'now' });
      expect(stateView(asked, values('offline')).words, route).toEqual(lines);
      expect(stateView(asked, values('offline')).slot, route).toBe('hero');
    }
    for (const route of ['storm', 'warning'] as Route[]) {
      expect(addressDrawn({ route, state: null, storm: 'tx-1', place: 'denver-co' }, { ...values('offline'), count: () => 1 }).route, route).toBe('map');
      expect(stateView({ route, state: null }, { ...values('offline'), count: () => 1 }).words, route).toEqual(lines);
    }
    // Search and Sources stand as asked.
    for (const route of ['search', 'sources', 'now'] as Route[]) expect(addressDrawn({ route, state: null, storm: null, place: 'denver-co' }, values('offline')).route, route).toBe(route);
    // With stored data every address stands as asked, under the note; and under any other state.
    for (const route of ROUTES) {
      const asked = { route, state: null, storm: null, place: 'denver-co' };
      expect(addressDrawn(asked, { ...values('offline', {}, true), count: () => 1 }), route).toBe(asked);
      for (const state of ['stale', 'source-down', 'loading', 'first-open']) expect(addressDrawn(asked, { ...values(state), count: () => 1 }).route, `${route} ${state}`).toBe(route);
    }
    expect(at('map', 'offline', updated, true).words).toEqual([]);
    // RESTATED Dec 12, 2026 (was: `toEqual([])`).
    expect(at('places', 'offline', updated, true).words).toEqual(['No connection.']);
    expect(at('places', 'offline', updated, true).slot).toBe('headline');
  });
  it('no-storm: "Quiet everywhere." on Places, and a Storm or Warning address draws the Map', () => {
    expect(wordsOn('no-storm')).toEqual({ places: ['Quiet everywhere.'] });
    expect(routeDrawn('storm', 'no-storm')).toBe('map');
    expect(routeDrawn('warning', 'no-storm')).toBe('map');
    expect(routeDrawn('storm', 'stale')).toBe('storm');
  });
  it('no storm in the values: a Storm or Warning address draws the Map whatever the state is named', () => {
    // SEEN live, Dec 12, 2026: `#/storm` with no warned storm and a state of the place's own drew Storm's title alone.
    const none = (state: string | null, storms = 0, more: { instantMs?: number | null } = { instantMs: 1 }) => ({ state, count: () => storms, ...more });
    const asked = { route: 'storm' as Route, state: null, storm: 'tx-1', place: 'denver-co' };
    for (const state of [null, 'stale', 'source-down', 'offline', 'location-off', 'outside-us', 'no-storm']) {
      expect(addressDrawn(asked, none(state)), String(state)).toEqual({ ...asked, route: 'map', storm: null });
      expect(addressDrawn({ ...asked, route: 'warning' as Route }, none(state)).route, String(state)).toBe('map');
    }
    // A storm in the values: the address as asked, the same object.
    for (const state of [null, 'stale', 'source-down', 'offline']) expect(addressDrawn(asked, none(state, 1))).toBe(asked);
    // Values still on their way, or a storm that has ended: Storm stays.
    for (const state of ['first-open', 'loading', 'storm-ended']) expect(addressDrawn(asked, none(state))).toBe(asked);
    expect(addressDrawn(asked, none('stale', 0, { instantMs: null }))).toBe(asked);
    expect(addressDrawn(asked, none('stale', 0, {}))).toBe(asked);
    expect(stormless('stale', { instantMs: 1 })).toBe(false);
    // No other address is touched.
    for (const route of ROUTES.filter((r) => r !== 'storm' && r !== 'warning')) expect(addressDrawn({ ...asked, route }, none('stale')).route).toBe(route);
    // The words are the Map's then: no Updated note under `stale` (the Map carries none), the source's note under `source-down`.
    const map = (state: string, more: Partial<Values> = {}) => stateView({ route: 'storm', state: null }, values(state, { instantMs: 1, ...updated, ...more }, true));
    expect(map('stale').note).toBeNull();
    expect(map('source-down', { down: 'warnings' }).note).toBe('Warnings unavailable');
    expect(stateView({ route: 'storm', state: null }, values('stale', { instantMs: 1, count: () => 1, ...updated }, true)).note).toBe('Updated 9:20 PM EDT');
  });
  it('no-places: one line with location on, two with location off', () => {
    expect(wordsOn('no-places')).toEqual({ places: ['No places yet.', 'Search a city to add it here.'] });
    expect(wordsOn('no-places', { locationOn: true })).toEqual({ places: ['Search a city to add it here.'] });
    expect(at('places', 'no-places', { locationOn: true }).slot).toBe('line');
  });
  it('no-match: two lines of plain type in the list', () => {
    expect(wordsOn('no-match')).toEqual({ search: ['No city by that name.', 'Try a city in the United States.'] });
  });
  it('storm-ended: "Ended 11:00 PM EDT" in place of the end line, on Storm and Warning', () => {
    expect(wordsOn('storm-ended', {}, true)).toEqual({ storm: ['Ended 11:00 PM EDT'], warning: ['Ended 11:00 PM EDT'] });
    expect(at('storm', 'storm-ended', {}, true).slot).toBe('end-line');
  });
  it('no state uses an exclamation mark, and every sentence ends in a full stop', () => {
    for (const state of STATE_NAMES) {
      for (const route of ROUTES) {
        const view = at(route, state, { ...updated, down: 'forecast' }, true);
        const bare = at(route, state);
        for (const line of [...view.words, ...bare.words, view.note ?? '']) expect(line).not.toMatch(/!/);
        for (const line of bare.words) expect(line).toMatch(/\.$/);
      }
    }
  });
});
