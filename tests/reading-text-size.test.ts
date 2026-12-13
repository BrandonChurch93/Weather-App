// The reading pages at a larger text size (R44: every role but the hero numeral and the reading grows by f, 1.0 to
// 1.3). FOUND live on Dec 12, 2026, on iPhone 393 x 852 at f 1.3: Wind's second fact ran off the page's right edge
// and Pressure's hour values ran into one another. Held here: at 1.15 and at 1.3, on each layout, every fact's label
// and value fit the fact's own width at the factor the row draws them at, no two facts overlap and none passes the
// row's end; the hour chart's widest value keeps room beside it in its column; at the factor 1 nothing moves.
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { labelWide, roleWide } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Value, ValueName, Values } from '../src/ui/screens/contract';
import { CHART_VALUE_CLEAR, FACT_BY_NEED, FACTS_ACROSS, factSeats } from '../src/ui/screens/reading/parts';
import { READING_PLACES } from '../src/ui/screens/reading/places';
import { SCREENS } from '../src/ui/screens/registry';
import { textSizeIn, textSizeNow } from '../src/ui/screens/shared/textSize';
import { config } from './camera-shared';
import { diskSet, SHOWCASE } from './dataSet';

const SIZES: readonly (readonly [number, number])[] = [[360, 640], [375, 667], [393, 852], [430, 932], [1024, 768], [1440, 900], [667, 375], [852, 393]];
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
const partsOf = (route: string, props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>)[route]!.parts(props);
const factsOf = (route: string, props: ScreenProps): ScreenPart[] => partsOf(route, props).filter((part) => part.name.startsWith('fact:'));
const markupOf = (part: ScreenPart): string => renderToStaticMarkup(part.content as ReactElement);
/** The factor a part holds its words at, where its markup states one. */
const heldOf = (html: string): number | undefined => { const held = /--f:([0-9.]+)/.exec(html); return held ? Number(held[1]) : undefined; };
const wordsOf = (html: string): { label: string; texts: string } => {
  const label = /data-fact="([^"]*)"/.exec(html)![1]!.replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
  const cells = html.replace(/<[^>]+>/g, '\u0001').split('\u0001').filter((cell) => cell !== '');
  return { label, texts: cells.slice(1).map((cell) => cell.trim()).join(' ') };
};
/** The root's text size, as src/app/textSize.ts sets it on a page. */
const atTextSize = (f: number | null): void => {
  if (f === null) delete (globalThis as { document?: unknown }).document;
  else (globalThis as { document?: unknown }).document = { documentElement: { style: { getPropertyValue: () => String(f) } } };
};
afterEach(() => atTextSize(null));

describe('the rule: the factor words can grow by in a room', () => {
  it('f where they fit at f, the largest under it where they do not, never under 1', () => {
    expect(textSizeIn(100, 130, 1.3)).toBe(1.3);
    expect(textSizeIn(100, 120, 1.3)).toBeCloseTo(1.2, 9);
    expect(textSizeIn(100, 90, 1.3)).toBe(1);
    expect(textSizeIn(100, 90, 1)).toBe(1);
    expect(textSizeIn(0, 90, 1.3)).toBe(1.3);
  });
  it('the root holds no factor: 1; a factor over the range: its end', () => {
    expect(textSizeNow()).toBe(1);
    atTextSize(1.2);
    expect(textSizeNow()).toBe(1.2);
    atTextSize(2);
    expect(textSizeNow()).toBe(1.3);
  });
});

