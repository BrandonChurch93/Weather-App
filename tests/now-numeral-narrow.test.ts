// Now's numeral on a phone narrower than the reference. FOUND Dec 14, 2026 at 320 x 640: on hot, the three figures
// of the temperature stood 32.8 px into the readings' column, at the text size 1 as well. The room asked the figure
// under the phone's 88 px floor (src/ui/type/css.ts), the floor held it at 88 px, and the top set for the smaller
// size lowered it onto the condition. Where the room asks under the floor the size is now written out, so the
// figure ends before the column on every window. No pixel is read: the part's own numbers and markup.
import { readFileSync } from 'node:fs';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { lineWide, roleSize } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import type { FrameLayout, ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { NUMERAL_ROOM, heroRowsOn } from '../src/ui/screens/now/desktop';
import { READING_WIDE } from '../src/ui/screens/now/readingWords';
import { SCREENS } from '../src/ui/screens/registry';
import { typeScale } from '../src/ui/type/ease';
import { HERO_FLOOR_IPHONE_PX } from '../src/ui/type/settings';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const never = () => undefined;
const DEGREE = '\u00b0';
const INSETS = { top: 20, right: 0, bottom: 0, left: 0 };

function hero(frame: FrameLayout, values: Values): string {
  const address = parseAddress('#/now', CONFIG);
  const props = {
    frame,
    address: { ...address, place: 'denver-co', mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '', savePlace: never },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
  const part = (SCREENS as unknown as Record<string, ScreenDefinition>).now!.parts(props).find((one: ScreenPart) => one.name === 'hero')!;
  return renderToStaticMarkup(createElement(Fragment, null, part.content));
}
/** The same values with another temperature now. */
const reads = (values: Values, text: string): Values =>
  Object.assign(Object.create(values as object), {
    get: (name: string) => (name === 'now.temp' ? { ...(values.get('now.temp' as never) as object), text } : values.get(name as never)),
  }) as Values;

/** The figure's size on the page, px: the size written out, else the role's by the fit, never under the phone's floor (css.ts). */
function sizeOnPage(html: string, frame: FrameLayout): number {
  const written = /font-size:([\d.]+)px/.exec(html)?.[1];
  if (written !== undefined) return Number(written);
  const fit = Number(/--hero-fit:([\d.e-]+)/.exec(html)?.[1] ?? 1);
  return Math.max(HERO_FLOOR_IPHONE_PX, roleSize('heroNumeral', 'iphone') * fit * typeScale('iphone', frame.s));
}
/** Where the figure ends and where its room ends, px of the window. */
function ends(text: string, html: string, frame: FrameLayout): { figure: number; room: number } {
  const size = sizeOnPage(html, frame);
  const wide = lineWide(text, size) - 0.05 * size * text.length;
  const left = frame.margin - (heroRowsOn('iphone', frame).inset ?? 0) * frame.s;
  return { figure: left + wide, room: frame.W - frame.margin - (READING_WIDE.iphone + NUMERAL_ROOM) * frame.s };
}

describe('Now\'s numeral on a phone narrower than the reference', () => {
  let day: Values;
  beforeAll(async () => {
    day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });
  const NARROW: [number, number][] = [[320, 640], [360, 780], [375, 667]];

  it('three figures end before the readings\' column on every narrow window', () => {
    for (const [W, H] of NARROW) for (const text of [`101${DEGREE}`, `108${DEGREE}`, `-12${DEGREE}`]) {
      const frame = frameLayout(W, H, INSETS);
      expect(frame.layout, `${W} x ${H}`).toBe('iphone');
      const { figure, room } = ends(text, hero(frame, reads(day, text)), frame);
      expect(figure, `${text} at ${W} x ${H}`).toBeLessThanOrEqual(room + 1e-6);
    }
  });

  it('a figure that fits is left as the bands set it: no size is written out', () => {
    for (const [W, H] of [[360, 780], [375, 667]] as const) {
      const frame = frameLayout(W, H, INSETS);
      const text = `64${DEGREE}`;
      const html = hero(frame, reads(day, text));
      const { figure, room } = ends(text, html, frame);
      expect(figure, `${W} x ${H}`).toBeLessThanOrEqual(room);
      expect(html, `${W} x ${H}`).not.toContain('font-size');
    }
  });

  it('a size written out is under the floor, and the figure then ends where its room ends', () => {
    const frame = frameLayout(320, 640, INSETS);
    const text = `101${DEGREE}`;
    const html = hero(frame, reads(day, text));
    const size = Number(/font-size:([\d.]+)px/.exec(html)?.[1]);
    expect(size).toBeLessThan(HERO_FLOOR_IPHONE_PX);
    expect(size).toBeGreaterThan(56);
    const { figure, room } = ends(text, html, frame);
    expect(figure).toBeCloseTo(room, 3);
  });

  it('on the reference phone the figure is where it was: no size is written out', () => {
    const frame = frameLayout(393, 852, undefined, null, 'iphone');
    const rows = heroRowsOn('iphone', frame);
    const size = roleSize('heroNumeral', 'iphone') * (rows.fit ?? 1);
    for (const text of [`101${DEGREE}`, `108${DEGREE}`, `-12${DEGREE}`]) {
      const html = hero(frame, reads(day, text));
      expect(html, text).not.toContain('font-size');
      const wide = lineWide(text, size) - 0.05 * size * text.length;
      const most = (frame.W - 2 * frame.margin) / frame.s - READING_WIDE.iphone - NUMERAL_ROOM + (rows.inset ?? 0);
      expect(Number(/--hero-fit:([\d.e-]+)/.exec(html)?.[1]), text).toBeCloseTo((rows.fit ?? 1) * (most / wide), 9);
    }
  });
});
