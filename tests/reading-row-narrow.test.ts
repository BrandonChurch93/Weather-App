// The one-row lines of a reading page on a narrow phone at a raised text size (kit/spec/SCREENS.md, section 2: "no
// two text blocks overlap, nothing is cut by the frame"). FOUND Dec 15, 2026 on Sun at 320 x 640 at the text size 1.3:
// the sentence "Golden light until the sun goes down." was cut at the window's edge, 32.6 px past the right margin.
// The line and the sentence do not wrap and a phone's type does not narrow with its window, so each keeps the largest
// factor at which it ends on the right margin (src/ui/screens/reading/parts.tsx, `rowGrow`).
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { roleWide } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { rowGrow } from '../src/ui/screens/reading/parts';
import { READING_PLACES } from '../src/ui/screens/reading/places';
import { SCREENS } from '../src/ui/screens/registry';
import { config } from './camera-shared';
import { diskSet, SHOWCASE } from './dataSet';

const PAGES = ['wind', 'humidity', 'pressure', 'sun', 'moon'] as const;
const never = () => undefined;
const propsOf = (route: string, size: readonly [number, number], values: Values): ScreenProps => ({
  frame: frameLayout(size[0], size[1]),
  address: { ...parseAddress(`#/${route}`, config), mode: 'live' },
  nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, savePlace: never, href: () => '' },
  values,
  state: { name: null, words: [], slot: null, note: null, bare: false },
  time: { motionBars: 0, worldMinutes: 0 },
  reducedMotion: false,
}) as unknown as ScreenProps;
const rowOf = (route: string, size: readonly [number, number], values: Values, name: 'own:sentence' | 'own:line'): { html: string; part: ScreenPart } | null => {
  const part = (SCREENS as unknown as Record<string, ScreenDefinition>)[route]!.parts(propsOf(route, size, values)).find((one) => one.name === name);
  return part === undefined ? null : { html: renderToStaticMarkup(part.content as ReactElement), part };
};
/** The text size the page reads (`textSizeNow`), set as a visitor's own. */
const setTextSize = (f: number | null): void => {
  if (f === null) delete (globalThis as { document?: unknown }).document;
  else (globalThis as { document?: unknown }).document = { documentElement: { style: { getPropertyValue: () => String(f) } } };
};
/** The factor a row is held at, read from what the page draws; null where it stands at the page's own. */
const heldAt = (html: string): number | null => {
  const found = /<p[^>]*style="[^"]*--f:\s*([\d.]+)/.exec(html);
  return found ? Number(found[1]) : null;
};

let day: Values;
beforeAll(async () => {
  day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
});
afterEach(() => setTextSize(null));

describe('the rule: a one-row line grows as far as its row holds it', () => {
  it('holds nothing at the text size 1, nothing that fits, and nothing off a phone', () => {
    expect(rowGrow(400, 280, 'iphone', 1)).toBeUndefined();
    expect(rowGrow(200, 280, 'iphone', 1.3)).toBeUndefined();
    for (const layout of ['desktop', 'ipad', 'short', 'glance'] as const) expect(rowGrow(400, 280, layout, 1.3)).toBeUndefined();
  });

  it('a row too wide at the factor asked keeps the largest at which it ends on the margin, never under 1', () => {
    expect(rowGrow(240, 280, 'iphone', 1.3)).toBeCloseTo(280 / 240, 9);
    expect(240 * rowGrow(240, 280, 'iphone', 1.3)!).toBeLessThanOrEqual(280 + 1e-9);
    expect(rowGrow(300, 280, 'iphone', 1.3)).toBe(1);
  });
});

describe('the reading pages on the showcase day', () => {
  it('Sun at 320 wide at 1.3: the sentence would end past the right margin; it is held and ends on it', () => {
    setTextSize(1.3);
    const left = READING_PLACES.iphone.left;
    const room = 320 - 2 * left;
    const row = rowOf('sun', [320, 640], day, 'own:sentence')!;
    expect(row.html).toContain('Golden light until the sun goes down.');
    const wide = roleWide('Golden light until the sun goes down.', 'sentence', 'iphone');
    expect(wide * 1.3).toBeGreaterThan(room);
    const held = heldAt(row.html);
    expect(held).not.toBeNull();
    expect(held!).toBeGreaterThan(1);
    expect(held!).toBeLessThan(1.3);
    expect(wide * held!).toBeLessThanOrEqual(room + 1e-6);
    expect(row.html).toContain('data-held-f=""');
  });

  it('at the text size 1 no row is held on any phone, and the markup carries no factor of its own', () => {
    setTextSize(1);
    for (const size of [[320, 640], [360, 740], [375, 667], [393, 852], [430, 932]] as const) {
      for (const page of PAGES) {
        for (const name of ['own:sentence', 'own:line'] as const) {
          const row = rowOf(page, size, day, name);
          if (row === null) continue;
          expect(heldAt(row.html), `${page} ${name} ${size.join('x')}`).toBeNull();
          expect(row.html).not.toContain('data-held-f');
        }
      }
    }
  });

  it('at 1.3 every row of every page ends on the right margin or before it, on every phone of the list', () => {
    setTextSize(1.3);
    const left = READING_PLACES.iphone.left;
    for (const size of [[320, 640], [360, 740], [375, 667], [393, 852]] as const) {
      const frame = frameLayout(size[0], size[1]);
      expect(frame.layout).toBe('iphone');
      const room = frame.area.width / frame.s - 2 * left;
      for (const page of PAGES) {
        for (const [name, role] of [['own:sentence', 'sentence'], ['own:line', 'line']] as const) {
          const row = rowOf(page, size, day, name);
          if (row === null) continue;
          const words = row.html.replace(/<[^>]+>/g, '');
          const f = heldAt(row.html) ?? 1.3;
          expect(roleWide(words.replace(/&#x27;/g, "'").replace(/&amp;/g, '&'), role, 'iphone') * f, `${page} ${name} ${size.join('x')}`).toBeLessThanOrEqual(room + 1e-6);
        }
      }
    }
  });

  it('on the reference phone at 1.3 the showcase rows grow by the whole factor', () => {
    setTextSize(1.3);
    for (const page of PAGES) {
      for (const name of ['own:sentence', 'own:line'] as const) {
        const row = rowOf(page, [393, 852], day, name);
        if (row !== null) expect(heldAt(row.html), `${page} ${name}`).toBeNull();
      }
    }
  });

  it('the wide layouts are not held at 1.3', () => {
    setTextSize(1.3);
    for (const size of [[1194, 834], [1408, 792]] as const) {
      for (const page of PAGES) {
        const row = rowOf(page, size, day, 'own:sentence');
        if (row !== null) expect(heldAt(row.html), `${page} ${size.join('x')}`).toBeNull();
      }
    }
  });
});
