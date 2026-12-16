// The Map's chip of the place in view under a long name (kit/spec/SCREENS.md, section 4, Chips, R24).
//
// FOUND Dec 15, 2026 on main at the text size 1 with the place name "Rancho Santa Margarita": at 430 x 932 and at
// 360 x 800 the Map stood with five other towns and no chip or dot for the place it was opened for. The label
// "Rancho Santa Margarita 64°" is wider than the room on either side of the dot even with no note, and the placing
// left such a chip out with its dot. The place in view now takes its name cut to the longest that stands, with an
// ellipsis; every other chip is placed as before, and a name that stands whole is never cut.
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
function inputOf(W: number, H: number, x: number, y: number, name: string, notes: readonly string[] = []): ChipsInput {
  const frame = frameLayout(W, H, { top: 54, right: 0, bottom: 22, left: 0 });
  const kind = (id: string): ChipKind => (id === 'here' ? 'selected' : 'plain');
  const words = (id: string): ChipWords => (id === 'here' ? wordsOf(name, notes) : { ...wordsOf('El Paso'), value: '96°' });
  return { layout: 'iphone', scale: frame.s, points: [{ id: 'here', x, y, inFrame: true }, { id: 'town', x: x - 55, y: y + 120, inFrame: true }], words, kind, ...chipRoom(frame, BLOCK) };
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
