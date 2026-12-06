// A part that wears a control's look (`ScreenPart.wears`, src/ui/screens/contract.ts; asked by the screens' builder,
// Dec 5, 2026, 6:04 PM MT): while that control is under the pointer or pressed, the frame writes on the part the same
// two properties it writes on the control, read from the same move at the same motion time.
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createLookBook, LookShown, LooksWorn, LookTime, type LookBook } from '../src/ui/controls/Press';
import { HOVER_LOOK, lookAt, LOOK_AT_REST, lookTo, PRESSED_LOOK } from '../src/ui/controls/look';
import { PartView } from '../src/ui/frame/PartView';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenPart } from '../src/ui/screens/contract';
import { LOOK_VARIABLE, LOOK_WHITE_VARIABLE } from '../src/ui/type';

const frame = frameLayout(1440, 900, { top: 0, right: 0, bottom: 0, left: 0 });
const row = { name: 'hour:3', at: { x: 10, y: 20 }, content: 'x', wears: 'own:hours' } as unknown as ScreenPart;
const plain = { name: 'hour:4', at: { x: 10, y: 60 }, content: 'x' } as unknown as ScreenPart;
const drawn = (part: ScreenPart, given: { book?: LookBook | null; bars?: number; shown?: { control: string; state: 'hover' | 'pressed' } | null }): string => {
  let tree: ReactElement = createElement(PartView, { part, frame });
  tree = createElement(LooksWorn.Provider, { value: given.book ?? null }, tree);
  tree = createElement(LookShown.Provider, { value: given.shown ?? null }, tree);
  return renderToStaticMarkup(createElement(LookTime.Provider, { value: given.bars ?? 0 }, tree));
};
const read = (html: string, name: string): number | null => {
  const found = html.match(new RegExp(`${name}:([-0-9.e]+)`));
  return found ? Number(found[1]) : null;
};

describe('a part that wears a control\'s look', () => {
  it('names the control on the page, and at rest writes nothing', () => {
    const html = drawn(row, { book: createLookBook() });
    expect(html).toContain('data-wears="own:hours"');
    expect(html).not.toContain(LOOK_VARIABLE);
    expect(drawn(plain, { book: createLookBook() })).not.toContain('data-wears');
  });
  it('pressed, wears the control\'s pressed look in the frame of the press', () => {
    const book = createLookBook();
    book.write('own:hours', lookTo(LOOK_AT_REST, 2, 'pressed'));
    const html = drawn(row, { book, bars: 2 });
    expect(read(html, LOOK_VARIABLE)).toBeCloseTo(PRESSED_LOOK.share, 9);
    expect(read(html, LOOK_WHITE_VARIABLE)).toBeCloseTo(PRESSED_LOOK.white, 9);
  });
  it('under the pointer, wears the hover as far as the control\'s has come, and all of it after half a beat', () => {
    const book = createLookBook();
    const move = lookTo(LOOK_AT_REST, 2, 'hover');
    book.write('own:hours', move);
    // A quarter of a beat on: a sixteenth of a bar.
    const part = drawn(row, { book, bars: 2 + 1 / 16 });
    const want = lookAt(move, 2 + 1 / 16);
    expect(want.share).toBeGreaterThan(0);
    expect(want.share).toBeLessThan(1);
    expect(read(part, LOOK_VARIABLE)).toBeCloseTo(want.share, 9);
    expect(read(drawn(row, { book, bars: 2.125 }), LOOK_VARIABLE)).toBeCloseTo(HOVER_LOOK.share, 9);
  });
  it('let go, goes back with the control and is at rest when the control is', () => {
    const book = createLookBook();
    const pressed = lookTo(LOOK_AT_REST, 2, 'pressed');
    const released = lookTo(pressed, 2.5, 'rest');
    book.write('own:hours', released);
    const half = lookAt(released, 2.625);
    expect(read(drawn(row, { book, bars: 2.625 }), LOOK_VARIABLE)).toBeCloseTo(half.share, 9);
    expect(drawn(row, { book, bars: 2.75 })).not.toContain(LOOK_VARIABLE);
    book.write('own:hours', null);
    expect(book.read('own:hours')).toBe(LOOK_AT_REST);
  });
  it('another control\'s look is not worn, and a part that wears none takes none', () => {
    const book = createLookBook();
    book.write('own:days', lookTo(LOOK_AT_REST, 2, 'pressed'));
    expect(drawn(row, { book, bars: 2 })).not.toContain(LOOK_VARIABLE);
    book.write('own:hours', lookTo(LOOK_AT_REST, 2, 'pressed'));
    expect(drawn(plain, { book, bars: 2 })).not.toContain(LOOK_VARIABLE);
  });
  it('a capture frame that shows the control\'s look whole shows it on the part', () => {
    expect(read(drawn(row, { shown: { control: 'own:hours', state: 'hover' } }), LOOK_VARIABLE)).toBe(HOVER_LOOK.share);
    expect(read(drawn(row, { shown: { control: 'own:hours', state: 'pressed' } }), LOOK_VARIABLE)).toBeCloseTo(PRESSED_LOOK.share, 9);
    expect(drawn(row, { shown: { control: 'own:days', state: 'hover' } })).not.toContain(LOOK_VARIABLE);
  });
  it('the book tells every hearer of a change, and no longer one that left', () => {
    const book = createLookBook();
    let heard = 0;
    const leave = book.listen(() => { heard += 1; });
    book.write('own:hours', lookTo(LOOK_AT_REST, 2, 'hover'));
    leave();
    book.write('own:hours', null);
    expect(heard).toBe(1);
  });
});
