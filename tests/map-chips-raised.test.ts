// The Map's chips at a larger text size (R44; kit/spec/SCREENS.md, section 4, Chips, R24). FOUND Dec 15, 2026 on the
// Map at 393 x 852 at the text size 1.3: the chips were placed by their widths at the factor 1 and drawn wider, so
// Denver's note "Light rain" ended 12.2 px past the right margin, and on the recorded day of Dec 5 "Wichita Falls 70°"
// lay on Phoenix's "61°". The placing stays the one of the factor 1 (the same chips, sides and notes at every text
// size), and each label's type grows as far as the room on its far side holds it (`chipGrows`).
import { afterEach, describe, expect, it } from 'vitest';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { boxGap, CHIP_CLEAR, CHIP_CLEAR_SELECTED_NOTE_IPHONE, CHIP_FROM_DOT, CHIP_LABEL, chipGrows, chipParts, labelWidth, placeChips, type Box, type ChipKind, type ChipWords, type PlacedChip } from '../src/ui/screens/group3/chips';
import { TYPE_ROLES } from '../src/ui/type';
import { typeWidth } from '../src/ui/type/width';

/** The root's text size as the app writes it (src/app/textSize.ts): the page's only word of it. */
const atTextSize = (f: number | null): void => {
  if (f === null) { delete (globalThis as { document?: unknown }).document; return; }
  (globalThis as { document?: unknown }).document = { documentElement: { style: { getPropertyValue: () => String(f) } } };
};
afterEach(() => atTextSize(null));

const words = (name: string, value: string, notes: readonly string[] = []): ChipWords => ({ name, value, notes, spoken: name, opensStorm: false });
const WICHITA = words('Wichita Falls', '70°');
const PHOENIX = words('Phoenix', '61°');
const DENVER = words('Denver', '64°', ['Light rain']);
/** The reference phone inside its margins, and no block in the chips' way. */
const WITHIN: Box = { x: 20, y: 54, width: 353, height: 776 };
const ROOM = { keepOut: [] as Box[], within: WITHIN };
const FACTORS = [1.05, 1.1, 1.15, 1.2, 1.25, 1.3];
/** What of a label's width is type, at the factor 1. */
const typeOf = (chip: PlacedChip): number => labelWidth('iphone', chip.words, chip.note, 2) - labelWidth('iphone', chip.words, chip.note, 1);
/** A chip's body with its label's type at the factor g: the label grows away from its dot. */
const grown = (chip: PlacedChip, g: number): Box => {
  const more = typeOf(chip) * (g - 1);
  return { ...chip.body, x: chip.side === 'right' ? chip.body.x : chip.body.x - more, width: chip.body.width + more };
};
const place = (points: { id: string; x: number; y: number }[], of: Record<string, ChipWords>, kind: (id: string) => ChipKind = () => 'plain'): PlacedChip[] =>
  placeChips({ layout: 'iphone', scale: 1, points: points.map((point) => ({ ...point, inFrame: true })), words: (id) => of[id], kind, ...ROOM });

describe('a label\'s width', () => {
  it('is the type\'s own at the factor 1, whatever the page\'s text size: the placing never reads the page', () => {
    const size = TYPE_ROLES.secondLine.size.iphone;
    const look = CHIP_LABEL.iphone;
    const one = labelWidth('iphone', WICHITA, undefined);
    expect(one - 2 * look.pad - look.gap).toBeCloseTo(typeWidth('Wichita Falls', size, 500) + typeWidth('70°', size, 600), 6);
    atTextSize(1.3);
    expect(labelWidth('iphone', WICHITA, undefined)).toBe(one);
  });

  it('at a factor named, grows in its type alone: the ends and the gaps stay', () => {
    const one = labelWidth('iphone', WICHITA, undefined, 1);
    const fixed = 2 * CHIP_LABEL.iphone.pad + CHIP_LABEL.iphone.gap;
    for (const f of FACTORS) expect(labelWidth('iphone', WICHITA, undefined, f)).toBeCloseTo(fixed + f * (one - fixed), 6);
  });
});

