// The names that cross on a step of layout's straight way (src/ui/frame/slide.ts, `crossers`): the pure rule.
// The Map's numbers are MEASURED ones: a visitor's own window, 393 by 852 set to 1408 by 792, Dec 12, 2026 (the first
// frames' places and the rest's, px of the frame drawn).
import { describe, expect, it } from 'vitest';
import { crossers, standers, together, underPill } from '../src/ui/frame/slide';

const places = (list: Record<string, readonly [number, number]>): Map<string, readonly [number, number]> => new Map(Object.entries(list));
const none = (): number | undefined => undefined;

describe('the names that cross on the straight way', () => {
  const was = places({ place: [478, 20], headline: [478, 84], 'own:legend': [478, 192], 'layer-row': [478, 616], 'time-bar': [478, 654] });
  const here = places({ place: [50, 50], headline: [50, 661], 'own:legend': [50, 158], 'layer-row': [50, 116], 'time-bar': [540, 686] });
  const names = ['place', 'headline', 'own:legend', 'layer-row', 'time-bar'];

  it('the Map from iPhone to Desktop: the headline, the legend and the layer row change their order and stand', () => {
    expect([...crossers(was, here, none, 1408, names)].sort()).toEqual(['headline', 'layer-row', 'own:legend']);
  });

  it('a part that keeps its order against every other travels: the place and the time bar', () => {
    const cross = crossers(was, here, none, 1408, names);
    expect(cross.has('place')).toBe(false);
    expect(cross.has('time-bar')).toBe(false);
  });

  it('the same both ways: back from Desktop to iPhone the same three', () => {
    expect([...crossers(here, was, none, 1408, names)].sort()).toEqual(['headline', 'layer-row', 'own:legend']);
  });

  it('two parts that change their order far apart across do not cross', () => {
    const a = places({ one: [0, 0], two: [900, 400] }), b = places({ one: [0, 500], two: [900, 100] });
    expect(crossers(a, b, () => 200, 1408, ['one', 'two']).size).toBe(0);
  });

  it('the width of the part on the left decides', () => {
    const a = places({ one: [0, 0], two: [500, 400] }), b = places({ one: [0, 500], two: [500, 100] });
    expect(crossers(a, b, (name) => (name === 'one' ? 600 : 100), 1408, ['one', 'two']).size).toBe(2);
    expect(crossers(a, b, (name) => (name === 'one' ? 400 : 900), 1408, ['one', 'two']).size).toBe(0);
  });

  it('a part with no width of its own is taken as a quarter of the frame wide', () => {
    const a = places({ one: [0, 0], two: [300, 400] }), b = places({ one: [0, 500], two: [300, 100] });
    expect(crossers(a, b, none, 1408, ['one', 'two']).size).toBe(2);
    expect(crossers(a, b, none, 1000, ['one', 'two']).size).toBe(0);
  });

  it('a part only one layout has, and a name not asked about, never cross', () => {
    const a = places({ one: [0, 0], two: [0, 400] }), b = places({ one: [0, 500] });
    expect(crossers(a, b, none, 1408, ['one', 'two']).size).toBe(0);
    expect(crossers(was, here, none, 1408, []).size).toBe(0);
  });

  it('parts level with each other in one layout do not cross', () => {
    const a = places({ one: [0, 100], two: [400, 100] }), b = places({ one: [0, 500], two: [0, 100] });
    expect(crossers(a, b, none, 1408, ['one', 'two']).size).toBe(0);
  });
});

describe('the part that sets out from under the tab pill', () => {
  // MEASURED, the Map, 393 by 852 set to 1408 by 792: the first frame's places, and the pill at its Desktop rest.
  const was = places({ place: [478, 20], headline: [478, 84], 'own:legend': [478, 192], 'layer-row': [478, 616], 'time-bar': [478, 654] });
  const names = ['place', 'headline', 'own:legend', 'layer-row', 'time-bar'];
  const pill = { x: 582, y: 50, width: 244, height: 44 };
  const wide = (name: string): number | undefined => ({ place: 147, headline: 251, 'own:legend': 150, 'layer-row': 241, 'time-bar': 353 } as Record<string, number>)[name];

  it('the Map from iPhone to Desktop: the place begins under the pill and stands; the legend, the layer row and the time bar begin clear of it', () => {
    const under = underPill(was, wide, 1408, names, pill);
    expect(under.has('place')).toBe(true);
    expect(under.has('own:legend')).toBe(false);
    expect(under.has('layer-row')).toBe(false);
    expect(under.has('time-bar')).toBe(false);
  });

  it('the Map from iPhone to iPad: the place begins at 20,20, left of the pill at 475, and travels', () => {
    expect(underPill(places({ place: [20, 20] }), () => 136, 1194, ['place'], { x: 475, y: 44, width: 244, height: 44 }).size).toBe(0);
  });

  it('a part beside the pill, not on it, travels: its right edge meets the pill\'s left and no more', () => {
    expect(underPill(places({ one: [435, 20] }), () => 147, 1408, ['one'], pill).size).toBe(0);
    expect(underPill(places({ one: [436, 20] }), () => 147, 1408, ['one'], pill).size).toBe(1);
  });

  it('a part over the pill or under it by its whole height travels', () => {
    expect(underPill(places({ one: [600, 6] }), () => 100, 1408, ['one'], pill).size).toBe(0);
    expect(underPill(places({ one: [600, 94] }), () => 100, 1408, ['one'], pill).size).toBe(0);
  });

  it('no pill in this layout, or a part the layout left does not have: nothing stands for it', () => {
    expect(underPill(was, wide, 1408, names, null).size).toBe(0);
    expect(underPill(was, wide, 1408, ['other'], pill).size).toBe(0);
  });

  it('a part with no width of its own is a quarter of the frame wide', () => {
    expect(underPill(places({ one: [240, 50] }), none, 1408, ['one'], pill).size).toBe(1);
    expect(underPill(places({ one: [220, 50] }), none, 1408, ['one'], pill).size).toBe(0);
  });
});

