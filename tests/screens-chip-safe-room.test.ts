// The Map's chips on a phone on its side (kit/spec/SCREENS.md 2, R02, R03; section 4, R24; section 8, R44): the room of
// the chips clears the covered sides and the covered bottom and keeps the page's own top; with nothing covered it is
// the frame inside its own margins; a dot stands where the stage gives it and a label is placed by the width its
// words stand at (src/ui/screens/group3/chipRoom.ts, chips.tsx).
import { afterEach, describe, expect, it } from 'vitest';
import { frameLayout } from '../src/ui/layout/layout';
import { chipRoom } from '../src/ui/screens/group3/chipRoom';
import { boxGap, CHIP_CLEAR, labelWidth, placeChips, type Box, type ChipKind, type ChipPoint, type ChipWords, type PlacedChip } from '../src/ui/screens/group3/chips';
import { TEXT_SIZE_VARIABLE } from '../src/ui/type/settings';

const SIDE = { top: 0, right: 59, bottom: 21, left: 59 };
const WORDS = { title: 'United States' };
const words = (name: string, value: string, notes: readonly string[] = []): ChipWords => ({ name, value, notes, spoken: name, opensStorm: false });
const TOWNS: Record<string, ChipWords> = {
  denver: words('Denver', '74°', ['Tornado until 5:45 PM MDT', 'Tornado']),
  city: words('Oklahoma City', '88°'),
  dallas: words('Dallas', '93°'),
  miami: words('Miami', '83°'),
};
const at = (id: string, x: number, y: number): ChipPoint => ({ id, x, y, inFrame: true });
const place = (within: Box, points: readonly ChipPoint[], chosen = 'denver'): PlacedChip[] =>
  placeChips({ layout: 'iphone', scale: 1, points, words: (id) => TOWNS[id], kind: (id): ChipKind => (id === chosen ? 'selected' : 'plain'), keepOut: [], within });
const inside = (chip: PlacedChip, within: Box): boolean =>
  chip.body.x >= within.x && chip.body.y >= within.y && chip.body.x + chip.body.width <= within.x + within.width && chip.body.y + chip.body.height <= within.y + within.height;
/** The page's text size as the root holds it, for a placing at a raised size; taken away after each test. */
const textSize = (f: number): void => {
  (globalThis as { document?: unknown }).document = { documentElement: { style: { getPropertyValue: (name: string) => (name === TEXT_SIZE_VARIABLE ? String(f) : '') } } };
};
afterEach(() => { delete (globalThis as { document?: unknown }).document; });

describe('the chips\' room on a phone on its side', () => {
  const room = chipRoom(frameLayout(852, 393, SIDE), WORDS).within;

  it('clears the covered sides and the covered bottom, and keeps the page\'s own top', () => {
    expect(room).toEqual({ x: 65, y: 12, width: 722, height: 354 });
  });
  it('with nothing covered it is the frame inside its own margins', () => {
    expect(chipRoom(frameLayout(852, 393), WORDS).within).toEqual({ x: 12, y: 12, width: 828, height: 369 });
    expect(chipRoom(frameLayout(667, 375), WORDS).within).toEqual({ x: 12, y: 12, width: 643, height: 351 });
    expect(chipRoom(frameLayout(1194, 834), WORDS).within).toEqual({ x: 44, y: 44, width: 1106, height: 746 });
    expect(chipRoom(frameLayout(1408, 792), WORDS).within).toEqual({ x: 50, y: 50, width: 1308, height: 692 });
  });
  it('Desktop, iPad and Phone upright keep the room they had: the margin, the top inset and the bottom inset as they are', () => {
    expect(chipRoom(frameLayout(393, 852, { top: 59, right: 0, bottom: 34, left: 0 }), WORDS).within).toEqual({ x: 20, y: 59, width: 353, height: 759 });
    expect(chipRoom(frameLayout(1194, 834, SIDE), WORDS).within).toEqual({ x: 44, y: 44, width: 1106, height: 746 });
    expect(chipRoom(frameLayout(1408, 792, SIDE), WORDS).within).toEqual({ x: 50, y: 50, width: 1308, height: 692 });
  });
  it('a chip stands against the room\'s foot and its top, and one past either is left out with its dot', () => {
    // A label is 22 px high about its dot: its foot at 366 (the bottom inset + 6) and its top at 12.
    expect(place(room, [at('dallas', 400, 355)]).map((chip) => [chip.id, chip.dot.y, chip.label.y + chip.label.height])).toEqual([['dallas', 355, 366]]);
    expect(place(room, [at('dallas', 400, 356)])).toEqual([]);
    expect(place(room, [at('dallas', 400, 23)]).map((chip) => [chip.id, chip.dot.y, chip.label.y])).toEqual([['dallas', 23, 12]]);
    expect(place(room, [at('dallas', 400, 22)])).toEqual([]);
  });
  it('a chip near a covered side stands on the side that holds its label, its dot where the stage gave it', () => {
    const [right] = place(room, [at('city', 760, 200)]);
    expect([right!.side, right!.dot.x, right!.dot.y]).toEqual(['left', 760, 200]);
    expect(inside(right!, room)).toBe(true);
    const [left] = place(room, [at('city', 70, 200)]);
    expect([left!.side, left!.dot.x]).toEqual(['right', 70]);
    expect(inside(left!, room)).toBe(true);
    // A dot under a covered side has no chip: nothing of it stands in the band.
    expect(place(room, [at('city', 40, 200)])).toEqual([]);
    expect(place(room, [at('city', 812, 200)])).toEqual([]);
  });
  it('chips along the foot keep clear of each other', () => {
    const chips = place(room, [at('denver', 200, 355), at('dallas', 380, 355), at('miami', 560, 355), at('city', 480, 320)]);
    expect(chips.map((chip) => chip.id)).toEqual(['denver', 'dallas', 'miami', 'city']);
    for (const chip of chips) expect(inside(chip, room), chip.id).toBe(true);
    for (const a of chips) for (const b of chips) if (a !== b) expect(boxGap(a.body, b.body), `${a.id} ${b.id}`).toBeGreaterThanOrEqual(CHIP_CLEAR);
  });
});

