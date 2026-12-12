// The hour chart of Wind, Humidity and Pressure on the Short layout (a phone on its side, a wide low window).
// kit/spec/SCREENS.md 2, Short layout: "Tonight, This week, Storm and the reading pages keep their text block left
// and their object right, with the bottom row and facts along the foot". Before this file a Short frame under 400 px
// high gave no hour chart at all, and every phone on its side is under it (667 x 375, 844 x 390, 852 x 393), as is
// Desktop at 200% zoom (704 x 396). Held here: such a frame has the chart, under the facts and over the row of
// pages, inside the left column; a frame too low for it leaves it out whole.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import type { AppConfig } from '../src/core/config';
import { controlPlaces } from '../src/ui/controls/places';
import { placeStyle } from '../src/ui/frame/PartView';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { shortChartFits } from '../src/ui/screens/reading/parts';
import { CHART_COLUMNS, CHART_LABEL_LINE, READING_PLACES, SHORT_CHART_CLEAR, SHORT_COLUMN } from '../src/ui/screens/reading/places';
import { SCREENS } from '../src/ui/screens/registry';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const never = () => undefined;
const CHARTED = ['wind', 'humidity', 'pressure'] as const;
/** A phone on its side (three), Desktop at 200% zoom, and one nearer iPad's shape. */
const KEEP = [[667, 375], [844, 390], [852, 393], [704, 396], [620, 430]] as const;
/** The least Short frame and one a little over it: too low for the chart. */
const LEAVE = [[560, 320], [560, 340]] as const;

function propsOf(size: readonly [number, number], route: string, values: Values): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { ...parseAddress(`#/${route}`, CONFIG), place: 'denver-co', mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
const partsOf = (route: string, props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>)[route]!.parts(props);
function boxOf(part: ScreenPart, props: ScreenProps): { x: number; y: number; width: number; height: number } {
  const style = placeStyle(part.at, props.frame);
  const block = part.block ? part.block : null;
  return { x: style.left as number, y: (style.top as number) + (block?.y ?? 0), width: block?.width ?? 0, height: block?.height ?? 0 };
}
/** The showcase day's hour pressure at Denver in hPa (DATA 10.5), for the day the forecast fields are not on disk. */
const DENVER_STEPS = [0, 0, 0.34, 0.68, 1.02, 1.35, 1.69, 2.03].map((change) => 1013.25 + change);

describe('Short: Wind, Humidity and Pressure keep their hour chart', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase', { pressureSteps: { 'denver-co': DENVER_STEPS } }), 'denver-co') as unknown as Values;
  });

  it('every size here is the Short layout', () => {
    for (const size of [...KEEP, ...LEAVE]) expect(frameLayout(size[0], size[1]).layout, size.join('x')).toBe('short');
  });

  it('a phone on its side and Desktop at 200% zoom have the chart, eight columns in the left column', () => {
    for (const size of KEEP) {
      for (const route of CHARTED) {
        const props = propsOf(size, route, showcase);
        const chart = partsOf(route, props).find((part) => part.name === 'own:chart');
        expect(chart, `${route} ${size.join('x')}`).toBeDefined();
        const box = boxOf(chart!, props);
        expect(box.width, `${route} ${size.join('x')} width`).toBeCloseTo((SHORT_COLUMN / CHART_COLUMNS) * CHART_COLUMNS, 6);
        expect(box.x, `${route} ${size.join('x')} left`).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width, `${route} ${size.join('x')} right`).toBeLessThanOrEqual(props.frame.margin + SHORT_COLUMN + 1);
      }
    }
  });

  it('the chart stands under the facts and its foot stands clear of the row of pages', () => {
    for (const size of KEEP) {
      for (const route of CHARTED) {
        const props = propsOf(size, route, showcase);
        const parts = partsOf(route, props);
        const chart = boxOf(parts.find((part) => part.name === 'own:chart')!, props);
        const facts = parts.filter((part) => part.name.startsWith('fact:'));
        expect(facts.length, `${route} ${size.join('x')} facts`).toBeGreaterThan(0);
        for (const fact of facts) {
          const box = boxOf(fact, props);
          expect(box.y + box.height, `${route} ${size.join('x')} ${fact.name} foot`).toBeLessThanOrEqual(chart.y);
        }
        const row = controlPlaces(props.frame, route, true).bottomRow!;
        expect(chart.y + chart.height + SHORT_CHART_CLEAR, `${route} ${size.join('x')} foot`).toBeLessThanOrEqual(row.y);
        expect(chart.y + chart.height, `${route} ${size.join('x')} in the frame`).toBeLessThan(size[1]);
      }
    }
  });

  it('a frame too low for the chart leaves it out whole and keeps the facts', () => {
    for (const size of LEAVE) {
      for (const route of CHARTED) {
        const props = propsOf(size, route, showcase);
        const parts = partsOf(route, props);
        expect(parts.find((part) => part.name === 'own:chart'), `${route} ${size.join('x')}`).toBeUndefined();
        expect(parts.filter((part) => part.name.startsWith('fact:')).length, `${route} ${size.join('x')} facts`).toBeGreaterThan(0);
      }
    }
  });

  it('the rule is the arithmetic of the chart and the row: kept from the first height whose row lies under the foot', () => {
    const foot = READING_PLACES.short.chart!.labels + CHART_LABEL_LINE;
    let least: number | null = null;
    for (let H = 320; H <= 640; H += 1) {
      const frame = frameLayout(700, H);
      if (frame.layout !== 'short') continue;
      const fits = shortChartFits(frame);
      expect(fits, `H ${H}`).toBe(foot + SHORT_CHART_CLEAR <= controlPlaces(frame, 'wind', true).bottomRow!.y);
      if (fits && least === null) least = H;
      if (least !== null) expect(fits, `H ${H} after ${least}`).toBe(true);
    }
    expect(least).not.toBeNull();
    expect(least!).toBeLessThanOrEqual(375);
  });

  it('Sun and Moon, which have no chart, are as they were', () => {
    for (const size of KEEP) for (const route of ['sun', 'moon']) expect(partsOf(route, propsOf(size, route, showcase)).find((part) => part.name === 'own:chart')).toBeUndefined();
  });
});
