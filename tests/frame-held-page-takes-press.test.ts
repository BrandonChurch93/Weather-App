import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { UNSEEN_BELOW, unseenInOpening } from '../src/ui/frame/opening';

// FOUND by the data's keeper, MEASURED Dec 12, 2026, 4:40 PM MT, in a browser that draws in software at 667 by 375, a
// Live page on a first and a second visit: the page's type stood over the cover from 1.0 s, and the root was held and
// INERT until 30.5 and 35.4 s. A press on a row of Search, on a tab or on anything else that was read fell on the
// cover and did nothing. The page held behind the cover still shows its type alone; what is read there now takes a
// finger and the focus.
const main = readFileSync('src/app/main.tsx', 'utf8');
const css = readFileSync('src/ui/frame/Frame.module.css', 'utf8');

describe('the page held behind the cover', () => {
  it('is marked as held and shows its parts alone', () => {
    expect(main).toContain("rootElement.toggleAttribute('data-held', typed);");
    expect(css.replace(/\s+/g, ' ')).toContain('[data-held] .part { visibility: visible; }');
  });
  it('is never made inert: a control whose word is read answers a press', () => {
    expect(main).not.toMatch(/rootElement\.inert\s*=/);
    expect(main).not.toMatch(/rootElement\.(setAttribute|toggleAttribute)\('inert'/);
    // The held page's parts do not give their presses away either.
    const held = css.replace(/\s+/g, ' ').match(/\[data-held\][^{]*\{[^}]*\}/g) ?? [];
    expect(held.length).toBeGreaterThan(0);
    for (const rule of held) expect(rule).not.toContain('pointer-events');
  });
});

// The lead's D656 (Dec 12, 2026): unseen controls must not answer a touch; a visitor cannot aim at what is not drawn,
// and a stray tap on bare sky must not turn the page. MEASURED before it, a first visit, 667 by 375: the tab pill
// stood at strength 0 behind the cover (it arrives last in the opening, kit/spec/MOTION.md line 1126) and a touch
// where its word Map will stand turned the page to the Map.
describe('what is not seen takes no finger', () => {
  it('a part under the half of its strength is inert while an opening runs', () => {
    expect(UNSEEN_BELOW).toBe(0.5);
    expect(unseenInOpening('0', true)).toBe(true);
    expect(unseenInOpening('0.25', true)).toBe(true);
    expect(unseenInOpening('0.499', true)).toBe(true);
  });
  it('from the half up it answers, and a part that stands whole always does', () => {
    expect(unseenInOpening('0.5', true)).toBe(false);
    expect(unseenInOpening('0.9', true)).toBe(false);
    expect(unseenInOpening('', true)).toBe(false);
  });
  it('a fade that is not the opening takes no finger away: a move keeps the focus a part holds', () => {
    expect(unseenInOpening('0', false)).toBe(false);
    expect(unseenInOpening('0.2', false)).toBe(false);
  });
  it('a strength that is no number makes nothing inert', () => {
    expect(unseenInOpening('none', true)).toBe(false);
  });
  it('the frame marks and frees the parts after every draw, and leaves alone a part inert for its own reason', () => {
    const frame = readFileSync('src/ui/frame/Frame.tsx', 'utf8');
    expect(frame).toContain("querySelectorAll<HTMLElement>('[data-part], [data-unseen]')");
    expect(frame).toContain('unseenInOpening(part.style.opacity, openingRuns)');
    expect(frame).toContain('if (!mine && !part.inert) {');
  });
});