describe('recorded desktop map caption', () => {
  const frame = frameLayout(1920, 1080);
  const rect = { x: 329, y: 216, width: 1262, height: 60 };
  const clearance = { rect, legendFloor: (288 - frame.y(0, 'top')) / frame.s };
  const ordinary = chipRoom(frame, WORDS);
  const room = chipRoom(frame, WORDS, clearance);

  it('reserves the caption and lowers only the legend, not the map or its other controls', () => {
    expect(room.within).toEqual(ordinary.within);
    expect(room.keepOut).toHaveLength(ordinary.keepOut.length + 1);
    expect(room.keepOut.at(-1)).toEqual(rect);
    expect(room.keepOut[2].y).toBeGreaterThanOrEqual(288 - 0.5);
    expect(room.keepOut[2].y).toBeGreaterThan(ordinary.keepOut[2].y);
    ordinary.keepOut.forEach((control, i) => {
      if (i !== 2) expect(room.keepOut[i]).toEqual(control);
    });
    expect(chipRoom(frame, WORDS)).toEqual(ordinary);
  });

  it('omits a dot under the caption but leaves a neighbouring label at full width', () => {
    const points = [at('dallas', 950, 246), at('miami', 1050, 340)];
    const chips = placeChips({
      layout: 'desktop', scale: 1, points, words: (id) => TOWNS[id], kind: () => 'plain', ...room,
    });
    expect(chips.map((chip) => chip.id)).toEqual(['miami']);
    expect(chips[0]!.label.width).toBe(labelWidth('desktop', chips[0]!.words, chips[0]!.note, 1));
    expect(boxGap(chips[0]!.body, rect)).toBeGreaterThanOrEqual(CHIP_CLEAR);
  });
});

describe('a label is placed by the width its words stand at', () => {
  it('the width is the words\' own at the page\'s text size; with no page it is the width at 1', () => {
    const town = TOWNS.denver!;
    expect(labelWidth('iphone', town, 'Tornado')).toBe(labelWidth('iphone', town, 'Tornado', 1));
    expect(labelWidth('iphone', town, 'Tornado', 1.3)).toBeGreaterThan(labelWidth('iphone', town, 'Tornado', 1.15));
    expect(labelWidth('iphone', town, 'Tornado', 1.15)).toBeGreaterThan(labelWidth('iphone', town, 'Tornado', 1));
    textSize(1.3);
    expect(labelWidth('iphone', town, 'Tornado')).toBe(labelWidth('iphone', town, 'Tornado', 1.3));
  });
  it('at a raised text size the chip of the place in view stays in the room on a phone on its side, its dot unmoved', () => {
    const room = chipRoom(frameLayout(852, 393, SIDE), WORDS).within;
    for (const f of [1, 1.15, 1.3]) {
      textSize(f);
      for (const x of [508.3, 620, 700, 760]) {
        const [chip] = place(room, [at('denver', x, 208.7)]);
        expect(chip, `f ${f} x ${x}`).toBeDefined();
        expect([chip!.dot.x, chip!.dot.y], `f ${f} x ${x}`).toEqual([x, 208.7]);
        expect(chip!.label.width, `f ${f} x ${x}`).toBe(labelWidth('iphone', chip!.words, chip!.note, f));
        expect(inside(chip!, room), `f ${f} x ${x}`).toBe(true);
      }
    }
  });
  it('at a raised text size two chips on a row keep clear by the widths they are drawn at', () => {
    const room = chipRoom(frameLayout(1194, 834), WORDS).within;
    // The second dot stands where the first label would clear it at the text size 1 and would not at 1.3.
    const narrow = labelWidth('ipad', TOWNS.city!, undefined, 1), wide = labelWidth('ipad', TOWNS.city!, undefined, 1.3);
    const points = [at('city', 600, 400), at('dallas', 600 + 11 + (narrow + wide) / 2 + CHIP_CLEAR + 5, 400)];
    const placing = (): PlacedChip[] => placeChips({ layout: 'ipad', scale: 1, points, words: (id) => TOWNS[id], kind: () => 'plain', keepOut: [], within: room });
    expect(placing().map((chip) => [chip.id, chip.side])).toEqual([['city', 'right'], ['dallas', 'right']]);
    textSize(1.3);
    const chips = placing();
    expect(chips.map((chip) => chip.id)).toEqual(['city', 'dallas']);
    expect(boxGap(chips[0]!.body, chips[1]!.body)).toBeGreaterThanOrEqual(CHIP_CLEAR);
    for (const chip of chips) expect(chip.label.width).toBe(labelWidth('ipad', chip.words, chip.note, 1.3));
    for (const chip of chips) expect(points.find((point) => point.id === chip.id)).toMatchObject({ x: chip.dot.x, y: chip.dot.y });
  });
});
