// Places on Desktop and iPad at a larger text size (R44). FOUND Dec 15, 2026 at the text size 1.3: the line under
// the headline, "Rain ends in Denver by 10 PM. Quiet elsewhere.", stands at the tab pill's height and ran 17.8 px
// under the pill's left end at 1024 x 768 and 15.6 px at 1194 x 834; and at 1408 x 792 the headline ended 5.4 px
// before the word "Edit". Held here: the line takes the largest text size at which it ends `EDIT_CLEAR` before the
// pill as the pill stands at that text size, and the headline and the word keep `EDIT_CLEAR` as they do on a phone.
// At the text size 1 nothing is written.
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { copy } from '../src/ui/copy';
import { roleSize, roleWide } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { TAB_PILL_HALF } from '../src/ui/screens/now/desktop';
import { EDIT_CLEAR, headGrow, headlineGrow, pillRoom, TAB_PILL_HALF_GROWS } from '../src/ui/screens/places';
import { SCREENS } from '../src/ui/screens/registry';
import { PICTURE_TRACKING_EM } from '../src/ui/type/settings';
import { titleWidth } from '../src/ui/type/width';
import { config } from './camera-shared';
import { diskSet, SHOWCASE } from './dataSet';

const LINE = 'Rain ends in Denver by 10 PM. Quiet elsewhere.';
const STORMS = 'Storms over Atlanta.';
/** The pill's middle from the headline block's left edge, reference px: half the frame less the block's x. */
const PILL_X = { ipad: 1194 / 2 - 44, desktop: 1408 / 2 - 50 };
/** The word's right edge from the block's left edge on Desktop and iPad. */
const EDIT_X = 320;

describe('the tab pill at a text size', () => {
  it('half the pill at 1, 1.15 and 1.3 is no narrower than MEASURED (243.8, 259.6 and 275.2 px wide), and within 2 px of it', () => {
    for (const [f, wide] of [[1, 243.8], [1.15, 259.6], [1.3, 275.2]] as const) {
      const half = TAB_PILL_HALF + TAB_PILL_HALF_GROWS * (f - 1);
      expect(half, `at ${f}`).toBeGreaterThanOrEqual(wide / 2);
      expect(half - wide / 2, `at ${f}`).toBeLessThan(2);
    }
  });
  it('the room ends the clear before the pill as it stands at f', () => {
    expect(pillRoom(553, 1)).toBe(553 - TAB_PILL_HALF - EDIT_CLEAR);
    expect(pillRoom(553, 1.3)).toBeCloseTo(553 - TAB_PILL_HALF - TAB_PILL_HALF_GROWS * 0.3 - EDIT_CLEAR, 9);
    expect(pillRoom(553, 1.3)).toBeLessThan(pillRoom(553, 1.15));
  });
});

describe('the line under the headline before the tab pill', () => {
  const wide = roleWide(LINE, 'body', 'ipad');

  it('the measure is the page\'s: the line 336.5 px wide at the text size 1 on iPad, as MEASURED, or a little over', () => {
    expect(wide).toBeGreaterThan(335);
    expect(wide).toBeLessThan(350);
  });

  it('iPad at 1.3: unheld it would pass the room; held under 1.3, over 1, and it ends the clear before the pill', () => {
    const room = pillRoom(PILL_X.ipad, 1.3);
    expect(wide * 1.3).toBeGreaterThan(room);
    const g = headGrow(1.3, [LINE], room, 'ipad', 1.3);
    expect(g).toBeGreaterThan(1.1);
    expect(g).toBeLessThan(1.3);
    expect(wide * g).toBeCloseTo(room, 9);
  });

  it('iPad at 1 and at 1.15: the line has its room and takes the page\'s size', () => {
    for (const f of [1, 1.05, 1.1, 1.15]) expect(headGrow(f, [LINE], pillRoom(PILL_X.ipad, f), 'ipad', f)).toBe(f);
  });

  it('Desktop at every text size: the pill stands further off and the line takes the page\'s size', () => {
    for (const f of [1, 1.15, 1.3]) expect(headGrow(f, [LINE], pillRoom(PILL_X.desktop, f), 'desktop', f)).toBe(f);
  });

  it('never under 1, never over f, on either layout', () => {
    const long = `${LINE} ${LINE}`;
    for (const layout of ['ipad', 'desktop'] as const) for (const f of [1, 1.15, 1.3]) {
      const g = headGrow(f, [long], pillRoom(PILL_X[layout], f), layout, f);
      expect(g).toBeGreaterThanOrEqual(1);
      expect(g).toBeLessThanOrEqual(f);
    }
  });
});

