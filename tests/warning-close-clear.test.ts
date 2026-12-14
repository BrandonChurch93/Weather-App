// The Warning sheet: words that scroll never pass under the close button (kit/spec/SCREENS.md, section 4: the round
// close button stands 20 px in from the sheet's top right; lines 856 and 857: a control keeps 8 px clear). FOUND
// Dec 13, 2026, on Short 667 x 375 at the text size 1.3, scrolled 150 px: a fact's label passed under the button's
// ring; the lines of text did at every size. The sheet holds a bar at its top: the warning's name stays in it beside
// the button, and the words that scroll are gone at its foot.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { roleSize } from '../src/ui/frame/typeBox';
import { HEADING, SHEET } from '../src/ui/screens/group3/places';
import { BAR_CLEAR, BAR_FADE, barFade, eventCut, eventGrow, sheetBar } from '../src/ui/screens/group3/sheet';
import { headingAt } from '../src/ui/screens/group3/storm';

const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const FACTORS = [1, 1.15, 1.3];

describe('the Warning sheet: scrolled words are gone under the held bar', () => {
  it.each(LAYOUTS)('%s: the bar is the close button and its two gaps, no taller: its foot stands 8 px under the button\'s, and the first scrolling line starts at or under the button\'s foot', (layout) => {
    const at = SHEET[layout];
    expect(BAR_CLEAR).toBe(8);
    for (const f of FACTORS) {
      const { bar, first } = sheetBar(layout, f);
      expect(bar).toBe(at.closeIn + at.close + BAR_CLEAR);
      expect(first, `first line at ${f}`).toBeGreaterThanOrEqual(at.closeIn + at.close);
    }
  });

  it('at rest nothing is masked: the sheet is the picture\'s', () => {
    expect(barFade(0, 53.7, 60, 2)).toBe('');
    expect(barFade(-3, 53.7, 60, 2)).toBe('');
    expect(barFade(Number.NaN, 53.7, 60, 2)).toBe('');
  });

  it('scrolled, the line the words are gone above goes down from 2 px over the first line\'s top to the bar\'s foot and stays, in the px of the words that have moved up', () => {
    // A soft edge 2 px high, not a fade: no half-faded words under the bar.
    expect(BAR_FADE).toBe(2);
    expect(barFade(1, 53.7, 60, 2)).toBe('linear-gradient(to bottom, transparent 53.7px, #000 55.7px)');
    expect(barFade(6, 53.7, 60, 2)).toBe('linear-gradient(to bottom, transparent 63.7px, #000 65.7px)');
    expect(barFade(150, 53.7, 60, 2)).toBe('linear-gradient(to bottom, transparent 210px, #000 212px)');
    expect(barFade(1095, 53.7, 60, 2)).toBe('linear-gradient(to bottom, transparent 1155px, #000 1157px)');
    // A first line that starts well under the bar's foot (large text): the line is the bar's foot from the first px.
    expect(barFade(1, 70, 60, 2)).toBe('linear-gradient(to bottom, transparent 61px, #000 63px)');
  });

  it.each(LAYOUTS)('%s: the first px scrolled takes nothing from the first scrolling line, and the name in the words is gone, so it is never seen twice', (layout) => {
    for (const f of FACTORS) {
      const { bar, first } = sheetBar(layout, f);
      // Whole at the first line's top or over it at the first px.
      expect(Math.min(bar, first - BAR_FADE) + BAR_FADE, `${f}`).toBeLessThanOrEqual(first);
      // Gone at the foot of the name's ink (its box less 1 px under the capitals).
      const foot = SHEET[layout].heading + headingAt(layout, f).event + roleSize('label', layout) * f;
      expect(Math.min(bar, first - BAR_FADE), `${f}`).toBeGreaterThan(foot - 1);
    }
  });

  it('the name stays on one line: a name one line holds is drawn as it was, a name too long for the room is cut to it with an ellipsis', () => {
    const name = 'Severe Thunderstorm Warning';
    for (const f of FACTORS) {
      expect(eventCut('ipad', name, 320, f, 'short'), `short ${f}`).toBeUndefined();
      expect(eventCut('ipad', name, SHEET.ipad.box.width, f), `ipad ${f}`).toBeUndefined();
      expect(eventCut('desktop', name, SHEET.desktop.box.width, f), `desktop ${f}`).toBeUndefined();
      expect(eventCut('iphone', name, 393, f), `iphone ${f}`).toBeUndefined();
      expect(eventCut('iphone', name, 320, f), `phone ${f}`).toBeUndefined();
    }
    expect(eventCut('ipad', undefined, 320, 1.3, 'short')).toBeUndefined();
    const long = 'Particularly Dangerous Situation Tornado Warning';
    const room = 320 - SHEET.ipad.pad - HEADING.ipad.dot - HEADING.ipad.dotGap - SHEET.ipad.closeIn - SHEET.ipad.close - 8;
    for (const f of FACTORS) {
      expect(eventGrow('ipad', long, 320, f, 'short'), `${f}`).toBe(1);
      expect(eventCut('ipad', long, 320, f, 'short'), `${f}`).toBe(room);
    }
    const sheet = readFileSync(new URL('../src/ui/screens/group3/sheet.tsx', import.meta.url), 'utf8');
    expect(sheet).toMatch(/const cut = eventCut\(layout, words\.event, wide, f, frame\.layout\);/);
    expect(sheet.match(/ cut=\{cut\}/g)).toHaveLength(2);
    const heading = readFileSync(new URL('../src/ui/screens/group3/storm.tsx', import.meta.url), 'utf8');
    expect(heading).toMatch(/style=\{cut === undefined \? ONE : \{ \.\.\.ONE, display: 'block', maxWidth: px\(cut\), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' \}\}/);
  });

  it('the sheet draws the held name only once its words have scrolled, in the scroll\'s own turn, and masks the words as they scroll', () => {
    const sheet = readFileSync(new URL('../src/ui/screens/group3/sheet.tsx', import.meta.url), 'utf8');
    expect(sheet).toMatch(/<span ref=\{holding\} className=\{styles\.at\} style=\{\{ display: 'none', /);
    expect(sheet).toMatch(/aria-hidden="true" data-sheet-name="">/);
    expect(sheet).toMatch(/show="name" \/>/);
    expect(sheet).toMatch(/const mask = barFade\(top, px\(bar\.first\), px\(bar\.bar\), px\(BAR_FADE\)\);/);
    expect(sheet).toMatch(/holding\.current\.style\.display = top > 0 \? '' : 'none';/);
    expect(sheet).toMatch(/onScroll=\{\(event\) => onScroll\(event\.currentTarget\.scrollTop\)\}/);
    expect(sheet).toMatch(/<div ref=\{scrolling\} data-sheet-words="">/);
    // The name in the words is whole and in the heading at rest: nothing of it is taken away for a reader's device.
    expect(sheet).not.toMatch(/show="rest"/);
  });
});
