// The tab pill's glass at a raised text size (R44): the canvas forms the pill and its lit inner pill from the words' widths
// (src/ui/frame/wordWidth.ts into src/ui/frame/panels.ts, `tabPillBoxes`), and the words stand f times as wide on the page.
// MEASURED on a visitor's own window at 320x640 at text size 1.3 on main 304ddf4d (Dec 14, 2026): the glass kept 1.0's width.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fontWordWidth } from '../src/ui/frame/wordWidth';
import { tabPillBoxes } from '../src/ui/frame/panels';
import { CONTROL } from '../src/ui/controls/places';
import { TEXT_SIZE_VARIABLE } from '../src/ui/type/settings';

/** A page whose root holds `f` and whose canvas says a word is 7 px a letter at 13.5 px type, in proportion to the font's size. */
function page(f: string): void {
  const pen = { font: '', measureText(word: string) { const size = Number.parseFloat(/([0-9.]+)px/.exec(this.font)?.[1] ?? '0'); return { width: (word.length * 7 * size) / 13.5 }; } };
  vi.stubGlobal('document', {
    createElement: () => ({ getContext: () => pen }),
    documentElement: { style: { getPropertyValue: (name: string) => (name === TEXT_SIZE_VARIABLE ? f : '') } },
  });
}
const PLACE = { x: 160, y: 574, height: 44, centred: true };

describe('the tab pill is as wide as its words at the page\'s text size', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('a word measures f times its width at 1.0, for 1.15 and 1.3, in both types and both weights', () => {
    page('1');
    const one = fontWordWidth('iphone')!;
    const at1 = [one('Now', true, 'tabWord'), one('Places', false, 'tabWord'), one('Now', true), one('Map', false)];
    for (const f of [1.15, 1.3]) {
      page(String(f));
      const grown = fontWordWidth('iphone')!;
      const at = [grown('Now', true, 'tabWord'), grown('Places', false, 'tabWord'), grown('Now', true), grown('Map', false)];
      at.forEach((wide, n) => expect(wide, `f ${f}, word ${n}`).toBeCloseTo(at1[n]! * f, 9));
    }
  });

  it('with no size on the root, or one that is no number, the widths are 1.0\'s (capture and the film)', () => {
    page('1');
    const at1 = fontWordWidth('ipad')!('Places', true, 'tabWord');
    for (const none of ['', 'large']) { page(none); expect(fontWordWidth('ipad')!('Places', true, 'tabWord')).toBe(at1); }
  });

  it('at 1.3 the pill grows by the words\' growth alone, stays centred, and each word keeps its 20 px inside its inner pill', () => {
    page('1');
    const small = tabPillBoxes(PLACE, 1, 'now', fontWordWidth('iphone')!);
    const words1 = small.pill.width - 3 * 2 * CONTROL.innerPillPadding - 2 * CONTROL.tabGap - 2 * CONTROL.pillInset;
    page('1.3');
    const width = fontWordWidth('iphone')!;
    const big = tabPillBoxes(PLACE, 1, 'now', width);
    expect(big.pill.width - small.pill.width).toBeCloseTo(0.3 * words1, 9);
    expect(big.pill.x + big.pill.width / 2).toBeCloseTo(PLACE.x, 9);
    expect(big.inner.now.x - big.pill.x).toBeCloseTo(CONTROL.pillInset, 9);
    expect(big.inner.now.width).toBeCloseTo(width('Now', true, 'tabWord') + 2 * CONTROL.innerPillPadding, 9);
  });
});