describe('the screen\'s type goes as one', () => {
  // Wind, MEASURED Dec 12, 2026 (a visitor's own window, 393 by 852 set to 1408 by 792): these four stood, the four others travelled.
  const stood = new Set(['title', 'fact:1', 'fact:2', 'own:chart']);
  const both = ['title', 'own:reading', 'own:line', 'own:sentence', 'fact:0', 'fact:1', 'fact:2', 'own:chart'];

  it('where one of the screen\'s own parts stands, every part both layouts have stands', () => {
    expect([...together(stood, both)].sort()).toEqual([...both].sort());
  });

  it('where none stands, none is made to', () => {
    expect(together(new Set(), both).size).toBe(0);
  });

  it('the place neither makes the others stand nor stands with them', () => {
    expect([...together(new Set(['place']), ['place', ...both])]).toEqual(['place']);
    expect(together(stood, ['place', ...both]).has('place')).toBe(false);
  });

  it('a part only one layout has is not made to stand, and the names handed in are kept', () => {
    expect(together(stood, both).has('own:mark-north')).toBe(false);
    expect(together(new Set(['headline']), ['time-bar']).has('headline')).toBe(true);
    expect(together(new Set(['headline']), ['time-bar']).has('time-bar')).toBe(false);
  });
});

describe('the names that stand through a step of layout', () => {
  // Wind, a visitor's own window, 393 by 852 set to 1408 by 792. `here` and the starts of the reading, its line, its sentence and the
  // first fact are MEASURED (Dec 12, 2026); the other starts are RECKONED from the phone's layout, not measured.
  const was = places({ title: [468, 83], 'own:reading': [468, 110], 'own:line': [468, 163], 'own:sentence': [468, 194], 'fact:0': [468, 233], 'fact:1': [591, 233], 'fact:2': [714, 233], 'own:chart': [463, 674], 'own:mark-north': [700, 348], 'own:mark-east': [844, 447], 'own:mark-south': [700, 634], 'own:mark-west': [560, 447] });
  const here = places({ title: [50, 124], 'own:reading': [50, 156], 'own:line': [50, 225], 'own:sentence': [50, 260], 'fact:0': [50, 310], 'fact:1': [180, 310], 'fact:2': [310, 310], 'own:chart': [42, 384], 'own:mark-north': [826, 134], 'own:mark-east': [1127, 433], 'own:mark-south': [823, 739], 'own:mark-west': [566, 453] });
  const names = [...here.keys()];
  const type = names.filter((name) => !name.startsWith('own:mark-'));
  const wide = (name: string): number | undefined => (name.startsWith('fact:') ? 130 : name === 'own:chart' ? 416 : undefined);

  it('one part of the type under the pill: the whole type stands, and the marks travel with the instrument', () => {
    expect([...standers(was, here, wide, 1408, names, new Set(['title']))].sort()).toEqual([...type].sort());
  });

  it('a mark that would cross the type on the straight way makes the type stand, and then travels clear of it', () => {
    // South goes down the page as the chart comes up it, and the chart is wide.
    expect(crossers(was, here, wide, 1408, names).has('own:mark-south')).toBe(true);
    expect(crossers(was, here, wide, 1408, type).size).toBe(0);
    const stand = standers(was, here, wide, 1408, names, new Set());
    expect(type.every((name) => stand.has(name))).toBe(true);
    expect(names.filter((name) => name.startsWith('own:mark-')).some((name) => stand.has(name))).toBe(false);
  });

  it('a mark whose way crosses the type where it stands, stands', () => {
    // A mark that sets out over the column's rest and ends under it, across it.
    const from = new Map(was).set('own:mark-south', [60, 100]), to = new Map(here).set('own:mark-south', [60, 500]);
    expect(standers(from, to, wide, 1408, names, new Set(['title'])).has('own:mark-south')).toBe(true);
  });

  it('nothing crosses and nothing is under the pill: nothing stands; a mark under the pill stands alone', () => {
    const still = places({ title: [50, 100], 'own:line': [50, 200], 'own:mark-east': [900, 400] }), moved = places({ title: [80, 120], 'own:line': [80, 240], 'own:mark-east': [1000, 420] });
    expect(standers(still, moved, none, 1408, [...still.keys()], new Set()).size).toBe(0);
    expect([...standers(still, moved, none, 1408, [...still.keys()], new Set(['own:mark-east']))]).toEqual(['own:mark-east']);
  });
});
