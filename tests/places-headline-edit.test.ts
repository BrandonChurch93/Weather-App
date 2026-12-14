// Places on a phone: the headline keeps before the word "Edit" at every text size (kit/spec/SCREENS.md, R35 and
// R44). FOUND Dec 14, 2026 by the frame seat on a live window, a phone 320 x 640 at the text size 1.3: the headline
// "Quiet everywhere." ran under the word. A phone narrower than the reference frame keeps the word 16 px before the
// search button, so the headline's line has less room there; its type is held at the largest size at which the line
// ends `EDIT_CLEAR` before the word. At the text size 1, and wherever the line has its room, nothing changes.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { copy } from '../src/ui/copy';
import { roleWide } from '../src/ui/frame/typeBox';
import { EDIT_CLEAR, headlineGrow } from '../src/ui/screens/places';

const FACTORS = [1, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3];
const QUIET = 'Quiet everywhere.';
/** The word's right edge from the block's left edge: 293 on the reference phone; on a window 320 wide the search button's left edge at 256, 16 px before it, the block at 20. */
const EDIT_X = { 393: 293, 320: 256 - 16 - 20 };
const word = (f: number): number => Math.max(roleWide(copy.action.edit, 'rowWord', 'iphone'), roleWide(copy.action.done, 'rowWord', 'iphone')) * f;
/** The room between the line's end and the word at the sizes g and f. */
const roomAt = (text: string, editX: number, g: number, f: number): number => editX - word(f) - roleWide(text, 'title', 'iphone') * g;

describe('Places on a phone: the headline keeps before the word Edit at every text size', () => {
  it('at the text size 1 the headline is the layout\'s own', () => {
    for (const editX of Object.values(EDIT_X)) expect(headlineGrow(QUIET, editX, 'iphone', 1)).toBe(1);
    expect(headlineGrow('A headline far too long for any phone to hold on one line of its title', EDIT_X[320], 'iphone', 1)).toBe(1);
  });

  it('on the reference phone the headline grows with the type all the way', () => {
    for (const f of FACTORS) expect(headlineGrow(QUIET, EDIT_X[393], 'iphone', f)).toBe(f);
  });

  it('on a phone 320 wide at 1.3 it is held under 1.3 and ends the clear room before the word', () => {
    expect(roomAt(QUIET, EDIT_X[320], 1.3, 1.3), 'at 1.3 unheld it would not have the room').toBeLessThan(EDIT_CLEAR);
    const g = headlineGrow(QUIET, EDIT_X[320], 'iphone', 1.3);
    expect(g).toBeGreaterThan(1);
    expect(g).toBeLessThan(1.3);
    expect(roomAt(QUIET, EDIT_X[320], g, 1.3)).toBeCloseTo(EDIT_CLEAR, 9);
  });

  it('at every text size: never under 1, never over f, and the clear room wherever the type is over 1', () => {
    for (const editX of [200, 220, 240, 260, 293]) {
      for (const f of FACTORS) {
        const g = headlineGrow(QUIET, editX, 'iphone', f);
        expect(g, `${editX} at ${f}`).toBeGreaterThanOrEqual(1);
        expect(g, `${editX} at ${f}`).toBeLessThanOrEqual(f);
        if (g > 1) expect(roomAt(QUIET, editX, g, f), `${editX} at ${f}`).toBeGreaterThanOrEqual(EDIT_CLEAR - 1e-9);
      }
    }
  });

  it('no headline, or no room at all: the type is not held under 1', () => {
    expect(headlineGrow(undefined, EDIT_X[320], 'iphone', 1.3)).toBe(1.3);
    expect(headlineGrow(QUIET, 10, 'iphone', 1.3)).toBe(1);
  });

  it('the page holds the headline only on a phone with a saved place, and draws it bare where nothing is held', () => {
    const page = readFileSync('src/ui/screens/places.tsx', 'utf8');
    expect(page).toMatch(/const titleGrow = button && ids\.length > 0 \? headlineGrow\(headline\?\.text \?\? stated\[0\], editX, layout, f\) : f;/);
    expect(page).toMatch(/<Held grow=\{titleGrow\} f=\{f\}><T role="title" heading>\{headline\.text\}<\/T><\/Held>/);
    expect(page).toMatch(/return grow < f \? <span data-held-f=""/);
  });
});
