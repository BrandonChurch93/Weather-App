// The facts of the reading pages on a phone (kit/spec/SCREENS.md, section 4: three facts across; section 2, line 60: at
// 360 x 640 "no two text blocks overlap, nothing is cut by the frame"). Before this file a fact wider than its column
// broke in two: at 360 x 640 Humidity's label LOWEST TONIGHT stood on two lines and its value a line under its
// neighbours'. Held here: every fact's label and value fit its own width on the phones of the kit's list, no two
// facts overlap, the last ends where the row ends or before it; where every fact fits its even column the columns
// are the even ones, as before.
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { labelWide, roleWide } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { FACT_BY_NEED, factSeats, sharedWidths } from '../src/ui/screens/reading/parts';
import { READING_PLACES } from '../src/ui/screens/reading/places';
import { SCREENS } from '../src/ui/screens/registry';
import { config } from './camera-shared';
import { diskSet, SHOWCASE } from './dataSet';

const PHONES: readonly (readonly [number, number])[] = [[360, 640], [375, 667], [393, 700], [393, 852], [430, 932]];
const PAGES = ['wind', 'humidity', 'pressure', 'sun', 'moon'] as const;
const never = () => undefined;
const propsOf = (route: string, size: readonly [number, number], values: Values): ScreenProps => ({
  frame: frameLayout(size[0], size[1]),
  address: { ...parseAddress(`#/${route}`, config), mode: 'live' },
  nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, savePlace: never, href: () => '' },
  values,
  state: { name: null, words: [], slot: null, note: null, bare: false },
  time: { motionBars: 0, worldMinutes: 0 },
  reducedMotion: false,
}) as unknown as ScreenProps;
const factsOf = (route: string, props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>)[route]!.parts(props).filter((part) => part.name.startsWith('fact:'));
/** The label and the written value of a fact, from what the page draws. */
const wordsOf = (part: ScreenPart): { label: string; texts: string } => {
  const html = renderToStaticMarkup(part.content as ReactElement);
  const label = /data-fact="([^"]*)"/.exec(html)![1]!.replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
  const cells = html.replace(/<[^>]+>/g, '\u0001').split('\u0001').filter((cell) => cell !== '');
  return { label, texts: cells.slice(1).map((cell) => cell.trim()).join(' ') };
};

describe('the rule: facts by their own widths', () => {
  const even = (column: number, count = 3): { x: number; width: number }[] => Array.from({ length: count }, (_, i) => ({ x: 20 + column * i, width: column }));
  it('even columns hold them all: they stand; one wider than its column: each its own width, the room shared, the last ending at the margin', () => {
    expect(factSeats([90, 70, 100], even(107), 340, 1, true)).toEqual({ seats: even(107) });
    expect(factSeats([120], even(107, 1), 340, 1, true).seats).toEqual([{ x: 20, width: 120 }]);
    const { seats } = factSeats([90, 70, 110], even(107), 340, 1, true);
    expect(seats.map((seat) => seat.width)).toEqual([90, 70, 110]);
    expect(seats[0]!.x).toBe(20);
    expect(seats[2]!.x + seats[2]!.width).toBeCloseTo(340, 9);
    expect(seats[1]!.x - (seats[0]!.x + seats[0]!.width)).toBeCloseTo(seats[2]!.x - (seats[1]!.x + seats[1]!.width), 9);
    // The least room between is the limit of that: with it the facts keep their own widths ...
    const least = factSeats([100, 100, 320 - 200 - 2 * FACT_BY_NEED.least], even(80), 340, 1, true).seats;
    expect(least.map((seat) => seat.width)).toEqual([100, 100, 320 - 200 - 2 * FACT_BY_NEED.least]);
    expect(least[1]!.x - (least[0]!.x + least[0]!.width)).toBeCloseTo(FACT_BY_NEED.least, 9);
    // ... and 1 px over it the row is shared by their widths, edge to edge, the widest the most (fault row 534).
    for (const needs of [[100, 100, 320 - 200 - 2 * FACT_BY_NEED.least + 1], [120, 100, 110]]) {
      const shared = factSeats(needs, even(needs[0] === 120 ? 107 : 80), 340, 1, true).seats;
      const total = needs.reduce((sum, need) => sum + need, 0);
      expect(shared.map((seat) => seat.width)).toEqual(needs.map((need) => expect.closeTo((need * 320) / total, 9)));
      expect(shared[0]!.x).toBe(20);
      expect(shared[1]!.x).toBeCloseTo(shared[0]!.x + shared[0]!.width, 9);
      expect(shared[2]!.x + shared[2]!.width).toBeCloseTo(340, 9);
    }
  });

  // FOUND Dec 13, 2026, on a phone 320 px wide with both of the Moon's times wearing a day: FULL MOON had 69.3 px for a
  // label 70.3 px wide, broke in two, and its date stood a line lower than its neighbours' values.
  it('a row shared by widths gives no fact less than its own label: the Moon at 320 px wide, both times wearing the widest day', () => {
    const facts = [['MOONRISE', 'Wed 12:59 AM'], ['MOONSET', 'Wed 12:59 AM'], ['FULL MOON', 'June 29']] as const;
    const labels = facts.map(([label]) => labelWide(label, 'iphone'));
    const needs = facts.map(([, text], i) => Math.ceil(Math.max(labels[i]!, roleWide(text, 'value', 'iphone'))));
    const left = READING_PLACES.iphone.left;
    const end = 320 - (393 - left - 3 * READING_PLACES.iphone.fact);
    const total = needs.reduce((sum, need) => sum + need, 0);
    // The case as found: the row does not hold the three with the least room, and the plain share of the third is under its label.
    expect(total).toBeGreaterThan(end - left - 2 * FACT_BY_NEED.least);
    expect((needs[2]! * (end - left)) / total).toBeLessThan(labels[2]!);
    for (const f of [1, 1.15, 1.3]) {
      const { seats } = factSeats(needs, even((end - left) / 3), end, f, true, labels);
      seats.forEach((seat, i) => expect(seat.width, `${facts[i]![0]} at ${f}`).toBeGreaterThanOrEqual(labels[i]! - 1e-9));
      expect(seats[2]!.width).toBeCloseTo(labels[2]!, 9);
      expect(seats[0]!.width).toBeCloseTo(seats[1]!.width, 9);
      expect(seats[0]!.x).toBe(left);
      expect(seats[1]!.x).toBeCloseTo(seats[0]!.x + seats[0]!.width, 9);
      expect(seats[2]!.x + seats[2]!.width).toBeCloseTo(end, 9);
    }
  });

  it('the shares: the plain ones where every label fits its share or where the labels alone pass the row; else a label keeps its width and the rest is shared', () => {
    expect(sharedWidths([120, 100, 110], [60, 60, 60], 300)).toEqual([120, 100, 110].map((need) => expect.closeTo((need * 300) / 330, 9)));
    expect(sharedWidths([100, 100, 100], [120, 120, 120], 270)).toEqual([90, 90, 90]);
    expect(sharedWidths([110, 110, 70], [60, 60, 70], 280)).toEqual([105, 105, 70]);
    // One kept label can put the next under its own: both keep theirs.
    expect(sharedWidths([120, 80, 70], [40, 74, 70], 250)).toEqual([expect.closeTo(106, 9), 74, 70]);
  });
});

