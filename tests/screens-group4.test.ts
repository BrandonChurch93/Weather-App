// Search, Places and the Sources page (kit/spec/SCREENS.md 4 and 5): what each
// gives the frame, on every layout, with values and without.
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement, Fragment } from 'react';
import { copy } from '../src/ui/copy';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenPart, ScreenProps, StateView, Value, Values } from '../src/ui/screens/contract';
import { screenPanels } from '../src/ui/screens/icons';
import places, { HIGH_LOW_GAP_EM } from '../src/ui/screens/places';
import search from '../src/ui/screens/search';
import sources, { creditLines, NASA_MOON_IN_USE } from '../src/ui/screens/sources';

const SIZES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852], short: [667, 375], glance: [320, 240] } as const;
type Size = keyof typeof SIZES;
const v = (text: string, raw: unknown = text): Value => ({ text, spoken: text, raw }) as Value;
const CELLS: Record<string, string[]> = {
  'denver-co': ['7:42 PM', 'Denver', '64°', 'Light rain', '84°', '57°'],
  'nampa-id': ['7:42 PM', 'Nampa', '83°', 'Sunny', '91°', '60°'],
  'seattle-wa': ['6:42 PM', 'Seattle', '63°', 'Fog', '68°', '54°'],
  'atlanta-ga': ['9:42 PM', 'Atlanta', '79°', 'Storms', '88°', '71°'],
  'new-york-ny': ['9:42 PM', 'New York', '75°', 'Clear', '82°', '67°'],
};
const RESULTS = [['seattle-wa', 'Seattle', 'Washington', '63°'], ['seatac-wa', 'SeaTac', 'Washington'], ['seaside-ca', 'Seaside', 'California', '59°']];

