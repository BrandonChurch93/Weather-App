// The Map's chip of the place in view under a long name (kit/spec/SCREENS.md, section 4, Chips, R24).
//
// FOUND Dec 15, 2026 on main at the text size 1 with the place name "Rancho Santa Margarita": at 430 x 932 and at
// 360 x 800 the Map stood with five other towns and no chip or dot for the place it was opened for. The label
// "Rancho Santa Margarita 64°" is wider than the room on either side of the dot even with no note, and the placing
// left such a chip out with its dot. The place in view now takes its name cut to the longest that stands, with an
// ellipsis; every other chip is placed as before, and a name that stands whole is never cut.
//
// FOUND Dec 16, 2026 on this branch at 320 x 640 on Wind: the chip read "Ra… 9 mph". A town the words name and that
// has no chip is taken first and the placing worked again (R24), and that second placing was kept because the place
// in view still had a chip, though only two letters of its name were left. Held here: the second placing is kept
// only where the place in view loses no letter of its name, so a name is cut for its own room and never for a town.
//
// FOUND Dec 16, 2026 on this branch at 320 x 640 and at 393 x 852 at the text size 1.3: the name was placed as
// "Rancho Santa Margar…" at the factor 1 and the page, holding the label to that width, drew "Rancho Santa …" with a
// gap before the value. Held here: a cut name is measured at the text size factor the page draws at (R44), so the cut
// that is placed is the cut that is drawn. A whole name is placed at the factor 1, as on main.
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { frameLayout } from '../src/ui/layout/layout';
import { chipRoom } from '../src/ui/screens/group3/chipRoom';
import { TYPE_ROLES } from '../src/ui/type';
import { typeWidth } from '../src/ui/type/width';
import { chipParts, formOf, heldChips, labelWidth, NAME_CUT, placeChips, type ChipKind, type ChipsInput, type ChipWords, type PlacedChip } from '../src/ui/screens/group3/chips';

const LONG = 'Rancho Santa Margarita';
const wordsOf = (name: string, notes: readonly string[] = []): ChipWords => ({ name, value: '64°', notes, spoken: `${name}, 64 degrees`, opensStorm: false });
const BLOCK = { title: 'Mountain West', headline: 'Rain over the Front Range.', line: 'Moving east at 18 mph. Rain ends in Denver by 10 PM.', date: 'Thursday, June 18', stamp: 'NOW · 7:42 PM' };

/** A phone's Map with the place in view at `x`, `y` and one plain town well clear of it, in the order of R24. */
function inputOf(W: number, H: number, x: number, y: number, name: string, notes: readonly string[] = [], text = 1): ChipsInput {
  const frame = frameLayout(W, H, { top: 54, right: 0, bottom: 22, left: 0 });
  const kind = (id: string): ChipKind => (id === 'here' ? 'selected' : 'plain');
  const words = (id: string): ChipWords => (id === 'here' ? wordsOf(name, notes) : { ...wordsOf('El Paso'), value: '96°' });
  return { layout: 'iphone', scale: frame.s, points: [{ id: 'here', x, y, inFrame: true }, { id: 'town', x: x - 55, y: y + 120, inFrame: true }], words, kind, ...chipRoom(frame, BLOCK, text) };
}
const shown = (chip: PlacedChip): string => [chip.words.name, chip.words.value, chip.note].filter((word) => word !== undefined).join(' ');
const inside = (input: ChipsInput, chip: PlacedChip): boolean =>
  chip.body.x >= input.within.x && chip.body.x + chip.body.width <= input.within.x + input.within.width;

/** Phones where main left the place in view out, MEASURED Dec 15, 2026 at the text size 1 on Rain; the dot stands about where the stage puts Denver at rest. */
const PHONES = [[393, 852, 202.8, 439.8], [430, 932, 221.9, 481.1], [360, 800, 185.8, 413.0]] as const;

