// Now with the device's text size raised (R44, f 1 to 1.3). FOUND on live stills at f 1.3, Dec 12, 2026: on iPhone
// the label PRESSURE ran into its value; on Short the date line ended 4 px before the tab pill; on iPad the date line
// stood against the name's descenders. Held here: the readings' rows keep their label and value apart at any f, the
// Short date line is fitted to its room at the f in force, and the date line's row goes down with the name's height.
import { readFileSync } from 'node:fs';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import { SEPARATOR } from '../src/ui/copy';
import { controlPlaces } from '../src/ui/controls/places';
import { labelWide, lineWide, roleSize, roleWide } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenProps, Values } from '../src/ui/screens/contract';
import { placeOn, placePart, readings, SHORT_LINE_CLEAR, textSizeNow } from '../src/ui/screens/now/desktop';
import { phoneParts, READING_ROW_GAP, readingsGrow } from '../src/ui/screens/now/phone';
import { READING_WIDE } from '../src/ui/screens/now/readingWords';
import { SHORT_PILL_HALF } from '../src/ui/screens/reading/marks';
import { SCREENS } from '../src/ui/screens/registry';
import { splitUnit } from '../src/ui/screens/shared/words';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const never = (): void => undefined;
/** The root's f, as the app writes it (src/app/textSize.ts): a page that holds only what `textSizeNow` reads. */
const rootAt = (f: number | null): void => {
  if (f === null) delete (globalThis as { document?: unknown }).document;
  else (globalThis as { document?: unknown }).document = { documentElement: { style: { getPropertyValue: () => String(f) } } };
};

describe('Now at a raised text size (R44)', () => {
  let values: Values;
  beforeAll(async () => {
    values = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });
  afterEach(() => rootAt(null));
  const propsOf = (size: readonly [number, number], given: Values = values): ScreenProps =>
    ({
      frame: frameLayout(size[0], size[1]),
      address: { ...parseAddress('#/now', CONFIG), mode: 'live', place: 'denver-co' },
      nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, savePlace: never, href: () => '' },
      values: given,
      state: { name: null, words: [], slot: null, note: null, bare: false },
      time: { motionBars: 0, worldMinutes: 0 },
      reducedMotion: false,
    }) as unknown as ScreenProps;
  const drawn = (props: ScreenProps, name: string): string => renderToStaticMarkup(phoneParts(props).find((part) => part.name === name)!.content as ReactElement);

  it('reads the root\'s f, held between 1 and 1.3, and 1 where no page stands', () => {
    expect(textSizeNow()).toBe(1);
    rootAt(1.2);
    expect(textSizeNow()).toBe(1.2);
    rootAt(2);
    expect(textSizeNow()).toBe(1.3);
    rootAt(0.5);
    expect(textSizeNow()).toBe(1);
  });

  it('iPhone: the readings grow only as far as every label and value stay apart', () => {
    const rows = readings(propsOf([393, 852]));
    expect(rows.length).toBe(4);
    const grow = readingsGrow(rows);
    expect(grow).toBeGreaterThanOrEqual(1);
    expect(grow).toBeLessThan(1.3);
    for (const r of rows) {
      const { number, unit } = splitUnit(r.value.text);
      const wide = labelWide(r.label, 'iphone') + roleWide(`${r.before ? `${r.before} ` : ''}${number}`, 'value', 'iphone') + (unit !== '' ? roleWide(unit, 'unit', 'iphone') : 0);
      expect(wide * grow, r.name).toBeLessThanOrEqual(READING_WIDE.iphone - READING_ROW_GAP + 1e-6);
    }
    // At f 1 the rows are written as they were; over the growth they are held to it, under it they follow the root.
    expect(drawn(propsOf([393, 852]), 'reading:pressure')).not.toContain('data-held-f');
    rootAt(1.3);
    expect(drawn(propsOf([393, 852]), 'reading:pressure')).toContain(`--f:${grow}`);
    expect(drawn(propsOf([393, 852]), 'reading:wind')).toContain(`--f:${grow}`);
    rootAt(Math.min(grow, 1.02));
    expect(drawn(propsOf([393, 852]), 'reading:pressure')).not.toContain('data-held-f');
  });

  it('Short: the date line is fitted to its room at the f in force', () => {
    const line = (size: readonly [number, number]): string => renderToStaticMarkup(placePart(propsOf(size))[0]!.content as ReactElement).replace(/<h1.*?<\/h1>/, '').replace(/<[^>]+>/g, '');
    let shorter = 0;
    for (const size of [[560, 320], [667, 375], [740, 360], [844, 390], [932, 430]] as const) {
      const { frame } = propsOf(size);
      const on = placeOn(frame);
      const tabs = controlPlaces(frame, 'now', false).tabPill!;
      const room = (tabs.x - SHORT_PILL_HALF - SHORT_LINE_CLEAR - (on.at as { x: number }).x) / frame.s;
      const at1 = line(size);
      rootAt(1.3);
      const at13 = line(size);
      rootAt(null);
      const tag = `${size.join('x')} "${at1}" then "${at13}"`;
      expect(at13.length, tag).toBeGreaterThan(0);
      expect(at1.endsWith(at13), tag).toBe(true);
      if (at13.length < at1.length) shorter += 1;
      // The line as written fits at 1.3, or it is down to its last words, which stand even where they do not fit.
      const last = !at13.includes(SEPARATOR) && !at13.includes(', ');
      if (!last) expect(lineWide(at13, roleSize('body', 'short')) * 1.3, tag).toBeLessThanOrEqual(room + 1e-6);
    }
    // The fault as found: at some Short frame the line that fits at 1 does not at 1.3.
    expect(shorter).toBeGreaterThan(0);
  });

  it('the feels line goes down with the condition\'s height, by the gap between their rows times (f - 1)', () => {
    for (const [size, gap] of [[[667, 375], 110 - 84], [[1440, 900], 208 - 168], [[1024, 768], 187.5 - 148], [[393, 852], 29.67]] as const) {
      const props = propsOf(size);
      const hero = SCREENS.now.parts(props).find((part) => part.name === 'hero')!;
      const html = renderToStaticMarkup(hero.content as ReactElement);
      const shift = /top:calc\(([\d.]+)px \* \(clamp\(1, var\(--f, 1\), 1\.3\) - 1\)\)/.exec(html);
      expect(shift, size.join('x')).not.toBeNull();
      expect(Number(shift![1]), size.join('x')).toBeCloseTo(props.frame.px(gap), 6);
    }
  });

  it('the date line\'s row goes down with the name\'s height', () => {
    for (const size of [[1440, 900], [1024, 768], [393, 852], [667, 375]] as const) {
      const props = propsOf(size);
      const html = renderToStaticMarkup(placePart(props)[0]!.content as ReactElement);
      const lineY = placeOn(props.frame).lineY;
      // The row at f 1 is the row it had (the Put), and the shift on top of it is the row times (f - 1).
      expect(html, size.join('x')).toContain(`top:${props.frame.px(lineY)}px`);
      expect(html, size.join('x')).toContain(`top:calc(${props.frame.px(lineY)}px * (clamp(1, var(--f, 1), 1.3) - 1))`);
    }
  });
});
