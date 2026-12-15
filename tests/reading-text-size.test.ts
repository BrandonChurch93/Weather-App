// The reading pages at a larger text size (R44: every role but the hero numeral and the reading grows by f, 1.0 to
// 1.3). FOUND live on Dec 12, 2026, on iPhone 393 x 852 at f 1.3: Wind's second fact ran off the page's right edge
// and Pressure's hour values ran into one another. Held here: at 1.15 and at 1.3, on each layout, every fact's label
// and value fit the fact's own width at the factor the row draws them at, no two facts overlap and none passes the
// row's end; the hour chart's widest value keeps room beside it in its column; at the factor 1 nothing moves.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { createSource } from '../src/data/source';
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
    expect(factSeats([90, 70, 110], even, 374, 1)).toEqual({ seats: even });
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
  it('at 1 a fact wider than its seat: the one after it starts later, the least room between; a last one too wide: each by its own width', () => {
    const pushed = factSeats([124, 70, 90], even, 374, 1);
    expect(pushed.grow).toBeUndefined();
    expect(pushed.seats[0]).toEqual({ x: 20, width: 124 });
    expect(pushed.seats[1]!.x).toBeCloseTo(20 + 124 + FACT_BY_NEED.least, 9);
    expect(pushed.seats[1]!.x + pushed.seats[1]!.width).toBeCloseTo(138 + 118, 9);
    expect(pushed.seats[2]).toEqual(even[2]);
    const byWidth = factSeats([90, 70, 130], even, 374, 1);
    expect(byWidth.grow).toBeUndefined();
    expect(byWidth.seats.map((seat) => seat.width)).toEqual([90, 70, 130]);
    expect(byWidth.seats[2]!.x + 130).toBeCloseTo(374, 9);
    // The row cannot hold them with the least room between: it is shared by their widths, the widest the most.
    const shared = factSeats([130, 118, 118], even, 374, 1);
    expect(shared.grow).toBeUndefined();
    expect(shared.seats[0]!.x).toBe(20);
    expect(shared.seats.map((seat) => seat.width / 354)).toEqual([130 / 366, 118 / 366, 118 / 366].map((share) => expect.closeTo(share, 9)));
    expect(shared.seats[1]!.x).toBeCloseTo(shared.seats[0]!.x + shared.seats[0]!.width, 9);
    expect(shared.seats[2]!.x + shared.seats[2]!.width).toBeCloseTo(374, 9);
  });
  it('a value passes its seat at f while its label does not: the next fact starts where the value\'s safe width ends, no more', () => {
    // SEEN Dec 13, 2026, iPad and Desktop at 1.15: MOONRISE moved 7.9 px off its seat beside a MOONSET 12.4 px clear of it.
    const wide = [{ x: 44, width: 130 }, { x: 174, width: 130 }, { x: 304, width: 130 }];
    expect(factSeats([113, 80, 90], wide, 434, 1.15, false, [70, 80, 90])).toEqual({ seats: wide });
    const { seats, grow } = factSeats([113, 80, 90], wide, 434, 1.3, false, [70, 80, 90]);
    expect(grow).toBeUndefined();
    expect(seats[0]).toEqual({ x: 44, width: expect.closeTo(113 * 1.3, 9) });
    expect(seats[1]!.x).toBeCloseTo(44 + 113 * 1.3, 9);
    expect(seats[1]!.x + seats[1]!.width).toBeCloseTo(304, 9);
    expect(seats[2]).toEqual(wide[2]);
    // A label that fills its seat keeps the least room after it, as before.
    expect(factSeats([100, 80, 90], wide, 434, 1.3, false, [100, 80, 90]).seats[1]!.x).toBeCloseTo(44 + 130 + FACT_BY_NEED.least, 9);
  });
  it('the row does not hold them at 1 either: the factor is 1 and the row is as at 1', () => {
    expect(factSeats([110, 118, 118], even, 374, 1.3)).toEqual({ seats: even, grow: 1 });
    const held = factSeats([120, 118, 118], even, 374, 1.3);
    expect(held.grow).toBe(1);
    expect(held.seats).toEqual(factSeats([120, 118, 118], even, 374, 1).seats);
    expect(held.seats[0]!.width).toBeGreaterThan(held.seats[1]!.width);
  });
});

