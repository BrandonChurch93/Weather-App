// The Warning sheet's top block keeps the room between its lines at every text size (kit/spec/SCREENS.md, R44: every
// role but the hero numeral and the reading is multiplied by f, held between 1.0 and 1.3). FOUND Dec 13, 2026, on a
// still of iPhone 393 x 852 at the text size 1.3: the heading's place and the end line under it left no clear row
// between their ink (8 clear rows at 1), and each fact's label, value and third line met, for the type was 1.3 times
// as high and every line stood where it stands at 1. The distances under the heading's top grow by f with the type.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { labelWide, roleSize } from '../src/ui/frame/typeBox';
import { HEADING, SHEET, STORM_PLACES } from '../src/ui/screens/group3/places';
import { EVENT_CLOSE_CLEAR, eventGrow, sheetHead } from '../src/ui/screens/group3/sheet';
import { headingAt } from '../src/ui/screens/group3/storm';

const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const FACTORS = [1, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3];

describe('the Warning sheet: the top block keeps its room at every text size', () => {
  it.each(LAYOUTS)('%s: at the text size 1 every place is the layout\'s own, as the picture has it', (layout) => {
    expect(headingAt(layout, 1)).toEqual(HEADING[layout]);
    expect(sheetHead(layout, 1)).toEqual({ rows: SHEET[layout].rows, rule: SHEET[layout].rule, value: STORM_PLACES[layout].value, third: STORM_PLACES[layout].third });
  });

  it.each(LAYOUTS)('%s: the heading\'s three lines never share a row, the room between two of them growing with the type', (layout) => {
    const one = headingAt(layout, 1);
    const roomAt1 = { place: one.place - (one.event + roleSize('label', layout)), until: one.until - (one.place + roleSize('condition', layout)) };
    expect(roomAt1.place).toBeGreaterThan(0);
    expect(roomAt1.until).toBeGreaterThan(0);
    for (const f of FACTORS) {
      const at = headingAt(layout, f);
      expect(at.place - (at.event + roleSize('label', layout) * f), `over the place at ${f}`).toBeCloseTo(roomAt1.place * f, 9);
      expect(at.until - (at.place + roleSize('condition', layout) * f), `over the end line at ${f}`).toBeCloseTo(roomAt1.until * f, 9);
      expect(at.until + roleSize('line', layout) * f, `the end line inside the block at ${f}`).toBeLessThanOrEqual(at.height + 1e-9);
    }
  });

  it('the case as found: on iPhone at 1.3 the end line stands 67.47 under the heading\'s top, 10.66 under the place\'s type, where 51.9 left it 1.6 inside', () => {
    const at = headingAt('iphone', 1.3);
    expect(at.until).toBeCloseTo(67.47, 9);
    expect(at.until - (at.place + roleSize('condition', 'iphone') * 1.3)).toBeCloseTo(10.66, 9);
    expect(HEADING.iphone.until - (HEADING.iphone.place * 1 + roleSize('condition', 'iphone') * 1.3)).toBeLessThan(2);
  });

  it.each(LAYOUTS)('%s: a fact\'s label, value and third line never share a row, and the rows and the rule stand under what is over them', (layout) => {
    for (const f of FACTORS) {
      const head = sheetHead(layout, f);
      expect(head.value, `the value under its label at ${f}`).toBeGreaterThanOrEqual(roleSize('label', layout) * f);
      expect(head.third, `the third line under the value at ${f}`).toBeGreaterThanOrEqual(head.value + roleSize('value', layout) * f);
      expect(head.rows[0], `the first row under the heading at ${f}`).toBeGreaterThanOrEqual(SHEET[layout].heading + headingAt(layout, f).height);
      expect(head.rows[1], `the second row under the first at ${f}`).toBeGreaterThanOrEqual(head.rows[0] + head.third + roleSize('secondLine', layout) * f);
      expect(head.rule, `the rule under the second row at ${f}`).toBeGreaterThanOrEqual(head.rows[1] + head.third + roleSize('secondLine', layout) * f);
    }
  });

  it('the sheet draws by the grown places, and the Storm page\'s heading grows the same way (tests/storm-head-room.test.ts)', () => {
    const sheet = readFileSync(new URL('../src/ui/screens/group3/sheet.tsx', import.meta.url), 'utf8');
    expect(sheet).not.toMatch(/px\(at\.rows\[/);
    expect(sheet).not.toMatch(/px\(at\.rule - lift\)/);
    expect(sheet).toMatch(/px\(head\.rule - lift\)/);
    expect(sheet).toMatch(/<Heading words=\{words\} layout=\{layout\} px=\{px\} grow=\{f\} /);
    const page = readFileSync(new URL('../src/ui/screens/storm.tsx', import.meta.url), 'utf8');
    expect(page).toMatch(/<Heading words=\{words\} layout=\{layout\} px=\{px\} grow=\{f\} \/>/);
  });
});

describe('the Warning sheet: the warning\'s name keeps clear of the close button at every text size', () => {
  const NAME = 'SEVERE THUNDERSTORM WARNING';
  it('the case as found: on a Short panel 320 wide the name is held under 1.15, and at 1 it is not held', () => {
    expect(eventGrow('ipad', NAME, 320, 1, 'short')).toBe(1);
    expect(eventGrow('ipad', NAME, 320, 1.15, 'short')).toBeLessThan(1.15);
    expect(eventGrow('ipad', NAME, 320, 1.3, 'short')).toBe(eventGrow('ipad', NAME, 320, 1.15, 'short'));
    expect(eventGrow('ipad', NAME, 320, 1.3, 'short')).toBeGreaterThanOrEqual(1);
  });

  it('Short draws the name at its own type size in the iPad panel\'s places: its width is Short\'s, so a wider panel lets it grow further (844 wide: a panel of 354)', () => {
    expect(labelWide(NAME, 'short')).toBeLessThan(labelWide(NAME, 'ipad'));
    expect(eventGrow('ipad', NAME, 354, 1.3, 'short')).toBeGreaterThan(eventGrow('ipad', NAME, 354, 1.3));
    expect(eventGrow('ipad', NAME, 354, 1.3, 'short')).toBeGreaterThan(1.1);
    expect(eventGrow('ipad', NAME, 354, 1.3, 'short')).toBeLessThan(1.3);
  });

  it('where the sheet is as wide as its picture the name grows with the page: Desktop, iPad and iPhone 393 at 1.3', () => {
    expect(eventGrow('desktop', NAME, SHEET.desktop.box.width, 1.3)).toBe(1.3);
    expect(eventGrow('ipad', NAME, SHEET.ipad.box.width, 1.3)).toBe(1.3);
    expect(eventGrow('iphone', NAME, SHEET.iphone.box.width, 1.3)).toBe(1.3);
  });

  it('at every width from 320 and every text size the name at its factor ends the clear room before the button, or stands at 1', () => {
    for (const layout of LAYOUTS) {
      for (let width = 320; width <= 430; width += 10) {
        for (const f of FACTORS) {
          const grow = eventGrow(layout, NAME, width, f);
          const at = SHEET[layout];
          const ends = at.pad + HEADING[layout].dot + HEADING[layout].dotGap + labelWide(NAME, layout) * grow;
          expect(grow).toBeLessThanOrEqual(f);
          if (grow > 1) expect(ends + EVENT_CLOSE_CLEAR, `${layout} ${width} at ${f}`).toBeLessThanOrEqual(width - at.closeIn - at.close + 1e-9);
        }
      }
    }
  });

  it('a sheet with no name holds nothing, and the sheet hands the heading the held size', () => {
    expect(eventGrow('iphone', undefined, 320, 1.3)).toBe(1.3);
    const sheet = readFileSync(new URL('../src/ui/screens/group3/sheet.tsx', import.meta.url), 'utf8');
    expect(sheet).toMatch(/eventGrow=\{eventGrow\(layout, words\.event, wide, f, frame\.layout\)\}/);
  });
});
