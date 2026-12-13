// The field in use on Desktop and iPad (src/ui/frame/panels.ts): above the dim it is handed as the dark glass with
// the lit rim, the look approved Desktop 15 and iPad 15 show; everywhere else it rests as a control.
import { describe, expect, it } from 'vitest';
import { interfacePanels, PHONE_SEARCH_STATE, SEARCH_FIELD_STATE, type WordWidth } from '../src/ui/frame/panels';
import { frameLayout } from '../src/ui/layout/layout';
import { LOOKS } from '../src/world/panels/settings';

const desktop = frameLayout(1408, 792);
const ipad = frameLayout(1194, 834);
const wide: WordWidth = (word, lit) => word.length * (lit ? 9 : 8);
const stateOf = (route: 'now' | 'search' | 'wind', frame: ReturnType<typeof frameLayout>, under: 'now' | 'wind' | null) =>
  interfacePanels({ route, ui: true }, frame, under, wide).panels.find((panel) => panel.id === 'search-field')?.state;

describe('the search field in use on Desktop and iPad', () => {
  it('is handed in the dark look over the dim, on both layouts and over any screen', () => {
    for (const frame of [desktop, ipad]) for (const under of ['now', 'wind'] as const) expect(stateOf('search', frame, under), `${frame.layout} over ${under}`).toBe(SEARCH_FIELD_STATE);
  });
  it('is the last panel handed, so it is drawn over the dim', () => {
    const { panels } = interfacePanels({ route: 'search', ui: true }, desktop, 'now', wide);
    expect(panels.map((panel) => panel.id).slice(-2)).toEqual(['search-dim', 'search-field']);
  });
  it('rests as a control on every other screen', () => {
    for (const frame of [desktop, ipad]) for (const route of ['now', 'wind'] as const) expect(stateOf(route, frame, null), `${frame.layout} ${route}`).toBe('rest');
  });
  it('is one look with iPhone Search, and the world has that look', () => {
    expect(SEARCH_FIELD_STATE).toBe(PHONE_SEARCH_STATE);
    expect(Object.keys(LOOKS)).toContain(SEARCH_FIELD_STATE);
  });
});
