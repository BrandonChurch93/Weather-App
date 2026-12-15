// The Map's chips at a larger text size (R44; kit/spec/SCREENS.md, section 4, Chips, R24). FOUND Dec 15, 2026 on the
// Map at 393 x 852 at the text size 1.3: "Wichita Falls 70°" lay on Phoenix's "61°". The chips were placed by their
// widths at the factor 1 and drawn wider, so two chips that stood 8 px apart met. The placing now asks for the width a
// label is drawn at: its type grows by the factor, its ends and its gaps do not.
import { afterEach, describe, expect, it } from 'vitest';
import { boxGap, CHIP_CLEAR, CHIP_FROM_DOT, CHIP_LABEL, labelWidth, placeChips, type ChipWords, type PlacedChip } from '../src/ui/screens/group3/chips';
import { TYPE_ROLES } from '../src/ui/type';
import { typeWidth } from '../src/ui/type/width';

/** The root's text size as the app writes it (src/app/textSize.ts): the page's only word of it. */
const atTextSize = (f: number | null): void => {
  if (f === null) { delete (globalThis as { document?: unknown }).document; return; }
  (globalThis as { document?: unknown }).document = { documentElement: { style: { getPropertyValue: () => String(f) } } };
};
afterEach(() => atTextSize(null));

const words = (name: string, value: string): ChipWords => ({ name, value, notes: [], spoken: name, opensStorm: false });
const WICHITA = words('Wichita Falls', '70°');
const PHOENIX = words('Phoenix', '61°');
const WITHIN = { x: 20, y: 54, width: 353, height: 776 };

describe('a label\'s width', () => {
  it('is the type\'s own at the text size 1, with or without a page', () => {
    const size = TYPE_ROLES.secondLine.size.iphone;
    const look = CHIP_LABEL.iphone;
    const type = typeWidth('Wichita Falls', size, 500) + typeWidth('70°', size, 600);
    expect(labelWidth('iphone', WICHITA, undefined) - 2 * look.pad - look.gap).toBeCloseTo(type, 0);
    const bare = labelWidth('iphone', WICHITA, undefined);
    atTextSize(1);
    expect(labelWidth('iphone', WICHITA, undefined)).toBe(bare);
  });

  it('grows by the text size factor in its type alone: the ends and the gaps stay', () => {
    const one = labelWidth('iphone', WICHITA, undefined);
    const fixed = 2 * CHIP_LABEL.iphone.pad + CHIP_LABEL.iphone.gap;
    atTextSize(1.3);
    expect(labelWidth('iphone', WICHITA, undefined)).toBeCloseTo(fixed + 1.3 * (one - fixed), 6);
    atTextSize(1.15);
    expect(labelWidth('iphone', WICHITA, undefined)).toBeCloseTo(fixed + 1.15 * (one - fixed), 6);
    // A caller may name the factor itself.
    expect(labelWidth('iphone', WICHITA, undefined, 1)).toBe(one);
  });

  it('grows on the wide layouts as well, where the chips\' type grows the same', () => {
    for (const layout of ['ipad', 'desktop'] as const) {
      const one = labelWidth(layout, WICHITA, 'Tornado nearby');
      atTextSize(1.3);
      expect(labelWidth(layout, WICHITA, 'Tornado nearby')).toBeGreaterThan(one * 1.2);
      atTextSize(null);
    }
  });
});

describe('two chips side by side at a larger text size', () => {
  // Phoenix to the right of its dot; Wichita Falls's dot to the right of it, at Phoenix's height, so its label can only
  // stand to the left of its own dot (the right is past the margin) and reaches back toward Phoenix.
  const phoenix = { id: 'phoenix-az', x: 36, y: 520, inFrame: true };
  const gapAtOne = CHIP_CLEAR + 2;
  const wichitaX = phoenix.x + CHIP_FROM_DOT.plain + labelWidth('iphone', PHOENIX, undefined, 1) + gapAtOne + labelWidth('iphone', WICHITA, undefined, 1) + CHIP_FROM_DOT.plain;
  const place = (): PlacedChip[] =>
    placeChips({ layout: 'iphone', scale: 1, points: [phoenix, { id: 'wichita-falls-tx', x: wichitaX, y: 526, inFrame: true }], words: (id) => (id === 'phoenix-az' ? PHOENIX : WICHITA), kind: () => 'plain', keepOut: [], within: WITHIN });

  it('at the text size 1 both stand, 10 px apart, as before', () => {
    const chips = place();
    expect(chips.map((chip) => [chip.id, chip.side])).toEqual([['phoenix-az', 'right'], ['wichita-falls-tx', 'left']]);
    expect(boxGap(chips[0]!.body, chips[1]!.body)).toBeCloseTo(gapAtOne, 6);
  });

  it('at 1.3 the widths they are drawn at would meet, and the placing leaves no two chips nearer than the clear', () => {
    atTextSize(1.3);
    const grown = labelWidth('iphone', PHOENIX, undefined) + labelWidth('iphone', WICHITA, undefined) - labelWidth('iphone', PHOENIX, undefined, 1) - labelWidth('iphone', WICHITA, undefined, 1);
    // What the two grow by is more than the room between them: placed as at the factor 1 they would lie on each other.
    expect(grown).toBeGreaterThan(gapAtOne);
    const chips = place();
    expect(chips.length).toBeGreaterThan(0);
    expect(chips[0]!.id).toBe('phoenix-az');
    for (const a of chips) for (const b of chips) if (a !== b) expect(boxGap(a.body, b.body)).toBeGreaterThanOrEqual(CHIP_CLEAR - 1e-9);
    for (const chip of chips) {
      expect(chip.label.width).toBeCloseTo(labelWidth('iphone', chip.words, chip.note), 6);
      expect(chip.body.x).toBeGreaterThanOrEqual(WITHIN.x);
      expect(chip.body.x + chip.body.width).toBeLessThanOrEqual(WITHIN.x + WITHIN.width);
    }
  });
});
