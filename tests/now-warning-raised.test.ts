// Row 523: iPhone Now inside a warning at a raised text size (R44). FOUND Dec 12, 2026, on a live page at 393 x 852
// with text size 1.3: the feels line goes down with the condition's height and lay on the warning's label line,
// which stayed. The label follows the feels line now, at the device's text size where the room over the ring's top
// hour holds it, at text size 1 where it does not, and never smaller. At text size 1 nothing moves.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout } from '../src/ui/layout/layout';
import type { FrameLayout, ScreenPart, ScreenProps, Value, Values } from '../src/ui/screens/contract';
import now from '../src/ui/screens/now';
import { WARNING_BOX } from '../src/ui/screens/now/desktop';
import { WARNING_CLEAR, WARNING_UNDER_FEELS, warningLabelSeat } from '../src/ui/screens/now/phone';
import { capitalsHigh, lettersHigh } from '../src/ui/type/font';
import { diskSet, SHOWCASE } from './dataSet';

const v = (text: string, raw: string | number = text): Value => ({ text, spoken: text, raw });
const EVENTS = ['Tornado Warning', 'Hurricane Warning', 'Severe Thunderstorm Warning'];
let day: Values;
beforeAll(async () => {
  day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
});
const warned = (event: string): Values => {
  const own: Record<string, Value> = { 'place.warning': v(event), 'place.warning_until': v('Until 11:00 PM EDT'), 'place.warning_storm': v('kffc-sv-0142') };
  // Every hour has a chance of rain, as on the showcase's Tornado and Hurricane pages: the ring's top hour is three lines and stands higher.
  const get = (name: string): Value | undefined => own[name] ?? (/^hour\[\d+\]\.pop$/.test(name) ? v('80%', 80) : (day as unknown as { get(n: string): Value | undefined }).get(name));
  return { ...day, get, count: day.count, ids: day.ids } as unknown as Values;
};
/** The root's text size as the app writes it (src/app/textSize.ts): the page's only word of it. */
const atTextSize = (f: number | null): void => {
  if (f === null) { delete (globalThis as { document?: unknown }).document; return; }
  (globalThis as { document?: unknown }).document = { documentElement: { style: { getPropertyValue: () => String(f) } } };
};
afterEach(() => atTextSize(null));
function give(frame: FrameLayout, values: Values): ScreenPart[] {
  return now.parts({
    frame,
    address: { mode: 'live', data: 'showcase', state: null, route: 'now', place: 'denver-co', kind: null } as unknown as ScreenProps['address'],
    nav: { go: () => {}, set: () => {}, back: () => {}, openSearch: () => {}, closeSearch: () => {} } as unknown as ScreenProps['nav'],
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  });
}
/** The label line's top on the page and the top of the ring's top hour's words, px. */
const read = (frame: FrameLayout, values: Values): { top: number; ring: number; markup: string } => {
  const parts = give(frame, values);
  const label = parts.find((part) => part.name === 'own:warning')!;
  const ring = Math.min(...parts.filter((part) => part.name.startsWith('hour:')).map((part) => part.at!.y));
  return { top: label.at!.y + WARNING_BOX.leadLabel * frame.px(1), ring, markup: renderToStaticMarkup(createElement(Fragment, null, label.content)) };
};

describe('the box of a line\'s letters', () => {
  it('is the one MEASURED on live pages: 13 px type in 16, 18, 20 px and 11 px type in 14, 15, 17 at text sizes 1, 1.15, 1.3', () => {
    expect([1, 1.15, 1.3].map((f) => lettersHigh(13 * f))).toEqual([16, 18, 20]);
    expect([1, 1.15, 1.3].map((f) => lettersHigh(11 * f))).toEqual([14, 15, 17]);
  });
});

describe('the rule: the label\'s seat under the feels line', () => {
  // 393 x 852 as MEASURED: the condition's top 180, the label's top 228, the feels line 29.67 under the condition, the ring's top hour from 252.75.
  const seat = (f: number, ringTop = 252.75, wide = 134.2, most = 353) => warningLabelSeat(f, 1, 228, 29.67, ringTop, wide, most);
  it('at text size 1 the label stands where it stood, to the px', () => {
    expect(seat(1)).toEqual({ y: 228, grow: 1 });
    // And with no room at all (320 x 640: the ring's top hour from 203.25 under a label line from 198.1): as before.
    expect(warningLabelSeat(1, 1, 198.1, 29.67, 203.25, 134.2, 280)).toEqual({ y: 198.1, grow: 1 });
  });
  it('at 1.15 it follows the feels line at the device\'s size and ends clear over the ring\'s top hour', () => {
    const at = seat(1.15);
    expect(at.grow).toBe(1.15);
    expect(at.y).toBeCloseTo(228 + 29.67 * 0.15 + 2, 9);
    expect(at.y + lettersHigh(11 * 1.15) + WARNING_CLEAR).toBeLessThanOrEqual(252.75);
  });
  it('at 1.3 the room holds it at text size 1 alone: under the feels line\'s foot and over the ring\'s top hour, in the middle', () => {
    const at = seat(1.3);
    const foot = 180 + 29.67 * 1.3 + lettersHigh(13 * 1.3);
    expect(at.grow).toBe(1);
    expect(at.y).toBeGreaterThanOrEqual(foot);
    expect(at.y + lettersHigh(11)).toBeLessThanOrEqual(252.75);
    expect(at.y - foot).toBeCloseTo(252.75 - (at.y + lettersHigh(11)), 9);
  });
  it('a label too wide for the row at the device\'s size keeps text size 1; no text size gives a size under 1', () => {
    expect(seat(1.15, 252.75, 224.2, 250).grow).toBe(1);
    for (let f = 1; f <= 1.3001; f += 0.01) {
      const at = seat(f);
      expect(at.grow === 1 || at.grow === f, String(f)).toBe(true);
      expect(at.y, String(f)).toBeGreaterThanOrEqual(228);
    }
  });
});

