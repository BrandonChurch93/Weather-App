// The names that cross on a step of layout's straight way (src/ui/frame/slide.ts, `crossers`): the pure rule.
// The Map's numbers are MEASURED ones: a visitor's own window, 393 by 852 set to 1408 by 792, Dec 12, 2026 (the first
// frames' places and the rest's, px of the frame drawn).
import { describe, expect, it } from 'vitest';
import { crossers, underPill } from '../src/ui/frame/slide';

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