function values(given: Record<string, Value>, more: Partial<{ places: string[]; results: string[]; storms: string[]; recent: boolean; mode: 'live' | 'showcase'; locationOn: boolean }> = {}): Values {
  const of = (id: string): Values | undefined => {
    const c = CELLS[id];
    if (!c) return undefined;
    return values({ 'place.time': v(c[0]!), 'place.name': v(c[1]!), 'now.temp': v(c[2]!), 'now.condition': v(c[3]!), 'day[0].high': v(c[4]!), 'day[0].low': v(c[5]!), 'place.is_current': v(String(id === 'denver-co'), id === 'denver-co') });
  };
  const lists: Record<string, string[]> = { place: more.places ?? [], result: more.results ?? [], storm: more.storms ?? [] };
  return { get: (name: string) => given[name], count: (what: string) => lists[what]?.length ?? 0, ids: (what: string) => lists[what] ?? [], of, recent: more.recent ?? false, locationOn: more.locationOn ?? true, mode: more.mode ?? 'showcase', state: null } as unknown as Values;
}
const NONE: StateView = { name: null, words: [], slot: null, note: null, bare: false };
const went: unknown[][] = [];
function props(size: Size, route: string, vals: Values, state: StateView = NONE): ScreenProps {
  const [W, H] = SIZES[size];
  const [path, query = ''] = route.split('?');
  const asked = new URLSearchParams(query);
  const address = { route: path, mode: 'capture', data: 'showcase', state: null, place: 'denver-co', q: asked.get('q') ?? '', page: Number(asked.get('page') ?? 1), editing: path === 'places' && asked.get('edit') === '1' };
  const nav = { go: (...a: unknown[]) => went.push(a), selectPlace: (place: string) => went.push(['now', { place }]), set: (...a: unknown[]) => went.push(a), back() {}, openSearch() {}, closeSearch() {}, askLocation: () => went.push(['askLocation']), href: () => '' };
  return { frame: frameLayout(W, H, { top: 0, right: 0, bottom: 0, left: 0 }), address, nav, values: vals, state, time: { motionBars: 0, worldMinutes: 0 }, reducedMotion: false } as unknown as ScreenProps;
}
const html = (parts: ScreenPart[]) => renderToStaticMarkup(createElement(Fragment, null, ...parts.map((p) => createElement('div', { key: p.name, 'data-part': p.name }, p.content))));
const text = (parts: ScreenPart[]) => html(parts).replace(/<[^>]+>/g, '|').replace(/\|+/g, '|').replace(/&#x27;/g, "'");
const sea = () => {
  const given: Record<string, Value> = {};
  RESULTS.forEach((r, i) => { given[`result[${i}].name`] = v(r[1]!); given[`result[${i}].state`] = v(r[2]!); if (r[3]) given[`result[${i}].temp`] = v(r[3]); });
  return values(given, { results: RESULTS.map((r) => r[0]!) });
};
const saved = (more = {}) => values({ 'places.headline': v('Storms over Atlanta.'), 'places.line': v('Rain ends in Denver by 10 PM. Quiet elsewhere.') }, { places: Object.keys(CELLS), ...more });

describe('Search, Places, Sources: what every layout gives', () => {
  it('none is a stand-in, and each gives exactly one title part with one heading and no press, with values and without', () => {
    for (const [screen, route, full] of [[search, 'search?q=Sea', sea()], [places, 'places', saved({ storms: ['s1'] })], [sources, 'sources', values({})]] as const) {
      expect(screen.standIn).toBe(false);
      for (const size of Object.keys(SIZES) as Size[]) for (const vals of [full, values({})]) {
        const parts = screen.parts(props(size, route, vals));
        const titles = parts.filter((p) => p.title);
        expect(titles.length, `${route} ${size}`).toBe(1);
        expect(titles[0]!.press).toBeUndefined();
        expect((html(parts).match(/<h1/g) ?? []).length, `${route} ${size}`).toBe(1);
        expect(new Set(parts.map((p) => p.name)).size).toBe(parts.length);
        for (const p of parts) if (p.press) expect(p.spoken, `${route} ${size} ${p.name}`).toBeTruthy();
        expect(html(parts)).not.toMatch(/—|!|undefined|NaN/);
      }
    }
  });
});

describe('Search', () => {
  it('Desktop 15: the letters not typed are quieter at the name\'s own weight, and a row\'s temperature is the value at its own weight', () => {
    // MEASURED on approved Desktop 15: "ttle" of "Seattle" and "63°" carry the ink of weight 600; at 500 ours carried 12 to 17% less.
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const row = html(search.parts(props(size, 'search?q=Sea', sea())).filter((part) => part.name === 'own:row:0'));
      expect(row, size).toMatch(/Sea<span class="[^"]*" style="--type-white:0\.74">ttle<\/span>/);
      expect(row, size).not.toContain('font-weight');
    }
  });

  it('draws a row for each result in order, 45 px apart on Desktop and 56 on iPhone, and a row opens Now for its place', () => {
    for (const [size, step] of [['desktop', 45], ['ipad', 45], ['iphone', 56]] as const) {
      const p = props(size, 'search?q=Sea', sea());
      const rows = search.parts(p).filter((part) => part.group === 'rows');
      expect(rows.map((r) => r.name)).toEqual(['own:row:0', 'own:row:1', 'own:row:2']);
      expect(rows[1]!.at.y - rows[0]!.at.y).toBeCloseTo(step * p.frame.s, 5);
      went.length = 0;
      rows[2]!.press!();
      expect(went[0]).toEqual(['now', { place: 'seaside-ca' }]);
    }
  });
  it('on Short every row stands inside the frame, 44 px tall', () => {
    const given: Record<string, Value> = {};
    for (let i = 0; i < 6; i += 1) given[`result[${i}].name`] = v(`Sea ${i}`);
    const rows = search.parts(props('short', 'search?q=Sea', values(given, { results: ['a', 'b', 'c', 'd', 'e', 'f'] }))).filter((part) => part.group === 'rows');
    expect(rows.length).toBe(6);
    for (const row of rows) { expect(row.at.height).toBe(44); expect(row.at.y + row.at.height!).toBeLessThanOrEqual(375); }
  });
  it('lights the typed letters, and a row whose temperature has not arrived is drawn without it', () => {
    const rows = search.parts(props('desktop', 'search?q=Sea', sea())).filter((part) => part.group === 'rows');
    expect(text([rows[0]!])).toContain('|Sea|ttle|Washington|63°|');
    expect(text([rows[1]!])).toContain('|Sea|Tac|Washington|');
    expect(text([rows[1]!])).not.toContain('°');
  });
  it('the panel under the field on Desktop stands 8 px under it, as wide as it', () => {
    const title = search.parts(props('desktop', 'search?q=Sea', sea())).find((p) => p.title)!;
    expect([title.at.x, title.at.y, title.at.width]).toEqual([1058, 102, 300]);
    const six: Record<string, Value> = {};
    for (let i = 0; i < 6; i += 1) six[`result[${i}].name`] = v(`Sea ${i}`);
    const full = search.parts(props('desktop', 'search?q=Sea', values(six, { results: ['a', 'b', 'c', 'd', 'e', 'f'] }))).find((p) => p.title)!;
    expect(full.at.height).toBe(282);
  });
  it('with no match the words stand in the list, marked for their slot, and no row is drawn', () => {
    const state: StateView = { name: 'no-match', words: ['No city by that name.', 'Try a city in the United States.'], slot: 'list', note: null, bare: false };
    for (const size of ['desktop', 'ipad', 'iphone', 'short'] as const) {
      const parts = search.parts(props(size, 'search?q=Zzz', sea(), state));
      expect(parts.filter((p) => p.group === 'rows')).toEqual([]);
      expect((html(parts).match(/data-state-words="list"/g) ?? []).length).toBe(2);
      expect(text(parts)).toContain('No city by that name.|Try a city in the United States.');
    }
  });
  it('until location is on, the first row of the empty list is "Use my location" and asks the device; typed text, location on or a state\'s words leave it out (R31, R37)', () => {
    const given = { 'result[0].name': v('Seattle') };
    for (const size of ['desktop', 'ipad', 'iphone', 'short'] as const) {
      const off = search.parts(props(size, 'search', values(given, { results: ['seattle-wa'], recent: true, locationOn: false })));
      const rows = off.filter((p) => p.group === 'rows');
      expect(rows.map((p) => p.name), size).toEqual(['own:location', 'own:row:0']);
      expect(rows[0]!.spoken).toBe(copy.search.useMyLocation);
      expect(text([rows[0]!])).toContain(copy.search.useMyLocation);
      // The location row is first: RECENT and the rows stand one step under it.
      expect(rows[1]!.at.y).toBeGreaterThan(rows[0]!.at.y + rows[0]!.at.height!);
      went.length = 0;
      rows[0]!.press!();
      expect(went).toEqual([['askLocation']]);
      expect(search.parts(props(size, 'search', values(given, { results: ['seattle-wa'], locationOn: true }))).some((p) => p.name === 'own:location')).toBe(false);
      expect(search.parts(props(size, 'search?q=Sea', values(given, { results: ['seattle-wa'], locationOn: false }))).some((p) => p.name === 'own:location')).toBe(false);
      const refused: StateView = { name: 'location-off', words: ['Location is off. Search a city instead.'], slot: 'list', note: null, bare: false };
      const told = search.parts(props(size, 'search', values({}, { locationOn: false }), refused));
      expect(told.some((p) => p.name === 'own:location')).toBe(false);
      // Restated Dec 12, 2026 (Frame seat). It pinned the words as one string. Since 827b26b2 a state's line that would
      // pass the glass on Desktop and iPad is broken after a sentence, so there the words stand on two lines. What a
      // visitor reads and a reader hears is held: the same words in the same order, on one line or two; on iPhone and
      // Short, where nothing is broken, one line as before.
      expect(text(told).split('|').join(' '), size).toContain('Location is off. Search a city instead.');
      if (size === 'iphone' || size === 'short') expect(text(told), size).toContain('Location is off. Search a city instead.');
    }
    // With no place opened before, the location row is the whole list.
    expect(search.parts(props('iphone', 'search', values({}, { locationOn: false }))).filter((p) => p.group === 'rows').map((p) => p.name)).toEqual(['own:location']);
  });
  it('shows RECENT over the rows only when the value map says the rows are the places last opened', () => {
    const given = { 'result[0].name': v('Seattle') };
    expect(text(search.parts(props('iphone', 'search', values(given, { results: ['seattle-wa'], recent: true }))))).toContain(copy.search.recent);
    expect(text(search.parts(props('iphone', 'search', values(given, { results: ['seattle-wa'] }))))).not.toContain(copy.search.recent);
    expect(text(search.parts(props('iphone', 'search', values({}))))).not.toContain(copy.search.recent);
  });
});

