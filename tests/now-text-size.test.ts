// Now with the device's text size raised (R44, f 1 to 1.3). FOUND on live stills at f 1.3, Dec 12, 2026: on iPhone
// the label PRESSURE ran into its value; on Short the date line ended 4 px before the tab pill; on iPad the date line
// stood against the name's descenders. Held here: the readings' rows keep their label and value apart at any f, the
// Short date line is fitted to its room at the f in force, and the date line's row goes down with the name's height.
// FOUND Dec 13, 2026 at f 1.3: on short upright phones the date line met the numeral. Held too: there the line goes
// down by the name's size only and the fitted numeral goes down with f.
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
import { BODY_OF_TABLE, heroRowsOn, lineDown, NUMERAL_DOWN, placeOn, placePart, readings, SHORT_LINE_CLEAR, textSizeNow } from '../src/ui/screens/now/desktop';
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

  // FOUND on a live still of main at 320 x 640 with f 1.3, Dec 13, 2026: the showcase's date line ran under the search button.
  it('iPhone: the date line is fitted beside the search button at the f in force, with no note too', () => {
    const shown = { ...propsOf([393, 852]).address, mode: 'live' } as ScreenProps['address'];
    const line = (size: readonly [number, number]): string =>
      renderToStaticMarkup(placePart({ ...propsOf(size), values: { ...values, mode: 'showcase' } as Values, address: shown })[0]!.content as ReactElement).replace(/<h1.*?<\/h1>/, '').replace(/<[^>]+>/g, '');
    let shorter = 0;
    for (const size of [[320, 640], [360, 780], [375, 667], [393, 852], [430, 932]] as const) {
      const { frame } = propsOf(size);
      const on = placeOn(frame);
      const button = controlPlaces(frame, 'now', false).searchButton!;
      const room = (button.x - (on.at as { x: number }).x) / frame.s - SHORT_LINE_CLEAR;
      const at1 = line(size);
      rootAt(1.3);
      const at13 = line(size);
      rootAt(null);
      const tag = `${size.join('x')} "${at1}" then "${at13}"`;
      // At text size 1 the whole line stands, the day's mode with it, as it did.
      expect(at1, tag).toContain(', ');
      expect(at1, tag).toContain(SEPARATOR);
      expect(at13.length, tag).toBeGreaterThan(0);
      expect(at1.endsWith(at13), tag).toBe(true);
      if (at13.length < at1.length) shorter += 1;
      // What is written ends before the button at 1.3, clear of it by SHORT_LINE_CLEAR.
      expect(roleWide(at13, 'body', 'iphone') * BODY_OF_TABLE * 1.3, tag).toBeLessThanOrEqual(room + 1e-6);
    }
    // The fault as found: only the narrowest phone gives words up.
    expect(shorter).toBe(1);
  });

  it('iPhone and Short: the feels line goes down with the condition\'s height, by the gap between their rows times (f - 1)', () => {
    const shiftOf = (size: readonly [number, number]): number | null => {
      const hero = SCREENS.now.parts(propsOf(size)).find((part) => part.name === 'hero')!;
      const found = /top:calc\(([\d.]+)px \* \(clamp\(1, var\(--f, 1\), 1\.3\) - 1\)\)/.exec(renderToStaticMarkup(hero.content as ReactElement));
      return found ? Number(found[1]) : null;
    };
    expect(shiftOf([667, 375])).toBeCloseTo(propsOf([667, 375]).frame.px(110 - 84), 6);
    expect(shiftOf([393, 852])).toBeCloseTo(propsOf([393, 852]).frame.px(29.67), 6);
    // iPad and Desktop keep their rows: a feels line set lower ran into the ring's label of 9 PM on an iPad still.
    expect(shiftOf([1024, 768])).toBeNull();
    expect(shiftOf([1440, 900])).toBeNull();
  });

  it('the phones: a line of a state\'s words grows only as far as it ends on the page\'s margin', () => {
    const words = ['No weather for this place right now.', 'Trying again.'];
    const stated = (size: readonly [number, number]): string => {
      const props = { ...propsOf(size), state: { name: 'source-down', words, slot: 'hero', note: null, bare: true } } as unknown as ScreenProps;
      return renderToStaticMarkup(SCREENS.now.parts(props).find((part) => part.name === 'hero')!.content as ReactElement);
    };
    // At f 1 the page is written as it was.
    expect(stated([393, 852])).not.toContain('data-held-f');
    rootAt(1.3);
    const html = stated([393, 852]);
    const held = /data-held-f="" style="display:contents;--f:([\d.]+)"/.exec(html);
    expect(held).not.toBeNull();
    const frame = frameLayout(393, 852);
    const room = (frame.W - 2 * frame.margin) / frame.s;
    // By the type box's safe width (capitals' share, some tenth over the line as drawn) this line has no room to grow
    // at all, and it is never set under 1: it stays the size it has at f 1, where it is whole (SEEN at 393 x 852).
    expect(Number(held![1])).toBeCloseTo(Math.max(1, room / roleWide(words[0], 'condition', 'iphone')), 9);
    expect(Number(held![1])).toBeLessThan(1.3);
    // The short second line has room at 1.3 and is left alone: one held line, not two.
    expect(html.match(/data-held-f/g)!.length).toBe(1);
    // iPad places its block in reference px and has the room: nothing is held.
    expect(stated([1024, 768])).not.toContain('data-held-f');
  });

  it('the date line\'s row goes down with the name\'s height', () => {
    for (const size of [[1440, 900], [1024, 768], [393, 852], [667, 375]] as const) {
      const props = propsOf(size);
      const html = renderToStaticMarkup(placePart(props)[0]!.content as ReactElement);
      const lineY = placeOn(props.frame).lineY;
      // The row at f 1 is the row it had (the Put), and the shift on top of it is the row times (f - 1); on an upright
      // phone the name's size times (f - 1), so the gap under the name keeps its px (`lineDown`).
      const down = props.frame.layout === 'iphone' ? roleSize('title', 'iphone') : lineY;
      expect(lineDown(props.frame, lineY), size.join('x')).toBe(down);
      expect(html, size.join('x')).toContain(`top:${props.frame.px(lineY)}px`);
      expect(html, size.join('x')).toContain(`top:calc(${props.frame.px(down)}px * (clamp(1, var(--f, 1), 1.3) - 1))`);
    }
  });

  // FOUND on live stills of main with f 1.3, Dec 13, 2026: at 375 x 667 the date line's descenders met the numeral's
  // top (0 px between the inks), at 320 x 640 1.5 px. The numeral of a short upright phone goes down with f.
  it('iPhone: the fitted numeral goes down with f, and a numeral at its full size stays', () => {
    const hero = (size: readonly [number, number]): string => drawn(propsOf(size), 'hero');
    const tall = propsOf([393, 852]).frame;
    expect(heroRowsOn('iphone', tall).fit).toBeUndefined();
    expect(heroRowsOn('iphone', tall).numeralDown).toBeUndefined();
    expect(hero([393, 852])).not.toContain('--hero-fit');
    // The feels line's own shift is written with `display:block` between; the numeral's is not.
    expect(hero([393, 852])).not.toContain('position:relative;top:calc(');
    for (const size of [[375, 667], [320, 640]] as const) {
      const frame = propsOf(size).frame;
      const rows = heroRowsOn('iphone', frame);
      expect(rows.fit, size.join('x')).toBeLessThan(1);
      // At f 1.3 the way down is NUMERAL_DOWN by the share the numeral is fitted: 3 px and more on these two.
      const most = rows.numeralDown! * 0.3;
      expect(most, size.join('x')).toBeCloseTo(NUMERAL_DOWN * (1 - rows.fit!), 6);
      expect(most, size.join('x')).toBeGreaterThan(3);
      expect(most, size.join('x')).toBeLessThan(5);
      // Nothing at f 1: the shift is the way down times (f - 1), and the fit is still written.
      expect(hero(size), size.join('x')).toContain(`position:relative;top:calc(${frame.px(rows.numeralDown!)}px * (clamp(1, var(--f, 1), 1.3) - 1))`);
      expect(hero(size), size.join('x')).toContain('--hero-fit');
    }
  });
});
