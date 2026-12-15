// The Map's headline block on Desktop and iPad where a row of it is wider than its room. The headline and the line
// under it are each one row from the block's left to the time bar, which stands at their height. A town is written
// into the headline only where that row has its room at the text size 1 (`headlineFits`, D1883), so at 1.3 the same
// words can be wider than the room; the line names the visitor's own place with no such rule. FOUND Dec 15, 2026 on
// live stills at the text size 1.3 with the place named "Rancho Santa Margarita": on the temperature layer the line
// "103° in Phoenix. Cooler behind the rain in Rancho Santa Margarita." ran 119.9 px under the time bar at 1408 x 792,
// 113.9 px at 1194 x 834 and 101.9 px at 1024 x 768, across the bar's own labels. Held here: a row wider than its
// room, at the text size as it stands, takes more lines (the line a sentence at a time), the block's top rises by the
// further ones, and the chips keep clear of the block as it then stands. Where every row has its room nothing is
// written.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { headlineFits } from '../src/data/load';
import { createSource } from '../src/data/source';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { chipRoom, MAP_HEAD_PITCH, MAP_LINE_PITCH, mapBlockPlaces } from '../src/ui/screens/group3/chipRoom';
import { MAP_PLACES } from '../src/ui/screens/group3/mapPlaces';
import map from '../src/ui/screens/map';
import { TYPE_ROLES } from '../src/ui/type/roles';
import { typeWidth } from '../src/ui/type/width';
import { fromDisk } from './dataSet';

const ROOT = join(__dirname, '..');
const json = (file: string) => fromDisk(join(ROOT, file));
const bytes = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);

type Wide = 'desktop' | 'ipad';
const WIDE_FRAMES = [[1408, 792], [1920, 1080], [1194, 834], [1024, 768]] as const;
const OTHER_FRAMES = [[393, 852], [320, 640], [667, 375]] as const;
const HEAD = TYPE_ROLES.headline.size;
const LINE = TYPE_ROLES.line.size;
/** The width the rule reads: the type's own at the heavier measured weight. */
const wide = (text: string, size: number): number => typeWidth(text, size, 600);
/** A row's room before the bar on the reference frames, reference px. */
const ROOM = { desktop: MAP_PLACES.desktop.bar.left - MAP_PLACES.desktop.headline.left, ipad: MAP_PLACES.ipad.bar.left - MAP_PLACES.ipad.headline.left };
const layoutOf = (size: readonly [number, number]): Wide => frameLayout(size[0], size[1]).layout as Wide;

const SHORT = 'Storms over Atlanta.';
/** Headlines the data could write of a storm at a town: those the rule of D1883 lets through are kept. */
const NAMED = ['Colorado Springs', 'Oklahoma City', 'Rancho Cucamonga', 'Fort Lauderdale', 'West Palm Beach', 'Corpus Christi', 'Virginia Beach', 'Huntington Beach', 'St. Petersburg', 'San Bernardino', 'North Las Vegas', 'Port St. Lucie']
  .flatMap((town) => [`Storms over ${town}.`, `Hurricane over ${town}.`])
  .filter((text) => headlineFits(text));
/** Of those, the ones wider than Desktop's row at 1.3. */
const LONG = NAMED.filter((text) => wide(text, HEAD.desktop) * 1.3 > ROOM.desktop);
/** A headline wider than the row at 1.3 on iPad too: no rule of the data stands behind it, the rule of this file is the same. */
const LONGER = 'Hurricane over Rancho Cucamonga.';
/** The temperature layer's line (src/data/mapWords.ts): it names the visitor's own place. */
const COOLER = ['103° in Phoenix.', 'Cooler behind the rain in Rancho Santa Margarita.'];
const COOLER_DENVER = '103° in Phoenix. Cooler behind the rain in Denver.';

const atTextSize = (f: number | null): void => {
  if (f === null) delete (globalThis as { document?: unknown }).document;
  else (globalThis as { document?: unknown }).document = { documentElement: { style: { getPropertyValue: () => String(f) } } };
};
afterEach(() => atTextSize(null));