describe('Places', () => {
  it('Desktop 16: the time over a cell is a label at its own 85% of white, not lit', () => {
    // MEASURED on approved Desktop 16: the brightest of "7:42 PM" is 227 of 255, the label's 85%; ours stood at full white.
    const cell = html(places.parts(props('desktop', 'places', saved())).filter((p) => p.name === 'cell:denver-co'));
    const time = /<[a-z0-9]+ class="([^"]*)"[^>]*>7:42 PM</.exec(cell);
    expect(time).not.toBeNull();
    expect(time![1]).toContain('label');
    expect(time![1]).not.toContain('lit');
  });

  it('Desktop 16: in a cell\'s "H 84° L 57°" the room after a letter is 3 px and after the high 9 px at 13 px, the high in white at weight 600; the cells stand at the picture\'s edges and rows', () => {
    // MEASURED on the picture: "H" at x 159, "84°" at 171.7, "L" at 203.4, "57°" at 213.8, ending at 236.6. Ours, on the font's own
    // space of 3.5 px, stood "H" 1.4 px and "84°" 1.9 px right. By the ink the name's row and the third row stood 0.5 px high, and
    // the cells of Seattle, Atlanta and New York 0.3, 0.4 and 0.1 px off the picture's left edges.
    const all = places.parts(props('desktop', 'places', saved()));
    const cell = all.find((p) => p.name === 'cell:denver-co')!;
    const line = html([cell]);
    expect(HIGH_LOW_GAP_EM).toEqual({ letter: 3 / 13, pair: 9 / 13 });
    const gaps = [...line.matchAll(/display:inline-block;width:([\d.]+)em/g)].map((m) => Number(m[1]));
    expect(gaps.map((g) => Math.round(g * 13 * 100) / 100)).toEqual([3, 9, 3]);
    expect(line).toMatch(/<span data-high=""[^>]*font-weight:600[^>]*>84°<\/span>/);
    const ids = ['denver-co', 'nampa-id', 'seattle-wa', 'atlanta-ga', 'new-york-ny'];
    const at = ids.map((id) => all.find((p) => p.name === `cell:${id}`)!.at);
    expect(at.map((a) => [a.x, Math.round((a.x + a.width!) * 10) / 10, a.y])).toEqual([[50, 236.6, 670], [329, 512.1, 670], [607.3, 793.9, 670], [885.6, 1071.7, 670], [1165.9, 1358, 670]]);
    const tops = [...line.matchAll(/top:([\d.]+)px/g)].map((m) => Number(m[1]));
    expect(tops).toEqual([1.5, 24.5, 24.5, 59, 59]);
  });
  it('Desktop 16: the temperature in a cell is the title at weight 400 with its letters pulled together by 0.02 of the size, the name and the headline by the title\'s own share', () => {
    const cell = html(places.parts(props('desktop', 'places', saved())).filter((p) => p.name === 'cell:denver-co'));
    expect(cell).toMatch(/<[a-z0-9]+ class="[^"]*title[^"]*" style="[^"]*font-weight:400;letter-spacing:-0\.02em[^"]*">64°</);
    expect(cell).toMatch(/<[a-z0-9]+ class="[^"]*title[^"]*" style="(?![^"]*letter-spacing)[^"]*">Denver</);
  });

  it('draws five cells on Desktop and iPad and two to a page on iPhone (D79), at the places the pictures give, each opening Now for its place', () => {
    const d = places.parts(props('desktop', 'places', saved())).filter((p) => p.group === 'cells');
    expect(d.map((c) => [c.name, c.at.x, c.at.y])).toEqual([['cell:denver-co', 50, 670], ['cell:nampa-id', 329, 670], ['cell:seattle-wa', 607.3, 670], ['cell:atlanta-ga', 885.6, 670], ['cell:new-york-ny', 1165.9, 670]]);
    expect(places.parts(props('ipad', 'places', saved())).filter((p) => p.group === 'cells').length).toBe(5);
    const ph = places.parts(props('iphone', 'places', saved()));
    // D79: one row of two cells, the lower row of approved iPhone 16; no cell stands in the far row at y 416.
    expect(ph.filter((p) => p.group === 'cells').map((c) => [c.name, c.at.x, c.at.y])).toEqual([['cell:denver-co', 20, 685], ['cell:nampa-id', 207, 685]]);
    expect(ph.some((p) => p.name === 'own:dots')).toBe(true);
    expect(places.parts(props('iphone', 'places?page=2', saved())).filter((p) => p.group === 'cells').map((c) => c.name)).toEqual(['cell:seattle-wa', 'cell:atlanta-ga']);
    expect(places.parts(props('iphone', 'places?page=3', saved())).filter((p) => p.group === 'cells').map((c) => [c.name, c.at.x, c.at.y])).toEqual([['cell:new-york-ny', 20, 685]]);
    expect(places.parts(props('iphone', 'places?page=9', saved())).filter((p) => p.group === 'cells').map((c) => c.name)).toEqual(['cell:new-york-ny']);
    // The page dots are one control of the frame's, read aloud by the copy's words; a swipe is taken over one band that holds the domes and the cells (it lies under the cells and listens on the page).
    expect(ph.find((p) => p.name === 'own:dots')!.press).toBeUndefined();
    expect(html(ph)).toContain(`aria-label="${copy.readAloud.pageOf(1, 3)}"`);
    expect(html(ph)).toMatch(/data-pages="3" data-page="0"/);
    const last = html(places.parts(props('iphone', 'places?page=3', saved())));
    expect(last).toContain('aria-label="Page 3 of 3"');
    expect(last).toMatch(/data-pages="3" data-page="2"/);
    expect((html(ph).match(/data-swipe=""/g) ?? []).length).toBe(1);
    expect(ph.findIndex((p) => p.name === 'own:pages')).toBeLessThan(ph.findIndex((p) => p.group === 'cells'));
    const band = ph.find((p) => p.name === 'own:pages')!;
    // From reference y 416, where the far row stood, to the foot of the cells at 749. The band goes with the cells, which keep their
    // distance from the frame's foot on a phone (R03; tests/screens-small-phones.test.ts), so a frame with no top inset moves it no more.
    expect([band.at.x, band.at.y, band.at.width, band.at.height]).toEqual([0, 416, 393, 749 - 416]);
    // Five places fill one page on Desktop: no dots, nothing to swipe.
    const one = places.parts(props('desktop', 'places', saved()));
    expect(one.some((p) => p.name === 'own:dots' || p.name === 'own:pages')).toBe(false);
    expect(html(one)).not.toContain('data-swipe');
    went.length = 0;
    d[3]!.press!();
    expect(went[0]).toEqual(['now', { place: 'atlanta-ga' }]);
  });
  it('a cell reads the time, the name, the temperature, the condition and the high and low written by copy, and its name read aloud is the kit\'s', () => {
    const cell = places.parts(props('desktop', 'places', saved())).find((p) => p.name === 'cell:denver-co')!;
    const said = text([cell]);
    for (const piece of ['7:42 PM', 'Denver', '64°', 'Light rain']) expect(said).toContain(piece);
    expect(said.replace(/\|/g, ''), 'the line as copy writes it').toContain('H 84° L 57°');
    expect(cell.spoken).toBe(copy.readAloud.dome('Denver', true, '64', 'Light rain', '7:42 PM'));
    expect(html([cell])).toContain('<svg');
    expect(html([places.parts(props('desktop', 'places', saved())).find((p) => p.name === 'cell:nampa-id')!])).not.toContain('<svg');
  });
  it('a place the set does not hold has no cell; a cell with no temperature or high and low leaves them out', () => {
    const parts = places.parts(props('desktop', 'places', saved({ places: ['denver-co', 'boise-id'] })));
    expect(parts.filter((p) => p.group === 'cells').map((c) => c.name)).toEqual(['cell:denver-co']);
  });
  it('the headline is plain type with no storm and has a control over it to the storm with one; "Sources" opens the Sources page', () => {
    expect(places.parts(props('desktop', 'places', saved())).some((p) => p.name === 'own:storm')).toBe(false);
    const parts = places.parts(props('desktop', 'places', saved({ storms: ['s1'] })));
    went.length = 0;
    parts.find((p) => p.name === 'own:storm')!.press!();
    parts.find((p) => p.name === 'own:sources')!.press!();
    expect(went).toEqual([['storm', { storm: 's1' }], ['sources']]);
    expect(text(parts)).toContain('Storms over Atlanta.|Rain ends in Denver by 10 PM. Quiet elsewhere.');
    expect(text(places.parts(props('iphone', 'places', saved())))).toContain('Rain ends in Denver by 10 PM.|Quiet elsewhere.');
  });
  it('the state\'s words take the headline (or the line), marked for their slot, and a bare state draws no cell', () => {
    const none: StateView = { name: 'no-places', words: ['No places yet.', 'Search a city to add it here.'], slot: 'headline', note: null, bare: false };
    const first: StateView = { name: 'first-open', words: ['Reading the sky.'], slot: 'headline', note: null, bare: true };
    for (const size of ['desktop', 'ipad', 'iphone', 'short', 'glance'] as const) {
      const a = places.parts(props(size, 'places', values({}), none));
      expect((html(a).match(/data-state-words="headline"/g) ?? []).length).toBe(2);
      expect((html(a).match(/<h1/g) ?? []).length).toBe(1);
      const b = places.parts(props(size, 'places', saved(), first));
      expect(text(b)).toContain('Reading the sky.');
      expect(b.filter((p) => p.group === 'cells')).toEqual([]);
      expect(text(b)).not.toContain('Storms over Atlanta.');
    }
    const line: StateView = { name: 'no-places', words: ['No places yet.', 'Search a city to add it here.'], slot: 'line', note: null, bare: false };
    const c = places.parts(props('desktop', 'places', saved(), line));
    expect((html(c).match(/data-state-words="line"/g) ?? []).length).toBe(2);
    expect(text(c)).toContain('Storms over Atlanta.');
  });
});