describe('the headline before the word Edit on Desktop and iPad', () => {
  const both = (layout: 'desktop' | 'ipad'): number => titleWidth(STORMS, roleSize('title', layout), PICTURE_TRACKING_EM.title) + titleWidth(copy.action.edit, roleSize('rowWord', layout));

  it('Desktop at 1.3: held a little under 1.3, and the two end the clear apart', () => {
    expect(EDIT_X - both('desktop') * 1.3).toBeLessThan(EDIT_CLEAR);
    const g = headlineGrow(STORMS, copy.action.edit, EDIT_X, 'desktop', 1.3);
    expect(g).toBeGreaterThan(1.2);
    expect(g).toBeLessThan(1.3);
    expect(EDIT_X - both('desktop') * g).toBeCloseTo(EDIT_CLEAR, 9);
  });

  it('Desktop at 1 and 1.15, and iPad at every text size: the page\'s size', () => {
    for (const f of [1, 1.15]) expect(headlineGrow(STORMS, copy.action.edit, EDIT_X, 'desktop', f)).toBe(f);
    for (const f of [1, 1.15, 1.3]) expect(headlineGrow(STORMS, copy.action.edit, EDIT_X, 'ipad', f)).toBe(f);
  });
});

describe('the page as drawn', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });
  const never = () => undefined;
  const partsOf = (size: readonly [number, number]): ScreenPart[] => {
    const props = {
      frame: frameLayout(size[0], size[1]),
      address: { ...parseAddress('#/places', config), mode: 'live' },
      nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, savePlace: never, setEditing: never, href: () => '' },
      values: showcase,
      state: { name: null, words: [], slot: null, note: null, bare: false },
      time: { motionBars: 0, worldMinutes: 0 },
      reducedMotion: false,
    } as unknown as ScreenProps;
    return (SCREENS as unknown as Record<string, ScreenDefinition>).places!.parts(props);
  };
  const markupOf = (parts: ScreenPart[], name: string): string => {
    const part = parts.find((one) => one.name === name);
    expect(part, name).toBeDefined();
    return renderToStaticMarkup(part!.content as ReactElement);
  };
  /** The text sizes held in a part's markup, in the order written. */
  const heldIn = (html: string): number[] => [...html.matchAll(/data-held-f=""[^>]*--f:([0-9.]+)/g)].map((one) => Number(one[1]));
  const atTextSize = (f: number | null): void => {
    if (f === null) delete (globalThis as { document?: unknown }).document;
    else (globalThis as { document?: unknown }).document = { documentElement: { style: { getPropertyValue: () => String(f) } } };
  };
  afterEach(() => atTextSize(null));

  it('the showcase reads the headline and the line this file measures', () => {
    const head = markupOf(partsOf([1194, 834]), 'headline');
    expect(head).toContain(STORMS);
    expect(head).toContain(LINE);
  });

  it('at the text size 1 nothing is held, on any size', () => {
    for (const size of [[1408, 792], [1194, 834], [1024, 768], [393, 852]] as const) {
      const parts = partsOf(size);
      expect(heldIn(markupOf(parts, 'headline')), `${size[0]} x ${size[1]}`).toEqual([]);
      expect(heldIn(markupOf(parts, 'own:edit')), `${size[0]} x ${size[1]}`).toEqual([]);
    }
  });

  it('iPad 1194 x 834 and 1024 x 768 at 1.3: the line alone is held, the headline and the word are not', () => {
    for (const size of [[1194, 834], [1024, 768]] as const) {
      atTextSize(1.3);
      const parts = partsOf(size);
      expect(parts.length).toBeGreaterThan(0);
      const held = heldIn(markupOf(parts, 'headline'));
      expect(held.length, `${size[0]} x ${size[1]}`).toBe(1);
      expect(held[0]!).toBeGreaterThan(1.1);
      expect(held[0]!).toBeLessThan(1.3);
      expect(markupOf(parts, 'headline')).toMatch(new RegExp(`data-held-f=""[^>]*>(<[^>]*>)*${LINE.replace(/\./g, '\\.')}`));
      expect(heldIn(markupOf(parts, 'own:edit'))).toEqual([]);
    }
  });

  it('iPad at 1.15: nothing is held', () => {
    atTextSize(1.15);
    for (const size of [[1194, 834], [1024, 768]] as const) expect(heldIn(markupOf(partsOf(size), 'headline'))).toEqual([]);
  });

  it('Desktop 1408 x 792 at 1.3: the headline and the word are held at one size, the line is not', () => {
    atTextSize(1.3);
    const parts = partsOf([1408, 792]);
    const head = markupOf(parts, 'headline');
    const held = heldIn(head);
    expect(held.length).toBe(1);
    expect(held[0]!).toBeGreaterThan(1.2);
    expect(held[0]!).toBeLessThan(1.3);
    expect(head).toMatch(new RegExp(`data-held-f=""[^>]*>(<[^>]*>)*${STORMS.replace(/\./g, '\\.')}`));
    expect(heldIn(markupOf(parts, 'own:edit'))).toEqual(held);
  });
});
