// The hour chart's labels at a larger text size (R44). FOUND Dec 15, 2026 on Wind and Humidity on iPad 1194 x 834
// and Desktop 1408 x 792 at the text size 1.3: every column of the chart carries its hour and a column is 52 px
// wide, so "10 PM", "11 PM" and "12 AM" stood end to end with nothing between them. Held here: the labels take the
// largest text size at which the widest keeps `CHART_LABEL_CLEAR` to the next labelled column; at the text size 1,
// and on the phone, where every other column carries its hour, nothing is written.
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { labelWide } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Value, ValueName, Values } from '../src/ui/screens/contract';
import { CHART_LABEL_CLEAR, chartLabelGrow, type ChartColumn } from '../src/ui/screens/reading/parts';
import { READING_PLACES } from '../src/ui/screens/reading/places';
import { SCREENS } from '../src/ui/screens/registry';
import { config } from './camera-shared';
import { diskSet, SHOWCASE } from './dataSet';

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
const chartOf = (route: string, size: readonly [number, number], values: Values): string => {
  const chart = (SCREENS as unknown as Record<string, ScreenDefinition>)[route]!.parts(propsOf(route, size, values)).find((part: ScreenPart) => part.name === 'own:chart');
  expect(chart, 'the chart').toBeDefined();
  return renderToStaticMarkup(chart!.content as ReactElement);
};
/** Each hour label of a chart's markup: its words and the text size it is held at, where one is written. */
const labelsOf = (html: string): { text: string; held: number | undefined }[] =>
  [...html.matchAll(/<span[^>]*data-chart-label=""[^>]*>([^<]*)</g)].map((cell) => {
    const held = /--f:([0-9.]+)/.exec(cell[0]);
    return { text: cell[1]!, held: held ? Number(held[1]) : undefined };
  });
const atTextSize = (f: number | null): void => {
  if (f === null) delete (globalThis as { document?: unknown }).document;
  else (globalThis as { document?: unknown }).document = { documentElement: { style: { getPropertyValue: () => String(f) } } };
};
afterEach(() => atTextSize(null));

const said = (text: string): Value => ({ text, spoken: text }) as unknown as Value;
const HOURS = ['Now', '9 PM', '10 PM', '11 PM', '12 AM', '1 AM', '2 AM', '3 AM'];
const columns: ChartColumn[] = HOURS.map((hour) => ({ value: said('9'), label: said(hour) }));

describe('the rule: the text size the hour labels take', () => {
  const wide = READING_PLACES.desktop.chart!;
  const phone = READING_PLACES.iphone.chart!;
  const widest = Math.max(...HOURS.map((hour) => labelWide(hour, 'desktop')));

  it('at the text size 1 it is 1', () => {
    expect(chartLabelGrow(columns, wide, 'desktop', 1)).toBe(1);
    expect(chartLabelGrow(columns, phone, 'iphone', 1)).toBe(1);
  });

  it('every column labelled, 52 px a column: at 1.3 the widest label would pass its column, and is held with the clear beside it', () => {
    expect(wide.labelled.length).toBe(8);
    expect(widest * 1.3).toBeGreaterThan(wide.step - CHART_LABEL_CLEAR);
    const grow = chartLabelGrow(columns, wide, 'desktop', 1.3);
    expect(grow).toBeGreaterThan(1);
    expect(grow).toBeLessThan(1.3);
    expect(widest * grow).toBeLessThanOrEqual(wide.step - CHART_LABEL_CLEAR + 1e-9);
    // All the room is taken: a hundredth more and the clear is broken.
    expect(widest * (grow + 0.01)).toBeGreaterThan(wide.step - CHART_LABEL_CLEAR);
  });

  it('every other column labelled (the phone): two columns of room, and 1.3 stands', () => {
    expect(phone.labelled).toEqual([0, 2, 4, 6]);
    expect(chartLabelGrow(columns, phone, 'iphone', 1.3)).toBe(1.3);
    expect(chartLabelGrow(columns, phone, 'iphone', 1.15)).toBe(1.15);
  });

  it('the room is the least between two labelled columns that carry a label; one label alone is not held', () => {
    const gapped = columns.map((column, i) => (i === 1 || i === 3 ? { ...column, label: undefined } : column));
    // Columns 0, 2, 4 are two apart, 4 to 7 one apart: the least is one column.
    expect(chartLabelGrow(gapped, wide, 'desktop', 1.3)).toBe(chartLabelGrow(columns, wide, 'desktop', 1.3));
    expect(chartLabelGrow(columns.slice(0, 1), wide, 'desktop', 1.3)).toBe(1.3);
    expect(chartLabelGrow([], wide, 'desktop', 1.3)).toBe(1.3);
  });

  it('never under 1: a column too narrow for its label at the text size 1 keeps 1', () => {
    expect(chartLabelGrow(columns, { step: 30, labelled: wide.labelled }, 'desktop', 1.3)).toBe(1);
  });
});

describe('the charts as drawn', () => {
  let showcase: Values;
  beforeAll(async () => {
    // The set on disk holds the pressure of the hour now alone; the page's eight are made here, as tests/reading-text-size does.
    const disk = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
    showcase = Object.create(disk) as Values;
    showcase.get = (name: ValueName): Value | undefined => {
      const hour = /^hour\[(\d+)\]\.pres$/.exec(name);
      if (hour) return { text: `30.0${Number(hour[1]) % 10}`, raw: 30 + Number(hour[1]) / 100, spoken: 'thirty' } as unknown as Value;
      return disk.get(name);
    };
  });

  for (const page of ['wind', 'humidity', 'pressure'] as const) {
    it(`${page} at the text size 1: no label carries a size of its own, on any layout`, () => {
      for (const size of [[1408, 792], [1194, 834], [393, 852], [320, 640]] as const) {
        const labels = labelsOf(chartOf(page, size, showcase));
        expect(labels.length, `${size[0]} x ${size[1]}`).toBeGreaterThanOrEqual(4);
        expect(labels.every((label) => label.held === undefined), `${size[0]} x ${size[1]}`).toBe(true);
      }
    });

    for (const size of [[1408, 792], [1194, 834], [1440, 900], [1024, 768]] as const) {
      it(`${page} at ${size[0]} x ${size[1]} at 1.3: eight labels, all held alike, the widest with the clear beside it`, () => {
        atTextSize(1.3);
        const frame = frameLayout(size[0], size[1]);
        const type = frame.layout === 'desktop' ? 'desktop' : 'ipad';
        expect(frame.layout).toBe(type);
        const labels = labelsOf(chartOf(page, size, showcase));
        expect(labels.length).toBe(8);
        const held = labels[0]!.held;
        expect(held).toBeDefined();
        expect(held!).toBeGreaterThan(1);
        expect(held!).toBeLessThan(1.3);
        expect(labels.every((label) => label.held === held)).toBe(true);
        const step = READING_PLACES[type].chart!.step;
        for (const label of labels) expect(labelWide(label.text, type) * held!, label.text).toBeLessThanOrEqual(step - CHART_LABEL_CLEAR + 1e-6);
      });
    }

    it(`${page} on the phone at 1.3: every other column carries its hour and none is held`, () => {
      atTextSize(1.3);
      for (const size of [[393, 852], [360, 740], [320, 640]] as const) {
        const labels = labelsOf(chartOf(page, size, showcase));
        expect(labels.length, `${size[0]} x ${size[1]}`).toBe(4);
        expect(labels.every((label) => label.held === undefined), `${size[0]} x ${size[1]}`).toBe(true);
      }
    });
  }
});
