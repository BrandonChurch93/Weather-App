// The Warning sheet: words that scroll never pass under the close button (kit/spec/SCREENS.md, section 4: the round
// close button stands 20 px in from the sheet's top right; lines 856 and 857: a control keeps 8 px clear). FOUND
// Dec 13, 2026, on Short 667 x 375 at the text size 1.3, scrolled 150 px: a fact's label passed under the button's
// ring; the lines of text did at every size. The sheet holds a bar at its top: the warning's name stays in it beside
// the button, and the words that scroll are gone at its foot.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { labelWide, roleSize, roleWide } from '../src/ui/frame/typeBox';
import { HEADING, SHEET } from '../src/ui/screens/group3/places';
import { BAR_CLEAR, BAR_EDGE, BAR_FADE, FACT_GAP, SHORT_FOOT, barFade, eventCut, eventGrow, secondColumn, sheetBar, wordsIn } from '../src/ui/screens/group3/sheet';
import { headingAt, type StormFact } from '../src/ui/screens/group3/storm';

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

  it('scrolled, the words fade in over 12 px under the line they are gone above: 2 px at the first px scrolled, so the name in the words is gone at once, and the line goes down to the bar\'s foot and stays, in the px of the words that have moved up', () => {
    // At 2 px a line cut by the bar's foot showed the lower half of its letters, hard.
    expect(BAR_FADE).toBe(12);
    expect(BAR_EDGE).toBe(2);
    expect(barFade(1, 53.7, 60, 12)).toBe('linear-gradient(to bottom, transparent 52.7px, #000 55.7px)');
    expect(barFade(6, 53.7, 60, 12)).toBe('linear-gradient(to bottom, transparent 57.7px, #000 65.7px)');
    expect(barFade(150, 53.7, 60, 12)).toBe('linear-gradient(to bottom, transparent 210px, #000 222px)');
    expect(barFade(1095, 53.7, 60, 12)).toBe('linear-gradient(to bottom, transparent 1155px, #000 1167px)');
    // A first line that starts well under the bar's foot (large text): the line is the bar's foot from the first px.
    expect(barFade(1, 70, 60, 12)).toBe('linear-gradient(to bottom, transparent 61px, #000 64px)');
  });

  it.each(LAYOUTS)('%s: the first px scrolled takes nothing from the first scrolling line, and the name in the words is gone, so it is never seen twice', (layout) => {
    for (const f of FACTORS) {
      const { bar, first } = sheetBar(layout, f);
      // Whole at the first line's top or over it at the first px.
      expect(Math.min(bar, first - BAR_EDGE) + BAR_EDGE, `${f}`).toBeLessThanOrEqual(first);
      // Gone at the foot of the name's ink (its box less 1 px under the capitals).
      const foot = SHEET[layout].heading + headingAt(layout, f).event + roleSize('label', layout) * f;
      expect(Math.min(bar, first - BAR_EDGE), `${f}`).toBeGreaterThan(foot - 1);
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
    expect(sheet).toMatch(/\{words\.event !== undefined && !short \? \(\n\s+<span ref=\{holding\} className=\{styles\.at\} style=\{\{ display: 'none', /);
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

describe('the Warning sheet on Short: no held bar, the words keep to the left of the close button\'s column', () => {
  const FACTS: StormFact[] = [
    { id: 'moving', label: 'Moving', texts: ['NE', '25 mph'], third: 'Toward Athens' },
    { id: 'gust', label: 'Top gust', texts: ['70 mph'], third: undefined },
    { id: 'hail', label: 'Largest hail', texts: ['1.00 in'], third: 'Quarter size' },
    { id: 'top', label: 'Cloud top', texts: ['50,000 ft'], third: undefined },
  ];
  const most = (odd: number): number => Math.max(...FACTS.filter((_, i) => i % 2 === odd).map((fact) => Math.max(labelWide(fact.label, 'short'), roleWide(fact.texts.join(' '), 'value', 'short'), roleWide(fact.third, 'secondLine', 'short'))));

  it('the right inset of the words is the button\'s width and its two gaps', () => {
    expect(wordsIn('ipad')).toBe(SHEET.ipad.closeIn + SHEET.ipad.close + 8);
    expect(wordsIn('ipad')).toBe(60);
  });

  it.each([320, 354, 430])('a panel %i wide: at every text size the second column of facts ends short of the button\'s column and stands clear of the first; the facts stay two to a row', (wide) => {
    for (const f of FACTORS) {
      const second = secondColumn('ipad', FACTS, wide, f, 'short');
      expect(second + most(1) * f, `${f}`).toBeLessThanOrEqual(wide - wordsIn('ipad') + 1e-6);
      expect(second, `${f}`).toBeGreaterThanOrEqual(Math.min(SHEET.ipad.second, SHEET.ipad.pad + most(0) * f + FACT_GAP) - 1e-6);
      expect(second, `${f}`).toBeLessThanOrEqual(SHEET.ipad.second);
    }
  });

  it('a second column that already ends short of the column stays at the layout\'s place; with no facts it does too', () => {
    expect(secondColumn('ipad', FACTS, 600, 1, 'short')).toBe(SHEET.ipad.second);
    expect(secondColumn('ipad', [], 320, 1.3, 'short')).toBe(SHEET.ipad.second);
  });

  it('the name keeps the same room before the button as every other line', () => {
    for (const f of FACTORS) expect(labelWide('Severe Thunderstorm Warning', 'short') * eventGrow('ipad', 'Severe Thunderstorm Warning', 320, f, 'short') + SHEET.ipad.pad + HEADING.ipad.dot + HEADING.ipad.dotGap, `${f}`).toBeLessThanOrEqual(320 - wordsIn('ipad') + 1e-6);
  });

  it('the sheet draws no held name and sets no mask there; over the text size 1 its facts, rule and text end at the inset and the foot keeps less room; at 1 the panel is the one it was', () => {
    const sheet = readFileSync(new URL('../src/ui/screens/group3/sheet.tsx', import.meta.url), 'utf8');
    expect(sheet).toMatch(/const short = frame\.layout === 'short';\n\s+const beside = short && f > 1;/);
    expect(sheet).toMatch(/const textIn = beside \? wordsIn\(layout\) : at\.textIn;/);
    expect(sheet).toMatch(/const second = beside \? secondColumn\(layout, facts, wide, f, frame\.layout\) : at\.second;/);
    expect(sheet).toMatch(/const onScroll = \(top: number\): void => \{\n\s+if \(short\) return;/);
    expect(sheet).toMatch(/words\.event !== undefined && !short \? \(/);
    expect(sheet).toMatch(/left: px\(i % 2 === 0 \? at\.pad : second\)/);
    expect(sheet).toMatch(/margin: `0 \$\{px\(beside \? textIn : at\.pad\)\}px 0 \$\{px\(at\.pad\)\}px`/);
    expect(sheet).toMatch(/px \$\{px\(textIn\)\}px \$\{px\(beside \? SHORT_FOOT : at\.pad\)\}px \$\{px\(at\.pad\)\}px` \}\} data-sheet-text=""/);
    expect(SHORT_FOOT).toBeLessThan(SHEET.ipad.pad);
    expect(SHORT_FOOT).toBeGreaterThanOrEqual(BAR_CLEAR);
  });
});
