// THE DOTS OF AN HOUR CHART STAND BY THE NUMBERS THE COLUMNS SHOW (src/ui/screens/reading/parts.tsx, `shownNumber`).
// FOUND on a still, Dec 13, 2026: Wind under the hurricane on iPhone read 81 in all eight columns, and the dot of NOW
// stood at the band's foot with the seven after it at its top. The dots went by the readings before they were rounded.
// Held here: columns that read the same stand at one height; a chart that reads one number is flat, in the band's
// middle; a chart whose numbers differ keeps the highest at the top and the lowest at the foot.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import type { Value, Values } from '../src/ui/screens/contract';
import { HourChart, chartColumns, dotHeights, shownNumber, type ChartColumn } from '../src/ui/screens/reading/parts';
import { READING_PLACES } from '../src/ui/screens/reading/places';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const json = async (file: string): Promise<unknown> => (existsSync(join(ROOT, file)) ? JSON.parse(readFileSync(join(ROOT, file), 'utf8')) : null);
const bytes = async (file: string): Promise<Uint8Array | null> => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);

async function valuesOf(route: string, query: string): Promise<Values> {
  const at = parseAddress(`/${route}?mode=capture${query}`, config);
  const source = createSource(config, at, { shipped: json, shippedBytes: bytes });
  await source.load(at);
  return source.values(at, Date.parse(config.showcase.moment)) as unknown as Values;
}

const value = (text: string, raw: number): Value => ({ text, spoken: text, raw }) as Value;
const column = (text: string, raw: number): ChartColumn => ({ value: value(text, raw), label: value('NOW', 0) });
/** The top of each column's dot, in the chart's own px, in column order. */
function dotTops(columns: readonly ChartColumn[], layout: 'desktop' | 'ipad' | 'iphone' = 'iphone'): number[] {
  const html = renderToStaticMarkup(createElement(HourChart, { columns, places: READING_PLACES[layout].chart!, px: (n: number) => n }));
  return [...html.matchAll(/style="left:50%;top:([\d.]+)px[^"]*"[^>]*data-dot=""/g)].map((m) => Number(m[1]));
}

describe('the number a dot stands by', () => {
  it('is the number the column shows', () => {
    expect(shownNumber(value('81', 80.78))).toBe(81);
    expect(shownNumber(value('29.92', 29.9234))).toBe(29.92);
    expect(shownNumber(value('1,013', 1013.25))).toBe(1013);
    expect(shownNumber(value('\u22124', -4.4))).toBe(-4);
    expect(shownNumber(value('0', 0.3))).toBe(0);
  });

  it('is the reading where the words hold no number', () => {
    expect(shownNumber(value('Calm', 0.4))).toBe(0.4);
    expect(shownNumber(value('', 7))).toBe(7);
    expect(shownNumber({ text: 'Calm', spoken: 'calm', raw: 'calm' } as unknown as Value)).toBe(0);
  });
});

describe('columns that read the same stand at one height', () => {
  it('eight columns that read 81 from readings a little apart: one height, the middle of the band', () => {
    const columns = [80.78, 81.3, 81.3, 81.2, 81.4, 81.1, 80.9, 81.3].map((raw) => column('81', raw));
    // What went wrong: by the readings the first stood at the foot and the highest at the top.
    expect(dotHeights(columns.map((c) => c.value.raw as number))[0]).toBe(0);
    const tops = dotTops(columns);
    expect(tops).toHaveLength(8);
    expect(new Set(tops).size).toBe(1);
    const places = READING_PLACES.iphone.chart!;
    expect(tops[0]).toBeCloseTo(places.band - places.values + 0.5 + (places.bandHeight - 1) / 2, 6);
  });

  it('two columns that read the same among others that do not: those two at one height', () => {
    const tops = dotTops([column('9', 9.4), column('9', 8.6), column('7', 7.2), column('12', 11.6)]);
    expect(tops[0]).toBe(tops[1]);
    // The highest number at the top of the band, the lowest at its foot (a top is counted down the page).
    expect(Math.min(...tops)).toBe(tops[3]);
    expect(Math.max(...tops)).toBe(tops[2]);
  });

  it.each(['desktop', 'ipad', 'iphone'] as const)('%s: the highest shown number stands at the top of the band, the lowest at its foot', (layout) => {
    const places = READING_PLACES[layout].chart!;
    const tops = dotTops([column('3', 3), column('5', 5), column('4', 4)], layout);
    expect(tops[1]).toBeCloseTo(places.band - places.values + 0.5, 6);
    expect(tops[0]).toBeCloseTo(places.band - places.values + 0.5 + (places.bandHeight - 1), 6);
    expect(tops[2]).toBeCloseTo((tops[0]! + tops[1]!) / 2, 6);
  });
});

describe.skipIf(!existsSync(join(ROOT, 'data', 'showcase', 'kinds', 'hurricane', 'manifest.json')))('Wind under the hurricane', () => {
  it('the eight columns read one number and their dots stand at one height', async () => {
    const columns = chartColumns(await valuesOf('wind', '&kind=hurricane'), 'wind');
    expect(columns).toHaveLength(8);
    const shown = columns.map((c) => c.value.text);
    expect(new Set(shown).size, shown.join(' ')).toBe(1);
    // The readings under the words are not one number: that is what set the dots apart.
    expect(new Set(columns.map((c) => c.value.raw)).size).toBeGreaterThan(1);
    expect(new Set(dotTops(columns)).size).toBe(1);
  });

  it('every kind: columns that show the same number stand at the same height, on Wind, Humidity and Pressure', async () => {
    for (const kind of Object.keys(config.kinds)) {
      for (const [route, field] of [['wind', 'wind'], ['humidity', 'hum'], ['pressure', 'pres']] as const) {
        const columns = chartColumns(await valuesOf(route, `&kind=${kind}`), field);
        if (columns.length === 0) continue;
        const tops = dotTops(columns);
        const byShown = new Map<string, number>();
        columns.forEach((c, i) => {
          const before = byShown.get(c.value.text);
          if (before !== undefined) expect(tops[i], `${kind} ${route} column ${i} reads ${c.value.text}`).toBe(before);
          else byShown.set(c.value.text, tops[i]!);
        });
      }
    }
  });
});
