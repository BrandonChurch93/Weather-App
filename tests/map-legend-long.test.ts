// The Map on a phone at a raised text size, the line naming a place with a long name. FOUND Dec 15, 2026 on a live
// still at 393 x 852 at the text size 1.3 with the place named "Rancho Santa Margarita", temperature layer: the line
// "103° in Phoenix. Cooler behind the rain in Rancho Santa Margarita." stood in three rows ("103° in Phoenix." /
// "Cooler behind the rain in Rancho Santa" / "Margarita.") and the legend's bar ran through the third. The page kept
// the line's sentences whole wherever each fitted a row at the text size 1; at 1.3 the second no longer fits, so it
// wrapped inside itself and the line took a row more than the legend counts (it counts the words as they come, at the
// text size in hand). Held here: the page measures the sentences at the text size in hand, so a sentence is kept whole
// only where it fits its row there, and the rows drawn are the rows the legend stands under.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { linesIn, MAP_LINE_PITCH, mapBlockPlaces, sentenceLines } from '../src/ui/screens/group3/chipRoom';
import { MAP_PLACES } from '../src/ui/screens/group3/mapPlaces';
import map from '../src/ui/screens/map';
import { TYPE_ROLES } from '../src/ui/type/roles';
import { typeWidth } from '../src/ui/type/width';
import { fromDisk } from './dataSet';

const ROOT = join(__dirname, '..');
const json = (file: string) => fromDisk(join(ROOT, file));
const bytes = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);

const at = MAP_PLACES.iphone;
const SIZE = TYPE_ROLES.line.size.iphone;
const WEIGHT = 500;
const WIDTHS = [320, 360, 375, 393, 430] as const;
const SIZES = [1, 1.15, 1.3] as const;
const HEADLINE = 'Heat in the Southwest.';
const SENTENCES = ['103° in Phoenix.', 'Cooler behind the rain in Rancho Santa Margarita.'];
const LONG = SENTENCES.join(' ');
const DENVER = '103° in Phoenix. Cooler behind the rain in Denver.';
/** Lines the Map writes under its headline, two sentences each, with short and long names. */
const LINES = [
  LONG,
  DENVER,
  'Moving east at 20 mph. Tornado until 5:45 PM MDT.',
  'Moving east at 18 mph. Rain ends in Rancho Santa Margarita by 10 PM.',
  'Overcast north of Nampa. Clear southwest of Albuquerque.',
  '31 mph in Rancho Santa Margarita. Calm in Truth or Consequences.',
  '103° in Phoenix. Cooler behind the rain in King and Queen Court House.',
];
const frameOf = (W: number) => frameLayout(W, W === 393 ? 852 : 780);
/** The line's measure on a phone of a width, reference px: the one the page and the legend both read. */
const measureOf = (W: number): number => {
  const frame = frameOf(W);
  return Math.min(at.headline.width!, frame.area.width / frame.s - 2 * at.headline.left);
};
/** The rows a browser lays the line in where the page keeps `whole` sentences whole (each an inline block that wraps inside itself where it is wider than the measure), else the words as they come. */
const rowsDrawn = (line: string, whole: string[] | null, f: number, measure: number): number =>
  whole === null ? linesIn(line, SIZE * f, WEIGHT, measure) : whole.reduce((sum, sentence) => sum + linesIn(sentence, SIZE * f, WEIGHT, measure), 0);

const atTextSize = (f: number | null): void => {
  if (f === null) delete (globalThis as { document?: unknown }).document;
  else (globalThis as { document?: unknown }).document = { documentElement: { style: { getPropertyValue: () => String(f) } } };
};
afterEach(() => atTextSize(null));

