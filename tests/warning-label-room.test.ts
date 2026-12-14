// The Warning sheet's labels that stand beside their text (kit/spec/SCREENS.md, section 4, screen 14; R44, large
// text). FOUND Dec 13, 2026, on iPhone 393 x 852 at the text size 1.3: the first two labels ran into their text, for
// the label grows with the page and its column did not. The column is the layout's own where the widest label keeps
// its clear room in it at the text size, and else that label's width and the clear room (`sideLabelColumn`).
import { describe, expect, it } from 'vitest';
import { copy } from '../src/ui/copy';
import { labelWide } from '../src/ui/frame/typeBox';
import { SHEET } from '../src/ui/screens/group3/places';
import { SIDE_LABEL_CLEAR, sideLabelColumn } from '../src/ui/screens/group3/sheet';
import { TEXT_SIZE_FACTOR } from '../src/ui/type/settings';

const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const BESIDE = [copy.warningLabel.hazard, copy.warningLabel.source, copy.warningLabel.impact];

describe('the Warning sheet: a label beside its text keeps its room at every text size', () => {
  it.each(LAYOUTS)('%s: at the text size 1 the column is the layout\'s own', (layout) => {
    expect(sideLabelColumn(layout, BESIDE, 1)).toBe(SHEET[layout].labelColumn);
    for (const label of BESIDE) expect(labelWide(label, layout) + SIDE_LABEL_CLEAR).toBeLessThanOrEqual(SHEET[layout].labelColumn);
  });

  it.each(LAYOUTS)('%s: at every text size each label ends the clear room or more before its text', (layout) => {
    for (let f = TEXT_SIZE_FACTOR.min; f <= TEXT_SIZE_FACTOR.max + 1e-9; f += 0.05) {
      const column = sideLabelColumn(layout, BESIDE, f);
      for (const label of BESIDE) expect(column - labelWide(label, layout) * f, `${label} at ${f.toFixed(2)}`).toBeGreaterThanOrEqual(SIDE_LABEL_CLEAR - 1e-9);
      expect(column).toBeGreaterThanOrEqual(SHEET[layout].labelColumn);
    }
  });

  it('the case as found: on iPhone at 1.3 the widest label passes the layout\'s column, and the column grows to hold it', () => {
    const widest = Math.max(...BESIDE.map((label) => labelWide(label, 'iphone')));
    expect(widest * 1.3).toBeGreaterThan(SHEET.iphone.labelColumn);
    expect(sideLabelColumn('iphone', BESIDE, 1.3)).toBeCloseTo(widest * 1.3 + SIDE_LABEL_CLEAR, 9);
  });

  it('nothing moves where the labels stood clear: Desktop and iPad at every text size, iPhone at 1 and 1.15', () => {
    for (const f of [1, 1.15, 1.3]) for (const layout of ['desktop', 'ipad'] as const) expect(sideLabelColumn(layout, BESIDE, f), `${layout} at ${f}`).toBe(SHEET[layout].labelColumn);
    for (const f of [1, 1.15]) expect(sideLabelColumn('iphone', BESIDE, f), `iphone at ${f}`).toBe(SHEET.iphone.labelColumn);
  });

  it('a sheet with no label beside its text keeps the layout\'s column', () => {
    expect(sideLabelColumn('iphone', [], 1.3)).toBe(SHEET.iphone.labelColumn);
  });
});
