// The bar under the lit word of the row of five (kit/spec/SCREENS.md line 161: "with a 2 px underline"; the lead's
// ruling of Dec 8, 2026, 4:44 PM MT): a part of its own with round ends, 2 px thick, 2 px under the foot of the
// word's box, as the approved pictures of Pressure have it (MEASURED Dec 8, 2026: iPhone rows 2292 to 2297 at 3 px to
// 1, Desktop rows 1480 to 1483 at 2 px to 1). It is not the box's shadow: at a side that falls inside a px the
// shadow showed beside the box as a line the height of the word. The pixels are read by tests/row-bar.mjs.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BottomRow } from '../src/ui/controls/Controls';

const PAGES = [{ id: 'wind', word: 'Wind' }, { id: 'humidity', word: 'Humidity' }, { id: 'pressure', word: 'Pressure' }] as const;
const row = (s: number, lit: (typeof PAGES)[number]['id']): string =>
  renderToStaticMarkup(createElement(BottomRow, { s, phone: false, pages: PAGES, lit, onPage: () => undefined }));
/** The buttons of the row, each with what it holds. */
const buttons = (markup: string): string[] => markup.split('<button').slice(1);

describe('the bar under the lit word of the row', () => {
  it('no word of the row casts a shadow', () => {
    for (const lit of ['wind', 'pressure'] as const) expect(row(1, lit)).not.toContain('box-shadow');
  });
  it('the lit word alone holds a bar: white, 2 px thick, its top 2 px under the box, its ends round', () => {
    for (const lit of ['wind', 'pressure'] as const) {
      const held = buttons(row(1, lit));
      const bars = held.map((button) => (button.match(/bottom:-4px;height:2px;border-radius:1px/g) ?? []).length);
      expect(bars).toEqual(PAGES.map((page) => (page.id === lit ? 1 : 0)));
    }
  });
  it('the bar is as wide as the box and stands half a px of the frame to its right, where the approved pictures have its ends', () => {
    expect(row(1, 'pressure')).toContain('left:0.5px;right:-0.5px;bottom:-4px');
    expect(row(2, 'wind')).toContain('left:1px;right:-1px;bottom:-8px');
  });
  it('the bar grows with the frame', () => {
    expect(row(2, 'pressure')).toContain('bottom:-8px;height:4px;border-radius:2px');
    expect(row(0.5, 'wind')).toContain('bottom:-2px;height:1px;border-radius:0.5px');
  });
  it('the words stand where they stood: each box keeps its 2 px under the word', () => {
    for (const button of buttons(row(1, 'pressure'))) expect(button).toContain('padding-bottom:2px');
  });
});