describe('the rule: the facts at a larger text size', () => {
  const even = [{ x: 20, width: 118 }, { x: 138, width: 118 }, { x: 256, width: 118 }];
  it('at 1, and where every fact fits its seat at f: the seats stand', () => {
    expect(factSeats([90, 70, 130], even, 374, 1)).toEqual({ seats: even });
    expect(factSeats([80, 70, 90], even, 374, 1.3)).toEqual({ seats: even });
  });
  it('a fact that fills its seat at f: the one after it starts later, the least room between, and ends where its seat did', () => {
    // SEEN live on iPhone at 1.3, Dec 12, 2026: Pressure's labels NEXT 6 HOURS and PAST 3 HOURS stood 1 px apart.
    const { seats, grow } = factSeats([90, 70], even.slice(0, 2), 374, 1.3);
    expect(grow).toBeUndefined();
    expect(seats[0]).toEqual({ x: 20, width: 118 });
    expect(seats[1]!.x).toBeCloseTo(20 + 117 + FACT_BY_NEED.least, 9);
    expect(seats[1]!.x + seats[1]!.width).toBeCloseTo(138 + 118, 9);
  });
  it('one wider than its seat at f, the row holds them: each its own width at f, the first at the left, the last ending where the row ends, the room shared', () => {
    const { seats, grow } = factSeats([56, 66, 102], even, 374, 1.3);
    expect(grow).toBeUndefined();
    expect(seats.map((seat) => seat.width)).toEqual([56 * 1.3, 66 * 1.3, 102 * 1.3]);
    expect(seats[0]!.x).toBe(20);
    expect(seats[2]!.x + seats[2]!.width).toBeCloseTo(374, 9);
    expect(seats[1]!.x - (seats[0]!.x + seats[0]!.width)).toBeCloseTo(seats[2]!.x - (seats[1]!.x + seats[1]!.width), 9);
  });
  it('the row does not hold them at f: its own factor is the largest that does, the least room between', () => {
    const { seats, grow } = factSeats([92, 62, 110], even, 374, 1.3);
    expect(grow).toBeCloseTo((354 - 2 * FACT_BY_NEED.least) / 264, 9);
    expect(grow!).toBeLessThan(1.3);
    expect(grow!).toBeGreaterThan(1);
    expect(seats[1]!.x - (seats[0]!.x + seats[0]!.width)).toBeCloseTo(FACT_BY_NEED.least, 9);
    expect(seats[2]!.x + seats[2]!.width).toBeCloseTo(374, 9);
  });
  it('the row does not hold them at 1 either: the seats stand and the factor is 1', () => {
    expect(factSeats([120, 118, 118], even, 374, 1.3)).toEqual({ seats: even, grow: 1 });
  });
});

