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
import { FACT_BY_NEED, factsByNeed } from '../src/ui/screens/reading/parts';
import { READING_PLACES, SHORT_COLUMN } from '../src/ui/screens/reading/places';
import { SCREENS } from '../src/ui/screens/registry';
import { config } from './camera-shared';
import { diskSet, SHOWCASE } from './dataSet';

const PHONES: readonly (readonly [number, number])[] = [[360, 640], [375, 667], [393, 700], [393, 852], [430, 932]];
const PAGES = ['wind', 'humidity', 'pressure', 'sun', 'moon'] as const;
const SHORT_SIZES: readonly (readonly [number, number])[] = [[560, 320], [667, 375], [852, 393]];
// Storm's facts are drawn by its own file and are not of this rule.
const SHORT_PAGES = ['wind', 'humidity', 'pressure', 'sun', 'moon'] as const;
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
  it('even columns hold them all: null; one wider than its column: each its own width, the room shared, the last ending at the margin', () => {
    expect(factsByNeed([90, 70, 100], 107, 20, 340)).toBeNull();
    expect(factsByNeed([120], 107, 20, 340)).toBeNull();
    const seats = factsByNeed([90, 70, 110], 107, 20, 340)!;
    expect(seats.map((seat) => seat.width)).toEqual([90, 70, 110]);
    expect(seats[0]!.x).toBe(20);
    expect(seats[2]!.x + seats[2]!.width).toBeCloseTo(340, 9);
    expect(seats[1]!.x - (seats[0]!.x + seats[0]!.width)).toBeCloseTo(seats[2]!.x - (seats[1]!.x + seats[1]!.width), 9);
    // Too wide for the row with the least room between: the even columns stay.
    expect(factsByNeed([120, 100, 110], 107, 20, 340)).toBeNull();
    expect(factsByNeed([100, 100, 320 - 200 - 2 * FACT_BY_NEED.least], 80, 20, 340)).not.toBeNull();
    expect(factsByNeed([100, 100, 320 - 200 - 2 * FACT_BY_NEED.least + 1], 80, 20, 340)).toBeNull();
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

  // Row 520: a phone on its side. FOUND Dec 12, 2026, at 667 x 375: Humidity's LOWEST TONIGHT broke in two in its 100 px
  // column, and its value stood a line lower, close over the chart's numbers.
  for (const size of SHORT_SIZES) for (const page of SHORT_PAGES) {
    it(`${page} on a phone on its side, ${size[0]} x ${size[1]}: the label and the value fit, no two facts overlap, none passes the column's end`, () => {
      const props = propsOf(page, size, showcase);
      expect(props.frame.layout).toBe('short');
      const facts = factsOf(page, props);
      let end = -Infinity;
      for (const fact of facts) {
        const { label, texts } = wordsOf(fact);
        const block = fact.block as { width: number };
        const need = Math.max(labelWide(label, 'short'), roleWide(texts, 'value', 'short'));
        expect(need, `${label} in ${block.width}`).toBeLessThanOrEqual(block.width + 1e-9);
        expect(fact.at.x, label).toBeGreaterThanOrEqual(end - 1e-9);
        end = fact.at.x + block.width;
      }
      if (facts.length > 0) expect(end - facts[0]!.at.x).toBeLessThanOrEqual(SHORT_COLUMN + 1e-9);
    });
  }

  it('Humidity at 667 x 375: LOWEST TONIGHT has its own width and ends where the column ends; a page whose facts fit keeps the even columns', () => {
    const facts = factsOf('humidity', propsOf('humidity', [667, 375], showcase));
    const last = facts[facts.length - 1]!;
    expect(wordsOf(last).label).toBe('LOWEST TONIGHT');
    expect((last.block as { width: number }).width).toBeGreaterThanOrEqual(labelWide('LOWEST TONIGHT', 'short'));
    expect(last.at.x + (last.block as { width: number }).width - facts[0]!.at.x).toBeCloseTo(SHORT_COLUMN, 9);
    let even = 0;
    for (const page of SHORT_PAGES) {
      const row = factsOf(page, propsOf(page, [667, 375], showcase));
      const fits = row.every((fact) => { const { label, texts } = wordsOf(fact); return Math.max(labelWide(label, 'short'), roleWide(texts, 'value', 'short')) <= READING_PLACES.short.fact; });
      if (!fits) continue;
      even += 1;
      row.forEach((fact, place) => expect(fact.at.x - row[0]!.at.x, `${page} ${place}`).toBeCloseTo(READING_PLACES.short.fact * place, 9));
    }
    expect(even).toBeGreaterThan(0);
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
