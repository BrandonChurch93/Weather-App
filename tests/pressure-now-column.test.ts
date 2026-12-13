// Pressure at a place the pressure field does not reach (kit/spec/DATA.md 3.5 and 12.6; fault row 526).
// Version 1 does not read the Alaska grid, so Utqiagvik and Anchorage have a pressure now and no later hour;
// the lower 48 has the same day when the forecast fields are missing or old. The kit says the hour pressure
// then shows its NOW column alone. FOUND Dec 12, 2026: the page drew a chart from two columns up, so such a
// place had no chart at all. Here: one column where the later hours are absent, the eight of Denver unchanged.
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { screenValues, setValues } from '../src/data/load';
import { limitUnder } from '../src/ui/frame/ink';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import humidity from '../src/ui/screens/humidity';
import pressure from '../src/ui/screens/pressure';
import { chartColumns } from '../src/ui/screens/reading/parts';
import wind from '../src/ui/screens/wind';
import { diskSet, SHOWCASE } from './dataSet';

const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852], short: [852, 393] } as const;
type Layout = keyof typeof FRAMES;
const LAYOUTS = Object.keys(FRAMES) as Layout[];
// The showcase day's hour pressure at Denver as the change from step 0 in hPa (DATA 10.5).
const DENVER_STEPS = [0, 0, 0.34, 0.68, 1.02, 1.35, 1.69, 2.03].map((change) => 1013.25 + change);
const DENVER = ['29.92', '29.92', '29.93', '29.94', '29.95', '29.96', '29.97', '29.98'];

let far: Values;
let denver: Values;

function partsOf(screen: ScreenDefinition, layout: Layout, values: Values): ScreenPart[] {
  const [W, H] = FRAMES[layout];
  const frame = frameLayout(W, H);
  expect(frame.layout).toBe(layout);
  const never = () => undefined;
  return screen.parts({
    frame,
    address: { route: screen.route, place: 'denver-co' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps);
}

const chartPart = (parts: ScreenPart[]): ScreenPart | undefined => parts.find((part) => part.name === 'own:chart');
const markupOf = (part: ScreenPart): string => renderToStaticMarkup(part.content as ReactElement);
const pick = (html: string, mark: string): string[] => [...html.matchAll(new RegExp(`${mark}="">([^<]*)<`, 'g'))].map((m) => m[1]!);
const wide = (part: ScreenPart): number => (part.block as { width: number }).width;
/** The words of the parts that are not the chart, in order. */
const wordsBeside = (parts: ScreenPart[]): string[] =>
  parts.filter((part) => part.name !== 'own:chart' && part.content !== undefined).map((part) => `${part.name}: ${renderToStaticMarkup(part.content as ReactElement).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}`);

beforeAll(async () => {
  const set = await diskSet(SHOWCASE);
  // No step of the pressure field at the place: what a place outside the grid has.
  far = screenValues(setValues(set, 'showcase'), 'denver-co');
  denver = screenValues(setValues(set, 'showcase', { pressureSteps: { 'denver-co': DENVER_STEPS } }), 'denver-co');
});

describe('Pressure where the field has no later hour: the NOW column alone', () => {
  it('the place has a pressure now and no pressure at a later hour', () => {
    expect(far.get('hour[0].pres')?.text).toBe('29.92');
    for (let k = 1; k <= 8; k += 1) expect(far.get(`hour[${k}].pres` as never), `hour[${k}]`).toBeUndefined();
    expect(chartColumns(far, 'pres')).toHaveLength(1);
  });

  it.each(LAYOUTS)('%s: one column, its value over the lit dot, NOW under it, and no curve', (layout) => {
    const chart = chartPart(partsOf(pressure, layout, far));
    expect(chart, 'the chart is on the page').toBeDefined();
    const html = markupOf(chart!);
    expect(pick(html, 'data-chart-value')).toEqual(['29.92']);
    expect(pick(html, 'data-chart-label')).toEqual(['NOW']);
    expect(html.match(/data-column="/g)).toHaveLength(1);
    expect(html.match(/data-dot=""/g)).toHaveLength(1);
    // A line says how the reading changes from hour to hour; one reading has no line.
    expect(html).not.toContain('<svg');
    expect(html).not.toContain('<path');
    // It is read aloud as the reading now.
    expect(html).toMatch(/<li[^>]*aria-label="NOW, [^"]+"/);
  });

  it.each(LAYOUTS)('%s: the column stands where the first of eight stands, and the block is one column wide', (layout) => {
    const one = chartPart(partsOf(pressure, layout, far))!;
    const eight = chartPart(partsOf(pressure, layout, denver))!;
    expect(one.at).toEqual(eight.at);
    expect(wide(eight) / wide(one)).toBeCloseTo(8, 6);
    expect((one.block as { height: number }).height).toBe((eight.block as { height: number }).height);
    // The one column is the lit one: its box carries the lit ink's row; the eight carry the dim labels' stricter row.
    expect((one.block as { limit: number }).limit).toBe(limitUnder('label.lit'));
    expect((eight.block as { limit: number }).limit).toBeLessThan(limitUnder('label.lit'));
    const first = (html: string) => html.match(/<li[^>]*data-column="0"[^>]*>/)![0];
    expect(first(markupOf(one))).toBe(first(markupOf(eight)));
  });

  it.each(LAYOUTS)('%s: the reading, its line and the fact of the past 3 hours are the words they were', (layout) => {
    const words = wordsBeside(partsOf(pressure, layout, far));
    expect(words.join(' | ')).toContain('29.92');
    expect(words.join(' | ')).toContain('Steady');
    expect(words.join(' | ')).toContain('PAST 3 HOURS');
  });
});

describe('the charts of Denver are unchanged', () => {
  it.each(LAYOUTS)('Pressure on %s: eight columns and the curve', (layout) => {
    const html = markupOf(chartPart(partsOf(pressure, layout, denver))!);
    expect(pick(html, 'data-chart-value')).toEqual(DENVER);
    expect(html.match(/data-column="/g)).toHaveLength(8);
    expect(html.match(/<svg/g)).toHaveLength(1);
    expect(html.match(/<path/g)).toHaveLength(1);
    expect(pick(html, 'data-chart-label')[0]).toBe('NOW');
  });

  it.each(LAYOUTS)('Wind and Humidity on %s: eight columns and the curve', (layout) => {
    for (const screen of [wind, humidity]) {
      const html = markupOf(chartPart(partsOf(screen, layout, denver))!);
      expect(pick(html, 'data-chart-value'), screen.route).toHaveLength(8);
      expect(html.match(/<svg/g), screen.route).toHaveLength(1);
    }
  });
});
