// The lists read aloud (kit/spec/SCREENS.md, section 9, Names read aloud): "Next hours" with items like "8 PM, rain,
// 40 percent, 62 degrees" on Now, and "This week" with items like "Friday, sunny, high 86, low 58" on This week.
// Before this file the sentences were in the copy and no screen spoke them as a list. Held here: with the showcase's
// values Now has one list named "Next hours" whose items are the hours the layout shows after now, and This week one
// list named "This week" of its seven days; a list is not seen, takes no pointer and has no box; Glance and a bare
// state have none.
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { arrivalOf } from '../src/ui/frame/opening';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, ValueName, Values } from '../src/ui/screens/contract';
import { HOURS_LIST } from '../src/ui/screens/now';
import { SCREENS } from '../src/ui/screens/registry';
import { dayItem, hourItem, listParts, shownOf } from '../src/ui/screens/shared/list';
import { DAYS_LIST } from '../src/ui/screens/week';
import { config } from './camera-shared';
import { diskSet, SHOWCASE } from './dataSet';

const SIZES: readonly (readonly [string, number, number, string])[] = [
  ['Desktop', 1920, 1080, 'desktop'],
  ['iPad', 1194, 834, 'ipad'],
  ['iPhone', 393, 852, 'iphone'],
  ['a low phone', 360, 640, 'iphone'],
  ['Short', 852, 393, 'short'],
];
const never = () => undefined;
const propsOf = (route: string, size: readonly [number, number], values: Values, bare = false): ScreenProps => ({
  frame: frameLayout(size[0], size[1]),
  address: { ...parseAddress(`#/${route}`, config), mode: 'live' },
  nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, savePlace: never, href: () => '' },
  values,
  state: { name: bare ? 'offline' : null, words: [], slot: null, note: null, bare },
  time: { motionBars: 0, worldMinutes: 0 },
  reducedMotion: false,
}) as unknown as ScreenProps;
const partsOf = (route: string, props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>)[route]!.parts(props);
const unescape = (text: string): string => text.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const read = (part: ScreenPart): { html: string; label: string; items: string[] } => {
  const html = renderToStaticMarkup(part.content as ReactElement);
  return { html, label: unescape(/aria-label="([^"]*)"/.exec(html)?.[1] ?? ''), items: [...html.matchAll(/<li[^>]*>([^<]*)<\/li>/g)].map((found) => unescape(found[1]!)) };
};

let denver: Values;
beforeAll(async () => {
  denver = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co');
});

describe('the items, with the showcase values: the table of SCREENS 9, word for word', () => {
  it('an hour: "8 PM, rain, 40 percent, 62 degrees"; with no chance written, the chance is left out', () => {
    expect(hourItem(denver, 1)).toBe('8 PM, rain, 40 percent, 62 degrees');
    const dry = { ...denver, get: (name: ValueName) => (name === 'hour[1].pop' ? undefined : denver.get(name)) } as Values;
    expect(hourItem(dry, 1)).toBe('8 PM, rain, 62 degrees');
    const none = { ...denver, get: (name: ValueName) => (name === 'hour[1].temp' ? undefined : denver.get(name)) } as Values;
    expect(hourItem(none, 1)).toBeUndefined();
  });
  it('a day: "Friday, sunny, high 86, low 58"; with a value absent, its name alone', () => {
    expect(dayItem(denver, 1)).toBe('Friday, sunny, high 86, low 58');
    const part = { ...denver, get: (name: ValueName) => (name === 'day[1].low' ? undefined : denver.get(name)) } as Values;
    expect(dayItem(part, 1)).toBe('Friday');
  });
});

describe('Now: one list "Next hours" of the hours the layout shows after now', () => {
  for (const [word, W, H, layout] of SIZES) {
    it(`on ${word} (${W} x ${H})`, () => {
      const props = propsOf('now', [W, H], denver);
      expect(props.frame.layout).toBe(layout);
      const parts = partsOf('now', props);
      const lists = parts.filter((part) => part.name === HOURS_LIST);
      expect(lists.length).toBe(1);
      const { html, label, items } = read(lists[0]!);
      expect(label).toBe('Next hours');
      expect((html.match(/role="list"/g) ?? []).length).toBe(1);
      const hours = shownOf(parts, 'hour').filter((k) => k >= 1);
      expect(hours.length).toBeGreaterThanOrEqual(6);
      expect(items).toEqual(hours.map((k) => hourItem(denver, k)));
      expect(items[0]).toBe('8 PM, rain, 40 percent, 62 degrees');
      expect((html.match(/role="listitem"/g) ?? []).length).toBe(items.length);
      // Not seen, no pointer, no box, no shade: the hours' own type and the control over them are as they were.
      expect(html).toContain('clip-path:inset(50%)');
      expect(html).toContain('pointer-events:none');
      const at = lists[0]!.at as { width?: number; height?: number };
      expect(at.width).toBeUndefined();
      expect(at.height).toBeUndefined();
      expect(lists[0]!.block).toBe(false);
      expect(lists[0]!.press).toBeUndefined();
      // In an opening it comes with the hours.
      expect(arrivalOf(lists[0]!)).toBe('hours');
    });
  }
  it('Glance and a bare state have no list', () => {
    expect(partsOf('now', propsOf('now', [300, 300], denver)).filter((part) => part.name === HOURS_LIST)).toEqual([]);
    expect(partsOf('now', propsOf('now', [1920, 1080], denver, true)).filter((part) => part.name === HOURS_LIST)).toEqual([]);
  });
});

describe('This week: one list "This week" of the seven days', () => {
  for (const [word, W, H, layout] of SIZES) {
    it(`on ${word} (${W} x ${H})`, () => {
      const props = propsOf('week', [W, H], denver);
      expect(props.frame.layout).toBe(layout);
      const parts = partsOf('week', props);
      const lists = parts.filter((part) => part.name === DAYS_LIST);
      expect(lists.length).toBe(1);
      const { html, label, items } = read(lists[0]!);
      expect(label).toBe('This week');
      expect(items.length).toBe(7);
      expect(items).toEqual([0, 1, 2, 3, 4, 5, 6].map((d) => dayItem(denver, d)));
      expect(items[1]).toBe('Friday, sunny, high 86, low 58');
      expect(html).toContain('clip-path:inset(50%)');
      expect(html).toContain('pointer-events:none');
      expect(lists[0]!.block).toBe(false);
    });
  }
  it('Glance and a bare state have no list', () => {
    expect(partsOf('week', propsOf('week', [300, 300], denver)).filter((part) => part.name === DAYS_LIST)).toEqual([]);
    expect(partsOf('week', propsOf('week', [1920, 1080], denver, true)).filter((part) => part.name === DAYS_LIST)).toEqual([]);
  });
});

describe('the list part', () => {
  it('nothing to say: no part', () => {
    expect(listParts('own:any', 'Next hours', [undefined, ''], undefined)).toEqual([]);
  });
});
