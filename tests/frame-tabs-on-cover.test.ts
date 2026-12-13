// The tab words on the cover (the lead's rulings D682 (c) and D756, Dec 12, 2026). MEASURED before, LIVE WINDOW, a
// first visit at 393x852, 1194x834 and 1408x792: for about 37 s under the cover the words Now, Map and Places were
// not there (opacity 0, their part inert) and only Add could be pressed. Ruled: on a live page the three words stand
// from the first paint and answer; until the canvas's glass has arrived the word stood on wears a flat lit fill and
// the three a faint outline, and both go as it comes. Capture's opening is as it was, frame for frame: there the words arrive with their glass.
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createStore, type StoreHost } from '../src/app/store';
import type { AppConfig } from '../src/core/config';
import { FLAT_EDGE, FLAT_LIT } from '../src/ui/controls/Controls';
import { Frame } from '../src/ui/frame/Frame';
import { unseenInOpening } from '../src/ui/frame/opening';
import type { OpeningView, Values } from '../src/ui/screens/contract';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const values = {
  get: (name: string) => (name === 'now.temp' ? { text: '25°', spoken: '25°' } : name === 'now.condition' ? { text: 'Clear', spoken: 'Clear' } : undefined),
  count: () => 0,
  ids: () => [],
  of: () => undefined,
  updated: () => ({ text: '7:44 PM', spoken: '7:44 PM' }),
  mode: 'showcase',
  state: null,
  instantMs: 1,
} as unknown as Values;
/** The opening with the tab pill this far arrived and nothing else yet: the cover is up, or has just gone. */
const opening = (pill: number): OpeningView => ({ state: 'opening', parts: { condition: 0, readings: 0, hours: 0, week: 0, 'tab-pill': pill }, numbers: true, words: false });
const SIZES = [[393, 852], [1194, 834], [1408, 792]] as const;
/** The page at this address and size, with this opening (null: none runs); `coverStands`: the share of the cover it is held under (restated Dec 12, 2026, row 498: a share, was true or false). */
const drawn = (href: string, [W, H]: readonly [number, number], view: OpeningView | null, coverStands = 0): string => {
  const host: StoreHost = { href: () => href, push: () => undefined, replace: () => undefined, listen: () => () => undefined };
  return renderToStaticMarkup(createElement(Frame, { W, H, insets: { top: 0, right: 0, bottom: 0, left: 0 }, store: createStore(config, host, 'hash', '/'), values, worldMinutes: 600, motionBars: 0, reducedMotion: false, opening: view, coverStands }));
};
const LIVE = 'http://host.test/#/';
const LIVE_MAP = 'http://host.test/#/map';
const CAPTURE = 'http://host.test/?mode=capture&size=desktop#/';
/** The tab pill's part as written: its own tag, and all of it up to the part after. */
const pillOf = (page: string): { tag: string; all: string } => {
  const at = page.indexOf('data-part="tab-pill"');
  expect(at, 'the tab pill is on the page').toBeGreaterThan(-1);
  const from = page.lastIndexOf('<div', at);
  const next = page.indexOf('data-part=', at + 20);
  return { tag: page.slice(from, page.indexOf('>', at) + 1), all: page.slice(from, next < 0 ? undefined : next) };
};
const opacityOf = (tag: string): number => {
  const found = /opacity:([\d.]+)/.exec(tag);
  return found ? Number(found[1]) : 1;
};
/** The white under each of the three words, in their order; 0 where a word wears none. */
const fillsOf = (all: string): number[] => {
  const tags: string[] = [];
  for (let at = all.indexOf('data-control="tab:'); at > -1; at = all.indexOf('data-control="tab:', at + 1)) tags.push(all.slice(all.lastIndexOf('<', at), all.indexOf('>', at) + 1));
  expect(tags).toHaveLength(3);
  return tags.map((tag) => {
    // Restated Dec 12, 2026 (row 512, D883): the fill is a fall of three whites down the word; its first is read here.
    const found = /background:linear-gradient\(180deg, rgba\(255, 255, 255, ([\d.]+)\) 0%/.exec(tag);
    return found ? Number(found[1]) : 0;
  });
};
/** The white of the outline round the three words (its sides' line); 0 where the pill wears none of its own. */
const outlineOf = (all: string): number => {
  const nav = all.slice(all.indexOf('<nav'), all.indexOf('>', all.indexOf('<nav')) + 1);
  const found = /box-shadow:inset 0 0 0 [\d.]+px rgba\(255, 255, 255, ([\d.]+)\)/.exec(nav);
  return found ? Number(found[1]) : 0;
};

describe('the tab words on the cover, live (D682 (c), D756)', () => {
  for (const size of SIZES) {
    it(`${size[0]}x${size[1]}: with nothing of the pill arrived the three words stand whole, and no rule of the opening makes them inert`, () => {
      const { tag, all } = pillOf(drawn(LIVE, size, opening(0)));
      expect(opacityOf(tag)).toBe(1);
      expect(unseenInOpening(String(opacityOf(tag)), true)).toBe(false);
      for (const word of ['Now', 'Map', 'Places']) expect(all).toContain(`>${word}<`);
    });
    it(`${size[0]}x${size[1]}: the word stood on wears the flat lit fill, the other two none; on the Map it is Map`, () => {
      expect(fillsOf(pillOf(drawn(LIVE, size, opening(0))).all)).toEqual([0.37, 0, 0]);
      expect(fillsOf(pillOf(drawn(LIVE_MAP, size, opening(0))).all)).toEqual([0, 0.37, 0]);
    });
  }
  it('the fill and the outline go as the glass comes: half of each at half the pill\'s arrival, none once it has arrived or where no opening runs', () => {
    expect(fillsOf(pillOf(drawn(LIVE, SIZES[2], opening(0.5))).all)).toEqual([0.185, 0, 0]);
    expect(outlineOf(pillOf(drawn(LIVE, SIZES[2], opening(0))).all)).toBe(0.2);
    expect(outlineOf(pillOf(drawn(LIVE, SIZES[2], opening(0.5))).all)).toBe(0.1);
    expect(outlineOf(pillOf(drawn(LIVE, SIZES[2], opening(1))).all)).toBe(0);
    expect(outlineOf(pillOf(drawn(LIVE, SIZES[2], null)).all)).toBe(0);
    expect(fillsOf(pillOf(drawn(LIVE, SIZES[2], opening(1))).all)).toEqual([0, 0, 0]);
    expect(fillsOf(pillOf(drawn(LIVE, SIZES[2], null)).all)).toEqual([0, 0, 0]);
    expect(opacityOf(pillOf(drawn(LIVE, SIZES[2], null)).tag)).toBe(1);
  });
});

describe('while the cover stands the flat stand-in holds whole (`coverStands`, from src/app/main.tsx)', () => {
  // MEASURED, LIVE WINDOW 1408x792, this reader, Dec 12, 2026: where the slow card ended the opening the cover leaves
  // a frame later (the opening over at 30.5 s, the cover gone at 31.2 s), and where no opening plays the pill's share
  // reads arrived from the start: by the opening's share alone the words would stand bare on the cover's ground.
  it('the opening over, or none at all, and the cover still up: the fill and the outline are whole', () => {
    for (const view of [opening(1), null]) {
      const { all } = pillOf(drawn(LIVE_MAP, SIZES[2], view, 1));
      expect(fillsOf(all)).toEqual([0, 0.37, 0]);
      expect(outlineOf(all)).toBe(0.2);
    }
  });
  it('the cover gone, the share the page lays takes over: half at half the pill\'s arrival, none with no opening', () => {
    expect(fillsOf(pillOf(drawn(LIVE, SIZES[2], opening(0.5), 0)).all)).toEqual([0.185, 0, 0]);
    expect(fillsOf(pillOf(drawn(LIVE, SIZES[2], null, 0)).all)).toEqual([0, 0, 0]);
  });
  it('the cover fading (a return visit): the fill and the outline go by the share of it that is left (row 498)', () => {
    const { all } = pillOf(drawn(LIVE_MAP, SIZES[2], null, 0.5));
    expect(fillsOf(all)).toEqual([0, 0.185, 0]);
    expect(outlineOf(all)).toBe(0.1);
  });
  it('the word stood on is the one that is current, and the outline is a hairline of 1 px', () => {
    const { all } = pillOf(drawn(LIVE_MAP, SIZES[2], opening(0)));
    const current = all.slice(all.lastIndexOf('<', all.indexOf('aria-current="page"')), all.indexOf('>', all.indexOf('aria-current="page"')) + 1);
    expect(current).toContain('data-control="tab:map"');
    // Restated Dec 12, 2026 (row 512, D883; was a flat 0.300 and one line of 0.300): the glass pill's own weight.
    expect(current).toContain('background:linear-gradient(180deg, rgba(255, 255, 255, 0.370) 0%, rgba(255, 255, 255, 0.220) 50%, rgba(255, 255, 255, 0.180) 100%)');
    expect(current).toContain('box-shadow:inset 0 0 0 1px rgba(255, 255, 255, 0.300), inset 0 1px 0 0 rgba(255, 255, 255, 0.500)');
    const nav = all.slice(all.indexOf('<nav'), all.indexOf('>', all.indexOf('<nav')) + 1);
    expect(nav).toContain('box-shadow:inset 0 0 0 1px rgba(255, 255, 255, 0.200), inset 0 1px 0 0 rgba(255, 255, 255, 0.650), inset 0 -1px 0 0 rgba(255, 255, 255, 0.180)');
    expect(nav).toContain('background:linear-gradient(180deg, rgba(255, 255, 255, 0.200) 0%, rgba(255, 255, 255, 0.060) 50%, rgba(255, 255, 255, 0.100) 100%)');
  });
  it('FLAT_EDGE and FLAT_LIT are pinned: the shares measured on approved Desktop 01 (row 512, D883)', () => {
    expect(FLAT_EDGE).toEqual({ side: 0.2, top: 0.65, foot: 0.18, body: [0.2, 0.06, 0.1] });
    expect(FLAT_LIT).toEqual({ side: 0.3, top: 0.5, body: [0.37, 0.22, 0.18] });
  });
  it('the hand-over is a plain swap (D883): the page lays no fade of its own for the stand-in once the cover has left at once', () => {
    const main = readFileSync(new URL('../src/app/main.tsx', import.meta.url), 'utf8');
    expect(main).toMatch(/coverStands=\{heldTyped \? heldShare : 0\}/);
  });
  it('capture is never held: with the word given it wears nothing', () => {
    const { all } = pillOf(drawn(CAPTURE, SIZES[2], null, 1));
    expect(fillsOf(all)).toEqual([0, 0, 0]);
    expect(outlineOf(all)).toBe(0);
  });
});

describe('capture\'s opening is as it was: the words arrive with their glass', () => {
  it('with nothing of the pill arrived the words are not seen and wear no fill; at half they are at half', () => {
    const none = pillOf(drawn(CAPTURE, SIZES[2], opening(0)));
    expect(opacityOf(none.tag)).toBe(0);
    expect(unseenInOpening(String(opacityOf(none.tag)), true)).toBe(true);
    expect(fillsOf(none.all)).toEqual([0, 0, 0]);
    expect(outlineOf(none.all)).toBe(0);
    const half = pillOf(drawn(CAPTURE, SIZES[2], opening(0.5)));
    expect(opacityOf(half.tag)).toBe(0.5);
    expect(fillsOf(half.all)).toEqual([0, 0, 0]);
  });
});
