// Places on a phone: the headline keeps before the word "Edit" at every text size (kit/spec/SCREENS.md, R35 and
// R44). FOUND Dec 14, 2026 by the frame seat on a live window, a phone 320 x 640 at the text size 1.3: the headline
// ran under the word. MEASURED there on main: at the text size 1 the two stand 8.8 px apart ("Storms over Atlanta."
// 187.2 px wide, the word 24). A phone narrower than the reference frame keeps the word 16 px before the search
// button, so the line has no room for either to grow alone: the headline and the word take one size, the largest at
// which the line ends `EDIT_CLEAR` before the word. At the text size 1, and wherever the line has its room, nothing changes.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { copy } from '../src/ui/copy';
import { roleSize, roleWide } from '../src/ui/frame/typeBox';
import { EDIT_CLEAR, headGrow, headlineGrow } from '../src/ui/screens/places';
import { PICTURE_TRACKING_EM } from '../src/ui/type/settings';
import { titleWidth } from '../src/ui/type/width';

const FACTORS = [1, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3];
const STORMS = 'Storms over Atlanta.';
const QUIET = 'Quiet everywhere.';
const { edit, done } = copy.action;
/** The word's right edge from the block's left edge: 293 on the reference phone; on a window 320 wide the search button's left edge at 256, 16 px before it, the block at 20. */
const EDIT_X = { 393: 293, 320: 256 - 16 - 20 };
const wide = (text: string): number => titleWidth(text, roleSize('title', 'iphone'), PICTURE_TRACKING_EM.title);
const wordWide = (word: string): number => titleWidth(word, roleSize('rowWord', 'iphone'));
/** The room between the line's end and the word, both at the size g, by the same reckoning. */
const roomAt = (text: string, word: string, editX: number, g: number): number => editX - (wordWide(word) + wide(text)) * g;

