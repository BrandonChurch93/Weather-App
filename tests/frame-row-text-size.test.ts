// The centred bottom row of the reading screens at a raised text size (R44) in a window too narrow for it (src/ui/controls/places.ts,
// `rowFit`). MEASURED on a visitor's own window at 320x640 at text size 1.3 on main 4ea4271f (Dec 14, 2026): the row "Wind Humidity
// Pressure Sun Moon" stood 350 px wide in 320 (words 262 px at 1.3, four gaps of 22), the lit word cut 15 px by the left edge and the
// last word 15 px by the right. At 393 px and at text size 1.0 the row stood whole.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BottomRow } from '../src/ui/controls/Controls';
import { CONTROL, rowFit } from '../src/ui/controls/places';
import { TEXT_SIZE_VARIABLE } from '../src/ui/type/settings';

/** The five words at the factor 1, CSS px at scale 1: 262 px at 1.3 as measured, shared out by eye; only their sum is read. */
const WORDS = [34, 62, 61, 26, 262 / 1.3 - 34 - 62 - 61 - 26];
const SUM = WORDS.reduce((sum, one) => sum + one, 0);
const [GAP, LEAST, EDGE] = [CONTROL.rowGapPhone, CONTROL.rowGapLeast, CONTROL.rowEdge];
const room = (W: number) => W - 2 * EDGE;
const rowWide = (fit: { gap: number; grow: number }) => fit.grow * SUM + 4 * fit.gap;

describe('the centred bottom row at a text size', () => {
  it('in a 320 px window at 1.3 the gap gives way to its least and the words take the largest size that keeps 12 px to each edge', () => {
    const fit = rowFit(WORDS, room(320), GAP, LEAST, 1.3);
    expect(fit.gap).toBe(LEAST);
    expect(fit.grow).toBeCloseTo((room(320) - 4 * LEAST) / SUM, 9);
    expect(fit.grow).toBeGreaterThan(1.2);
    expect(fit.grow).toBeLessThan(1.3);
    expect(rowWide(fit)).toBeCloseTo(room(320), 6);
    // What stood on main: 350 px in 320.
    expect(rowWide({ gap: GAP, grow: 1.3 })).toBeCloseTo(350, 6);
  });
  it('where only a little is missing the gap alone gives way and the words keep the page\'s size', () => {
    const fit = rowFit(WORDS, room(350), GAP, LEAST, 1.3);
    expect(fit.grow).toBe(1.3);
    expect(fit.gap).toBeLessThan(GAP);
    expect(fit.gap).toBeGreaterThanOrEqual(LEAST);
    expect(rowWide(fit)).toBeCloseTo(room(350), 6);
  });
  it('where the row fits nothing changes: 393 px at 1.3 and at 1.15, and every window at 1.0', () => {
    expect(rowFit(WORDS, room(393), GAP, LEAST, 1.3)).toEqual({ gap: GAP, grow: 1.3 });
    expect(rowFit(WORDS, room(393), GAP, LEAST, 1.15)).toEqual({ gap: GAP, grow: 1.15 });
    expect(rowFit(WORDS, room(320), GAP, LEAST, 1)).toEqual({ gap: GAP, grow: 1 });
    // At 1.0 the row is the layout's own even where it would not fit: this rule mends no layout.
    expect(rowFit(WORDS, 200, GAP, LEAST, 1)).toEqual({ gap: GAP, grow: 1 });
  });
  it('the words are never set under the factor 1, and the factor only falls as the window narrows', () => {
    expect(rowFit(WORDS, 150, GAP, LEAST, 1.3).grow).toBe(1);
    let before = 1.3;
    for (let W = 400; W >= 280; W -= 5) {
      const { grow, gap } = rowFit(WORDS, room(W), GAP, LEAST, 1.3);
      expect(grow).toBeLessThanOrEqual(before);
      expect(grow).toBeGreaterThanOrEqual(1);
      expect(gap).toBeLessThanOrEqual(GAP);
      before = grow;
    }
  });
});

describe('the row as drawn', () => {
  const PAGES = [{ id: 'wind', word: 'Wind' }, { id: 'humidity', word: 'Humidity' }, { id: 'moon', word: 'Moon' }];
  const drawn = (fit?: { gap: number; grow: number } | null) => renderToStaticMarkup(createElement(BottomRow<string>, { s: 1, phone: true, pages: PAGES, lit: 'wind', onPage: () => undefined, fit }));

  it('handed a fit, the row lays its gap and hands its words its factor; handed none, it is the layout\'s own row and says nothing', () => {
    const fitted = drawn({ gap: 12, grow: 1.23 });
    expect(fitted).toContain('gap:12px');
    expect(fitted).toContain(`${TEXT_SIZE_VARIABLE}:1.23`);
    expect(fitted).toContain('data-row-fit="12.0 1.230"');
    for (const plain of [drawn(), drawn(null)]) {
      expect(plain).toContain(`gap:${GAP}px`);
      expect(plain).not.toContain(`${TEXT_SIZE_VARIABLE}:`);
      expect(plain).not.toContain('data-row-fit');
    }
  });
});
