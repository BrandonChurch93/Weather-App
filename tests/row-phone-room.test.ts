// The bottom row on a phone at a raised text size (R44). The row stands on the window's middle line; its five words
// are 203 px at the text size 1 and stand 22 px apart, 291 px in all. At 1.3 that is 352 px: wider than a window
// 320 or 360 wide, cut on both sides, and past the margins of one 375 wide. THE RULE: on the phone the row keeps
// inside the window's margins, or as wide as it stands at the text size 1 where that is wider; the gap gives way
// first, to 14 px at the least, and then the row's own text size is held. At the text size 1 nothing is set.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BottomRow } from '../src/ui/controls/Controls';
import { CONTROL, rowIn } from '../src/ui/controls/places';
import { typeWidth } from '../src/ui/type/width';

const PAGES = [{ id: 'wind', word: 'Wind' }, { id: 'humidity', word: 'Humidity' }, { id: 'pressure', word: 'Pressure' }, { id: 'sun', word: 'Sun' }, { id: 'moon', word: 'Moon' }] as const;
type Page = (typeof PAGES)[number]['id'];
const wideOf = (lit: Page): number => PAGES.reduce((sum, page) => sum + typeWidth(page.word, CONTROL.rowTypePhone, page.id === lit ? 600 : 500), 0);
const ownOf = (lit: Page): number => wideOf(lit) + 4 * CONTROL.rowGapPhone;
/** The room a phone `wide` px across gives the row: the window less its two margins of 20 px. */
const roomOf = (wide: number): number => wide - 2 * 20;
/** The row as the page writes it with the root's text size at `f`; `room` as the frame hands it on the phone. */
const row = (f: number, lit: Page, room?: number): string => {
  vi.stubGlobal('document', { documentElement: { style: { getPropertyValue: () => String(f) } } });
  try {
    return renderToStaticMarkup(createElement(BottomRow, { s: 1, phone: true, pages: PAGES, lit, onPage: () => undefined, ...(room === undefined ? {} : { room }) }));
  } finally {
    vi.unstubAllGlobals();
  }
};
const navOf = (markup: string): string => markup.slice(0, markup.indexOf('>'));
/** What the row takes as it is written: the words at the held size and the gaps. */
const taken = (f: number, lit: Page, room: number): number => {
  const held = rowIn(wideOf(lit), 4, CONTROL.rowGapPhone, Math.max(ownOf(lit), room), f);
  return wideOf(lit) * held.f + 4 * held.gap;
};

afterEach(() => vi.unstubAllGlobals());

describe('the bottom row on a phone keeps inside the window', () => {
  it('at the text size 1 the row is the layout own on every phone: the gap of 22 px and no text size of its own', () => {
    for (const wide of [320, 360, 375, 393, 430]) for (const lit of ['wind', 'sun', 'moon'] as const) {
      expect(row(1, lit, roomOf(wide))).toBe(row(1, lit));
      expect(navOf(row(1, lit, roomOf(wide)))).toContain('gap:22px');
      expect(navOf(row(1, lit, roomOf(wide)))).not.toContain('--f');
    }
  });
  it('a phone 430 wide holds the row at 1.3 as it is; one 393 wide keeps the type whole and the gap within 1 px of 22', () => {
    for (const lit of ['wind', 'sun', 'moon'] as const) expect(row(1.3, lit, roomOf(430))).toBe(row(1, lit));
    for (const page of PAGES) {
      const held = rowIn(wideOf(page.id), 4, CONTROL.rowGapPhone, Math.max(ownOf(page.id), roomOf(393)), 1.3);
      expect(held.f).toBe(1.3);
      expect(held.gap).toBeGreaterThan(CONTROL.rowGapPhone - 1);
    }
  });
  it('at every raised text size the row keeps inside the margins, or as wide as it stands at 1 where that is wider', () => {
    for (const wide of [320, 360, 375]) for (const page of PAGES) for (const f of [1.05, 1.1, 1.15, 1.2, 1.25, 1.3]) {
      expect(taken(f, page.id, roomOf(wide))).toBeLessThanOrEqual(Math.max(ownOf(page.id), roomOf(wide)) + 1e-6);
      expect(taken(f, page.id, roomOf(wide))).toBeLessThan(wide);
    }
  });
  it('320 wide at 1.3: the gap at its least, the type held over 1.1 and under 1.3, and the row as wide as at 1', () => {
    const held = rowIn(wideOf('sun'), 4, CONTROL.rowGapPhone, Math.max(ownOf('sun'), roomOf(320)), 1.3);
    expect(held.gap).toBe(CONTROL.rowGapLeast);
    expect(held.f).toBeGreaterThan(1.1);
    expect(held.f).toBeLessThan(1.3);
    expect(navOf(row(1.3, 'sun', roomOf(320)))).toContain(`gap:${CONTROL.rowGapLeast}px`);
    expect(navOf(row(1.3, 'sun', roomOf(320)))).toContain(`--f:${held.f}`);
    expect(taken(1.3, 'sun', roomOf(320))).toBeCloseTo(ownOf('sun'), 6);
  });
  it('375 wide at 1.3: the type keeps its whole size and the gap alone gives way', () => {
    const held = rowIn(wideOf('sun'), 4, CONTROL.rowGapPhone, Math.max(ownOf('sun'), roomOf(375)), 1.3);
    expect(held.f).toBe(1.3);
    expect(held.gap).toBeLessThan(CONTROL.rowGapPhone);
    expect(held.gap).toBeGreaterThanOrEqual(CONTROL.rowGapLeast);
    expect(navOf(row(1.3, 'sun', roomOf(375)))).not.toContain('--f');
  });
  it('with no room handed (Desktop, iPad) a raised text size changes nothing the row writes', () => {
    for (const f of [1.15, 1.3]) expect(row(f, 'sun')).toBe(row(1, 'sun'));
  });
});