describe('the placing at a larger text size', () => {
  const points = [{ id: 'denver-co', x: 215, y: 438 }, { id: 'phoenix-az', x: 36, y: 520 }, { id: 'wichita-falls-tx', x: 258, y: 526 }];
  const of = { 'denver-co': DENVER, 'phoenix-az': PHOENIX, 'wichita-falls-tx': WICHITA };

  it('is the placing of the factor 1: the same chips, sides, notes and boxes at 1.15 and 1.3', () => {
    const one = place(points, of);
    expect(one.map((chip) => chip.id)).toEqual(expect.arrayContaining(['denver-co', 'phoenix-az']));
    for (const f of [1.15, 1.3]) {
      atTextSize(f);
      expect(place(points, of)).toEqual(one);
    }
  });
});

describe('the text size each chip is set at', () => {
  it('at the factor 1 no chip is held, and with all the room each chip takes the page\'s factor', () => {
    const alone = place([{ id: 'phoenix-az', x: 60, y: 520 }], { 'phoenix-az': PHOENIX });
    expect(chipGrows(alone, 'iphone', 1, ROOM, 1).size).toBe(0);
    for (const f of FACTORS) expect(chipGrows(alone, 'iphone', 1, ROOM, f).size).toBe(0);
  });

  it('the place in view with its note near the right margin: held so the label ends the clear room before the margin line', () => {
    // The place in view, its label to the right of its dot with "Light rain" (as on the approved picture 09), and
    // 12 px of room between the label's end and where a note may stand by the margin line.
    const margin0 = WITHIN.x + WITHIN.width - CHIP_CLEAR_SELECTED_NOTE_IPHONE;
    const [denver] = place([{ id: 'denver-co', x: margin0 - 12 - labelWidth('iphone', DENVER, 'Light rain') - CHIP_FROM_DOT.selected, y: 438 }], { 'denver-co': DENVER }, () => 'selected');
    expect([denver!.side, denver!.note]).toEqual(['right', 'Light rain']);
    const margin = WITHIN.x + WITHIN.width - CHIP_CLEAR_SELECTED_NOTE_IPHONE;
    // Unheld at 1.3 the label would pass the margin line.
    expect(grown(denver!, 1.3).x + grown(denver!, 1.3).width).toBeGreaterThan(margin);
    const g = chipGrows([denver!], 'iphone', 1, ROOM, 1.3).get('denver-co')!;
    expect(g).toBeGreaterThan(1);
    expect(g).toBeLessThan(1.3);
    expect(grown(denver!, g).x + grown(denver!, g).width).toBeLessThanOrEqual(margin + 1e-9);
    // And it takes all the room there is: within a thousandth of the factor that ends on the line.
    expect(grown(denver!, g + 0.002).x + grown(denver!, g + 0.002).width).toBeGreaterThan(margin);
  });

  it('two chips whose labels grow toward each other share the room: at every factor they keep the clear between them', () => {
    // Phoenix to the right of its dot; Wichita Falls's dot near the right margin, so its label stands to the left of it
    // and reaches back toward Phoenix. 10 px between the two at the factor 1.
    const phoenix = { id: 'phoenix-az', x: 36, y: 520 };
    const wichitaX = phoenix.x + CHIP_FROM_DOT.plain + labelWidth('iphone', PHOENIX, undefined) + CHIP_CLEAR + 2 + labelWidth('iphone', WICHITA, undefined) + CHIP_FROM_DOT.plain;
    const chips = place([phoenix, { id: 'wichita-falls-tx', x: wichitaX, y: 526 }], { 'phoenix-az': PHOENIX, 'wichita-falls-tx': WICHITA });
    expect(chips.map((chip) => [chip.id, chip.side])).toEqual([['phoenix-az', 'right'], ['wichita-falls-tx', 'left']]);
    expect(boxGap(chips[0]!.body, chips[1]!.body)).toBeCloseTo(CHIP_CLEAR + 2, 6);
    // Unheld at 1.3 the two would lie on each other, as FOUND.
    expect(boxGap(grown(chips[0]!, 1.3), grown(chips[1]!, 1.3))).toBe(0);
    for (const f of FACTORS) {
      const held = chipGrows(chips, 'iphone', 1, ROOM, f);
      const at = (chip: PlacedChip): number => held.get(chip.id) ?? f;
      for (const chip of chips) {
        expect(at(chip)).toBeGreaterThanOrEqual(1);
        expect(at(chip)).toBeLessThanOrEqual(f);
      }
      expect(boxGap(grown(chips[0]!, at(chips[0]!)), grown(chips[1]!, at(chips[1]!))), `at ${f}`).toBeGreaterThanOrEqual(CHIP_CLEAR - 1e-9);
    }
    // Each has 1 px of the 2 px to spare: both are held, a little over 1.
    const held = chipGrows(chips, 'iphone', 1, ROOM, 1.3);
    expect(held.get('phoenix-az')).toBeGreaterThan(1);
    expect(held.get('wichita-falls-tx')).toBeGreaterThan(1);
    expect(held.get('phoenix-az')).toBeLessThan(1.1);
  });

  it('a chip that grows away from another is not held by it, and a chip over or under by the clear is no neighbour', () => {
    // Two labels to the right of their dots on one line, far from the margin: the left one is held by the right one's dot, the right one is free.
    const chips = place([{ id: 'phoenix-az', x: 40, y: 300 }, { id: 'wichita-falls-tx', x: 40 + CHIP_FROM_DOT.plain + labelWidth('iphone', PHOENIX, undefined) + CHIP_CLEAR + 6, y: 300 }], { 'phoenix-az': PHOENIX, 'wichita-falls-tx': WICHITA });
    expect(chips.map((chip) => chip.side)).toEqual(['right', 'right']);
    const held = chipGrows(chips, 'iphone', 1, ROOM, 1.3);
    expect(held.has('phoenix-az')).toBe(true);
    expect(held.has('wichita-falls-tx')).toBe(false);
    const apart = place([{ id: 'phoenix-az', x: 40, y: 300 }, { id: 'wichita-falls-tx', x: 60, y: 300 + CHIP_LABEL.iphone.height + CHIP_CLEAR }], { 'phoenix-az': PHOENIX, 'wichita-falls-tx': WICHITA });
    expect(chipGrows(apart, 'iphone', 1, ROOM, 1.3).size).toBe(0);
  });

  it('a block in the chip\'s way holds it as a chip does', () => {
    const [chip] = place([{ id: 'phoenix-az', x: 60, y: 520 }], { 'phoenix-az': PHOENIX });
    const end = chip!.label.x + chip!.label.width;
    const block: Box = { x: end + CHIP_CLEAR + 3, y: 500, width: 80, height: 40 };
    const g = chipGrows([chip!], 'iphone', 1, { keepOut: [block], within: WITHIN }, 1.3).get('phoenix-az')!;
    expect(g).toBeGreaterThan(1);
    expect(g).toBeLessThan(1.3);
    expect(boxGap(grown(chip!, g), block)).toBeGreaterThanOrEqual(CHIP_CLEAR - 1e-9);
  });
});