describe('the measure', () => {
  it('the data may write headlines that fit their row at the text size 1 and are wider than it at 1.3 on Desktop', () => {
    expect(NAMED.length).toBeGreaterThan(8);
    expect(LONG.length, NAMED.join(' | ')).toBeGreaterThan(2);
    for (const text of NAMED) expect(wide(text, HEAD.desktop), text).toBeLessThanOrEqual(ROOM.desktop);
    expect(wide(SHORT, HEAD.desktop) * 1.3).toBeLessThan(ROOM.desktop);
    for (const layout of ['desktop', 'ipad'] as const) expect(wide(LONGER, HEAD[layout]) * 1.3, layout).toBeGreaterThan(ROOM[layout]);
  });

  it('the line with a long place name: wider than its row at 1.3, each of its sentences not; with Denver it has its room', () => {
    for (const layout of ['desktop', 'ipad'] as const) {
      expect(wide(COOLER.join(' '), LINE[layout]) * 1.3, layout).toBeGreaterThan(ROOM[layout]);
      for (const sentence of COOLER) expect(wide(sentence, LINE[layout]) * 1.3, sentence).toBeLessThan(ROOM[layout]);
      expect(wide(COOLER_DENVER, LINE[layout]) * 1.3, layout).toBeLessThan(ROOM[layout]);
    }
  });
});