describe('iPhone Now inside a warning: the page', () => {
  const SIZES = [[393, 852], [390, 844], [430, 932]] as const;
  for (const size of SIZES) for (const event of EVENTS) {
    it(`${event} at ${size[0]} x ${size[1]}: text size 1 as before; raised, under the feels line's foot and over the ring's top hour, grown where the room holds it`, () => {
      const frame = frameLayout(size[0], size[1]);
      const s = frame.s;
      const values = warned(event);
      atTextSize(null);
      const one = read(frame, values);
      expect(one.markup).not.toContain('data-held-f');
      atTextSize(1);
      expect(read(frame, values).top).toBe(one.top);
      const conditionTop = one.top - (28 + WARNING_UNDER_FEELS) * s;
      const gap = one.top - (conditionTop + 29.67 * s + lettersHigh(13 * s));
      for (const f of [1.15, 1.3]) {
        atTextSize(f);
        const raised = read(frame, values);
        const foot = conditionTop + 29.67 * s * f + lettersHigh(13 * s * f);
        const held = raised.markup.includes('data-held-f');
        // The label's capitals stand under the feels line's foot and over the top hour; its whole line does where the room holds it.
        const size = 11 * s * (held ? 1 : f);
        const line = raised.top + Math.round(0.96875 * size);
        const whole = lettersHigh(size) <= raised.ring - foot;
        expect(whole ? raised.top : line - capitalsHigh(size), String(f)).toBeGreaterThanOrEqual(foot - 1e-9);
        expect(whole ? raised.top + lettersHigh(size) : line, String(f)).toBeLessThanOrEqual(raised.ring + 1e-9);
        expect(held, String(f)).toBe(gap + lettersHigh(11 * s * f) + WARNING_CLEAR > raised.ring - foot);
        if (held) expect(raised.markup, String(f)).toContain('--f:1');
      }
    });
  }
  it('393 x 852, as MEASURED on the live Tornado page (the page stands 2 px higher than this frame): grown at 1.15, held at 1.3 in the middle of its room over the top hour', () => {
    const frame = frameLayout(393, 852);
    atTextSize(null);
    const one = read(frame, warned(EVENTS[0]!));
    expect([one.top, one.ring]).toEqual([230, 254.75]);
    atTextSize(1.15);
    const grown = read(frame, warned(EVENTS[0]!));
    expect(grown.top).toBeCloseTo(236.4505, 3);
    expect(grown.markup).not.toContain('data-held-f');
    atTextSize(1.3);
    const held = read(frame, warned(EVENTS[0]!));
    expect(held.top).toBeCloseTo(240.6605, 3);
    expect(held.markup).toContain('data-held-f');
    expect(held.top - (230 - 48 + 29.67 * 1.3 + 20)).toBeCloseTo(254.75 - (held.top + 14), 6);
  });
  // RESTATED, Dec 14, 2026 (row 529): this phone's ring band is shorter than the picture's, so the top hour's chance
  // of rain stands beside its temperature and its first line stands lower. The room was less than the label's line
  // (10.4 px) and the label stood in its middle at the text size 1; now the room holds the label at 1.3 with its gap.
  it('390 x 844 at 1.3: the top hour is two lines, and the room holds the label at the device\'s size under the feels line', () => {
    const frame = frameLayout(390, 844);
    atTextSize(null);
    const one = read(frame, warned(EVENTS[0]!));
    const foot = one.top - 48 * frame.s + 29.67 * frame.s * 1.3 + lettersHigh(13 * frame.s * 1.3);
    atTextSize(1.3);
    const held = read(frame, warned(EVENTS[0]!));
    const room = held.ring - foot;
    expect(room).toBeGreaterThan(lettersHigh(11 * frame.s * 1.3));
    expect(held.markup).not.toContain('data-held-f');
    expect(held.top + lettersHigh(11 * frame.s * 1.3)).toBeLessThan(held.ring);
  });
  it('iPad and Desktop do not hold the warning\'s words', () => {
    atTextSize(1.3);
    for (const size of [[1194, 834], [1408, 792]] as const) {
      const label = give(frameLayout(size[0], size[1]), warned(EVENTS[2]!)).find((part) => part.name === 'own:warning')!;
      expect(renderToStaticMarkup(createElement(Fragment, null, label.content)), size.join('x')).not.toContain('data-held-f');
    }
  });
});