describe('the chips as drawn', () => {
  const [denver] = place([{ id: 'denver-co', x: 373 - CHIP_CLEAR_SELECTED_NOTE_IPHONE - 12 - labelWidth('iphone', DENVER, 'Light rain') - CHIP_FROM_DOT.selected, y: 438 }], { 'denver-co': DENVER }, () => 'selected');
  const html = (room?: { keepOut: readonly Box[]; within: Box }): string =>
    renderToStaticMarkup(createElement(Fragment, null, ...chipParts([denver!], 'iphone', 1, () => 0, () => undefined, undefined, undefined, undefined, room).map((part) => part.content)));

  it('at the text size 1 the label carries no size of its own, with the room or without', () => {
    expect(html()).not.toContain('data-held-f');
    expect(html(ROOM)).not.toContain('data-held-f');
    expect(html(ROOM)).toBe(html());
  });

  it('at 1.3 the held label carries its own text size, under the page\'s', () => {
    atTextSize(1.3);
    const g = chipGrows([denver!], 'iphone', 1, ROOM, 1.3).get('denver-co')!;
    expect(html(ROOM)).toMatch(new RegExp(`--f:\\s*${String(g).replace('.', '\\.')}[;"]`));
    expect(html(ROOM)).toContain('data-held-f=""');
    // Without the room (a caller that does not place on a frame) nothing is held.
    expect(html()).not.toContain('data-held-f');
  });
});
