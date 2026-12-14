// R12 with R44 on a phone held on its side: at a raised text size the feels line goes down and grows, and lay on the
// warning's label line (SEEN on a live still with f 1.3, Dec 12, 2026: fault row 517). At any f over 1 the label line
// stands under the hours row instead, inside the frame, 8 px clear of every other control; at f 1 it stands where it did.
// RESTATED (D1426, Dec 13, 2026): the seats at a raised text size are four, the first that holds the line (small.tsx, `shortWarningAt`).
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { screenValues, setValues } from '../src/data/load';
import { placeStyle } from '../src/ui/frame/PartView';
import { labelWide } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import type { FrameLayout, ScreenPart, ScreenProps, Value, Values } from '../src/ui/screens/contract';
import now from '../src/ui/screens/now';
import { WARNING_BOX } from '../src/ui/screens/now/desktop';
import { eventNamesCondition, SHORT_HOUR, SHORT_WARNING_UNDER_FEELS, SHORT_WARNING_UNDER_HOURS, shortWarningAt } from '../src/ui/screens/now/small';
import { TEXT_SIZE_VARIABLE } from '../src/ui/type/settings';
import { diskSet, SHOWCASE } from './dataSet';

const SIZES: [number, number][] = [[560, 320], [640, 360], [667, 375], [852, 393]];
const EVENTS = ['Tornado Warning', 'Hurricane Warning', 'Severe Thunderstorm Warning'];
/** Two events that do not name the condition over them (D1426, 5): a short one and a long one. */
const UNNAMED = ['Red Flag Warning', 'Flash Flood Warning'];
const v = (text: string, raw: string | number = text): Value => ({ text, spoken: text, raw });

let day: Values;
beforeAll(async () => {
  day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
});
/** The condition word the kind of each event shows. */
const CONDITION: Record<string, string> = { 'Tornado Warning': 'Tornado', 'Hurricane Warning': 'Hurricane', 'Severe Thunderstorm Warning': 'Thunderstorm', 'Red Flag Warning': 'Sunny', 'Flash Flood Warning': 'Heavy Rain' };
const warnedBy = (event: string): Values => {
  const held: Record<string, Value> = { 'now.condition': v(CONDITION[event]!), 'place.warning': v(event), 'place.warning_until': v('Until 11:00 PM EDT'), 'place.warning_storm': v('kffc-sv-0142') };
  return { ...day, get: (name: string) => held[name] ?? (day as unknown as { get(n: string): Value | undefined }).get(name), count: day.count, ids: day.ids } as unknown as Values;
};
function give(frame: FrameLayout, values: Values): ScreenPart[] {
  return now.parts({
    frame,
    address: { mode: 'capture', data: 'showcase', state: null, route: 'now', place: 'denver-co', kind: null } as unknown as ScreenProps['address'],
    nav: { go: () => {}, set: () => {}, back: () => {}, openSearch: () => {}, closeSearch: () => {} } as unknown as ScreenProps['nav'],
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  });
}
const boxOf = (part: ScreenPart, frame: FrameLayout) => {
  const style = placeStyle(part.at, frame);
  const [x, y, width, height] = [style.left as number, style.top as number, style.width as number, style.height as number];
  return { x: part.at.hang?.[0] === 'centre' ? x - width / 2 : x, y, width, height };
};
/** The root's text size factor as the app writes it (src/app/textSize.ts), stood in for a page. */
const raise = (f: number): void => {
  (globalThis as { document?: unknown }).document = { documentElement: { style: { getPropertyValue: (name: string) => (name === TEXT_SIZE_VARIABLE ? String(f) : '') } } };
};
afterEach(() => {
  delete (globalThis as { document?: unknown }).document;
});

