// The Warning sheet: words that scroll never pass under the close button (kit/spec/SCREENS.md, section 4: the round
// close button stands 20 px in from the sheet's top right; lines 856 and 857: a control keeps 8 px clear). FOUND
// Dec 13, 2026, on Short 667 x 375 at the text size 1.3, scrolled 150 px: a fact's label passed under the button's
// ring; the lines of text did at every size. The sheet holds a bar at its top: the warning's name stays in it beside
// the button, and the words that scroll stop at its foot.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHEET } from '../src/ui/screens/group3/places';
import { barClip, EVENT_CLOSE_CLEAR, sheetBar } from '../src/ui/screens/group3/sheet';

const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const FACTORS = [1, 1.15, 1.3];

describe('the Warning sheet: scrolled words stop under the held bar', () => {
  it.each(LAYOUTS)('%s: the bar\'s foot stands the clear room under the close button, and the first scrolling line starts at or under the button\'s foot', (layout) => {
    const at = SHEET[layout];
    for (const f of FACTORS) {
      const { bar, first } = sheetBar(layout, f);
      expect(bar).toBe(at.closeIn + at.close + EVENT_CLOSE_CLEAR);
      expect(first, `first line at ${f}`).toBeGreaterThanOrEqual(at.closeIn + at.close);
    }
  });

  it('at rest nothing is clipped: the sheet is the picture\'s', () => {
    expect(barClip(0, 53.7, 60)).toBe('');
    expect(barClip(-3, 53.7, 60)).toBe('');
  });

  it('scrolled, the clip goes down from the first line\'s top to the bar\'s foot and stays there, in the px of the words that have moved up', () => {
    expect(barClip(1, 53.7, 60)).toBe('inset(55.7px 0 0 0)');
    expect(barClip(6.3, 53.7, 60)).toBe('inset(66.3px 0 0 0)');
    expect(barClip(150, 53.7, 60)).toBe('inset(210px 0 0 0)');
    expect(barClip(1095, 53.7, 60)).toBe('inset(1155px 0 0 0)');
    // A first line that starts under the bar's foot (large text): the clip is the bar's foot from the first px.
    expect(barClip(1, 61.4, 60)).toBe('inset(61px 0 0 0)');
  });

  it('the sheet holds the name at the scroller\'s top, clips the words as they scroll, and keeps the name in the heading for a reader\'s device', () => {
    const sheet = readFileSync(new URL('../src/ui/screens/group3/sheet.tsx', import.meta.url), 'utf8');
    expect(sheet).toMatch(/<div style=\{\{ position: 'sticky', top: 0, height: 0, pointerEvents: 'none' \}\} aria-hidden="true" data-sheet-name="">/);
    expect(sheet).toMatch(/show="name" \/>/);
    expect(sheet).toMatch(/show="rest" \/>/);
    expect(sheet).toMatch(/scrolling\.current\.style\.clipPath = barClip\(event\.currentTarget\.scrollTop, px\(bar\.first\), px\(bar\.bar\)\);/);
    expect(sheet).toMatch(/<div ref=\{scrolling\} data-sheet-words="">/);
    // The held name stands in the scroller, before the words: at rest the sheet is drawn in the order it was.
    expect(sheet.indexOf('data-sheet-scroll=""')).toBeLessThan(sheet.indexOf('data-sheet-name=""'));
    expect(sheet.indexOf('data-sheet-name=""')).toBeLessThan(sheet.indexOf('data-sheet-words=""'));
    const heading = readFileSync(new URL('../src/ui/screens/group3/storm.tsx', import.meta.url), 'utf8');
    expect(heading).toMatch(/show === 'rest' \? \{ marginTop: px\(at\.event\), opacity: 0 \}/);
  });
});
