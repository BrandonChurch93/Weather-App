// Now's readings on a short iPhone: the short step sets the numeral 88 px high, so the condition's word begins higher,
// while the four readings kept their rows. FOUND on a live still of main e078f60d at 320 x 640, text size 1 (Dec 13,
// 2026): Thunderstorms lay on SUNSET. Where the condition's widest word reaches the readings' column the rows close
// up and the last row ends over the word; everywhere else the rows stand as they stood. No pixel is read.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { screenValues, setValues } from '../src/data/load';
import { copy } from '../src/ui/copy';
import { roleWide } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import type { FrameLayout, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import now from '../src/ui/screens/now';
import { READINGS_CLOSE, conditionMost, readingsGrow, readingsStep } from '../src/ui/screens/now/phone';
import { READING_WIDE } from '../src/ui/screens/now/readingWords';
import { readings } from '../src/ui/screens/now/desktop';
import { TEXT_SIZE_VARIABLE } from '../src/ui/type/settings';
import { diskSet, SHOWCASE } from './dataSet';

/** Windows of real phones: width, height, the inset at the top and at the foot. */
const TALL: [number, number, number, number][] = [[393, 852, 59, 34], [393, 852, 54, 22], [390, 844, 47, 34], [402, 874, 62, 34], [375, 812, 44, 34], [360, 780, 50, 34], [414, 896, 48, 34], [430, 932, 59, 34]];
const SHORT: [number, number, number, number][] = [[375, 667, 20, 0], [393, 659, 0, 0], [390, 664, 0, 0], [320, 640, 0, 0]];
const ROW = 23.5;

let day: Values;
beforeAll(async () => {
  day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
});
const frameOf = ([w, h, top, bottom]: [number, number, number, number]): FrameLayout => frameLayout(w, h, { top, right: 0, bottom, left: 0 });
const propsOf = (frame: FrameLayout): ScreenProps => ({
  frame,
  address: { mode: 'live', data: 'showcase', state: null, route: 'now', place: 'denver-co', kind: null } as unknown as ScreenProps['address'],
  nav: { go: () => {}, set: () => {}, back: () => {}, openSearch: () => {}, closeSearch: () => {} } as unknown as ScreenProps['nav'],
  values: day,
  state: { name: null, words: [], slot: null, note: null, bare: false },
  time: { motionBars: 0, worldMinutes: 0 },
  reducedMotion: false,
});
const give = (frame: FrameLayout): ScreenPart[] => now.parts(propsOf(frame));
const rowsOf = (parts: ScreenPart[]): ScreenPart[] => parts.filter((part) => part.name.startsWith('reading:'));
const raise = (f: number): void => {
  (globalThis as { document?: unknown }).document = { documentElement: { style: { getPropertyValue: (name: string) => (name === TEXT_SIZE_VARIABLE ? String(f) : '') } } };
};
afterEach(() => {
  delete (globalThis as { document?: unknown }).document;
});
/** The last row's ink foot and the top of the condition's capitals, px of the reference frame from the hero's top. */
const seats = (frame: FrameLayout, f: number) => {
  const parts = give(frame), rows = rowsOf(parts), s = frame.s, bands = frame.bands!;
  const grow = Math.min(f, readingsGrow(readings(propsOf(frame))));
  const fit = bands.heroNumeral / (112 * s);
  return {
    rows,
    tops: rows.map((part) => (part.at!.y - bands.heroTop) / s),
    foot: (rows[rows.length - 1]!.at!.y - bands.heroTop) / s + READINGS_CLOSE.inkFoot + READINGS_CLOSE.inkGrows * (grow - 1),
    capitals: 102 * fit + READINGS_CLOSE.capitals,
    all: parts.find((part) => part.name === 'own:readings')!,
    column: (frame.W - frame.margin) / s - READING_WIDE.iphone,
    word: frame.margin / s + conditionMost() * f,
  };
};

describe('Now on a short iPhone: the readings\' rows and the condition\'s word', () => {
  it('the rule\'s numbers, and the widest word the condition can read is Thunderstorms', () => {
    expect(READINGS_CLOSE).toEqual({ before: 8, over: 6, least: 19.5, inkFoot: 18, inkGrows: 16, capitals: 5 });
    const words = [...Object.values(copy.condition), ...Object.values(copy.conditionWord)];
    expect(conditionMost()).toBe(roleWide('Thunderstorms', 'condition', 'iphone'));
    for (const word of words) expect(roleWide(word, 'condition', 'iphone'), word).toBeLessThanOrEqual(conditionMost());
  });

  it('on a tall phone the rows stand as they stood, at every text size: four rows of 23.5 px from the hero\'s top', () => {
    for (const window of TALL) {
      const frame = frameOf(window);
      for (const f of [1, 1.15, 1.3]) {
        raise(f);
        const a = seats(frame, f);
        expect(a.rows.length, `${window} f ${f}`).toBe(4);
        a.tops.forEach((top, i) => expect(top, `${window} f ${f} row ${i}`).toBeCloseTo(i * ROW, 6));
        expect(a.all.at!.height, `${window} f ${f}`).toBeCloseTo(frame.px(4 * ROW), 6);
        // The last row's ink ends over the capitals as it is.
        expect(a.foot + READINGS_CLOSE.over, `${window} f ${f}`).toBeLessThanOrEqual(a.capitals);
      }
    }
  });

  it('on a short phone whose column the widest word does not reach, the rows stand as they stood (text size 1: all but 320 px wide)', () => {
    for (const window of SHORT.filter(([w]) => w > 320)) {
      const frame = frameOf(window);
      const a = seats(frame, 1);
      expect(a.word + READINGS_CLOSE.before, String(window)).toBeLessThanOrEqual(a.column);
      a.tops.forEach((top, i) => expect(top, `${window} row ${i}`).toBeCloseTo(i * ROW, 6));
      expect(a.all.at!.height, String(window)).toBeCloseTo(frame.px(4 * ROW), 6);
    }
  });

  it('where the widest word reaches the column the rows close up: the last row\'s ink ends 6 px over the condition\'s capitals, the first row stays', () => {
    const cases: [[number, number, number, number], number][] = [[[320, 640, 0, 0], 1], [[320, 640, 0, 0], 1.15], [[320, 640, 0, 0], 1.3], [[375, 667, 20, 0], 1.3]];
    for (const [window, f] of cases) {
      raise(f);
      const frame = frameOf(window);
      const a = seats(frame, f);
      expect(a.word + READINGS_CLOSE.before, `${window} f ${f}`).toBeGreaterThan(a.column);
      expect(a.tops[0], `${window} f ${f}`).toBeCloseTo(0, 6);
      const step = a.tops[1]! - a.tops[0]!;
      expect(step, `${window} f ${f}`).toBeLessThan(ROW);
      expect(step, `${window} f ${f}`).toBeGreaterThanOrEqual(READINGS_CLOSE.least);
      a.tops.forEach((top, i) => expect(top, `${window} f ${f} row ${i}`).toBeCloseTo(i * step, 6));
      expect(a.foot + READINGS_CLOSE.over, `${window} f ${f}`).toBeCloseTo(a.capitals, 6);
      // The one control for the four still covers the four rows.
      expect(a.all.at!.height, `${window} f ${f}`).toBeCloseTo(frame.px(3 * step + ROW), 6);
      // Each row keeps its own box's height, its name and what it says.
      a.rows.forEach((part) => expect(part.at!.height, part.name).toBeCloseTo(frame.px(ROW), 6));
    }
  });

  it('the rows on a short phone do not follow the word of the hour: the same step for every condition', () => {
    const frame = frameOf([320, 640, 0, 0]);
    const first = rowsOf(give(frame)).map((part) => part.at!.y);
    const other = { ...day, get: (name: string) => (name === 'now.condition' ? { text: 'Fog', spoken: 'Fog', raw: 'fog' } : (day as unknown as { get(n: string): unknown }).get(name)), count: day.count, ids: day.ids } as unknown as Values;
    const second = rowsOf(now.parts({ ...propsOf(frame), values: other })).map((part) => part.at!.y);
    expect(second).toEqual(first);
  });

  it('the step itself: 23.5 px where nothing is in the way, never under 19.5 px', () => {
    const tall = frameOf([393, 852, 59, 34]), narrow = frameOf([320, 640, 0, 0]);
    expect(readingsStep(tall, 1, 1)).toBe(ROW);
    expect(readingsStep(tall, 1.3, 1.3)).toBe(ROW);
    expect(readingsStep(narrow, 1, 1)).toBeLessThan(ROW);
    expect(readingsStep(narrow, 1.3, 1.3)).toBeGreaterThanOrEqual(READINGS_CLOSE.least);
    expect(readingsStep(narrow, 1, 1, 1)).toBe(ROW);
  });
});
