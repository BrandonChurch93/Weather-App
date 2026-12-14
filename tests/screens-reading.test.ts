// The five reading pages (kit/spec/SCREENS.md, section 4, screens 4 to 8):
// on the showcase day each gives the parts SCREENS names with the texts of
// section 7; with an empty slot no part that needs a value is given.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Value, Values } from '../src/ui/screens/contract';
import humidity from '../src/ui/screens/humidity';
import moon, { riseAndSet } from '../src/ui/screens/moon';
import pressure from '../src/ui/screens/pressure';
import { chartColumns, dotHeights, factPieces } from '../src/ui/screens/reading/parts';
import { splitUnit } from '../src/ui/screens/shared/words';
import { markPoint, type MarkLayout, type MarkPlace } from '../src/ui/screens/reading/marks';
import { CHART_VALUE, HANG_SHARE, PRESSURE_MARKS, READING_PLACES, SUN_MARKS, WIND_MARKS, hangShare } from '../src/ui/screens/reading/places';
import sun from '../src/ui/screens/sun';
import wind, { litSides } from '../src/ui/screens/wind';
import { loadConfig } from '../src/core/config';
import { diskSet, SHOWCASE } from './dataSet';
import { ROOT } from './helpers';

const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852], short: [740, 360], glance: [300, 300] } as const;
type Layout = keyof typeof FRAMES;
const REFERENCE: readonly Layout[] = ['desktop', 'ipad', 'iphone'];

const EMPTY: Values = { get: () => undefined, count: () => 0, ids: () => [], mode: 'showcase' } as unknown as Values;
let day: Values;
let late: Values;
let stepped: Values;
// The showcase day's hour pressure at Denver as the change from step 0 in hPa (DATA 10.5), for the day the forecast fields are not on disk.
const DENVER_STEPS = [0, 0, 0.34, 0.68, 1.02, 1.35, 1.69, 2.03].map((change) => 1013.25 + change);