describe('the reading pages at a larger text size', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  for (const f of [1.15, 1.3]) for (const size of SIZES) {
    it(`f ${f} at ${size[0]} x ${size[1]}: every fact fits its own width, no two overlap, none passes the row's end`, () => {
      for (const page of PAGES) {
        atTextSize(f);
        const props = propsOf(page, size, showcase);
        const frame = props.frame;
        const places = READING_PLACES[frame.layout];
        const type = frame.layout === 'desktop' || frame.layout === 'ipad' ? frame.layout : 'iphone';
        const facts = factsOf(page, props);
        expect(facts.length, page).toBeGreaterThanOrEqual(1);
        const left = frame.layout === 'short' ? frame.margin : places.left;
        const rowEnd = frame.layout === 'iphone' ? frame.area.width / frame.s - (393 - places.left - FACTS_ACROSS * places.fact) : left + FACTS_ACROSS * places.fact;
        let end = -Infinity;
        let wordsEnd = -Infinity;
        for (const fact of facts) {
          const html = markupOf(fact);
          const { label, texts } = wordsOf(html);
          const block = fact.block as { width: number };
          const drawn = heldOf(html) ?? f;
          expect(drawn, `${page} ${label}`).toBeLessThanOrEqual(f);
          expect(drawn, `${page} ${label}`).toBeGreaterThanOrEqual(1);
          const need = Math.max(labelWide(label, type), roleWide(texts, 'value', type));
          // At the factor 1 the row is the layout's own (tests/reading-facts-fit.test.ts holds the phones).
          if (drawn > 1) expect(need * drawn, `${page} ${label} at ${drawn} in ${block.width}`).toBeLessThanOrEqual(block.width + 1e-6);
          expect(fact.at.x, `${page} ${label}`).toBeGreaterThanOrEqual(end - 1e-6);
          // Where the words grew, the fact before them keeps the least room after its own words.
          if (drawn > 1) expect(fact.at.x, `${page} ${label} after ${wordsEnd}`).toBeGreaterThanOrEqual(wordsEnd + FACT_BY_NEED.least - 1e-6);
          wordsEnd = fact.at.x + need * drawn;
          end = fact.at.x + block.width;
        }
        expect(end, page).toBeLessThanOrEqual(rowEnd + 1e-6);
      }
    });
  }

  it('Wind on iPhone 393 x 852 at 1.3: the three facts stand whole at 1.3 by their own widths, the last ending where the row ends', () => {
    atTextSize(1.3);
    const facts = factsOf('wind', propsOf('wind', [393, 852], showcase));
    expect(facts.length).toBe(3);
    expect(facts.map((fact) => heldOf(markupOf(fact)))).toEqual([undefined, undefined, undefined]);
    const last = facts[2]!;
    expect(last.at.x + (last.block as { width: number }).width).toBeCloseTo(393 - 19, 6);
    expect(facts[0]!.at.x).toBe(READING_PLACES.iphone.left);
  });

  it('at the factor 1 nothing moves: the facts and the chart are as with no factor at all', () => {
    for (const size of SIZES) for (const page of PAGES) {
      atTextSize(null);
      const bare = partsOf(page, propsOf(page, size, showcase)).filter((part) => part.name.startsWith('fact:') || part.name === 'own:chart');
      atTextSize(1);
      const one = partsOf(page, propsOf(page, size, showcase)).filter((part) => part.name.startsWith('fact:') || part.name === 'own:chart');
      expect(one.map((part) => [part.name, part.at, part.block]), `${page} ${size.join('x')}`).toEqual(bare.map((part) => [part.name, part.at, part.block]));
      expect(one.map(markupOf)).toEqual(bare.map(markupOf));
      for (const part of one) expect(heldOf(markupOf(part)), part.name).toBeUndefined();
    }
  });

  describe('the hour chart', () => {
    /** The showcase with five-figure hour values, as Pressure reads live ("30.01"). */
    const withPressure = (): Values => {
      const made = Object.create(showcase) as Values;
      made.get = (name: ValueName): Value | undefined => {
        const hour = /^hour\[(\d+)\]\.pres$/.exec(name);
        if (hour) return { text: `30.0${Number(hour[1]) % 10}`, raw: 30 + Number(hour[1]) / 100, spoken: 'thirty' } as unknown as Value;
        return showcase.get(name);
      };
      return made;
    };
    const widest = (html: string, type: 'desktop' | 'ipad' | 'iphone'): number => Math.max(...[...html.matchAll(/data-chart-value="">([^<]*)</g)].map((cell) => roleWide(cell[1]!, 'secondLine', type)));

    for (const f of [1.15, 1.3]) for (const size of SIZES) {
      it(`f ${f} at ${size[0]} x ${size[1]}: Pressure's widest value keeps ${CHART_VALUE_CLEAR} px beside it in its column`, () => {
        atTextSize(f);
        const props = propsOf('pressure', size, withPressure());
        const frame = props.frame;
        const chart = partsOf('pressure', props).find((part) => part.name === 'own:chart');
        expect(chart, 'the chart').toBeDefined();
        const type = frame.layout === 'desktop' || frame.layout === 'ipad' ? frame.layout : 'iphone';
        const html = markupOf(chart!);
        const step = (chart!.block as { width: number }).width / 8;
        const wide = widest(html, type);
        expect(wide).toBeGreaterThan(20);
        const drawn = heldOf(html) ?? f;
        if (wide <= step - CHART_VALUE_CLEAR) expect(wide * drawn).toBeLessThanOrEqual(step - CHART_VALUE_CLEAR + 1e-6);
        else expect(drawn).toBe(1);
        // Every value of the chart is held alike, or none is.
        const helds = [...html.matchAll(/<span[^>]*data-chart-value=""/g)].map((cell) => heldOf(cell[0]));
        expect(new Set(helds).size).toBe(1);
      });
    }

    it('Pressure on iPhone 393 x 852 at 1.3: the values are held under 1.3, over 1; Wind\'s short values are not held', () => {
      atTextSize(1.3);
      const pressure = heldOf(markupOf(partsOf('pressure', propsOf('pressure', [393, 852], withPressure())).find((part) => part.name === 'own:chart')!));
      expect(pressure).toBeDefined();
      expect(pressure!).toBeLessThan(1.3);
      expect(pressure!).toBeGreaterThan(1);
      const wind = partsOf('wind', propsOf('wind', [393, 852], showcase)).find((part) => part.name === 'own:chart');
      expect(wind).toBeDefined();
      expect(heldOf(markupOf(wind!))).toBeUndefined();
    });
  });
});