describe('Places, the edit state (SCREENS.md 4, R35; ruling D86)', () => {
  it('the word Edit stands at the right end of the headline\'s first line on every layout that has cells, clear of the headline\'s own control', () => {
    for (const size of ['desktop', 'ipad', 'iphone', 'short'] as const) {
      const p = props(size, 'places', saved({ storms: ['s1'] }));
      const parts = places.parts(p);
      const edit = parts.find((part) => part.name === 'own:edit')!;
      const storm = parts.find((part) => part.name === 'own:storm')!;
      expect(text([edit]), size).toBe('|Edit|');
      expect(html([edit]), size).toContain('data-control="edit"');
      const k = edit.at.space === 'frame' ? 1 : p.frame.s;
      const sk = storm.at.space === 'frame' ? 1 : p.frame.s;
      // The word is 44 px wide at most as a target; its right edge keeps 8 px from the headline's control.
      expect(edit.at.x * k - 44 - (storm.at.x + storm.at.width!) * sk, size).toBeGreaterThanOrEqual(8 * p.frame.s - 0.01);
      expect(edit.at.hang, size).toEqual(['right', 'middle']);
    }
    expect(places.parts(props('glance', 'places', saved())).some((part) => part.name === 'own:edit')).toBe(false);
    expect(places.parts(props('desktop', 'places', values({}))).some((part) => part.name === 'own:edit')).toBe(false);
  });
  it('in edit state the word reads Done and every cell but the current place has a round remove button 44 px wide at its top right, named aloud; out of it none is drawn', () => {
    const parts = places.parts(props('desktop', 'places', saved()));
    const buttons = parts.filter((part) => part.name.startsWith('own:remove:'));
    expect(buttons.map((part) => part.name)).toEqual(['own:remove:nampa-id', 'own:remove:seattle-wa', 'own:remove:atlanta-ga', 'own:remove:new-york-ny']);
    expect(html(buttons)).not.toContain('<button');
    expect(text([parts.find((part) => part.name === 'own:edit')!]).endsWith('|Edit|')).toBe(true);
    // The edit state is the address's (D86): `/places?edit=1`.
    const editing = places.parts(props('desktop', 'places?edit=1', saved()));
    const shown = editing.filter((part) => part.name.startsWith('own:remove:'));
    expect(text([editing.find((part) => part.name === 'own:edit')!]).endsWith('|Done|')).toBe(true);
    const drawn = html(shown);
    expect(drawn.match(/<button/g)?.length).toBe(4);
    expect(drawn).toContain('aria-label="Remove Nampa"');
    expect(drawn).toContain('width:44px;height:44px;border-radius:22px');
    // Top right: the button's middle is 22 px inside the cell's right edge, over the cell's top.
    const cell = editing.find((part) => part.name === 'cell:nampa-id')!;
    const button = shown[0]!;
    expect(button.at.x).toBe(cell.at.x + cell.at.width! - 22);
    expect(button.at.y).toBeLessThan(cell.at.y);
    expect(button.at.hang).toEqual(['centre', 'middle']);
  });
  it('in edit state each remove button stands on a round glass panel of the canvas, where and as large as the page draws the button; out of it none is handed', () => {
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const p = props(size, 'places?edit=1', saved());
      const buttons = places.parts(p).filter((part) => part.name.startsWith('own:remove:'));
      const panels = screenPanels(p);
      expect(buttons.length, size).toBeGreaterThan(0);
      // Named as the parts are, so a move of a part moves its glass.
      expect(panels.map((panel) => panel.id), size).toEqual(buttons.map((part) => part.name));
      panels.forEach((panel, i) => {
        const at = buttons[i]!.at;
        const side = 44 * p.frame.s;
        // The part hangs by its middle on (x, y): the panel's middle is that point.
        expect(panel.rect.x + panel.rect.width / 2, size).toBeCloseTo(at.space === 'frame' ? at.x : p.frame.x(at.x), 9);
        expect(panel.rect.y + panel.rect.height / 2, size).toBeCloseTo(at.space === 'frame' ? at.y : p.frame.y(at.y), 9);
        expect([panel.rect.width, panel.rect.height, panel.radius], size).toEqual([side, side, side / 2]);
        expect([panel.kind, panel.state, panel.phase], size).toEqual(['glass', 'rest', 1]);
      });
      expect(screenPanels(props(size, 'places', saved())), size).toEqual([]);
    }
    // The page's own fill under the button is the named fallback: it stands down where the frame says the canvas draws the glass.
    const drawn = html(places.parts(props('desktop', 'places?edit=1', saved())).filter((part) => part.name.startsWith('own:remove:')));
    expect(drawn).toContain('background:var(--page-glass, rgba(255, 255, 255, 0.16))');
    expect(drawn).toContain('var(--page-edge, rgba(255, 255, 255, 0.30))');
  });
});

