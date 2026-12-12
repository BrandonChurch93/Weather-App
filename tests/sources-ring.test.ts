// The Sources page on a phone (kit/spec/SCREENS.md 9, Keyboard: "the focus ring is inside the frame and unobscured at
// every stop"). FOUND Dec 12, 2026, by tests/keyboard-journey.mjs on iPhone: the sheet's shadow (24 px down, 60 px soft)
// lay over the tab pill that stands right under the sheet, and the ring round Places read 194 of 255 at its top.
// Held here: the shadow is cast on Desktop and iPad alone, where no control stands under the sheet; the phone layouts keep
// the sheet's edge and cast nothing.
// The credits are a stop of the walk too (they scroll by the keys) and had no ring at all (the same test told it: 16 of
// 255 on four sides, the sheet's glass). Held here: the box round the lines wears the white ring, 2 px thick and 2 px
// clear, while the lines hold the focus; the lines' own mask does not lie on the box.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactElement } from 'react';
import { describe, expect, it } from 'vitest';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenProps, Values } from '../src/ui/screens/contract';
import sources, { sheetShadow } from '../src/ui/screens/sources';

const SIZES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852], low: [360, 640], short: [667, 375] } as const;
const none: Values = { get: () => undefined, count: () => 0, ids: () => [], of: () => undefined, recent: false, locationOn: false, mode: 'showcase' } as unknown as Values;
const sheetOf = (size: keyof typeof SIZES): string => {
  const [W, H] = SIZES[size];
  const props = { frame: frameLayout(W, H, { top: 0, right: 0, bottom: 0, left: 0 }), address: { route: 'sources', mode: 'capture', data: 'showcase', place: 'denver-co' }, nav: {}, values: none, state: { name: null, words: [], slot: null, note: null, bare: false }, time: { motionBars: 0, worldMinutes: 0 }, reducedMotion: false } as unknown as ScreenProps;
  return renderToStaticMarkup(sources.parts(props).find((part) => part.name === 'own:sheet')!.content as ReactElement);
};
/** The shadows of a box-shadow that are cast outside the box. */
const cast = (shadow: string): string[] => shadow.split(/,(?![^(]*\))/).map((one) => one.trim()).filter((one) => one !== '' && !one.startsWith('inset'));

const creditsOf = (size: keyof typeof SIZES): string => {
  const [W, H] = SIZES[size];
  const props = { frame: frameLayout(W, H, { top: 0, right: 0, bottom: 0, left: 0 }), address: { route: 'sources', mode: 'capture', data: 'showcase', place: 'denver-co' }, nav: {}, values: none, state: { name: null, words: [], slot: null, note: null, bare: false }, time: { motionBars: 0, worldMinutes: 0 }, reducedMotion: false } as unknown as ScreenProps;
  return renderToStaticMarkup(sources.parts(props).find((part) => part.name === 'own:credits')!.content as ReactElement);
};

describe('the credits wear the keyboard\'s ring', () => {
  it.each(Object.keys(SIZES) as (keyof typeof SIZES)[])('%s: the lines are one stop inside a box that is not masked', (size) => {
    const html = creditsOf(size);
    const box = /<div[^>]*data-credits-box=""[^>]*>/.exec(html);
    expect(box).not.toBeNull();
    expect(box![0]).not.toContain('mask');
    const lines = /<div[^>]*data-credits=""[^>]*>/.exec(html)![0];
    expect(lines).toContain('tabindex="0"');
    expect(lines).toContain('mask-image');
    expect(html.match(/tabindex=/g)).toHaveLength(1);
  });
  it('the rule: white, 2 px thick, 2 px clear, on the box while the lines hold the focus', () => {
    const css = readFileSync(join(__dirname, '..', 'src/ui/screens/sources.module.css'), 'utf8');
    expect(css).toMatch(/\.credits:has\(> \.lines:focus-visible\) \{ outline: 2px solid #fff; outline-offset: 2px; \}/);
  });
});

describe('the Sources sheet casts no shadow over the tab pill', () => {
  it('the rule: an edge on every layout, a shadow under it on the wide ones alone', () => {
    expect(cast(sheetShadow(true))).toEqual(['0 24px 60px rgb(0 0 0 / 0.35)']);
    expect(cast(sheetShadow(false))).toEqual([]);
    expect(sheetShadow(false)).toMatch(/^inset 0 0 0 1px /);
    expect(sheetShadow(true).startsWith(sheetShadow(false))).toBe(true);
  });
  it.each(['iphone', 'low', 'short'] as const)('%s: the sheet is drawn with its edge and casts nothing', (size) => {
    const html = sheetOf(size);
    expect(html).toContain('data-sources-sheet');
    expect(html).toContain('inset 0 0 0 1px');
    expect(html).not.toContain('60px');
  });
  it.each(['desktop', 'ipad'] as const)('%s: the sheet keeps its shadow', (size) => {
    expect(sheetOf(size)).toContain('0 24px 60px');
  });
});