function props(layout: Layout, values: Values, route: string): ScreenProps {
  const [W, H] = FRAMES[layout];
  const frame = frameLayout(W, H);
  expect(frame.layout).toBe(layout);
  const never = () => undefined;
  return {
    frame,
    address: { route, place: 'denver-co' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}

const partsOf = (screen: ScreenDefinition, layout: Layout, values: Values): ScreenPart[] => screen.parts(props(layout, values, screen.route));
const names = (parts: ScreenPart[]): string[] => parts.map((part) => part.name);
/** The characters a part shows, tags and the gaps between them taken out. */
const textOf = (part: ScreenPart | undefined): string =>
  part === undefined ? '' : renderToStaticMarkup(part.content as ReactElement).replace(/<[^>]+>/g, '\u0001').replace(/\u0001+/g, '|').replace(/^\||\|$/g, '').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
const part = (parts: ScreenPart[], name: string): ScreenPart | undefined => parts.find((p) => p.name === name);
/** The chart's values and labels, in column order. */
function chartOf(parts: ScreenPart[]): { values: string[]; labels: string[] } {
  const chart = part(parts, 'own:chart');
  const html = chart === undefined ? '' : renderToStaticMarkup(chart.content as ReactElement);
  const pick = (mark: string) => [...html.matchAll(new RegExp(`${mark}="">([^<]*)<`, 'g'))].map((m) => m[1]!);
  return { values: pick('data-chart-value'), labels: pick('data-chart-label') };
}

/** The same values with one name answered differently (undefined: absent). */
function swap(values: Values, name: string, value: Value | undefined): Values {
  return { get: (asked) => (asked === name ? value : values.get(asked)), count: (of) => values.count(of), ids: (of) => values.ids(of), mode: values.mode } as Values;
}

beforeAll(async () => {
  const set = await diskSet(SHOWCASE);
  day = screenValues(setValues(set, 'showcase'), 'denver-co');
  stepped = screenValues(setValues(set, 'showcase', { pressureSteps: { 'denver-co': DENVER_STEPS } }), 'denver-co');
  // After sunset (SCREENS, screen 7): the showcase set keeps its own instant, so the one value that turns the page is given here.
  late = swap(day, 'sun.next', { text: 'sunrise', spoken: 'sunrise', raw: 'sunrise' });
});

describe('the five reading pages on the showcase day', () => {
  const SCREENS = [wind, humidity, pressure, sun, moon];

  it('Desktop 04, 05, 06: a value over a column of the hour chart is 13 px at weight 600 and 86% white, the first column full white', () => {
    // MEASURED on the three pictures: at the second line's own 500 and 74% the numbers carried a fifth less ink.
    expect(CHART_VALUE).toEqual({ weight: 600, white: 0.86 });
    for (const screen of [wind, humidity, pressure]) {
      for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
        // The Pressure chart stands on the hour pressures of DATA 10.5, the day with its fields.
        const chart = renderToStaticMarkup(part(partsOf(screen, layout, screen === pressure ? stepped : day), 'own:chart')!.content as ReactElement);
        const styles = [...chart.matchAll(/class="[^"]*secondLine[^"]*" style="([^"]*)"[^>]*data-chart-value=""/g)].map((m) => m[1]!);
        expect(styles, `${screen.route} ${layout}`).toHaveLength(8);
        styles.forEach((style, i) => {
          expect(style).toContain('font-weight:600');
          expect(style).toContain(i === 0 ? '--type-white:1' : '--type-white:0.86');
        });
      }
    }
  });

  it('none is a stand-in and each answers its own route', () => {
    expect(SCREENS.map((s) => [s.route, s.standIn])).toEqual([['wind', false], ['humidity', false], ['pressure', false], ['sun', false], ['moon', false]]);
  });

  it.each(REFERENCE)('Wind on %s: the label, "9 mph", the line, the sentence, three facts and the chart', (layout) => {
    const parts = partsOf(wind, layout, day);
    // Restated: the picture's name read aloud is a part of the page too (tests/pictures-named.test.ts).
    expect(names(parts)).toEqual(['title', 'own:reading', 'own:line', 'own:sentence', 'fact:0', 'fact:1', 'fact:2', 'own:chart', 'own:mark-north', 'own:mark-east', 'own:mark-south', 'own:mark-west', 'own:picture']);
    expect(textOf(part(parts, 'title'))).toBe('WIND');
    expect(textOf(part(parts, 'own:reading'))).toBe('9|mph');
    expect(textOf(part(parts, 'own:line'))).toBe('From the west');
    expect(textOf(part(parts, 'own:sentence'))).toBe('Easing to 4 mph overnight.');
    expect(textOf(part(parts, 'fact:0'))).toBe('GUSTS|17|mph');
    expect(textOf(part(parts, 'fact:1'))).toBe('DIRECTION|W 270°');
    expect(textOf(part(parts, 'fact:2'))).toBe('SCALE|Gentle breeze');
    const chart = chartOf(parts);
    expect(chart.values).toEqual(['9', '8', '7', '6', '5', '5', '4', '4']);
    expect(chart.labels).toEqual(layout === 'iphone' ? ['NOW', '10 PM', '12 AM', '2 AM'] : ['NOW', '9 PM', '10 PM', '11 PM', '12 AM', '1 AM', '2 AM', '3 AM']);
  });

  it.each(REFERENCE)('Humidity on %s: "71%", the dew point, three facts and the chart', (layout) => {
    const parts = partsOf(humidity, layout, day);
    // Restated: the picture's name read aloud is a part of the page too (tests/pictures-named.test.ts).
    expect(names(parts)).toEqual(['title', 'own:reading', 'own:line', 'own:sentence', 'fact:0', 'fact:1', 'fact:2', 'own:chart', 'own:picture']);
    expect(textOf(part(parts, 'title'))).toBe('HUMIDITY');
    expect(textOf(part(parts, 'own:reading'))).toBe('71|%');
    expect(textOf(part(parts, 'own:line'))).toBe('Dew point 54°');
    expect(textOf(part(parts, 'own:sentence'))).toBe('A little drier once the rain ends.');
    expect(textOf(part(parts, 'fact:0'))).toBe('COMFORT|Comfortable');
    expect(textOf(part(parts, 'fact:1'))).toBe('VISIBILITY|9|mi');
    expect(textOf(part(parts, 'fact:2'))).toBe('LOWEST TONIGHT|64|%');
    expect(chartOf(parts).values).toEqual(['71', '70', '66', '64', '65', '67', '69', '71']);
  });

  it.each(REFERENCE)('Pressure on %s: "29.92 in", "Steady", and each part whose value has arrived', (layout) => {
    const parts = partsOf(pressure, layout, day);
    expect(textOf(part(parts, 'title'))).toBe('PRESSURE');
    expect(textOf(part(parts, 'own:reading'))).toBe('29.92|in');
    expect(textOf(part(parts, 'own:line'))).toBe('Steady');
    expect(textOf(part(parts, 'fact:1'))).toBe('PAST 3 HOURS|+0.01|in');
    // These turn on when their values reach the map; until then the part is left out, never drawn empty.
    expect(part(parts, 'own:sentence') !== undefined).toBe(day.get('pres.outlook') !== undefined);
    expect(part(parts, 'fact:0') !== undefined).toBe(day.get('pres.next6') !== undefined);
    // The chart is there with the reading now; with no later hour it holds the NOW column alone (DATA 3.5; row 526; tests/pressure-now-column.test.ts).
    expect(part(parts, 'own:chart') !== undefined).toBe(day.get('hour[0].pres') !== undefined);
    if (day.get('hour[0].pres') !== undefined && day.get('hour[2].pres') === undefined) expect(chartOf(parts).values).toEqual(['29.92']);
    if (day.get('pres.outlook') !== undefined) expect(textOf(part(parts, 'own:sentence'))).toBe('Rising slowly overnight.');
    if (day.get('pres.next6') !== undefined) expect(textOf(part(parts, 'fact:0'))).toBe('NEXT 6 HOURS|+0.05|in');
    if (day.get('hour[8].pres') !== undefined) expect(chartOf(parts).values).toEqual(['29.92', '29.92', '29.93', '29.94', '29.95', '29.96', '29.97', '29.98']);
  });

  it.each(REFERENCE)('Pressure on %s with the hour pressures of the showcase day: the sentence, the next 6 hours and the eight columns', (layout) => {
    const parts = partsOf(pressure, layout, stepped);
    expect(textOf(part(parts, 'own:reading'))).toBe('29.92|in');
    expect(textOf(part(parts, 'own:line'))).toBe('Steady');
    expect(textOf(part(parts, 'own:sentence'))).toBe('Rising slowly overnight.');
    expect(textOf(part(parts, 'fact:0'))).toBe('NEXT 6 HOURS|+0.05|in');
    expect(textOf(part(parts, 'fact:1'))).toBe('PAST 3 HOURS|+0.01|in');
    const chart = chartOf(parts);
    expect(chart.values).toEqual(['29.92', '29.92', '29.93', '29.94', '29.95', '29.96', '29.97', '29.98']);
    expect(chart.labels[0]).toBe('NOW');
  });

  it.each(REFERENCE)('Sun on %s: the next event is the sunset, no chart', (layout) => {
    const parts = partsOf(sun, layout, day);
    // Restated: the picture's name read aloud is a part of the page too (tests/pictures-named.test.ts).
    expect(names(parts)).toEqual(['title', 'own:reading', 'own:line', 'own:sentence', 'fact:0', 'fact:1', 'fact:2', 'own:mark-rise', 'own:mark-set', 'own:picture']);
    expect(textOf(part(parts, 'title'))).toBe('SUNSET');
    expect(textOf(part(parts, 'own:reading'))).toBe('8:30|PM');
    expect(textOf(part(parts, 'own:line'))).toBe('In 48 minutes');
    expect(textOf(part(parts, 'own:sentence'))).toBe('Golden light until the sun goes down.');
    expect(textOf(part(parts, 'fact:0'))).toBe('SUNRISE|5:32|AM');
    expect(textOf(part(parts, 'fact:1'))).toBe('DAYLIGHT|14|h| 58|min');
    expect(textOf(part(parts, 'fact:2'))).toBe('LAST LIGHT|9:03|PM');
  });

  it('Sun after sunset: SUNRISE, with SUNSET and FIRST LIGHT as facts (R21)', () => {
    const parts = partsOf(sun, 'desktop', late);
    expect(textOf(part(parts, 'title'))).toBe('SUNRISE');
    expect(textOf(part(parts, 'fact:0'))).toBe('SUNSET|8:30|PM');
    expect(textOf(part(parts, 'fact:1'))).toBe('DAYLIGHT|14|h| 58|min');
    expect(textOf(part(parts, 'fact:2'))).toBe('FIRST LIGHT|4:59|AM');
  });

  it.each(REFERENCE)('Moon on %s: "21%", the phase, three facts, no chart', (layout) => {
    const parts = partsOf(moon, layout, day);
    // Restated: the picture's name read aloud is a part of the page too (tests/pictures-named.test.ts).
    expect(names(parts)).toEqual(['title', 'own:reading', 'own:line', 'own:sentence', 'fact:0', 'fact:1', 'fact:2', 'own:picture']);
    expect(textOf(part(parts, 'title'))).toBe('MOON');
    expect(textOf(part(parts, 'own:reading'))).toBe('21|%');
    expect(textOf(part(parts, 'own:line'))).toBe('Waxing crescent');
    expect(textOf(part(parts, 'own:sentence'))).toBe('Sets before midnight. Stars after.');
    expect(textOf(part(parts, 'fact:0'))).toBe('MOONSET|11:46|PM');
    // Restated Dec 13, 2026 (the lead's D1294 item 9 and D1302): the made day's next rise is Friday's, and a time that
    // is not on the page's own day wears its day. It read 'MOONRISE|10:45|AM' after a set of 11:46 PM.
    expect(textOf(part(parts, 'fact:1'))).toBe('MOONRISE|Fri 10:45|AM');
    expect(textOf(part(parts, 'fact:2'))).toBe('FULL MOON|June 29');
  });

  it('Moon: the set and the rise stand in the order they come, the set first when only one is known', () => {
    // SEEN on a live page of Utqiagvik, Dec 13, 2026, 8:21 AM its time: "MOONSET 7:29 PM" stood before "MOONRISE 3:19 PM".
    const at = (text: string, raw: number): Value => ({ text, spoken: text, raw });
    const labels = (set: Value | undefined, rise: Value | undefined): string[] => riseAndSet(set, rise).map((fact) => `${fact.label} ${fact.values[0]?.text ?? ''}`.trim());
    expect(labels(at('7:29 PM', 2000), at('3:19 PM', 1000))).toEqual(['MOONRISE 3:19 PM', 'MOONSET 7:29 PM']);
    expect(labels(at('11:46 PM', 1000), at('Fri 10:45 AM', 2000))).toEqual(['MOONSET 11:46 PM', 'MOONRISE Fri 10:45 AM']);
    expect(labels(undefined, at('3:19 PM', 1000))).toEqual(['MOONSET', 'MOONRISE 3:19 PM']);
    expect(labels(at('7:29 PM', 2000), undefined)).toEqual(['MOONSET 7:29 PM', 'MOONRISE']);
    // The made day keeps the pictures' order: its set comes first.
    const made = partsOf(moon, 'desktop', day);
    expect(Number(day.get('moon.set')?.raw)).toBeLessThan(Number(day.get('moon.rise')?.raw));
    expect(textOf(part(made, 'fact:0'))).toContain('MOONSET');
  });

  it('numbers that must agree (section 7: 9, 13, 14, 16, 18): the reading, column 1 and the same value on Now', () => {
    const now = (name: Parameters<Values['get']>[0]) => day.get(name)!.text;
    expect(textOf(part(partsOf(wind, 'desktop', day), 'own:reading')).replace('|', ' ')).toBe(now('wind.speed'));
    expect(chartOf(partsOf(wind, 'desktop', day)).values[0]).toBe(splitUnit(now('wind.speed')).number);
    expect(now('wind.outlook')).toContain(`${Math.min(...chartOf(partsOf(wind, 'desktop', day)).values.map(Number))} mph`);
    expect(textOf(part(partsOf(humidity, 'desktop', day), 'own:reading')).replace('|', '')).toBe(now('hum.value'));
    expect(chartOf(partsOf(humidity, 'desktop', day)).values[0]).toBe(splitUnit(now('hum.value')).number);
    expect(`${Math.min(...chartOf(partsOf(humidity, 'desktop', day)).values.map(Number))}%`).toBe(now('hum.low_tonight'));
    expect(textOf(part(partsOf(pressure, 'desktop', day), 'own:reading')).replace('|', ' ')).toBe(now('pres.value'));
    expect(day.get('hour[0].pres')!.text).toBe(splitUnit(now('pres.value')).number);
  });
});

describe('the layout the five share', () => {
  it('every layout gives exactly one title part and no two parts share a name', () => {
    for (const screen of [wind, humidity, pressure, sun, moon]) {
      for (const layout of Object.keys(FRAMES) as Layout[]) {
        for (const values of [day, EMPTY]) {
          const parts = partsOf(screen, layout, values);
          expect(parts.filter((p) => p.title === true)).toHaveLength(1);
          expect(new Set(names(parts)).size).toBe(parts.length);
        }
      }
    }
  });

  it('with an empty slot only the label is given: no dash, no zero, no empty box', () => {
    for (const screen of [wind, humidity, pressure, sun, moon]) {
      for (const layout of Object.keys(FRAMES) as Layout[]) {
        const parts = partsOf(screen, layout, EMPTY);
        // Restated Dec 12, 2026 (old: the marks of the Wind ring and the Pressure dial stay with every slot empty, as words on
        // the instrument; new: none). With no figure the stage draws no ring and no dial (src/scenes/settings.ts, `NO_WEATHER`),
        // so the marks go with the instrument (tests/marks-with-figure.test.ts); with the day's values they stand, Short too.
        expect(names(parts)).toEqual(['title']);
        expect(textOf(parts[0])).toMatch(/^[A-Z]+$/);
        expect(parts.map((p) => renderToStaticMarkup(p.content as ReactElement)).join('')).not.toContain('data-lit');
      }
    }
  });

  it('a fact whose value is absent is left out and the facts after it close up', () => {
    const without = swap(day, 'wind.gust', undefined);
    const parts = partsOf(wind, 'desktop', without);
    expect(part(parts, 'fact:0')).toBeUndefined();
    expect(part(parts, 'fact:1')!.at.x).toBe(READING_PLACES.desktop.left);
    expect(part(parts, 'fact:2')!.at.x).toBe(READING_PLACES.desktop.left + READING_PLACES.desktop.fact);
  });

  it('the places are those of section 4', () => {
    const at = (layout: Layout, name: string) => part(partsOf(wind, layout, day), name)!.at;
    expect([at('desktop', 'title').x, at('desktop', 'title').y]).toEqual([50, 124]);
    expect([at('ipad', 'title').x, at('ipad', 'title').y]).toEqual([44, 118]);
    expect([at('iphone', 'title').x, at('iphone', 'title').y]).toEqual([20, 120]);
    expect([at('desktop', 'own:chart').x, at('desktop', 'own:chart').y]).toEqual([42, 384]);
    expect([at('ipad', 'own:chart').x, at('ipad', 'own:chart').y]).toEqual([36, 364]);
    expect([at('iphone', 'own:chart').x, at('iphone', 'own:chart').y]).toEqual([15, 648]);
    expect(READING_PLACES.desktop.chart!.labels).toBe(452);
    expect(READING_PLACES.ipad.chart!.labels).toBe(420);
    expect(READING_PLACES.iphone.chart!.labels).toBe(706);
    expect(READING_PLACES.iphone.chart!.step).toBe(45.6);
    expect([READING_PLACES.desktop.fact, READING_PLACES.iphone.fact]).toEqual([130, 118]);
  });

  it('the chart reads hour[0], then hour[2] to hour[8], and a dot stands highest on the highest value', () => {
    const columns = chartColumns(day, 'wind');
    expect(columns.map((c) => c.label?.text)).toEqual(['NOW', '9 PM', '10 PM', '11 PM', '12 AM', '1 AM', '2 AM', '3 AM']);
    const heights = dotHeights(columns.map((c) => c.value.raw as number));
    expect(heights[0]).toBe(1);
    expect(Math.min(...heights)).toBe(0);
    expect(dotHeights([3, 3, 3])).toEqual([0.5, 0.5, 0.5]);
  });

  it('a value is split, never formatted: the two halves are the characters of the text', () => {
    expect(splitUnit('9 mph')).toEqual({ number: '9', unit: 'mph', percent: false });
    expect(splitUnit('71%')).toEqual({ number: '71', unit: '%', percent: true });
    expect(splitUnit('29.92 in')).toEqual({ number: '29.92', unit: 'in', percent: false });
    expect(splitUnit('8:30 PM')).toEqual({ number: '8:30', unit: 'PM', percent: false });
    expect(splitUnit('50,000 ft')).toEqual({ number: '50,000', unit: 'ft', percent: false });
    expect(splitUnit('64°')).toEqual({ number: '64°', unit: '', percent: false });
    expect(splitUnit('14 h 58 min')).toEqual({ number: '14 h 58 min', unit: '', percent: false });
    expect(splitUnit('Under 1 mi')).toEqual({ number: 'Under 1 mi', unit: '', percent: false });
    expect(splitUnit('Gentle breeze')).toEqual({ number: 'Gentle breeze', unit: '', percent: false });
    for (const text of ['17 mph', 'W 270°', 'Gentle breeze', '9 mi', 'Under 1 mi', '64%', '+0.05 in', '5:32 AM', '14 h 58 min', 'June 29', 'Tonight', 'Coming in 2 h']) {
      expect(factPieces(text).map((piece) => piece.text).join('').replace(/(\d)(mph|mi|in|AM|PM|h|min)(?![a-z])/g, '$1 $2')).toBe(text);
    }
    expect(factPieces('Under 1 mi')).toEqual([{ text: 'Under 1', unit: false }, { text: 'mi', unit: true }]);
    expect(factPieces('Gentle breeze')).toEqual([{ text: 'Gentle breeze', unit: false }]);
  });

  it.each(REFERENCE)('the instrument marks on %s: N, E, S, W with west lit, LOW and HIGH, the two times at the feet of the arch, each at its place from the staged box', (layout) => {
    const windParts = partsOf(wind, layout, day);
    expect(['north', 'east', 'south', 'west'].map((id) => textOf(part(windParts, `own:mark-${id}`)))).toEqual(['N', 'E', 'S', 'W']);
    const litOf = (parts: ScreenPart[]) => parts.filter((p) => renderToStaticMarkup(p.content as ReactElement).includes('data-lit')).map((p) => p.name);
    expect(day.get('wind.dir')!.text).toBe('W');
    expect(litOf(windParts)).toEqual(['own:mark-west']);
    const pressureParts = partsOf(pressure, layout, day);
    expect([textOf(part(pressureParts, 'own:mark-low')), textOf(part(pressureParts, 'own:mark-high'))]).toEqual(['LOW', 'HIGH']);
    expect(litOf(pressureParts)).toEqual([]);
    // Section 7, check 21: the feet read the sunrise and the sunset of the facts and the reading.
    const sunParts = partsOf(sun, layout, day);
    expect(textOf(part(sunParts, 'own:mark-rise'))).toBe(day.get('sun.rise')!.text);
    expect(textOf(part(sunParts, 'own:mark-set'))).toBe(day.get('sun.set')!.text);
    expect(textOf(part(sunParts, 'own:mark-set'))).toBe(textOf(part(sunParts, 'own:reading')).replace('|', ' '));
    expect(part(partsOf(sun, layout, swap(day, 'sun.rise', undefined)), 'own:mark-rise')).toBeUndefined();
    // Each mark hangs on a point given from the box the instrument is staged to in the config.
    const camera = loadConfig().camera as { screens: Record<string, Record<string, { box: { x0: number; x1: number; y0: number; y1: number } }>> };
    for (const [screen, parts, places] of [['wind', windParts, WIND_MARKS[layout as MarkLayout]], ['pressure', pressureParts, PRESSURE_MARKS[layout as MarkLayout]], ['sun', sunParts, SUN_MARKS[layout as MarkLayout]]] as const) {
      const box = camera.screens[screen]![layout]!.box;
      for (const [id, place] of Object.entries(places) as [string, MarkPlace][]) {
        const found = part(parts, `own:mark-${id}`)!;
        expect(markPoint(box, place)).toEqual({ x: found.at.x, y: found.at.y });
        expect(found.at.hang).toEqual([place.edge, 'middle']);
        expect(found.at.x).toBeGreaterThan(box.x0 - 60);
        expect(found.at.x).toBeLessThan(box.x1 + 60);
        expect(renderToStaticMarkup(found.content as ReactElement)).toContain('aria-hidden="true"');
      }
    }
  });

  it('Desktop, iPad and iPhone 04 Wind and 06 Pressure: the side marks stand on the ink of the pictures, measured at full size', () => {
    // The ink's near edge on each approved picture, as px from the middle of the instrument's box.
    expect([WIND_MARKS.desktop.west.dx, WIND_MARKS.ipad.west.dx, WIND_MARKS.iphone.west.dx]).toEqual([-271.5, -277.7, -136.2]);
    expect([WIND_MARKS.desktop.east.dx, WIND_MARKS.ipad.east.dx, WIND_MARKS.iphone.east.dx]).toEqual([280.1, 282.3, 131.7]);
    expect([PRESSURE_MARKS.desktop.low.dx, PRESSURE_MARKS.ipad.low.dx, PRESSURE_MARKS.iphone.low.dx]).toEqual([-271.5, -277.7, -129.7]);
    expect([PRESSURE_MARKS.desktop.high.dx, PRESSURE_MARKS.ipad.high.dx, PRESSURE_MARKS.iphone.high.dx]).toEqual([279.6, 281.8, 131.7]);
    // iPad 04: "N" and "E" stood 0.8 and 0.9 px high; iPhone 04: "N" stood 0.7 px left.
    expect([WIND_MARKS.ipad.north.dy, WIND_MARKS.ipad.east.dy, WIND_MARKS.iphone.north.dx]).toEqual([-307.2, -4.1, 2.2]);
    // A left mark hangs by its right edge and a right mark by its left, so a longer word grows away from the instrument.
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      expect([WIND_MARKS[layout].west.edge, PRESSURE_MARKS[layout].low.edge]).toEqual(['right', 'right']);
      expect([WIND_MARKS[layout].east.edge, PRESSURE_MARKS[layout].high.edge]).toEqual(['left', 'left']);
    }
  });

  it('the lit side of the Wind ring: one letter one side, two letters both, three letters the side it leans to; calm air lights none', () => {
    expect(litSides('W')).toEqual(['west']);
    expect(litSides('NW')).toEqual(['north', 'west']);
    expect(litSides('WNW')).toEqual(['west']);
    expect(litSides('SSE')).toEqual(['south']);
    expect(litSides(undefined)).toEqual([]);
    const calm = swap(day, 'wind.speed', { text: 'Calm', spoken: 'calm', raw: 0 });
    expect(partsOf(wind, 'desktop', calm).filter((p) => renderToStaticMarkup(p.content as ReactElement).includes('data-lit'))).toEqual([]);
  });

  // Restated: Short now carries the marks where they have room (tests/short-marks.test.ts), as the frame 740 x 360 has.
  it('Glance has no marks; the Short frame 740 x 360 has the ring\'s, the dial\'s and the arch\'s', () => {
    const marks = (screen: ScreenDefinition, layout: Layout) => names(partsOf(screen, layout, day)).filter((n) => n.startsWith('own:mark'));
    for (const screen of [wind, pressure, sun]) expect(marks(screen, 'glance')).toEqual([]);
    expect(marks(wind, 'short')).toEqual(['own:mark-north', 'own:mark-east', 'own:mark-south', 'own:mark-west']);
    expect(marks(pressure, 'short')).toEqual(['own:mark-low', 'own:mark-high']);
    expect(marks(sun, 'short')).toEqual(['own:mark-rise', 'own:mark-set']);
  });

  it('Short keeps the block in a 300 px column, the hour chart with it; Glance keeps the label and the reading', () => {
    expect(names(partsOf(wind, 'glance', day))).toEqual(['title', 'own:reading']);
    const short = partsOf(wind, 'short', day);
    // Restated: a Short frame 740 x 360 has room for the chart over the row of pages (tests/short-charts.test.ts).
    // Restated again: and for the ring's four marks (tests/short-marks.test.ts).
    // Restated a third time: and the compass's name read aloud (tests/pictures-named.test.ts).
    expect(names(short)).toEqual(['title', 'own:reading', 'own:line', 'own:sentence', 'fact:0', 'fact:1', 'fact:2', 'own:chart', 'own:mark-north', 'own:mark-east', 'own:mark-south', 'own:mark-west', 'own:picture']);
    expect(short.every((p) => p.at.space === 'frame')).toBe(true);
  });

  it('a reading page holds no control of its own: the bottom row and its 44 px targets are the frame\'s (section 9)', () => {
    for (const screen of [wind, humidity, pressure, sun, moon]) {
      for (const layout of Object.keys(FRAMES) as Layout[]) {
        for (const p of partsOf(screen, layout, day)) {
          expect(p.press).toBeUndefined();
          expect(renderToStaticMarkup(p.content as ReactElement)).not.toMatch(/<button|<a |onclick|tabindex/i);
        }
      }
    }
  });

  it('no clock and no random number in the screens or the shared layout', () => {
    const dir = join(ROOT, 'src/ui/screens');
    const files = [...['wind', 'humidity', 'pressure', 'sun', 'moon'].map((n) => join(dir, `${n}.tsx`)), ...readdirSync(join(dir, 'reading')).map((n) => join(dir, 'reading', n))];
    expect(files.length).toBeGreaterThanOrEqual(8);
    for (const file of files) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/Math\.random|Date\.now|performance\.now|new Date\(|toFixed\(\s*\)|toLocaleString|Intl\./);
    }
  });
});