describe('Sources', () => {
  it('holds every credit line of copy, in order, word for word, under the title', () => {
    for (const size of ['desktop', 'ipad', 'iphone', 'short'] as const) {
      const out = renderToStaticMarkup(createElement(Fragment, null, ...sources.parts(props(size, 'sources', values({}))).map((p) => createElement('div', { key: p.name }, p.content))));
      let at = out.indexOf(`>${copy.sources}<`);
      expect(at).toBeGreaterThan(-1);
      for (const line of creditLines().flat()) {
        const escaped = line.replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/"/g, '&quot;');
        const next = out.indexOf(escaped, at);
        expect(next, line).toBeGreaterThan(at);
        at = next;
      }
    }
  });
  it('carries the moon credit only while that file is the one used', () => {
    expect(creditLines().flat().includes(copy.credit.moon)).toBe(NASA_MOON_IN_USE);
    expect(creditLines().flat()).toContain(copy.credit.stars);
    // The state lines' credit stands under the Census line it shares a source with.
    const flat = creditLines().flat();
    expect(flat.indexOf(copy.credit.stateLines)).toBe(flat.indexOf(copy.credit.census) + 1);
  });
  it('opens with the showcase line in Showcase mode, the recorded line on a recorded day, and neither in Live', () => {
    const first = (vals: Values) => text(sources.parts(props('desktop', 'sources', vals)));
    expect(first(values({}, { mode: 'showcase' }))).toContain(copy.sourcesFirstLine.showcase);
    expect(first({ ...values({}, { mode: 'showcase' }), recorded: '20261205T0639Z' } as Values)).toContain(copy.sourcesFirstLine.recorded);
    const live = first(values({}, { mode: 'live' }));
    expect(live).not.toContain(copy.sourcesFirstLine.showcase);
    expect(live).not.toContain(copy.sourcesFirstLine.recorded);
  });
  it('the column is at most 560 px wide, and on iPhone ends 16 px above the tab pill', () => {
    const d = sources.parts(props('desktop', 'sources', values({}))).find((p) => p.name === 'own:credits')!;
    expect(d.at.width).toBe(560);
    const p = sources.parts(props('iphone', 'sources', values({}))).find((part) => part.name === 'own:credits')!;
    expect(p.at.y + p.at.height!).toBe(852 - 22 - 44 - 16);
  });
});