describe('the places of the headline block', () => {
  it('at the text size 1 every headline the data may write is one line and the block keeps its place, on every size', () => {
    for (const size of [...WIDE_FRAMES, ...OTHER_FRAMES]) {
      const frame = frameLayout(size[0], size[1]);
      const bare = mapBlockPlaces(frame);
      expect([bare.headLines, bare.lineLines, bare.headDown, bare.lineDown]).toEqual([[], [], 0, 0]);
      for (const text of [SHORT, ...NAMED]) {
        const place = mapBlockPlaces(frame, { headline: text, line: COOLER_DENVER });
        expect([place.headLines, place.lineLines, place.headDown, place.lineDown], `${text} at ${size[0]} x ${size[1]}`).toEqual([[text], [COOLER_DENVER], 0, 0]);
        expect(place.headline).toEqual(mapBlockPlaces(frame, { line: COOLER_DENVER }).headline);
      }
    }
  });

  it('Desktop at 1.3: a headline wider than its row takes two lines, each in the room, nothing lost, and the block rises by a line', () => {
    for (const size of [[1408, 792], [1920, 1080]] as const) {
      atTextSize(1);
      const frame = frameLayout(size[0], size[1]);
      const one = mapBlockPlaces(frame, { headline: SHORT });
      atTextSize(1.3);
      for (const text of [...LONG, LONGER]) {
        const place = mapBlockPlaces(frame, { headline: text });
        expect(place.headLines.length, `${text} at ${size[0]} x ${size[1]}`).toBe(2);
        expect(place.headLines.join(' ')).toBe(text);
        for (const line of place.headLines) expect(wide(line, HEAD.desktop) * 1.3, line).toBeLessThanOrEqual(ROOM.desktop);
        expect(place.headDown).toBeCloseTo(HEAD.desktop * MAP_HEAD_PITCH * 1.3, 9);
        expect(place.headline.y).toBeCloseTo(one.headline.y - place.headDown, 9);
        expect(place.headline.x).toBe(one.headline.x);
        expect(place.bar).toEqual(one.bar);
      }
    }
  });

  it('iPad at 1.3: the same rule by its own type and its own room', () => {
    for (const size of [[1194, 834], [1024, 768]] as const) {
      atTextSize(1);
      const frame = frameLayout(size[0], size[1]);
      const one = mapBlockPlaces(frame, { headline: SHORT });
      atTextSize(1.3);
      const place = mapBlockPlaces(frame, { headline: LONGER });
      expect(place.headLines.length, `${size[0]} x ${size[1]}`).toBe(2);
      expect(place.headLines.join(' ')).toBe(LONGER);
      for (const line of place.headLines) expect(wide(line, HEAD.ipad) * 1.3, line).toBeLessThanOrEqual(ROOM.ipad);
      expect(place.headline.y).toBeCloseTo(one.headline.y - HEAD.ipad * MAP_HEAD_PITCH * 1.3, 9);
      for (const text of NAMED) if (wide(text, HEAD.ipad) * 1.3 <= ROOM.ipad) expect(mapBlockPlaces(frame, { headline: text }).headLines, text).toEqual([text]);
    }
  });

  it('Desktop and iPad at 1.3: a line wider than its row stands a sentence to a line and the block rises by a line; with Denver it does not', () => {
    for (const size of WIDE_FRAMES) {
      atTextSize(1);
      const frame = frameLayout(size[0], size[1]);
      const layout = layoutOf(size);
      const bare = mapBlockPlaces(frame);
      atTextSize(1.3);
      const place = mapBlockPlaces(frame, { headline: SHORT, line: COOLER.join(' ') });
      expect(place.lineLines, `${size[0]} x ${size[1]}`).toEqual(COOLER);
      expect([place.headLines, place.headDown]).toEqual([[SHORT], 0]);
      expect(place.lineDown).toBeCloseTo(LINE[layout] * MAP_LINE_PITCH * 1.3, 9);
      expect(place.headline.y).toBeCloseTo(bare.headline.y - place.lineDown, 9);
      const short = mapBlockPlaces(frame, { headline: SHORT, line: COOLER_DENVER });
      expect([short.lineLines, short.lineDown]).toEqual([[COOLER_DENVER], 0]);
      expect(short.headline).toEqual(bare.headline);
    }
  });

  it('a headline and a line both wider: the block rises by the two', () => {
    const frame = frameLayout(1408, 792);
    const bare = mapBlockPlaces(frame);
    atTextSize(1.3);
    const place = mapBlockPlaces(frame, { headline: LONGER, line: COOLER.join(' ') });
    expect([place.headLines.length, place.lineLines.length]).toEqual([2, 2]);
    expect(place.headline.y).toBeCloseTo(bare.headline.y - place.headDown - place.lineDown, 9);
  });

  it('Desktop and iPad at 1.15 and 1.3: rows that have their room stay one line each', () => {
    for (const f of [1.15, 1.3]) for (const size of WIDE_FRAMES) {
      atTextSize(f);
      const place = mapBlockPlaces(frameLayout(size[0], size[1]), { headline: SHORT, line: 'Thunderstorms until 11 PM EDT.' });
      expect([place.headLines, place.lineLines, place.headDown, place.lineDown], `${size[0]} x ${size[1]} at ${f}`).toEqual([[SHORT], ['Thunderstorms until 11 PM EDT.'], 0, 0]);
    }
  });

  it('a phone and Short at 1.3: the rule is not theirs, the block keeps its place', () => {
    for (const size of OTHER_FRAMES) {
      atTextSize(1);
      const frame = frameLayout(size[0], size[1]);
      const one = mapBlockPlaces(frame, { line: COOLER.join(' ') });
      atTextSize(1.3);
      const place = mapBlockPlaces(frame, { headline: LONGER, line: COOLER.join(' ') });
      expect([place.headLines, place.lineLines, place.headDown, place.lineDown], `${size[0]} x ${size[1]}`).toEqual([[LONGER], [COOLER.join(' ')], 0, 0]);
      expect(place.headline).toEqual(one.headline);
    }
  });

  it('the chips keep clear of the block as it stands: at 1.3 its box begins higher by the further lines and ends where it did', () => {
    for (const size of WIDE_FRAMES) {
      atTextSize(1);
      const frame = frameLayout(size[0], size[1]);
      const words = { title: 'United States', date: 'Thursday, June 18', stamp: 'NOW · 7:42 PM', headline: layoutOf(size) === 'desktop' ? LONG[0]! : LONGER, line: COOLER.join(' ') };
      const first = mapBlockPlaces(frame, words);
      expect([first.headDown, first.lineDown], `${size[0]} x ${size[1]} at 1`).toEqual([0, 0]);
      const before = chipRoom(frame, words).keepOut[3]!;
      atTextSize(1.3);
      const place = mapBlockPlaces(frame, words);
      const after = chipRoom(frame, words).keepOut[3]!;
      const down = (place.headDown + place.lineDown) * frame.s;
      expect(down).toBeGreaterThan(0);
      expect(after.x).toBe(before.x);
      expect(after.y, `${size[0]} x ${size[1]}`).toBeCloseTo(before.y - down, 6);
      expect(after.y + after.height).toBeCloseTo(before.y + before.height, 6);
      expect(after.width).toBeLessThan(before.width);
      expect(place.headLines.length + place.lineLines.length).toBe(4);
    }
  });
});