describe('the sweep by eye on the reading pages: the large value where the pictures set it', () => {
  it('Desktop, iPad and iPhone 04 to 08: the large value hangs by its first figure, 2.4 px on Desktop and iPad and 1.8 px on iPhone, "71" by 1.5 and 1.1 px, "16" by 1.8 and 1.4 px', () => {
    // MEASURED on the fifteen approved pictures against ours before the mend: "71" stood 1.0 px left on Desktop 05 and
    // iPad 05 and 0.9 px on iPhone 05, its "%" 1.5 and 1.1 px left; "16" 0.7 and 0.6 px left on 08; "mph", "in" and "PM"
    // 0.4 px right on Desktop and iPad and 0.5 px left on iPhone.
    expect(READING_PLACES.desktop.hang).toBe(2.4);
    expect(READING_PLACES.ipad.hang).toBe(2.4);
    expect(READING_PLACES.iphone.hang).toBe(1.8);
    expect(HANG_SHARE).toEqual({ '7': 0.625, '1': 0.75 });
    expect(hangShare('71%')).toBe(0.625);
    expect(hangShare('16%')).toBe(0.75);
    for (const text of ['9 mph', '29.92 in', '8:30 PM', '']) expect(hangShare(text), text).toBe(1);
    const drawn = (screen: ScreenDefinition, layout: Layout): string => renderToStaticMarkup(part(partsOf(screen, layout, day), 'own:reading')!.content as ReactElement);
    expect(drawn(wind, 'desktop')).toMatch(/data-reading=""/);
    expect(drawn(wind, 'desktop')).toContain('margin-left:-2.4px');
    expect(drawn(wind, 'iphone')).toContain('margin-left:-1.8px');
    expect(drawn(humidity, 'ipad')).toContain('margin-left:-1.5px');
    expect(drawn(humidity, 'iphone')).toContain('margin-left:-1.125px');
  });
});