describe('the chip of the place in view under a long name', () => {
  it.each(PHONES)('at %i x %i the place in view keeps its chip and its dot: the name is cut with an ellipsis, the value stands', (W, H, x, y) => {
    const input = inputOf(W, H, x, y, LONG, ['Light rain']);
    const chips = placeChips(input);
    const here = chips.find((chip) => chip.id === 'here')!;
    expect(here, 'the chip of the place in view').toBeDefined();
    expect(chips[0]).toBe(here);
    expect(here.kind).toBe('selected');
    expect(here.words.name.endsWith(NAME_CUT)).toBe(true);
    expect(LONG.startsWith(here.words.name.slice(0, -1))).toBe(true);
    expect(here.words.name.slice(0, -1)).not.toMatch(/\s$/);
    expect(here.words.value).toBe('64°');
    expect(here.note).toBeUndefined();
    expect(inside(input, here)).toBe(true);
    expect(here.dot.x).toBe(x);
    // A reader hears the whole name.
    expect(here.words.spoken).toBe(`${LONG}, 64 degrees`);
  });

  it.each(PHONES)('at %i x %i the cut is the longest that stands: the room left past the label is under one wide letter', (W, H, x, y) => {
    const input = inputOf(W, H, x, y, LONG);
    const here = placeChips(input).find((chip) => chip.id === 'here')!;
    expect(here.words.name.length - 1).toBeGreaterThanOrEqual(6);
    const spare = here.side === 'right' ? input.within.x + input.within.width - (here.body.x + here.body.width) : here.body.x - input.within.x;
    expect(spare).toBeGreaterThanOrEqual(0);
    expect(spare).toBeLessThan((typeWidth('M', TYPE_ROLES.secondLine.size.iphone, 500) + 1) * input.scale);
  });

  it('the other towns stand as they did: the town below keeps its chip beside the cut name at 393 x 852', () => {
    expect(placeChips(inputOf(393, 852, 202.8, 439.8, LONG)).map((chip) => chip.id)).toEqual(['here', 'town']);
    expect(placeChips(inputOf(393, 852, 202.8, 439.8, 'Denver')).map((chip) => chip.id)).toEqual(['here', 'town']);
  });

  it('a name that stands whole is never cut: Denver keeps its name and its note at 393 x 852', () => {
    const input = inputOf(393, 852, 202.8, 439.8, 'Denver', ['Light rain']);
    const here = placeChips(input).find((chip) => chip.id === 'here')!;
    expect(shown(here)).toBe('Denver 64° Light rain');
    expect(here.side).toBe('right');
    expect(formOf(here)).toEqual({ id: 'here', side: 'right', note: 'Light rain', slide: here.slide });
  });

  it('a name that is long and still stands whole is not cut: "Colorado Springs" at 393 x 852', () => {
    const here = placeChips(inputOf(393, 852, 202.8, 439.8, 'Colorado Springs')).find((chip) => chip.id === 'here')!;
    expect(shown(here)).toBe('Colorado Springs 64°');
  });

  it('only the place in view is cut: a plain town whose name stands on no side is left out with its dot, as R24 rules', () => {
    const input = inputOf(393, 852, 202.8, 439.8, 'Denver');
    const long: ChipsInput = { ...input, points: [...input.points, { id: 'far', x: 200, y: 600, inFrame: true }], words: (id) => (id === 'far' ? wordsOf(LONG) : input.words(id)) };
    expect(placeChips(long).map((chip) => chip.id)).toEqual(['here', 'town']);
  });

  it('a cut name is drawn in a label held to the width it was placed at, so a larger text size cannot push it past its room; a whole name is drawn as before', () => {
    const html = (name: string): string => {
      const chips = placeChips(inputOf(393, 852, 202.8, 439.8, name));
      const part = chipParts(chips, 'iphone', 1, () => false, () => undefined).find((one) => one.name === 'chip:here')!;
      return renderToStaticMarkup(createElement(Fragment, null, part.content));
    };
    const cut = html(LONG);
    const here = placeChips(inputOf(393, 852, 202.8, 439.8, LONG))[0]!;
    expect(cut).toContain(`max-width:${here.label.width}px`);
    expect(cut).toMatch(/min-width:0;overflow:hidden;text-overflow:ellipsis" data-chip-name=""/);
    const whole = html('Denver');
    expect(whole).not.toContain('max-width');
    expect(whole).not.toContain('text-overflow');
  });

  it('the label of a cut name counts its ellipsis as three full stops, so it is never drawn wider than it was placed', () => {
    expect(labelWidth('iphone', wordsOf(`Rancho${NAME_CUT}`), undefined)).toBe(labelWidth('iphone', wordsOf('Rancho...'), undefined));
    expect(labelWidth('iphone', wordsOf('Denver'), undefined)).toBeLessThan(labelWidth('iphone', wordsOf(`Denver${NAME_CUT}`), undefined));
  });

  it('a placing that stands keeps the cut name while the view moves, and a chip with its whole name keeps none', () => {
    const input = inputOf(393, 852, 202.8, 439.8, LONG);
    const chips = placeChips(input);
    const forms = chips.map(formOf);
    expect(forms[0]!.name).toBe(chips[0]!.words.name);
    expect(forms[1]!.name).toBeUndefined();
    const moved: ChipsInput = { ...input, points: input.points.map((point) => ({ ...point, x: point.x + 3, y: point.y - 2 })) };
    const held = heldChips(moved, forms);
    expect(held.map((chip) => chip.words.name)).toEqual(chips.map((chip) => chip.words.name));
    expect(held[0]!.label.width).toBeCloseTo(chips[0]!.label.width, 9);
    expect(held[0]!.words.spoken).toBe(`${LONG}, 64 degrees`);
  });
});

describe('a town the words name beside the place in view', () => {
  /** A Map with the place in view at `x`, `y` and a town the words name at `tx`, `ty`, on Wind (a value and its unit). */
  const windOf = (W: number, H: number, x: number, y: number, tx: number, ty: number, name: string): ChipsInput => {
    const frame = frameLayout(W, H, { top: 54, right: 0, bottom: 22, left: 0 });
    const kind = (id: string): ChipKind => (id === 'here' ? 'selected' : 'plain');
    const wind = (of: string, value: string): ChipWords => ({ ...wordsOf(of), value, unit: 'mph' });
    const words = (id: string): ChipWords => (id === 'here' ? wind(name, '9') : wind('Omaha', '21'));
    return { layout: 'iphone', scale: Math.max(1, frame.s), points: [{ id: 'here', x, y, inFrame: true }, { id: 'omaha', x: tx, y: ty, inFrame: true }], words, kind, named: ['here', 'omaha'], ...chipRoom(frame, { ...BLOCK, title: 'United States' }) };
  };
  const said = (input: ChipsInput): string[] => placeChips(input).map((chip) => `${chip.id} ${chip.words.name} ${chip.side}`);

  it('320 x 640, the town in the way of the place: the long name keeps the cut its own room gives it and the town is left out', () => {
    const input = windOf(320, 640, 120, 364, 166, 358, LONG);
    const alone = placeChips({ ...input, named: undefined });
    expect(alone.map((chip) => chip.id)).toEqual(['here']);
    expect(alone[0]!.words.name.length - 1).toBeGreaterThanOrEqual(12);
    expect(said(input)).toEqual([`here ${alone[0]!.words.name} right`]);
  });

  it('320 x 640, the same town beside Denver: Denver stands whole, as it does on main, and is not cut for the town', () => {
    expect(said(windOf(320, 640, 120, 364, 166, 358, 'Denver'))).toEqual(['here Denver right']);
  });

  it('393 x 852, a town that costs the place nothing still takes its chip: beside the cut name, and beside Denver turned to its left', () => {
    expect(said(windOf(393, 852, 202.8, 439.8, 250, 436, LONG)).map((line) => line.split(' ')[0])).toEqual(['here', 'omaha']);
    expect(said(windOf(393, 852, 202.8, 439.8, 250, 436, 'Denver'))).toEqual(['omaha Omaha right', 'here Denver left']);
  });
});

describe('a cut name at a raised text size (R44)', () => {
  const RAISED = [1.15, 1.3] as const;
  const cutAt = (W: number, H: number, x: number, y: number, text: number): { input: ChipsInput; here: PlacedChip } => {
    const input = inputOf(W, H, x, y, LONG, [], text);
    return { input, here: placeChips(input).find((chip) => chip.id === 'here')! };
  };

  it.each(PHONES)('at %i x %i the label is placed at the width the page draws it: its type at the factor, its padding and gaps as they are', (W, H, x, y) => {
    for (const text of RAISED) {
      const { input, here } = cutAt(W, H, x, y, text);
      expect(input.text).toBe(text);
      expect(here.words.name.endsWith(NAME_CUT)).toBe(true);
      expect(here.label.width).toBeCloseTo(labelWidth('iphone', here.words, undefined, text) * input.scale, 9);
      expect(here.label.width).toBeGreaterThan(labelWidth('iphone', here.words, undefined) * input.scale);
      expect(inside(input, here)).toBe(true);
      expect(here.dot.x).toBe(x);
      expect(here.words.spoken).toBe(`${LONG}, 64 degrees`);
    }
  });

  it.each(PHONES)('at %i x %i the cut is still the longest that stands, and no longer than the cut at the factor 1', (W, H, x, y) => {
    const plain = cutAt(W, H, x, y, 1).here.words.name.length;
    for (const text of RAISED) {
      const { input, here } = cutAt(W, H, x, y, text);
      expect(here.words.name.length).toBeLessThanOrEqual(plain);
      expect(here.words.name.length - 1).toBeGreaterThanOrEqual(6);
      const spare = here.side === 'right' ? input.within.x + input.within.width - (here.body.x + here.body.width) : here.body.x - input.within.x;
      expect(spare).toBeGreaterThanOrEqual(0);
      expect(spare).toBeLessThan((typeWidth('M', TYPE_ROLES.secondLine.size.iphone * text, 500) + 1) * input.scale);
    }
  });

  it('at the factor 1 nothing moves: the room names the factor it was read at and the placing is the one of a room that names none', () => {
    const input = inputOf(393, 852, 202.8, 439.8, LONG);
    expect(input.text).toBe(1);
    expect(placeChips(input)).toEqual(placeChips({ ...input, text: undefined }));
  });

  it('a whole name is placed at the factor 1 whatever the page draws at, as on main: Denver stands where it stood', () => {
    const body = (text: number) => placeChips(inputOf(393, 852, 202.8, 439.8, 'Denver', ['Light rain'], text)).find((chip) => chip.id === 'here')!.label;
    expect(body(1.3).width).toBe(body(1).width);
    expect(body(1.3).x).toBe(body(1).x);
  });

  it('a held placing draws the cut name at the same width while the view moves', () => {
    const input = inputOf(393, 852, 202.8, 439.8, LONG, [], 1.3);
    const chips = placeChips(input);
    const held = heldChips({ ...input, points: input.points.map((point) => ({ ...point, x: point.x + 3 })) }, chips.map(formOf));
    expect(held[0]!.words.name).toBe(chips[0]!.words.name);
    expect(held[0]!.label.width).toBeCloseTo(chips[0]!.label.width, 9);
  });
});