describe('the reading pages at a larger text size', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  /** On a page at f: every fact fits its own width at the factor it is drawn at, no two overlap, none passes the row's end. */
  const factsHold = (page: string, size: readonly [number, number], f: number, values: Values): void => {
    atTextSize(f);
    const props = propsOf(page, size, values);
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
      // Where the words grew, the fact before them keeps the least room after its label and all of its value's safe width.
      if (drawn > 1) expect(fact.at.x, `${page} ${label} after ${wordsEnd}`).toBeGreaterThanOrEqual(wordsEnd - 1e-6);
      wordsEnd = fact.at.x + Math.max(labelWide(label, type) * drawn + FACT_BY_NEED.least, roleWide(texts, 'value', type) * drawn);
      end = fact.at.x + block.width;
    }
    expect(end, page).toBeLessThanOrEqual(rowEnd + 1e-6);
  };

  for (const f of [1.15, 1.3]) for (const size of SIZES) {
    it(`f ${f} at ${size[0]} x ${size[1]}: every fact fits its own width, no two overlap, none passes the row's end`, () => {
      for (const page of PAGES) factsHold(page, size, f, showcase);
    });
  }

  // Fault row 534 (MEASURED by the data's keeper, Dec 13, 2026, on main): for a while after a moonset or a moonrise the
  // next one is a day ahead and its value says its day ("Sun 10:04 PM"); at 1.3 it ran 9 to 15 px past its fact into
  // the next one's value on iPhone, iPad and Desktop, and "December 23" under FULL MOON ran past the row's end on iPhone.
  describe('Moon with a day before the time, and the longest month', () => {
    const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const TIMES = ['12:48 AM', '10:04 PM', '12:12 AM', '10:37 AM', '9:05 PM'];
    const withMoon = (set: string, rise: string, full: string): Values => {
      const made = Object.create(showcase) as Values;
      const said = (text: string): Value => ({ text, raw: 0, spoken: text }) as unknown as Value;
      made.get = (name: ValueName): Value | undefined => (name === 'moon.set' ? said(set) : name === 'moon.rise' ? said(rise) : name === 'moon.next_full' ? said(full) : showcase.get(name));
      return made;
    };
    it('at the factor 1: every one of the 35 forms fits its own fact on every size; the day on both too, on a frame 393 px wide or more that stands upright or is not a phone', () => {
      const fits = (size: readonly [number, number], values: Values): void => {
        atTextSize(1);
        const props = propsOf('moon', size, values);
        const type = props.frame.layout === 'desktop' || props.frame.layout === 'ipad' ? props.frame.layout : 'iphone';
        for (const fact of factsOf('moon', props)) {
          const { label, texts } = wordsOf(markupOf(fact));
          expect(roleWide(texts, 'value', type), `${size.join('x')} ${label} ${texts}`).toBeLessThanOrEqual((fact.block as { width: number }).width);
        }
      };
      for (const size of SIZES) {
        for (const day of DAYS) for (const time of TIMES) fits(size, withMoon(`${day} ${time}`, '10:37 AM', 'December 23'));
        // The day on both and the longest month: by the type's safe widths (src/ui/frame/typeBox.ts, a little over the
        // type as drawn) a phone under 393 px wide does not hold the three; there the layout's seats stand.
        const both = withMoon('Wed 12:48 AM', 'Wed 10:37 AM', 'September 30');
        if (size[0] >= 393 && size[1] > size[0] / 1.5) fits(size, both);
        factsHold('moon', size, 1, both);
        // There the row is shared by the widths. MEASURED in the browser, Dec 13, 2026 (iPhone, the factor 1): "Sat
        // 12:12 AM" is drawn 89.5 px wide, under 0.9 of its safe width, so a seat of 0.92 of it holds the words as drawn.
        atTextSize(1);
        const props = propsOf('moon', size, both);
        const type = props.frame.layout === 'desktop' || props.frame.layout === 'ipad' ? props.frame.layout : 'iphone';
        for (const fact of factsOf('moon', props)) {
          const { label, texts } = wordsOf(markupOf(fact));
          expect((fact.block as { width: number }).width, `${size.join('x')} ${label}`).toBeGreaterThanOrEqual(0.92 * roleWide(texts, 'value', type));
        }
      }
    });
    for (const f of [1.15, 1.3]) {
      it(`f ${f}: 35 day and time forms under MOONSET, on every size: the three facts stand apart and inside the row`, () => {
        for (const size of SIZES) for (const day of DAYS) for (const time of TIMES) factsHold('moon', size, f, withMoon(`${day} ${time}`, '10:37 AM', 'December 23'));
      });
      it(`f ${f}: the day on both, and "September 30" under FULL MOON`, () => {
        for (const size of SIZES) factsHold('moon', size, f, withMoon('Wed 12:48 AM', 'Wed 10:37 AM', 'September 30'));
      });
    }
    it('the made day ten minutes after its moonset ("Sat 12:12 AM", read from the data): the facts hold at 1, 1.15 and 1.3 on every size', async () => {
      const root = join(__dirname, '..');
      const json = async (file: string): Promise<unknown> => (existsSync(join(root, file)) ? JSON.parse(readFileSync(join(root, file), 'utf8')) : null);
      const bytes = async (file: string): Promise<Uint8Array | null> => (existsSync(join(root, file)) ? new Uint8Array(readFileSync(join(root, file))) : null);
      const at = parseAddress('/moon?mode=capture&time=23:50', config);
      const source = createSource(config, at, { shipped: json, shippedBytes: bytes });
      await source.load(at);
      const late = source.values(at, Date.parse(config.showcase.moment)) as unknown as Values;
      expect(late.get('moon.set' as ValueName)?.text).toBe('Sat 12:12 AM');
      for (const f of [1, 1.15, 1.3]) for (const size of SIZES) factsHold('moon', size, f, late);
    });
    it('the safe width of the made day\'s form is over the type as drawn: 89.5 px MEASURED, under 0.9 of it', () => {
      expect(89.5 / roleWide('Sat 12:12 AM', 'value', 'iphone')).toBeLessThan(0.9);
      expect(89.5 / roleWide('Sat 12:12 AM', 'value', 'iphone')).toBeGreaterThan(0.8);
    });
    it('at 1.3 on iPhone 393 x 852 the widest form is drawn whole at a factor over 1', () => {
      atTextSize(1.3);
      const facts = factsOf('moon', propsOf('moon', [393, 852], withMoon('Wed 12:48 AM', '10:37 AM', 'December 23')));
      expect(facts).toHaveLength(3);
      for (const fact of facts) expect(heldOf(markupOf(fact)) ?? 1.3).toBeGreaterThan(1);
    });
  });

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
