// Now's numeral on iPhone keeps clear of the readings' column (the kinds' sweep of Dec 11, 2026: on hot, "101" with its
// degree sign ran into the column and covered WIND). A numeral wider than its room is set smaller, on the same baseline;
// one that fits is left exactly as it was. No pixel is read: the part's own numbers and markup.
import { readFileSync } from 'node:fs';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { lineWide, roleSize } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { NUMERAL_BASELINE, NUMERAL_ROOM, heroRowsOn } from '../src/ui/screens/now/desktop';
import { READING_WIDE } from '../src/ui/screens/now/readingWords';
import { SCREENS } from '../src/ui/screens/registry';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const never = () => undefined;
const DEGREE = '\u00b0';
const W = 393, H = 852;

function parts(values: Values): ScreenPart[] {
  const address = parseAddress('#/now', CONFIG);
  const props = {
    frame: frameLayout(W, H, undefined, null, 'iphone'),
    address: { ...address, place: 'denver-co', mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '', savePlace: never },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
  return (SCREENS as unknown as Record<string, ScreenDefinition>).now!.parts(props);
}
const html = (part: ScreenPart): string => renderToStaticMarkup(createElement(Fragment, null, part.content));
const named = (all: ScreenPart[], name: string): ScreenPart => all.find((part) => part.name === name)!;
/** The same values with another temperature now. */
const reads = (values: Values, text: string): Values =>
  Object.assign(Object.create(values as object), {
    get: (name: string) => (name === 'now.temp' ? { ...(values.get('now.temp' as never) as object), text } : values.get(name as never)),
  }) as Values;

describe('Now\'s numeral on iPhone and the readings\' column', () => {
  let day: Values;
  beforeAll(async () => {
    day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  const frame = frameLayout(W, H, undefined, null, 'iphone');
  const rows = heroRowsOn('iphone', frame);
  const size = roleSize('heroNumeral', 'iphone') * (rows.fit ?? 1);
  const wide = (text: string): number => lineWide(text, size) - 0.05 * size * text.length;
  // The column's left edge and the numeral's box's left edge, reference px of the frame.
  const column = W / frame.s - frame.margin / frame.s - READING_WIDE.iphone;
  const left = frame.margin / frame.s - (rows.inset ?? 0);

  it('two digits fit and are left as they were: no fit is written, the block is as wide as the figure', () => {
    const text = `64${DEGREE}`;
    expect(left + wide(text)).toBeLessThan(column - NUMERAL_ROOM);
    const hero = named(parts(reads(day, text)), 'hero');
    expect(html(hero)).not.toContain('--hero-fit');
    expect(html(hero)).toContain(`>${text}<`);
  });

  it('three digits are wider than the room at the role\'s size: set smaller, they end NUMERAL_ROOM px before the column, on the same baseline', () => {
    for (const text of [`101${DEGREE}`, `108${DEGREE}`, `-12${DEGREE}`]) {
      expect(left + wide(text), text).toBeGreaterThan(column - NUMERAL_ROOM);
      const hero = named(parts(reads(day, text)), 'hero');
      const fit = Number(/--hero-fit:([\d.e-]+)/.exec(html(hero))?.[1]);
      expect(fit, text).toBeGreaterThan(0.85 * (rows.fit ?? 1));
      expect(fit, text).toBeLessThan(1);
      // The figure at its new size ends where the room ends.
      expect(left + wide(text) * (fit / (rows.fit ?? 1)), text).toBeCloseTo(column - NUMERAL_ROOM, 6);
      // It is no smaller than iPhone's floor for the numeral (88 px in the page's own px; src/ui/type/css.ts).
      expect(size * (fit / (rows.fit ?? 1)) * frame.s, text).toBeGreaterThan(88);
      // The baseline: the top goes down by the baseline's share of what the size lost.
      const top = Number(/top:([-\d.e]+)px/.exec(html(hero))?.[1]);
      expect(top / frame.s, text).toBeCloseTo(rows.numeral + (1 - fit / (rows.fit ?? 1)) * size * NUMERAL_BASELINE, 6);
    }
  });

  it('the other layouts hand no room: their numeral is never set smaller here', () => {
    expect(heroRowsOn('desktop', frame).most).toBeUndefined();
    expect(heroRowsOn('ipad', frame).most).toBeUndefined();
  });
});
