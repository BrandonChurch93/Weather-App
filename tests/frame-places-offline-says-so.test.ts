// Places with the connection away and the weather held. SEEN Dec 12, 2026 on a live page, 1408x792: 136 s after every
// outside call was cut, Places held its tab pill, the search field and "Sources", and no word of its own. The state's
// first line now stands where the headline goes, unless a headline of the values stands there already.
import { describe, expect, it } from 'vitest';
import { stateView } from '../src/ui/frame/states';
import type { Value, Values } from '../src/ui/screens/contract';

const value = (text: string): Value => ({ text, spoken: text, raw: text });
const held = (more: Record<string, Value> = {}): Values => ({
  get: (name) => (name === 'now.temp' ? value('34°') : more[name]),
  count: () => 0,
  ids: () => [],
  mode: 'live',
  state: 'offline',
  updated: () => value('9:59 AM'),
});

describe('Places with the connection away and the weather held', () => {
  it('says the first line of the table where the headline goes, and no note', () => {
    const view = stateView({ route: 'places', state: null }, held());
    expect(view.name).toBe('offline');
    expect(view.words).toEqual(['No connection.']);
    expect(view.slot).toBe('headline');
    expect(view.note).toBeNull();
    // The page is not bared: the saved places stand with what is held.
    expect(view.bare).toBe(false);
  });
  it('a headline of the values stands and the state says nothing over it', () => {
    const view = stateView({ route: 'places', state: null }, held({ 'places.headline': value('Thunderstorms over Miami.') }));
    expect(view.words).toEqual([]);
    expect(view.slot).toBeNull();
    expect(view.note).toBeNull();
  });
  it('with nothing held the two lines stand, as before', () => {
    const none: Values = { get: () => undefined, count: () => 0, ids: () => [], mode: 'live', state: 'offline' };
    const view = stateView({ route: 'places', state: null }, none);
    expect(view.words).toEqual(['No connection.', 'The weather returns when you are back online.']);
    expect(view.bare).toBe(true);
  });
  it('Now and the Map keep their notes; Search and Sources say nothing new', () => {
    expect(stateView({ route: 'now', state: null }, held()).note).toBe('No connection · Updated 9:59 AM');
    expect(stateView({ route: 'map', state: null }, held()).note).toBe('No connection');
    expect(stateView({ route: 'search', state: null }, held()).words).toEqual([]);
    expect(stateView({ route: 'sources', state: null }, held()).words).toEqual([]);
  });
});
