// The curve of the hour chart on the reading pages (Wind, Humidity, Pressure) takes its colour from its HEIGHT, as the
// approved pictures have it (fault 280 (a); the lead's order of Dec 8, 2026, 5:16 and 5:41 PM MT). MEASURED on approved
// Desktop 04, 05 and 06 at full size: at the top dot's row (243, 199, 144), at mid height (228, 221, 206), at the foot
// (142, 196, 247). 04 Wind falls and runs warm to blue; 06 Pressure rises and runs blue to warm; 05 Humidity dips and
// runs warm, blue, warm. The kit names no colour for the curve (SCREENS line 313), so the pictures decide.
// The fade at the curve's two ends stays by place: a mask across the curve's own box, which ends where the curve does.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Value } from '../src/ui/screens/contract';
import { HourChart } from '../src/ui/screens/reading/parts';
import { READING_PLACES } from '../src/ui/screens/reading/places';
import { ROOT } from './helpers';

const value = (raw: number): Value => ({ text: String(raw), spoken: String(raw), raw }) as Value;
const columnsOf = (raws: readonly number[]) => raws.map((raw, i) => ({ value: value(raw), label: value(i) }));
const WIND = [9, 8, 7, 6, 5, 5, 4, 4];
const HUMIDITY = [71, 70, 66, 64, 65, 67, 69, 71];
const PRESSURE = [29.92, 29.92, 29.93, 29.94, 29.95, 29.96, 29.97, 29.98];

/** The chart of a layout at a scale, as markup, with what its curve says of itself. */
function chartOf(layout: 'desktop' | 'ipad' | 'iphone', raws: readonly number[], s = 1) {
  const places = READING_PLACES[layout].chart!;
  const html = renderToStaticMarkup(HourChart({ columns: columnsOf(raws), places, px: (n: number) => n * s }) as never);
  const number = (name: string, of: string) => Number(new RegExp(`${name}="([^"]*)"`).exec(of)?.[1]);
  const gradient = /<linearGradient[^>]*>/.exec(html)?.[0] ?? '';
  const stops = [...html.matchAll(/<stop[^>]*>/g)].map((found) => ({
    offset: number('offset', found[0]),
    colour: /stop-color="([^"]*)"/.exec(found[0])?.[1] ?? null,
    opacity: /stop-opacity="([^"]*)"/.exec(found[0])?.[1] ?? null,
  }));
  const svg = /<svg[^>]*>/.exec(html)?.[0] ?? '';
  return { places, html, svg, gradient, stops, x1: number('x1', gradient), x2: number('x2', gradient), y1: number('y1', gradient), y2: number('y2', gradient), width: number('width', svg) };
}

describe('the hour chart\'s curve is coloured by its height', () => {
  it.each([['desktop', 1], ['ipad', 1], ['iphone', 1], ['desktop', 2.44], ['iphone', 1.6]] as const)('%s at scale %s: the colour runs down the band, from its top to its foot, and not across', (layout, s) => {
    for (const raws of [WIND, HUMIDITY, PRESSURE]) {
      const chart = chartOf(layout, raws, s);
      const top = (chart.places.band - chart.places.values + 0.5) * s;
      const high = (chart.places.bandHeight - 1) * s;
      expect(chart.gradient).toContain('gradientUnits="userSpaceOnUse"');
      expect(chart.x1).toBe(chart.x2);
      expect(chart.y1).toBeCloseTo(top, 6);
      expect(chart.y2).toBeCloseTo(top + high, 6);
    }
  });

  it('three colours, the approved pictures\': warm at the top, cream in the middle, blue at the foot, each whole', () => {
    const chart = chartOf('desktop', HUMIDITY);
    expect(chart.stops).toEqual([
      { offset: 0, colour: '#f3c790', opacity: null },
      { offset: 0.5, colour: '#e4ddce', opacity: null },
      { offset: 1, colour: '#8ec4f7', opacity: null },
    ]);
  });

  it('the same colours whichever way the values run: Wind falls, Pressure rises, Humidity dips', () => {
    const [wind, humidity, pressure] = [WIND, HUMIDITY, PRESSURE].map((raws) => chartOf('desktop', raws));
    expect(pressure.gradient).toBe(wind.gradient);
    expect(humidity.gradient).toBe(wind.gradient);
    expect(pressure.stops).toEqual(wind.stops);
  });

  it('the fade at the two ends is a mask across the curve\'s box, and the box ends where the curve does', () => {
    const css = readFileSync(join(ROOT, 'src/ui/screens/reading/reading.module.css'), 'utf8');
    const rule = /\.curve\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(rule).toMatch(/(^|[;\s])mask-image:\s*linear-gradient\(90deg, #0000, #000 6% 94%, #0000\)/);
    expect(rule).toMatch(/-webkit-mask-image:\s*linear-gradient\(90deg, #0000, #000 6% 94%, #0000\)/);
    // Eight columns: the box is the chart's width. Five (the day's hours run out): it ends half a step past the last dot.
    for (const [raws, columns] of [[WIND, 8], [WIND.slice(0, 5), 5]] as const) {
      const chart = chartOf('desktop', raws);
      expect(chart.width).toBeCloseTo(chart.places.step * columns, 6);
      const path = /<path d="([^"]*)"/.exec(chart.html)?.[1] ?? '';
      const xs = [...path.matchAll(/[ML] (-?[\d.]+) /g)].map((found) => Number(found[1]));
      expect(xs[0]).toBeCloseTo(0, 6);
      expect(xs[xs.length - 1]).toBeCloseTo(chart.width, 2);
    }
  });
});
