// Search, Places and the Sources page (kit/spec/SCREENS.md 4 and 5): what each
// gives the frame, on every layout, with values and without.
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement, Fragment } from 'react';
import { copy } from '../src/ui/copy';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenPart, ScreenProps, StateView, Value, Values } from '../src/ui/screens/contract';
import places from '../src/ui/screens/places';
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

function values(given: Record<string, Value>, more: Partial<{ places: string[]; results: string[]; storms: string[]; recent: boolean; mode: 'live' | 'showcase' }> = {}): Values {
  const of = (id: string): Values | undefined => {
    const c = CELLS[id];
    if (!c) return undefined;
    return values({ 'place.time': v(c[0]!), 'place.name': v(c[1]!), 'now.temp': v(c[2]!), 'now.condition': v(c[3]!), 'day[0].high': v(c[4]!), 'day[0].low': v(c[5]!), 'place.is_current': v(String(id === 'denver-co'), id === 'denver-co') });
  };
  const lists: Record<string, string[]> = { place: more.places ?? [], result: more.results ?? [], storm: more.storms ?? [] };
  return { get: (name: string) => given[name], count: (what: string) => lists[what]?.length ?? 0, ids: (what: string) => lists[what] ?? [], of, recent: more.recent ?? false, mode: more.mode ?? 'showcase', state: null } as unknown as Values;
}
const NONE: StateView = { name: null, words: [], slot: null, note: null, bare: false };
const went: unknown[][] = [];
function props(size: Size, route: string, vals: Values, state: StateView = NONE): ScreenProps {
  const [W, H] = SIZES[size];
  const [path, query = ''] = route.split('?');
  const asked = new URLSearchParams(query);
  const address = { route: path, mode: 'capture', data: 'showcase', state: null, place: 'denver-co', q: asked.get('q') ?? '', page: Number(asked.get('page') ?? 1) };
  const nav = { go: (...a: unknown[]) => went.push(a), set: (...a: unknown[]) => went.push(a), back() {}, openSearch() {}, closeSearch() {}, href: () => '' };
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
  it('shows RECENT over the rows only when the value map says the rows are the places last opened', () => {
    const given = { 'result[0].name': v('Seattle') };
    expect(text(search.parts(props('iphone', 'search', values(given, { results: ['seattle-wa'], recent: true }))))).toContain(copy.search.recent);
    expect(text(search.parts(props('iphone', 'search', values(given, { results: ['seattle-wa'] }))))).not.toContain(copy.search.recent);
    expect(text(search.parts(props('iphone', 'search', values({}))))).not.toContain(copy.search.recent);
  });
});

describe('Places', () => {
  it('draws five cells on Desktop and iPad and four on iPhone, at the places the pictures give, each opening Now for its place', () => {
    const d = places.parts(props('desktop', 'places', saved())).filter((p) => p.group === 'cells');
    expect(d.map((c) => [c.name, c.at.x, c.at.y])).toEqual([['cell:denver-co', 50, 670], ['cell:nampa-id', 329, 670], ['cell:seattle-wa', 607, 670], ['cell:atlanta-ga', 886, 670], ['cell:new-york-ny', 1166, 670]]);
    expect(places.parts(props('ipad', 'places', saved())).filter((p) => p.group === 'cells').length).toBe(5);
    const ph = places.parts(props('iphone', 'places', saved()));
    expect(ph.filter((p) => p.group === 'cells').map((c) => [c.at.x, c.at.y])).toEqual([[20, 416], [207, 416], [20, 685], [207, 685]]);
    expect(ph.some((p) => p.name === 'own:dots')).toBe(true);
    expect(places.parts(props('iphone', 'places?page=2', saved())).filter((p) => p.group === 'cells').map((c) => c.name)).toEqual(['cell:new-york-ny']);
    went.length = 0;
    d[3]!.press!();
    expect(went[0]).toEqual(['now', { place: 'atlanta-ga' }]);
  });
  it('a cell reads the time, the name, the temperature, the condition and the high and low written by copy, and its name read aloud is the kit\'s', () => {
    const cell = places.parts(props('desktop', 'places', saved())).find((p) => p.name === 'cell:denver-co')!;
    const said = text([cell]);
    for (const piece of ['7:42 PM', 'Denver', '64°', 'Light rain', 'H ', '84°', 'L 57°']) expect(said).toContain(piece);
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
