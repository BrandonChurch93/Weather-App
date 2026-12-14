// The Warning sheet's own lines of text grow with the reader's text size (kit/spec/SCREENS.md, R44: every role but the
// hero numeral and the reading is multiplied by f, held between 1.0 and 1.3). FOUND Dec 13, 2026, on stills of iPhone
// 393 x 852 at the text sizes 1 and 1.3: the hazard line stood 288 px wide at both, for the line's size was set on the
// line itself at the layout's px and the page's factor never reached it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHEET } from '../src/ui/screens/group3/places';
import { sheetLine } from '../src/ui/screens/group3/sheet';
import { TEXT_SIZE_FACTOR } from '../src/ui/type/settings';

const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;

describe('the Warning sheet: its lines of text grow with the text size', () => {
  it.each(LAYOUTS)('%s: at the text size 1 the line is the layout\'s own, as the picture has it', (layout) => {
    expect(sheetLine(layout, 1)).toEqual({ size: SHEET[layout].textSize, pitch: SHEET[layout].pitch });
  });

  it.each(LAYOUTS)('%s: at every text size the size and the pitch are the layout\'s times f', (layout) => {
    for (let f = TEXT_SIZE_FACTOR.min; f <= TEXT_SIZE_FACTOR.max + 1e-9; f += 0.05) {
      const line = sheetLine(layout, f);
      expect(line.size, `size at ${f.toFixed(2)}`).toBeCloseTo(SHEET[layout].textSize * f, 9);
      expect(line.pitch / line.size, `pitch by size at ${f.toFixed(2)}`).toBeCloseTo(SHEET[layout].pitch / SHEET[layout].textSize, 9);
    }
  });

  it('the case as found: at 1.3 the 15 px line is 19.5 px on a pitch of 28.6', () => {
    const line = sheetLine('iphone', 1.3);
    expect(line.size).toBeCloseTo(19.5, 9);
    expect(line.pitch).toBeCloseTo(28.6, 9);
  });

  it('the sheet sets no line at the layout\'s bare size: the size and the pitch it writes are the grown ones', () => {
    const source = readFileSync(new URL('../src/ui/screens/group3/sheet.tsx', import.meta.url), 'utf8');
    expect(source).not.toMatch(/px\(at\.(textSize|pitch)\)/);
    expect(source).toMatch(/fontSize: px\(lines\.size\)/);
    expect(source).toMatch(/px\(lines\.pitch\)/);
  });

  it('the opening text\'s width grows with its type, so its lines break where the picture has them while the sheet holds it', () => {
    const source = readFileSync(new URL('../src/ui/screens/group3/sheet.tsx', import.meta.url), 'utf8');
    expect(source).toMatch(/maxWidth: px\(at\.opening \* f\)/);
    expect(SHEET.iphone.opening! * 1.15).toBeLessThanOrEqual(SHEET.iphone.box.width - SHEET.iphone.pad - SHEET.iphone.textIn);
  });
});