describe('Places on a phone: the headline keeps before the word Edit at every text size', () => {
  it('the measure is the page\'s: the headline 187.2 px and the word 24 px wide, as MEASURED on main', () => {
    expect(wide(STORMS)).toBeGreaterThan(186.5);
    expect(wide(STORMS)).toBeLessThan(188.5);
    expect(wordWide(edit)).toBeGreaterThan(23);
    expect(wordWide(edit)).toBeLessThan(25);
  });

  it('at the text size 1 the two are the layout\'s own', () => {
    for (const editX of Object.values(EDIT_X)) for (const word of [edit, done]) expect(headlineGrow(QUIET, word, editX, 'iphone', 1)).toBe(1);
    expect(headlineGrow('A headline far too long for any phone to hold on one line of its title', edit, EDIT_X[320], 'iphone', 1)).toBe(1);
  });

  it('on the reference phone the two grow with the type all the way beside the word Edit', () => {
    for (const f of FACTORS) for (const text of [STORMS, QUIET]) expect(headlineGrow(text, edit, EDIT_X[393], 'iphone', f)).toBe(f);
  });

  it('on a phone 320 wide at 1.3 the two are held under 1.3 at one size, and the line ends the clear room before the word', () => {
    for (const text of [STORMS, QUIET]) {
      expect(roomAt(text, edit, EDIT_X[320], 1.3), 'at 1.3 unheld it would not have the room').toBeLessThan(EDIT_CLEAR);
      const g = headlineGrow(text, edit, EDIT_X[320], 'iphone', 1.3);
      expect(g).toBeGreaterThan(1);
      expect(g).toBeLessThan(1.3);
      expect(roomAt(text, edit, EDIT_X[320], g)).toBeCloseTo(EDIT_CLEAR, 9);
    }
    // The longer headline has 8.8 px at the text size 1, so it is held nearly there; the shorter one grows a little.
    expect(headlineGrow(STORMS, edit, EDIT_X[320], 'iphone', 1.3)).toBeLessThan(1.01);
    expect(headlineGrow(QUIET, edit, EDIT_X[320], 'iphone', 1.3)).toBeGreaterThan(1.05);
  });

  it('the longer word Done takes its own room: the two are held no larger than beside Edit', () => {
    for (const editX of [200, 220, 240, 260, 293]) for (const f of FACTORS) expect(headlineGrow(QUIET, done, editX, 'iphone', f)).toBeLessThanOrEqual(headlineGrow(QUIET, edit, editX, 'iphone', f));
  });

  it('at every text size: never under 1, never over f, and the clear room wherever the type is over 1', () => {
    for (const editX of [200, 220, 240, 260, 293]) {
      for (const word of [edit, done]) {
        for (const f of FACTORS) {
          const g = headlineGrow(QUIET, word, editX, 'iphone', f);
          expect(g, `${editX} at ${f}`).toBeGreaterThanOrEqual(1);
          expect(g, `${editX} at ${f}`).toBeLessThanOrEqual(f);
          if (g > 1) expect(roomAt(QUIET, word, editX, g), `${editX} at ${f}`).toBeGreaterThanOrEqual(EDIT_CLEAR - 1e-9);
        }
      }
    }
  });

  it('no headline, or no room at all: the type is not held under 1', () => {
    expect(headlineGrow(undefined, edit, EDIT_X[320], 'iphone', 1.3)).toBe(1.3);
    expect(headlineGrow(QUIET, edit, 10, 'iphone', 1.3)).toBe(1);
  });

  // FOUND Dec 15, 2026 at 320 x 640 at the text size 1.3: "Rain ends in Denver by 10 PM." ran under the search button
  // (its left edge 256 px from the window's, the block at 20), and the headline, held alone, stood no larger than the
  // line under it. The block takes one size: the headline's, or lower where a line would not end before the button.
  describe('the lines under the headline take the headline\'s size, and end before the search button', () => {
    const LINES = ['Rain ends in Denver by 10 PM.', 'Quiet elsewhere.'];
    const lineWide = roleWide(LINES[0]!, 'body', 'iphone');
    /** The room from the block's left edge to the clear room before the button: 320 wide, and the reference phone (the button at 329). */
    const ROOM = { 320: 256 - 20 - EDIT_CLEAR, 393: 329 - 20 - EDIT_CLEAR };

    it('never over the headline\'s size, never over f, never under 1', () => {
      for (const f of FACTORS) for (const title of [1, 1.02, 1.1, f]) {
        const g = headGrow(Math.min(title, f), LINES, ROOM[320], 'iphone', f);
        expect(g).toBeLessThanOrEqual(Math.min(title, f));
        expect(g).toBeGreaterThanOrEqual(1);
      }
    });

    it('on the reference phone the line has its room at 1.3: the block is the headline\'s size', () => {
      expect(lineWide * 1.3).toBeLessThan(ROOM[393]);
      for (const f of FACTORS) expect(headGrow(f, LINES, ROOM[393], 'iphone', f)).toBe(f);
    });

    it('on a phone 320 wide at 1.3 the line alone would pass the room: a headline with its own room is held with it', () => {
      expect(lineWide * 1.3).toBeGreaterThan(ROOM[320]);
      const g = headGrow(1.3, LINES, ROOM[320], 'iphone', 1.3);
      expect(g).toBeLessThan(1.3);
      expect(g).toBeGreaterThan(1);
      expect(lineWide * g).toBeCloseTo(ROOM[320], 9);
    });

    it('no line under the headline: the headline\'s size stands', () => {
      expect(headGrow(1.2, [], ROOM[320], 'iphone', 1.3)).toBe(1.2);
    });
  });

  it('the page holds the two wherever the word stands with a saved place, and draws them bare where nothing is held', () => {
    const page = readFileSync('src/ui/screens/places.tsx', 'utf8');
    expect(page).toMatch(/const titleAlone = \(button \|\| pill\) && ids\.length > 0 \? headlineGrow\(headline\?\.text \?\? stated\[0\], address\.editing \? copy\.action\.done : copy\.action\.edit, editX, layout, f\) : f;/);
    expect(page).toMatch(/const titleGrow = button \? headGrow\(titleAlone, \[\.\.\.under, \.\.\.lines\], \(button\.x - frame\.area\.x\) \/ s - head\.x - EDIT_CLEAR, layout, f\) : titleAlone;/);
    // On a phone the lines take the headline's size (`lineGrow` is `titleGrow` there); on Desktop and iPad their own (tests/places-line-wide.test.ts).
    expect(page).toMatch(/const lineGrow = pill \? headGrow\(f, \[\.\.\.under, \.\.\.lines\], pillRoom\(\(pill\.x - frame\.area\.x\) \/ s - head\.x, f\), layout, f\) : titleGrow;/);
    expect(page).toMatch(/<Held grow=\{lineGrow\} f=\{f\}><T role="body">\{line\}<\/T><\/Held>/);
    expect(page).toMatch(/<Held grow=\{lineGrow\} f=\{f\}><StateWords slot=\{state\.slot!\} role="body">\{line\}<\/StateWords><\/Held>/);
    expect(page).toMatch(/<Held grow=\{titleGrow\} f=\{f\}><T role="title" heading>\{headline\.text\}<\/T><\/Held>/);
    expect(page).toMatch(/<Held grow=\{grow\} f=\{f\}><T role="rowWord" lit>/);
    expect(page).toMatch(/<EditWord view=\{\{ props, ids, held, first: \(page - 1\) \* per \}\} grow=\{titleGrow\} f=\{f\} \/>/);
    expect(page).toMatch(/return grow < f \? <span data-held-f=""/);
  });
});