describe('a phone: every fact fits its own width', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });
  for (const size of PHONES) for (const page of PAGES) {
    it(`${page} at ${size[0]} x ${size[1]}: the label and the value fit, no two facts overlap, none passes the row's end`, () => {
      const props = propsOf(page, size, showcase);
      const frame = props.frame;
      expect(frame.layout).toBe('iphone');
      const facts = factsOf(page, props);
      expect(facts.length).toBeGreaterThanOrEqual(1);
      const room = frame.area.width / frame.s;
      let end = -Infinity;
      for (const fact of facts) {
        const { label, texts } = wordsOf(fact);
        const block = fact.block as { width: number };
        const need = Math.max(labelWide(label, 'iphone'), roleWide(texts, 'value', 'iphone'));
        expect(need, `${label} in ${block.width}`).toBeLessThanOrEqual(block.width + 1e-9);
        expect(fact.at.x, label).toBeGreaterThanOrEqual(end - 1e-9);
        end = fact.at.x + block.width;
      }
      // The row ends where the reference frame's does: the space it leaves right of the third column is kept.
      expect(end).toBeLessThanOrEqual(room - (393 - READING_PLACES.iphone.left - 3 * READING_PLACES.iphone.fact) + 1e-9);
    });
  }

  it('Humidity at 360 x 640: LOWEST TONIGHT has its own width and ends where the row ends; at 393 wide the columns are the even ones', () => {
    const low = factsOf('humidity', propsOf('humidity', [360, 640], showcase));
    const last = low[low.length - 1]!;
    expect(wordsOf(last).label).toBe('LOWEST TONIGHT');
    expect((last.block as { width: number }).width).toBeGreaterThanOrEqual(labelWide('LOWEST TONIGHT', 'iphone'));
    expect(last.at.x + (last.block as { width: number }).width).toBeCloseTo(360 - 19, 9);
    expect(low[0]!.at.x).toBe(READING_PLACES.iphone.left);
  });

  it('the reference frame keeps its even columns where every fact fits one', () => {
    for (const page of PAGES) {
      const props = propsOf(page, [393, 852], showcase);
      const facts = factsOf(page, props);
      const fits = facts.every((fact) => { const { label, texts } = wordsOf(fact); return Math.max(labelWide(label, 'iphone'), roleWide(texts, 'value', 'iphone')) <= READING_PLACES.iphone.fact; });
      if (fits) facts.forEach((fact, place) => expect(fact.at.x, `${page} ${place}`).toBe(READING_PLACES.iphone.left + READING_PLACES.iphone.fact * place));
    }
  });
});