describe('the page as drawn', () => {
  let base: Values;
  const config = loadConfig();
  const address = parseAddress('/map?mode=capture&place=denver-co&layer=rain&step=0', config);
  beforeAll(async () => {
    const source = createSource(config, address, { places: () => json('data/places/places.json'), shipped: json, sameOrigin: json, sameOriginBytes: bytes, shippedBytes: bytes } as never);
    await source.load(address);
    base = source.values(address, Date.parse(config.showcase.moment)) as unknown as Values;
  });
  const never = () => undefined;
  /** The showcase's values with another headline on the Map, and another line where one is given. */
  const saying = (headline: string, line?: string): Values => {
    const values = Object.create(base) as Values;
    (values as { get: Values['get'] }).get = (key) => (key === 'map.headline' ? { ...base.get(key)!, text: headline } : key === 'map.line' && line !== undefined ? { ...base.get(key)!, text: line } : base.get(key));
    return values;
  };
  const headOf = (size: readonly [number, number], headline: string, line?: string): ScreenPart => {
    const props = {
      frame: frameLayout(size[0], size[1]),
      address,
      nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' },
      values: saying(headline, line),
      state: { name: null, words: [], slot: null, note: null, bare: false },
      time: { motionBars: 0, worldMinutes: 0 },
      reducedMotion: false,
    } as unknown as ScreenProps;
    const part = map.parts(props).find((one) => one.name === 'headline');
    expect(part).toBeDefined();
    return part!;
  };
  const markup = (part: ScreenPart): string => renderToStaticMarkup(part.content as ReactElement);
  const blockHigh = (part: ScreenPart): number => (part.block ? part.block.height ?? 0 : 0);
  const topOf = (part: ScreenPart): number => (part.at as { y: number }).y;
  const blocks = (lines: readonly string[]): string => lines.map((line) => `<span style="display:block">${line}</span>`).join('');

  it('the showcase reads the headline and the line this file stands on', () => {
    expect(base.get('map.headline')?.text).toBe(SHORT);
    expect(base.get('map.line')?.text).toBe('Thunderstorms until 11 PM EDT.');
  });

  it('at the text size 1 a headline the data may write is its words alone in one row: the same markup as the short one, but for its words', () => {
    for (const size of WIDE_FRAMES) for (const text of LONG) {
      const html = markup(headOf(size, text));
      expect(html, `${size[0]} x ${size[1]}`).toContain(`data-map-words="">${text}</span>`);
      expect(html.replace(text, SHORT)).toBe(markup(headOf(size, SHORT)));
    }
  });

  it('Desktop at 1.3: the long headline stands in two lines in its one element, and the part stands a line higher and is a line taller', () => {
    for (const size of [[1408, 792], [1920, 1080]] as const) for (const text of LONG) {
      atTextSize(1);
      const one = headOf(size, text);
      atTextSize(1.3);
      const two = headOf(size, text);
      const lines = mapBlockPlaces(frameLayout(size[0], size[1]), { headline: text }).headLines;
      expect(lines.length).toBe(2);
      const html = markup(two);
      expect(html.match(/data-map-words=""/g)?.length, `${size[0]} x ${size[1]}`).toBe(1);
      expect(html).toContain(`data-map-words="">${blocks(lines)}</span>`);
      expect(html).toContain('data-map-line="">Thunderstorms until 11 PM EDT.</span>');
      expect(topOf(two)).toBeCloseTo(topOf(one) - HEAD.desktop * MAP_HEAD_PITCH * 1.3, 9);
      expect(blockHigh(two) - blockHigh(one)).toBeCloseTo(HEAD.desktop * MAP_HEAD_PITCH * 1.3, 9);
    }
  });

  it('Desktop and iPad at 1.3: the line with a long place name stands a sentence to a line in its one element, the headline over it as it was', () => {
    for (const size of WIDE_FRAMES) {
      const layout = layoutOf(size);
      atTextSize(1);
      const one = headOf(size, SHORT, COOLER.join(' '));
      expect(markup(one)).toContain(`data-map-line="">${COOLER.join(' ')}</span>`);
      atTextSize(1.3);
      const two = headOf(size, SHORT, COOLER.join(' '));
      const html = markup(two);
      expect(html.match(/data-map-line=""/g)?.length, `${size[0]} x ${size[1]}`).toBe(1);
      expect(html).toContain(`data-map-line="">${blocks(COOLER)}</span>`);
      expect(html).toContain(`data-map-words="">${SHORT}</span>`);
      expect(topOf(two)).toBeCloseTo(topOf(one) - LINE[layout] * MAP_LINE_PITCH * 1.3, 9);
      expect(blockHigh(two) - blockHigh(one)).toBeCloseTo(LINE[layout] * MAP_LINE_PITCH * 1.3, 9);
    }
  });

  it('Desktop and iPad at 1.15 and 1.3: with the showcase\'s own words the block is drawn as at 1', () => {
    for (const size of WIDE_FRAMES) {
      atTextSize(1);
      const one = headOf(size, SHORT);
      for (const f of [1.15, 1.3]) {
        atTextSize(f);
        const now = headOf(size, SHORT);
        expect(markup(now), `${size[0]} x ${size[1]} at ${f}`).toBe(markup(one));
        expect(topOf(now)).toBe(topOf(one));
        expect(now.block).toEqual(one.block);
      }
    }
  });
});