describe('R12 with R44: the warning label line on a phone on its side at a raised text size', () => {
  it('at f 1 the line begins under the feels line, as it did', () => {
    for (const [w, h] of SIZES) {
      const frame = frameLayout(w, h);
      expect(frame.layout, `${w}x${h}`).toBe('short');
      expect(shortWarningAt(frame, 'Tornado Warning', 1), `${w}x${h}`).toEqual({ x: frame.margin, y: frame.top + (48 + 110 + SHORT_WARNING_UNDER_FEELS) * frame.s });
    }
  });

  it('at any f over 1 it begins under the hours row and its grown words end inside the frame', () => {
    for (const [w, h] of SIZES) for (const f of [1.05, 1.15, 1.3]) for (const event of EVENTS) {
      const frame = frameLayout(w, h);
      const s = frame.s;
      const at = shortWarningAt(frame, event, f);
      const say = `${w}x${h} f ${f} ${event}`;
      expect(at.y - WARNING_BOX.leadShort * s, say).toBeCloseTo((SHORT_HOUR.y + SHORT_HOUR.height + SHORT_WARNING_UNDER_HOURS) * s, 6);
      expect(at.x, say).toBeGreaterThanOrEqual(frame.margin);
      expect(at.x + (WARNING_BOX.dot + 8 + labelWide(event, 'short') * f) * s, say).toBeLessThanOrEqual(frame.W - frame.margin + 1e-6);
      expect(at.x + WARNING_BOX.widthLabel * s, say).toBeLessThanOrEqual(frame.W - frame.margin + 1e-6);
    }
  });

  it('on the page at f 1.3 its target keeps 8 px from every reading, hour and day, and at f 1 it stands in the left column', () => {
    const seats = new Set<string>();
    for (const [w, h] of SIZES) for (const event of [...EVENTS, ...UNNAMED]) {
      const frame = frameLayout(w, h);
      const s = frame.s;
      const say = `${w}x${h} ${event}`;
      const before = boxOf(give(frame, warnedBy(event)).find((part) => part.name === 'own:warning')!, frame);
      expect(before.x, say).toBe(frame.margin);
      raise(1.3);
      const parts = give(frame, warnedBy(event));
      const part = parts.find((part) => part.name === 'own:warning')!;
      const box = boxOf(part, frame);
      const hero = renderToStaticMarkup(parts.find((part) => part.name === 'hero')!.content as ReactElement);
      const unpainted = /opacity:\s*0[;"]/.test(hero);
      // RESTATED (D1353, 4, D1374, then D1426): at a raised text size the line takes the first seat that holds it: under the
      // feels line; alone in the condition word's place where the event names the word; after the word inside the column; under the hours row.
      const underHours = (SHORT_HOUR.y + SHORT_HOUR.height + SHORT_WARNING_UNDER_HOURS) * s;
      const names = eventNamesCondition(event, CONDITION[event]);
      let seat: string;
      if (part.bare) {
        // On the condition's line, inside the 300 px column, its target under the hours' boxes.
        seat = names ? 'alone' : 'after';
        if (names) expect(box.x, say).toBe(frame.margin);
        else expect(box.x, say).toBeGreaterThan(before.x);
        expect(box.x + box.width, say).toBeLessThanOrEqual(frame.margin + 300 * s + 1e-6);
        expect(box.y, say).toBeGreaterThanOrEqual(underHours - 1e-6);
      } else if (box.x === frame.margin) {
        // Under the feels line, lower than at text size 1 by the grown lines over it.
        seat = 'feels';
        expect(box.y, say).toBeGreaterThan(before.y);
      } else {
        seat = 'hours';
        expect(names, say).toBe(false);
        expect(box.x, say).toBeGreaterThan(before.x);
        expect(box.y, say).toBeCloseTo(underHours, 6);
      }
      // The condition word is unpainted only where the line stands in its place, and it stays in the page's text.
      expect(unpainted, say).toBe(seat === 'alone');
      expect(hero, say).toContain(CONDITION[event]!);
      seats.add(seat);
      const others = parts.filter((part) => /^(reading|hour|day):/.test(part.name));
      expect(others.length).toBeGreaterThan(8);
      for (const other of others) {
        const o = boxOf(other, frame);
        const apart = Math.max(o.x - (box.x + box.width), box.x - (o.x + o.width), o.y - (box.y + box.height), box.y - (o.y + o.height));
        expect(apart, `${say} ${other.name}`).toBeGreaterThanOrEqual(8 * s - 1e-6);
      }
      delete (globalThis as { document?: unknown }).document;
    }
    // The four seats are all met on these pages.
    expect([...seats].sort()).toEqual(['after', 'alone', 'feels', 'hours']);
  });
});
