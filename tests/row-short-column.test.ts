// The bottom row on Short at a raised text size (R44). FOUND on main 304ddf4d, MEASURED at 568 by 320, 640 by 360,
// 667 by 375 and 852 by 393: the row's five words stand 22 px apart at every text size and the row grows to the right
// with its type, out of the text column (kit/spec/SCREENS.md line 57: 300 px wide) and into the room the screen's
// object stands in: at the text size 1.3 the row ended at x 360.7 where the column ends at x 312, and the rim of the
// Sun page's ring stood between two of its words. THE RULE: on Short the row stays as wide as it stands at the text size 1; the
// gap gives way first, to 14 px at the least, and then the row's own text size is held. At the text size 1 nothing is set.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BottomRow } from '../src/ui/controls/Controls';
import { CONTROL, rowIn } from '../src/ui/controls/places';
import { typeWidth } from '../src/ui/type/width';

const PAGES = [{ id: 'wind', word: 'Wind' }, { id: 'humidity', word: 'Humidity' }, { id: 'pressure', word: 'Pressure' }, { id: 'sun', word: 'Sun' }, { id: 'moon', word: 'Moon' }] as const;
type Page = (typeof PAGES)[number]['id'];
/** The words' own width at the text size 1 with one of them lit, and the row's width there: the room it keeps. */
const wideOf = (lit: Page): number => PAGES.reduce((sum, page) => sum + typeWidth(page.word, CONTROL.rowTypePhone, page.id === lit ? 600 : 500), 0);
/** The row as the page writes it with the root's text size at `f`. */
const row = (f: number, lit: Page, short: boolean, phone = true): string => {
  vi.stubGlobal('document', { documentElement: { style: { getPropertyValue: () => String(f) } } });
  try {
    return renderToStaticMarkup(createElement(BottomRow, { s: 1, phone, pages: PAGES, lit, onPage: () => undefined, short }));
  } finally {
    vi.unstubAllGlobals();
  }
};
const roomOf = (lit: Page): number => wideOf(lit) + 4 * CONTROL.rowGapPhone;
const navOf = (markup: string): string => markup.slice(0, markup.indexOf('>'));

afterEach(() => vi.unstubAllGlobals());

describe('the bottom row on Short keeps to the text column', () => {
  it('at the text size 1 the row is the layout own: the gap of 22 px and no text size of its own, Short or not', () => {
    for (const lit of ['wind', 'sun', 'moon'] as const) {
      expect(row(1, lit, true)).toBe(row(1, lit, false));
      expect(navOf(row(1, lit, true))).toContain('gap:22px');
      expect(navOf(row(1, lit, true))).not.toContain('--f');
    }
  });
  it('off Short a raised text size changes nothing the row writes', () => {
    for (const f of [1.15, 1.3]) {
      expect(row(f, 'sun', false)).toBe(row(1, 'sun', false));
      expect(row(f, 'sun', false, false)).toBe(row(1, 'sun', false, false));
    }
  });
  it('the row at the text size 1 stands inside the text column of 300 px, whichever word is lit', () => {
    for (const page of PAGES) expect(roomOf(page.id)).toBeLessThanOrEqual(300);
  });
  it('at every raised text size the row is as wide as at the text size 1, whichever word is lit', () => {
    for (const page of PAGES) for (const f of [1.05, 1.1, 1.15, 1.2, 1.25, 1.3]) {
      const held = rowIn(wideOf(page.id), 4, CONTROL.rowGapPhone, roomOf(page.id), f);
      expect(wideOf(page.id) * held.f + 4 * held.gap).toBeCloseTo(roomOf(page.id), 6);
      expect(held.gap).toBeGreaterThanOrEqual(CONTROL.rowGapLeast);
      expect(held.gap).toBeLessThanOrEqual(CONTROL.rowGapPhone);
      expect(held.f).toBeGreaterThanOrEqual(1);
      expect(held.f).toBeLessThanOrEqual(f);
    }
  });
  it('the gap gives way before the type: at 1.15 the type keeps its whole size and the gap is under 22 px', () => {
    const held = rowIn(wideOf('sun'), 4, CONTROL.rowGapPhone, roomOf('sun'), 1.15);
    expect(held.f).toBe(1.15);
    expect(held.gap).toBeLessThan(CONTROL.rowGapPhone);
    expect(navOf(row(1.15, 'sun', true))).not.toContain('--f');
  });
  it('at 1.3 the gap is at its least and the row holds its own text size over 1 and under 1.3', () => {
    const held = rowIn(wideOf('sun'), 4, CONTROL.rowGapPhone, roomOf('sun'), 1.3);
    expect(held.gap).toBe(CONTROL.rowGapLeast);
    expect(held.f).toBeGreaterThan(1.1);
    expect(held.f).toBeLessThan(1.3);
    expect(navOf(row(1.3, 'sun', true))).toContain(`gap:${CONTROL.rowGapLeast}px`);
    expect(navOf(row(1.3, 'sun', true))).toContain(`--f:${held.f}`);
  });
  it('a row the room holds is left as it is', () => {
    expect(rowIn(100, 4, 22, 292, 1.3)).toEqual({ gap: 22, f: 1.3 });
    expect(rowIn(203, 4, 22, 292, 1)).toEqual({ gap: 22, f: 1 });
  });
});