describe('the measure', () => {
  it('where it was found: both sentences fit a row at the text size 1, the second does not at 1.3, and the words as they come take two rows there', () => {
    const measure = measureOf(393);
    expect(sentenceLines(LONG, SIZE, measure)).toEqual(SENTENCES);
    expect(typeWidth(SENTENCES[1]!, SIZE, WEIGHT)).toBeLessThanOrEqual(measure);
    expect(typeWidth(SENTENCES[1]!, SIZE * 1.3, WEIGHT)).toBeGreaterThan(measure);
    expect(linesIn(LONG, SIZE * 1.3, WEIGHT, measure)).toBe(2);
    expect(rowsDrawn(LONG, sentenceLines(LONG, SIZE, measure), 1.3, measure), 'kept whole by the measure of the size 1, the line took three rows').toBe(3);
  });

  it('measured at the text size in hand, the sentences kept whole each fit a row and take the rows the legend counts, on every phone width', () => {
    for (const W of WIDTHS) for (const f of SIZES) for (const line of LINES) {
      const measure = measureOf(W);
      const whole = sentenceLines(line, SIZE * f, measure);
      for (const sentence of whole ?? []) expect(typeWidth(sentence, SIZE * f, WEIGHT), `${sentence} at ${W} at ${f}`).toBeLessThanOrEqual(measure);
      expect(rowsDrawn(line, whole, f, measure), `${line} at ${W} at ${f}`).toBe(linesIn(line, SIZE * f, WEIGHT, measure));
    }
  });

  it('the legend stands under the rows as drawn: at 1.3 two rows of the long line, each 1.3 times as tall', () => {
    const frame = frameOf(393);
    const one = mapBlockPlaces(frame, { headline: HEADLINE, line: LONG }, 1).legend.y;
    const more = mapBlockPlaces(frame, { headline: HEADLINE, line: LONG }, 1.3).legend.y;
    const short = mapBlockPlaces(frame, { headline: HEADLINE, line: DENVER }, 1.3).legend.y;
    expect(linesIn(LONG, SIZE, WEIGHT, measureOf(393))).toBe(2);
    expect(more - one).toBeGreaterThan((2 * 1.3 - 2) * SIZE * MAP_LINE_PITCH);
    expect(more).toBe(short);
  });
});

describe('the page as drawn on a phone', () => {
  let base: Values;
  const config = loadConfig();
  const address = parseAddress('/map?mode=capture&place=denver-co&layer=temperature&step=0', config);
  beforeAll(async () => {
    const source = createSource(config, address, { places: () => json('data/places/places.json'), shipped: json, sameOrigin: json, sameOriginBytes: bytes, shippedBytes: bytes } as never);
    await source.load(address);
    base = source.values(address, Date.parse(config.showcase.moment)) as unknown as Values;
  });
  const never = () => undefined;
  const lineOf = (W: number, line: string): string => {
    const values = Object.create(base) as Values;
    (values as { get: Values['get'] }).get = (key) => (key === 'map.headline' ? { ...base.get(key)!, text: HEADLINE } : key === 'map.line' ? { ...base.get(key)!, text: line } : base.get(key));
    const props = {
      frame: frameOf(W),
      address,
      nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' },
      values,
      state: { name: null, words: [], slot: null, note: null, bare: false },
      time: { motionBars: 0, worldMinutes: 0 },
      reducedMotion: false,
    } as unknown as ScreenProps;
    const part = map.parts(props).find((one: ScreenPart) => one.name === 'headline');
    expect(part).toBeDefined();
    const html = renderToStaticMarkup(part!.content as ReactElement);
    const from = html.indexOf('data-map-line=""');
    expect(from).toBeGreaterThan(0);
    return html.slice(from, html.indexOf('</p>', from));
  };
  const sentencesIn = (html: string): string[] => [...html.matchAll(/data-map-line-sentence="">([^<]*)</g)].map((found) => found[1]!);

  it('the showcase has a headline and a line on the Map for the page to draw', () => {
    expect(base.get('map.headline')?.text).toBeTruthy();
    expect(base.get('map.line')?.text).toBeTruthy();
  });

  it('at the text size 1 the long line stands as its two sentences, each whole', () => {
    expect(sentencesIn(lineOf(393, LONG))).toEqual(SENTENCES);
  });

  it('at 1.3 the long line stands as its words as they come: no sentence is kept whole to wrap inside itself', () => {
    atTextSize(1.3);
    const html = lineOf(393, LONG);
    expect(sentencesIn(html)).toEqual([]);
    expect(html).toContain(`>${LONG}`);
  });

  it('on every phone width and text size the page keeps whole just the sentences the measure in hand keeps whole', () => {
    for (const W of WIDTHS) for (const f of SIZES) for (const line of LINES) {
      atTextSize(f);
      expect(sentencesIn(lineOf(W, line)), `${line} at ${W} at ${f}`).toEqual(sentenceLines(line, SIZE * f, measureOf(W)) ?? []);
    }
  });

  it('with Denver: one row at the text size 1, its words as they come; at 1.3 two rows, a sentence to each, not "Denver." alone on the second', () => {
    const measure = measureOf(393);
    expect(linesIn(DENVER, SIZE, WEIGHT, measure)).toBe(1);
    expect(sentencesIn(lineOf(393, DENVER))).toEqual([]);
    expect(linesIn(DENVER, SIZE * 1.3, WEIGHT, measure)).toBe(2);
    atTextSize(1.3);
    expect(sentencesIn(lineOf(393, DENVER))).toEqual(['103° in Phoenix.', 'Cooler behind the rain in Denver.']);
  });
});
